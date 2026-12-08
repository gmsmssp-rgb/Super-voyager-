import fs from "fs";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { buildQuantaSystemInstruction } from "../quantaKnowledge.ts";
import type { QuantaContextBundle } from "../quantaKnowledge.ts";
import { parseGeminiQuotaError } from "../security.ts";
import type {
  AIProviderAdapter,
  ChatTurn,
  GroundingSource,
  ProviderRequestOptions,
  ProviderResponse,
} from "./types.ts";
import { discoverProviderModels } from "./discovery.ts";

function extractGroundingSources(candidateContainer: unknown): GroundingSource[] {
  const meta = (
    candidateContainer as {
      candidates?: Array<{
        groundingMetadata?: {
          groundingChunks?: Array<{ web?: { uri?: string; title?: string } }>;
        };
      }>;
    }
  )?.candidates?.[0]?.groundingMetadata;

  if (!meta?.groundingChunks || !Array.isArray(meta.groundingChunks)) {
    return [];
  }

  const seen = new Set<string>();
  const sources: GroundingSource[] = [];
  for (const chunk of meta.groundingChunks) {
    const uri = chunk?.web?.uri;
    if (typeof uri !== "string") continue;
    if (!uri.startsWith("https://") && !uri.startsWith("http://")) continue;
    if (seen.has(uri)) continue;
    seen.add(uri);
    const title =
      typeof chunk?.web?.title === "string" && chunk.web.title.trim()
        ? chunk.web.title.trim().slice(0, 120)
        : uri.slice(0, 120);
    sources.push({ title, uri });
    if (sources.length >= 6) break;
  }
  return sources;
}

function extractFollowUps(rawText: string): { cleanText: string; followUps: string[] } {
  const fullMatch = rawText.match(/<<<FOLLOWUPS>>>([\s\S]*?)<<<END_FOLLOWUPS>>>/i);
  const partialMatch = fullMatch ? null : rawText.match(/<<<FOLLOWUPS>>>([\s\S]*)$/i);
  const blockContent = fullMatch ? fullMatch[1] : partialMatch ? partialMatch[1] : "";

  let cleanText = rawText;
  if (fullMatch) {
    cleanText = rawText.replace(/<<<FOLLOWUPS>>>[\s\S]*?<<<END_FOLLOWUPS>>>/i, "");
  } else if (partialMatch) {
    cleanText = rawText.replace(/<<<FOLLOWUPS>>>[\s\S]*$/i, "");
  }
  cleanText = cleanText.trim();

  const followUps = blockContent
    .split("\n")
    .map((line) => line.replace(/^[\s\-*•\d.)]+/, "").trim())
    .filter((line) => line.length >= 6 && line.length <= 160)
    .slice(0, 3);

  return { cleanText, followUps };
}

export class GeminiAdapter implements AIProviderAdapter {
  id = "google-gemini";
  name = "Google Gemini";

  isConfigured(): boolean {
    return Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 0);
  }

  async discoverModels(): Promise<string[]> {
    return discoverProviderModels(
      this.id,
      async () => {
        const apiKey = process.env.GEMINI_API_KEY?.trim();
        if (!apiKey) return [];
        const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models", {
          headers: { "x-goog-api-key": apiKey },
        });
        if (!res.ok) return [];
        const data = (await res.json().catch(() => ({}))) as {
          models?: Array<{ name?: string }>;
        };
        const valid = (data.models || [])
          .map((m) => m.name?.replace(/^models\//, ""))
          .filter((n): n is string => Boolean(n && n.includes("3.5-flash-lite")));
        return valid.length > 0 ? valid : ["gemini-3.5-flash-lite"];
      },
      ["gemini-3.5-flash-lite"]
    );
  }

  async generate(
    message: string,
    history: ChatTurn[],
    context: QuantaContextBundle,
    options?: ProviderRequestOptions
  ): Promise<ProviderResponse> {
    const apiKey = process.env.GEMINI_API_KEY!.trim();
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });
    const models = await this.discoverModels();
    const modelId = models[0] || "gemini-3.5-flash-lite";

    const systemInstruction = buildQuantaSystemInstruction(context);
    const chatHistory = history.map((turn) => ({
      role: turn.role,
      parts: [{ text: turn.text.slice(0, 4000) }],
    }));

    const chat = ai.chats.create({
      model: modelId,
      history: chatHistory,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        ...(options?.enableWebGrounding ? { tools: [{ googleSearch: {} }] } : {}),
      },
    });

    const resp = await chat.sendMessage({
      message,
      config: { ...(options?.signal ? { abortSignal: options.signal } : {}) },
    });

    const rawReply = (resp.text ?? "").trim();
    const groundingSources = extractGroundingSources(resp);
    const { cleanText, followUps } = extractFollowUps(rawReply);

    return {
      reply: cleanText,
      followUps,
      groundingSources,
      sourceMode: options?.enableWebGrounding ? "corpus_plus_web" : "corpus_only",
      providerMeta: { providerName: this.name, modelId },
    };
  }

  async stream(
    message: string,
    history: ChatTurn[],
    context: QuantaContextBundle,
    onChunk: (text: string) => void,
    options?: ProviderRequestOptions
  ): Promise<ProviderResponse> {
    const apiKey = process.env.GEMINI_API_KEY!.trim();
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });
    const models = await this.discoverModels();
    const modelId = models[0] || "gemini-3.5-flash-lite";

    const systemInstruction = buildQuantaSystemInstruction(context);
    const chatHistory = history.map((turn) => ({
      role: turn.role,
      parts: [{ text: turn.text.slice(0, 4000) }],
    }));

    const chat = ai.chats.create({
      model: modelId,
      history: chatHistory,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        ...(options?.enableWebGrounding ? { tools: [{ googleSearch: {} }] } : {}),
      },
    });

    const stream = await chat.sendMessageStream({
      message,
      config: { ...(options?.signal ? { abortSignal: options.signal } : {}) },
    });

    let fullRaw = "";
    let groundingSources: GroundingSource[] = [];

    for await (const chunk of stream) {
      if (options?.signal?.aborted) break;
      const delta = chunk.text ?? "";
      if (delta) {
        fullRaw += delta;
        onChunk(delta);
      }
      const foundSources = extractGroundingSources(chunk);
      if (foundSources.length > 0) {
        groundingSources = foundSources;
      }
    }

    const { cleanText, followUps } = extractFollowUps(fullRaw);
    return {
      reply: cleanText,
      followUps,
      groundingSources,
      sourceMode: options?.enableWebGrounding ? "corpus_plus_web" : "corpus_only",
      providerMeta: { providerName: this.name, modelId },
    };
  }
}

/** Generic OpenAI-compatible adapter for SambaNova, Mistral, OpenRouter, Cohere */
export class OpenAICompatibleAdapter implements AIProviderAdapter {
  id: string;
  name: string;
  private apiKeyEnv: string;
  private baseUrl: string;
  private defaultModel: string;
  keyId?: string;

  constructor(id: string, name: string, apiKeyEnv: string, baseUrl: string, defaultModel: string, keyId?: string) {
    this.id = id;
    this.name = name;
    this.apiKeyEnv = apiKeyEnv;
    this.baseUrl = baseUrl;
    this.defaultModel = defaultModel;
    this.keyId = keyId;
  }

  public getApiKey(): string | undefined {
    const envVal = process.env[this.apiKeyEnv]?.trim();
    if (envVal) return envVal;

    // Support Google Cloud Run Secret Manager volume mounts: /etc/secrets/<name>
    const secretCandidates = [
      `/etc/secrets/${this.apiKeyEnv}`,
      `/etc/secrets/${this.apiKeyEnv.toLowerCase()}`,
      `/etc/secrets/${this.apiKeyEnv.toLowerCase().replace(/_/g, "-")}`,
      `/etc/secrets/${this.id}-api-key`,
    ];
    for (const p of secretCandidates) {
      try {
        if (fs.existsSync(p)) {
          const val = fs.readFileSync(p, "utf-8").trim();
          if (val) return val;
        }
      } catch {
        // Continue
      }
    }
    return undefined;
  }

  isConfigured(): boolean {
    const key = this.getApiKey();
    return Boolean(key && key.length > 0);
  }

  async discoverModels(): Promise<string[]> {
    return discoverProviderModels(
      this.keyId ? `${this.id}:${this.keyId}` : this.id,
      async () => {
        const key = this.getApiKey();
        if (!key) return [];
        const res = await fetch(`${this.baseUrl}/models`, {
          headers: { Authorization: `Bearer ${key}` },
        });
        if (!res.ok) return [];
        const data = (await res.json().catch(() => ({}))) as {
          data?: Array<{ id?: string }>;
        };
        return (data.data || [])
          .map((m) => m.id)
          .filter((id): id is string => Boolean(id));
      },
      [this.defaultModel]
    );
  }

  private buildMessages(message: string, history: ChatTurn[], context: QuantaContextBundle) {
    const systemPrompt = buildQuantaSystemInstruction(context);
    const msgs = [{ role: "system", content: systemPrompt }];
    for (const h of history) {
      msgs.push({ role: h.role === "user" ? "user" : "assistant", content: h.text });
    }
    msgs.push({ role: "user", content: message });
    return msgs;
  }

  async generate(
    message: string,
    history: ChatTurn[],
    context: QuantaContextBundle,
    options?: ProviderRequestOptions
  ): Promise<ProviderResponse> {
    const key = this.getApiKey();
    if (!key) {
      throw new Error(`${this.name} API key is not configured.`);
    }
    const models = await this.discoverModels();
    const modelId = models[0] || this.defaultModel;

    const res = await fetch(`${this.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: modelId,
        messages: this.buildMessages(message, history, context),
        temperature: 0.3,
        max_tokens: 2048,
      }),
      signal: options?.signal,
    });

    if (!res.ok) {
      const errText = await res.text();
      const errObj = new Error(errText);
      (errObj as unknown as { status: number }).status = res.status;
      throw errObj;
    }

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const reply = data.choices?.[0]?.message?.content?.trim() || "No reply generated.";
    const { cleanText, followUps } = extractFollowUps(reply);

    return {
      reply: cleanText,
      followUps,
      sourceMode: "corpus_only",
      providerMeta: { providerName: this.name, modelId, keyId: this.keyId },
    };
  }

  async stream(
    message: string,
    history: ChatTurn[],
    context: QuantaContextBundle,
    onChunk: (text: string) => void,
    options?: ProviderRequestOptions
  ): Promise<ProviderResponse> {
    const key = this.getApiKey();
    if (!key) {
      throw new Error(`${this.name} API key is not configured.`);
    }
    const models = await this.discoverModels();
    const modelId = models[0] || this.defaultModel;

    const res = await fetch(`${this.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: modelId,
        messages: this.buildMessages(message, history, context),
        temperature: 0.3,
        max_tokens: 2048,
        stream: true,
      }),
      signal: options?.signal,
    });

    if (!res.ok) {
      const errText = await res.text();
      const errObj = new Error(errText);
      (errObj as unknown as { status: number }).status = res.status;
      throw errObj;
    }

    if (!res.body) {
      throw new Error("No response body for streaming.");
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let fullRaw = "";

    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:")) continue;
          const dataStr = trimmed.slice(5).trim();
          if (dataStr === "[DONE]") continue;
          try {
            const parsed = JSON.parse(dataStr) as {
              choices?: Array<{ delta?: { content?: string } }>;
            };
            const delta = parsed.choices?.[0]?.delta?.content;
            if (delta) {
              fullRaw += delta;
              onChunk(delta);
            }
          } catch {
            // Ignore malformed SSE chunks
          }
        }
      }
    } finally {
      reader.releaseLock();
    }

    const { cleanText, followUps } = extractFollowUps(fullRaw);
    return {
      reply: cleanText,
      followUps,
      sourceMode: "corpus_only",
      providerMeta: { providerName: this.name, modelId, keyId: this.keyId },
    };
  }
}
