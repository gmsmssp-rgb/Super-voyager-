import "dotenv/config";
import express, { type NextFunction, type Request, type Response } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { buildQuantaSystemInstruction } from "./server/quantaKnowledge.ts";
import {
  BoundedTtlCache,
  DuplicateSubmissionGuard,
  TimeoutError,
  UpstreamQuotaGuard,
  createOriginProtectionMiddleware,
  createRateLimiter,
  getClientIp,
  hashClientId,
  parseGeminiQuotaError,
  redactSecrets,
  resolveTrustProxySetting,
  safeLog,
  securityHeadersMiddleware,
  validateQuantaBody,
  validateTranscribeBody,
  validateTtsBody,
  validateVideoBody,
  withTimeout,
} from "./server/security.ts";
import { globalOrchestrator } from "./server/providers/orchestrator.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

export interface GroundingSource {
  title: string;
  uri: string;
}

let cachedAiClient: { key: string; client: GoogleGenAI } | null = null;
let cachedBetaAiClient: { key: string; client: GoogleGenAI } | null = null;

function requireGeminiApiKey(): string {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    throw new Error(
      "GEMINI_API_KEY is not configured. Please add your key in Settings > Secrets."
    );
  }
  return apiKey.trim();
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = requireGeminiApiKey();
  if (cachedAiClient && cachedAiClient.key === apiKey) {
    return cachedAiClient.client;
  }
  const client = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
  cachedAiClient = { key: apiKey, client };
  return client;
}

function getGeminiBetaClient(): GoogleGenAI {
  const apiKey = requireGeminiApiKey();
  if (cachedBetaAiClient && cachedBetaAiClient.key === apiKey) {
    return cachedBetaAiClient.client;
  }
  const client = new GoogleGenAI({
    apiKey,
    apiVersion: "v1beta",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
  cachedBetaAiClient = { key: apiKey, client };
  return client;
}

function formatGeminiError(
  err: unknown,
  serviceLabel = "QUANTA",
  options?: { enableWebGrounding?: boolean }
): {
  status: number;
  message: string;
  retryAfterSec?: number;
  quotaKind?: "rpm_free_tier" | "grounding_quota" | "quota_exhausted";
} {
  if (err instanceof TimeoutError) {
    return { status: 504, message: err.message };
  }
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes("GEMINI_API_KEY")) {
    return { status: 500, message: raw };
  }
  if (raw.includes("FAILED_PRECONDITION") || raw.includes("User location is not supported")) {
    return {
      status: 400,
      message: `${serviceLabel}: The upstream Gemini API returned FAILED_PRECONDITION ("User location is not supported for the API use"). Please verify server deployment region or API eligibility.`,
    };
  }
  if (
    raw.includes("403") ||
    raw.includes("PERMISSION_DENIED") ||
    raw.includes("API_KEY_INVALID")
  ) {
    return {
      status: 403,
      message: `${serviceLabel}: Gemini API access was denied. Please verify your API key permissions.`,
    };
  }

  const parsed = parseGeminiQuotaError(err);
  if (parsed.isQuotaExhausted) {
    const isFreeTierRpm =
      Boolean(parsed.quotaId?.includes("FreeTier")) ||
      Boolean(parsed.quotaId?.includes("RequestsPerMinute")) ||
      parsed.retryAfterSec !== null;

    if (options?.enableWebGrounding && !isFreeTierRpm) {
      const waitSec = parsed.retryAfterSec ?? 60;
      return {
        status: 429,
        retryAfterSec: waitSec,
        quotaKind: "grounding_quota",
        message:
          "Web Search grounding quota is currently exhausted or unavailable for this Gemini API plan. Turn off 'Corpus + Web Search' to continue querying QUANTA from the SV-001A mission corpus.",
      };
    }

    if (isFreeTierRpm) {
      const waitSec = parsed.retryAfterSec ?? 45;
      const limitLabel = parsed.quotaLimit ? ` (${parsed.quotaLimit} req/min on Free Tier)` : "";
      return {
        status: 429,
        retryAfterSec: waitSec,
        quotaKind: "rpm_free_tier",
        message: `${serviceLabel} reached the Gemini API free-tier request limit${limitLabel}. Please wait ~${waitSec} seconds before retrying.`,
      };
    }

    const waitSec = parsed.retryAfterSec ?? 60;
    return {
      status: 429,
      retryAfterSec: waitSec,
      quotaKind: "quota_exhausted",
      message: `${serviceLabel}: Gemini API quota is temporarily exhausted. Please wait ~${waitSec} seconds or check your Gemini API plan and quota limits.`,
    };
  }

  if (parsed.isUnavailable || raw.includes("503") || raw.includes("UNAVAILABLE")) {
    return {
      status: 503,
      retryAfterSec: 5,
      message: `${serviceLabel}: The Gemini model is temporarily experiencing high demand. Please wait a few seconds and try again.`,
    };
  }

  const safeSnippet = redactSecrets(raw).slice(0, 220);
  return {
    status: 500,
    message: safeSnippet
      ? `${serviceLabel} encountered an error: ${safeSnippet}`
      : `${serviceLabel} encountered a temporary issue. Please try again.`,
  };
}

function isTransientError(err: unknown): boolean {
  const parsed = parseGeminiQuotaError(err);
  if (parsed.isQuotaExhausted) return false;
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes("429") || raw.includes("RESOURCE_EXHAUSTED")) return false;
  return (
    parsed.isUnavailable ||
    raw.includes("503") ||
    raw.includes("UNAVAILABLE") ||
    raw.includes("ETIMEDOUT") ||
    raw.includes("ECONNRESET") ||
    raw.includes("ENOTFOUND")
  );
}

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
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

function sanitizeTextForSpeech(rawText: string): string {
  return rawText
    .replace(/<<<FOLLOWUPS>>>[\s\S]*?(?:<<<END_FOLLOWUPS>>>|$)/gi, "")
    .replace(/```[\s\S]*?```/g, " Code or technical formula omitted for audio narration. ")
    .replace(/\$\$[\s\S]*?\$\$/g, " mathematical formula ")
    .replace(/\$([^$]+)\$/g, "$1")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_`>|]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 2600);
}

function jsonSyntaxErrorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  next: NextFunction
): void {
  const anyErr = err as { type?: string; status?: number };
  if (anyErr?.type === "entity.too.large" || anyErr?.status === 413) {
    res.status(413).json({
      error: "Request payload exceeds the maximum permitted size limit for this endpoint.",
    });
    return;
  }
  if (err instanceof SyntaxError && "body" in (err as object)) {
    res.status(400).json({ error: "Malformed JSON request body." });
    return;
  }
  next(err);
}

const ttsAudioCache = new BoundedTtlCache<{ audioBase64: string; mimeType: string }>(
  24,
  30 * 60 * 1000
);
const quantaAudioCache = new BoundedTtlCache<{ audioBase64: string; mimeType: string }>(
  24,
  30 * 60 * 1000
);

async function startServer() {
  const app = express();
  /**
   * Reverse-proxy topology:
   * Defaults to "linklocal, uniquelocal" behind Cloud Run (K_SERVICE) and false locally,
   * or honours TRUST_PROXY (never blindly set to `true`).
   */
  app.set("trust proxy", resolveTrustProxySetting());
  app.use(securityHeadersMiddleware);

  const originProtection = createOriginProtectionMiddleware(PORT);

  const quantaLimiter = createRateLimiter({
    bucketName: "QUANTA Assistant",
    windowMs: 60_000,
    maxRequests: 20,
    hourlyQuota: 150,
    maxClients: 5000,
  });
  const transcribeLimiter = createRateLimiter({
    bucketName: "Voice Transcription",
    windowMs: 60_000,
    maxRequests: 12,
    hourlyQuota: 60,
    maxClients: 5000,
  });
  const ttsLimiter = createRateLimiter({
    bucketName: "Speech Synthesis",
    windowMs: 60_000,
    maxRequests: 25,
    hourlyQuota: 160,
    maxClients: 5000,
  });
  const videoLimiter = createRateLimiter({
    bucketName: "Documentary Video Studio",
    windowMs: 60_000,
    maxRequests: 4,
    hourlyQuota: 15,
    maxClients: 2000,
  });

  const duplicateGuard = new DuplicateSubmissionGuard(1500, 5000);
  const upstreamQuotaGuard = new UpstreamQuotaGuard();

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, service: "super-voyager" });
  });

  // Audio transcription endpoint gets dedicated 8mb parser BEFORE the global 128kb limit
  app.post(
    "/api/transcribe",
    originProtection,
    express.json({ limit: "8mb" }),
    jsonSyntaxErrorHandler,
    transcribeLimiter,
    async (req: Request, res: Response) => {
      const clientHash = hashClientId(getClientIp(req));
      const reqAbort = new AbortController();
      res.on("close", () => {
        if (!res.writableEnded) reqAbort.abort();
      });
      try {
        const validation = validateTranscribeBody(req.body);
        if (!validation.ok) {
          res.status(400).json({ error: validation.error });
          return;
        }

        const transcribeScope = "gemini-3.5-transcribe";
        const activeCooldown = upstreamQuotaGuard.check(transcribeScope);
        if (activeCooldown.blocked) {
          res.setHeader("Retry-After", String(activeCooldown.retryAfterSec));
          res.status(429).json({
            error: activeCooldown.message,
            retryAfterSec: activeCooldown.retryAfterSec,
          });
          return;
        }

        const ai = getGeminiBetaClient();
        const interaction = await withTimeout(
          (signal) =>
            ai.interactions.create(
              {
                model: "gemini-3.5-transcribe",
                input: [
                  { type: "audio", data: validation.audioBase64, mime_type: validation.mimeType },
                  { type: "text", text: "Transcribe this audio accurately." },
                ],
              },
              { signal }
            ),
          35_000,
          "Voice transcription",
          reqAbort.signal
        );

        const anyInteraction = interaction as unknown as {
          output_text?: string;
          outputs?: Array<{ type?: string; text?: string }>;
        };
        const transcript = (
          anyInteraction.output_text ||
          anyInteraction.outputs?.find((o) => o.type === "text" && typeof o.text === "string")
            ?.text ||
          ""
        ).trim();

        safeLog("info", "transcribe_success", {
          client: clientHash,
          mimeType: validation.mimeType,
          chars: transcript.length,
        });
        res.json({ transcript });
      } catch (err) {
        const { status, message, retryAfterSec } = formatGeminiError(err, "Audio transcription");
        if (status === 429 && retryAfterSec) {
          upstreamQuotaGuard.record("gemini-3.5-transcribe", retryAfterSec, message);
        }
        if (retryAfterSec) {
          res.setHeader("Retry-After", String(retryAfterSec));
        }
        safeLog("error", "transcribe_error", { client: clientHash, status, retryAfterSec, message });
        res.status(status).json({ error: message, ...(retryAfterSec ? { retryAfterSec } : {}) });
      }
    }
  );

  // Dynamic Sitemap and Robots.txt handlers to match request host and avoid GSC domain mismatch / no referring sitemap errors
  const sitemapHandler = (req: Request, res: Response) => {
    const baseUrl = process.env.APP_URL?.trim() || `${req.protocol}://${req.get("host")}`;
    const cleanBase = baseUrl.replace(/\/+$/, "");
    const today = new Date().toISOString().split("T")[0];

    const routes = [
      "",
      "/overview",
      "/motivation",
      "/journey",
      "/architecture",
      "/explorer",
      "/phenomena",
      "/distance",
      "/payload",
      "/trajectory",
      "/operations",
      "/communications",
      "/cost",
      "/roadmap",
      "/risk",
      "/documentation",
      "/about",
    ];

    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
    for (const route of routes) {
      xml += `  <url>\n`;
      xml += `    <loc>${cleanBase}${route}</loc>\n`;
      xml += `    <lastmod>${today}</lastmod>\n`;
      xml += `  </url>\n`;
    }
    xml += `</urlset>\n`;

    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=86400");
    res.send(xml);
  };

  app.get("/sitemap.xml", sitemapHandler);
  app.get("/super-voyager-sitemap.xml", sitemapHandler);

  app.get("/robots.txt", (req: Request, res: Response) => {
    const baseUrl = process.env.APP_URL?.trim() || `${req.protocol}://${req.get("host")}`;
    const cleanBase = baseUrl.replace(/\/+$/, "");
    const txt = `User-agent: *\nAllow: /\n\nSitemap: ${cleanBase}/super-voyager-sitemap.xml\n`;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=86400");
    res.send(txt);
  });

  // Strict 128kb JSON payload limit for all remaining API routes
  app.use(express.json({ limit: "128kb" }));
  app.use(jsonSyntaxErrorHandler);

  app.post("/api/quanta", originProtection, quantaLimiter, async (req, res) => {
    const clientHash = hashClientId(getClientIp(req));
    const validation = validateQuantaBody(req.body);
    if (!validation.ok) {
      res.status(400).json({ error: validation.error });
      return;
    }

    const { message, history, stream, isRetry, requestId, context } = validation.data;
    const fingerprint = `${message}|h=${history.length}|p=${context.currentPage || ""}|w=${
      context.enableWebGrounding ? 1 : 0
    }`;
    const dupKey = duplicateGuard.makeKey(clientHash, "/api/quanta", fingerprint);
    const acquired = duplicateGuard.acquire(dupKey, isRetry);
    if (!acquired.ok) {
      safeLog("warn", "quanta_duplicate_blocked", { client: clientHash, requestId });
      res
        .status(acquired.reason.includes("peak") ? 503 : 409)
        .json({ error: acquired.reason });
      return;
    }

    let succeeded = false;
    let clientDisconnected = false;
    const reqAbort = new AbortController();
    res.on("close", () => {
      if (!res.writableEnded) {
        clientDisconnected = true;
        reqAbort.abort(new Error("Client disconnected."));
      }
    });

    const quotaScope = context.enableWebGrounding
      ? "gemini-4-hydrogen:grounding"
      : "gemini-4-hydrogen:corpus";
    const activeCooldown = upstreamQuotaGuard.check(quotaScope);
    if (activeCooldown.blocked) {
      duplicateGuard.release(dupKey, false);
      res.setHeader("Retry-After", String(activeCooldown.retryAfterSec));
      safeLog("warn", "quanta_cooldown_active", {
        client: clientHash,
        requestId,
        quotaScope,
        retryAfterSec: activeCooldown.retryAfterSec,
      });
      res.status(429).json({
        error: `${activeCooldown.message} (${activeCooldown.retryAfterSec}s remaining)`,
        retryAfterSec: activeCooldown.retryAfterSec,
      });
      return;
    }

    try {
      const sourceMode = context.enableWebGrounding ? "corpus_plus_web" : "corpus_only";

      if (stream) {
        let sseStarted = false;
        let emittedLen = 0;
        let groundingSources: GroundingSource[] = [];

        const writeSseEvent = (eventName: string, payload: unknown) => {
          if (clientDisconnected || res.writableEnded) return;
          if (!sseStarted) {
            res.status(200);
            res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
            res.setHeader("Cache-Control", "no-cache, no-transform");
            res.setHeader("Connection", "keep-alive");
            res.flushHeaders?.();
            sseStarted = true;
          }
          res.write(`event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`);
        };

        try {
          const result = await globalOrchestrator.executeWithFailover(
            requestId,
            "stream",
            message,
            history,
            context,
            (delta) => {
              if (delta && !clientDisconnected) {
                emittedLen += delta.length;
                writeSseEvent("chunk", { text: delta });
              }
            },
            {
              signal: reqAbort.signal,
              enableWebGrounding: context.enableWebGrounding,
              onProviderSwitch: async (switchInfo) => {
                if (clientDisconnected || res.writableEnded) return;
                emittedLen = 0;
                writeSseEvent("provider_switch", switchInfo);
              },
            }
          );

          if (clientDisconnected) {
            safeLog("info", "quanta_stream_aborted", { client: clientHash, requestId });
            return;
          }

          const { cleanText, followUps } = extractFollowUps(result.response.reply);
          groundingSources = result.response.groundingSources || [];

          succeeded = true;
          safeLog("info", "quanta_stream_success", {
            client: clientHash,
            requestId,
            provider: result.response.providerMeta.providerName,
            model: result.response.providerMeta.modelId,
            page: context.currentPage,
            webGrounding: Boolean(context.enableWebGrounding),
            sourcesCount: groundingSources.length,
          });

          writeSseEvent("done", {
            reply: cleanText,
            followUps,
            groundingSources,
            sourceMode,
            providerMeta: result.response.providerMeta,
            requestId,
          });
          res.end();
        } catch (err) {
          const errMsg = err instanceof Error ? err.message : String(err);
          safeLog("error", "quanta_stream_error", { client: clientHash, requestId, error: errMsg });
          if (sseStarted) {
            writeSseEvent("error", { status: 500, error: errMsg });
            res.end();
          } else {
            res.status(500).json({ error: errMsg });
          }
        }
        return;
      }

      // Unary JSON mode
      const result = await globalOrchestrator.executeWithFailover(
        requestId,
        "generate",
        message,
        history,
        context,
        undefined,
        {
          signal: reqAbort.signal,
          enableWebGrounding: context.enableWebGrounding,
        }
      );

      const { cleanText, followUps } = extractFollowUps(result.response.reply);
      const groundingSources = result.response.groundingSources || [];

      succeeded = true;
      safeLog("info", "quanta_success", {
        client: clientHash,
        requestId,
        provider: result.response.providerMeta.providerName,
        model: result.response.providerMeta.modelId,
        page: context.currentPage,
        webGrounding: Boolean(context.enableWebGrounding),
        sourcesCount: groundingSources.length,
      });

      res.json({
        reply: cleanText,
        followUps,
        groundingSources,
        sourceMode,
        providerMeta: result.response.providerMeta,
        requestId,
      });
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      safeLog("error", "quanta_error", { client: clientHash, requestId, error: errMsg });
      res.status(500).json({ error: errMsg });
    } finally {
      duplicateGuard.release(dupKey, succeeded);
    }
  });

  // QUANTA assistant answer narration TTS endpoint (gemini-3.8-flash-lite-tts)
  app.post("/api/quanta/tts", originProtection, ttsLimiter, async (req, res) => {
    const clientHash = hashClientId(getClientIp(req));
    const reqAbort = new AbortController();
    res.on("close", () => {
      if (!res.writableEnded) reqAbort.abort();
    });
    try {
      const validation = validateTtsBody(req.body);
      if (!validation.ok) {
        res.status(400).json({ error: validation.error });
        return;
      }

      const spokenText = sanitizeTextForSpeech(validation.text);
      if (!spokenText) {
        res.status(400).json({ error: "No readable text available for speech synthesis." });
        return;
      }

      const cacheKey = spokenText.slice(0, 180);
      const cached = quantaAudioCache.get(cacheKey);
      if (cached) {
        res.json(cached);
        return;
      }

      const ttsCooldown = upstreamQuotaGuard.check("gemini-3.8-flash-lite-tts");
      if (ttsCooldown.blocked) {
        res.setHeader("Retry-After", String(ttsCooldown.retryAfterSec));
        res.status(429).json({
          error: ttsCooldown.message,
          retryAfterSec: ttsCooldown.retryAfterSec,
        });
        return;
      }

      const ttsAi = getGeminiBetaClient();
      const response = await withTimeout(
        (signal) =>
          ttsAi.models.generateContent({
            model: "gemini-3.8-flash-lite-tts",
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: spokenText,
                    speechMetadata: {
                      style:
                        "Clear, articulate scientific research assistant, calm natural pacing",
                    },
                  } as unknown as { text: string },
                ],
              },
            ],
            config: {
              abortSignal: signal,
              responseModalities: ["AUDIO"],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: "Charon" },
                },
              },
            },
          }),
        30_000,
        "QUANTA speech synthesis",
        reqAbort.signal
      );

      const inlineData = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      if (!inlineData?.data) {
        throw new Error("QUANTA TTS model returned an empty audio payload.");
      }

      const payload = {
        audioBase64: inlineData.data,
        mimeType: inlineData.mimeType || "audio/wav",
      };
      quantaAudioCache.set(cacheKey, payload);
      safeLog("info", "quanta_tts_success", { client: clientHash, chars: spokenText.length });
      res.json(payload);
    } catch (err) {
      const { status, message, retryAfterSec } = formatGeminiError(err, "QUANTA voice narration");
      if (status === 429 && retryAfterSec) {
        upstreamQuotaGuard.record("gemini-3.8-flash-lite-tts", retryAfterSec, message);
      }
      if (retryAfterSec) {
        res.setHeader("Retry-After", String(retryAfterSec));
      }
      safeLog("error", "quanta_tts_error", { client: clientHash, status, retryAfterSec, message });
      res.status(status).json({ error: message, ...(retryAfterSec ? { retryAfterSec } : {}) });
    }
  });

  // Documentary voice-over TTS endpoint (gemini-3.8-flash-lite-tts via Interactions API)
  app.post("/api/documentary/tts", originProtection, ttsLimiter, async (req, res) => {
    const clientHash = hashClientId(getClientIp(req));
    const reqAbort = new AbortController();
    res.on("close", () => {
      if (!res.writableEnded) reqAbort.abort();
    });
    try {
      const validation = validateTtsBody(req.body);
      if (!validation.ok) {
        res.status(400).json({ error: validation.error });
        return;
      }

      const trimmedText = validation.text.slice(0, 2500);
      const cacheKey = `${validation.sceneNumber}:${trimmedText.slice(0, 120)}`;
      const cached = ttsAudioCache.get(cacheKey);
      if (cached) {
        res.json(cached);
        return;
      }

      const ttsCooldown = upstreamQuotaGuard.check("gemini-3.8-flash-lite-tts");
      if (ttsCooldown.blocked) {
        res.setHeader("Retry-After", String(ttsCooldown.retryAfterSec));
        res.status(429).json({
          error: ttsCooldown.message,
          retryAfterSec: ttsCooldown.retryAfterSec,
        });
        return;
      }

      const ai = getGeminiBetaClient();
      const interaction = await withTimeout(
        (signal) =>
          ai.interactions.create(
            {
              model: "gemini-3.8-flash-lite-tts",
              input: [
                {
                  type: "text",
                  text: trimmedText,
                  annotations: [
                    {
                      type: "speech_metadata",
                      style: "Calm, authoritative aerospace documentary narrator, natural pacing",
                    },
                  ],
                },
              ],
              response_format: { type: "audio" },
              generation_config: {
                speech_config: [{ language: "en-US", voice: "Charon" }],
              },
            },
            { signal }
          ),
        30_000,
        "Documentary voice-over",
        reqAbort.signal
      );

      const anyInteraction = interaction as unknown as {
        output_audio?: { data?: string; mime_type?: string };
        outputs?: Array<{ type?: string; data?: string; mime_type?: string }>;
      };
      const audioOutput =
        anyInteraction.output_audio ||
        anyInteraction.outputs?.find((o) => o.type === "audio" && typeof o.data === "string");

      if (!audioOutput?.data) {
        throw new Error("TTS model returned an empty audio payload.");
      }

      const payload = {
        audioBase64: audioOutput.data,
        mimeType: audioOutput.mime_type || "audio/wav",
      };
      ttsAudioCache.set(cacheKey, payload);
      safeLog("info", "documentary_tts_success", {
        client: clientHash,
        scene: validation.sceneNumber,
      });
      res.json(payload);
    } catch (err) {
      const { status, message, retryAfterSec } = formatGeminiError(err, "Documentary voice-over");
      if (status === 429 && retryAfterSec) {
        upstreamQuotaGuard.record("gemini-3.8-flash-lite-tts", retryAfterSec, message);
      }
      if (retryAfterSec) {
        res.setHeader("Retry-After", String(retryAfterSec));
      }
      safeLog("error", "documentary_tts_error", { client: clientHash, status, retryAfterSec, message });
      res.status(status).json({ error: message, ...(retryAfterSec ? { retryAfterSec } : {}) });
    }
  });

  // On-demand documentary video clip generation (gemini-omni-1.2-flash via Interactions API)
  app.post("/api/documentary/generate-video", originProtection, videoLimiter, async (req, res) => {
    const clientHash = hashClientId(getClientIp(req));
    const reqAbort = new AbortController();
    res.on("close", () => {
      if (!res.writableEnded) reqAbort.abort();
    });
    try {
      const validation = validateVideoBody(req.body);
      if (!validation.ok) {
        res.status(400).json({ error: validation.error });
        return;
      }

      const ai = getGeminiBetaClient();
      const interaction = await withTimeout(
        (signal) =>
          ai.interactions.create(
            {
              model: "gemini-omni-1.2-flash",
              input: validation.prompt,
              background: false,
              store: false,
              stream: false,
              response_format: {
                type: "video",
                aspect_ratio: validation.aspectRatio,
                duration: "8s",
                resolution: "720p",
              },
            },
            { timeout: 300000, signal }
          ),
        300_000,
        "Video generation",
        reqAbort.signal
      );

      const anyInteraction = interaction as unknown as {
        output_video?: { data?: string; mime_type?: string };
        outputs?: Array<{ type?: string; data?: string; mime_type?: string }>;
      };
      const videoOutput =
        anyInteraction.output_video ||
        anyInteraction.outputs?.find((o) => o.type === "video" && typeof o.data === "string");

      if (!videoOutput?.data) {
        throw new Error("Video model did not return a rendered video payload.");
      }

      safeLog("info", "documentary_video_success", {
        client: clientHash,
        aspectRatio: validation.aspectRatio,
      });
      res.json({
        videoBase64: videoOutput.data,
        mimeType: videoOutput.mime_type || "video/mp4",
        aspectRatio: validation.aspectRatio,
      });
    } catch (err) {
      const raw = err instanceof Error ? err.message : String(err);
      if (
        raw.toLowerCase().includes("billing") ||
        raw.toLowerCase().includes("paid") ||
        raw.includes("403") ||
        raw.includes("PERMISSION_DENIED") ||
        raw.includes("402")
      ) {
        safeLog("warn", "documentary_video_billing_required", { client: clientHash });
        res.status(403).json({
          error:
            "gemini-omni-1.2-flash video generation requires a paid Gemini API key with billing enabled. The real-time 9-scene 3D documentary player remains fully functional without a paid key.",
        });
        return;
      }
      const { status, message } = formatGeminiError(err, "Video generation");
      safeLog("error", "documentary_video_error", { client: clientHash, status, message });
      res.status(status).json({ error: message });
    }
  });

  app.get("/google2089491a3dc3f99f.html", (_req, res) => {
    const filePath =
      process.env.NODE_ENV === "production"
        ? path.resolve(__dirname, "dist", "google2089491a3dc3f99f.html")
        : path.resolve(__dirname, "public", "google2089491a3dc3f99f.html");
    res.sendFile(filePath);
  });

  app.get("/super-voyager-sitemap.xml", (_req, res) => {
    const filePath =
      process.env.NODE_ENV === "production"
        ? path.resolve(__dirname, "dist", "super-voyager-sitemap.xml")
        : path.resolve(__dirname, "public", "super-voyager-sitemap.xml");
    const xmlContent = fs.readFileSync(filePath, "utf-8");
    res.status(200).set("Content-Type", "application/xml; charset=utf-8").send(xmlContent);
  });

  app.get("/sitemap.xml", (_req, res) => {
    const filePath =
      process.env.NODE_ENV === "production"
        ? path.resolve(__dirname, "dist", "super-voyager-sitemap.xml")
        : path.resolve(__dirname, "public", "super-voyager-sitemap.xml");
    const xmlContent = fs.readFileSync(filePath, "utf-8");
    res.status(200).set("Content-Type", "application/xml; charset=utf-8").send(xmlContent);
  });

  app.get("/robots.txt", (_req, res) => {
    const filePath =
      process.env.NODE_ENV === "production"
        ? path.resolve(__dirname, "dist", "robots.txt")
        : path.resolve(__dirname, "public", "robots.txt");
    const txtContent = fs.readFileSync(filePath, "utf-8");
    res.status(200).set("Content-Type", "text/plain; charset=utf-8").send(txtContent);
  });

  const MANIFEST_JSON = JSON.stringify(
    {
      id: "/",
      name: "Super Voyager - Exploring Beyond the Limits",
      short_name: "SuperVoyager",
      description:
        "SUPER VOYAGER — Exploring Beyond the Solar System. An ambitious conceptual space exploration mission featuring an independent mothercraft and six specialised scientific probes.",
      start_url: "/",
      scope: "/",
      display: "standalone",
      orientation: "portrait-primary",
      background_color: "#071525",
      theme_color: "#071525",
      lang: "en",
      icons: [
        {
          src: "/icon-192x192.png",
          sizes: "192x192",
          type: "image/png",
          purpose: "any",
        },
        {
          src: "/icon-512x512.png",
          sizes: "512x512",
          type: "image/png",
          purpose: "any",
        },
        {
          src: "/icon-maskable-512x512.png",
          sizes: "512x512",
          type: "image/png",
          purpose: "maskable",
        },
      ],
    },
    null,
    2
  );

  app.get(["/manifest.webmanifest", "/manifest.json"], (_req, res) => {
    const distPath = path.resolve(__dirname, "dist", "manifest.webmanifest");
    const content = fs.existsSync(distPath) ? fs.readFileSync(distPath, "utf-8") : MANIFEST_JSON;
    res
      .status(200)
      .set("Content-Type", "application/manifest+json; charset=utf-8")
      .set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate")
      .send(content);
  });

  app.get("/sw.js", (_req, res) => {
    res.set("Content-Type", "application/javascript; charset=utf-8");
    res.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");

    if (process.env.NODE_ENV === "production") {
      const distPath = path.resolve(__dirname, "dist", "sw.js");
      if (fs.existsSync(distPath)) {
        res.status(200).send(fs.readFileSync(distPath, "utf-8"));
      } else {
        res.status(404).send("Service worker not found in dist/");
      }
      return;
    }

    const devSw = `
const DEV_CACHE = 'super-voyager-dev-v3';
const PRECACHE_ASSETS = [
  '/manifest.webmanifest',
  '/icon-192x192.png',
  '/icon-512x512.png',
  '/icon-maskable-512x512.png',
  '/apple-icon-180x180.png',
  '/favicon.ico'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(DEV_CACHE).then((cache) => cache.addAll(PRECACHE_ASSETS).catch(() => {}))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== DEV_CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/@vite/') || url.pathname.startsWith('/src/') || url.pathname.startsWith('/node_modules/')) {
    return;
  }
  if (url.pathname.startsWith('/icon-') || url.pathname === '/apple-icon-180x180.png' || url.pathname === '/favicon.ico') {
    event.respondWith(
      fetch(event.request).then((res) => {
        if (res && res.ok) {
          const clone = res.clone();
          caches.open(DEV_CACHE).then((cache) => cache.put(event.request, clone));
        }
        return res;
      }).catch(() => caches.match(event.request))
    );
  }
});
`;
    res.status(200).send(devSw);
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: "spa",
    });

    app.get("/@vite/client", async (_req, res, next) => {
      try {
        const result = await vite.transformRequest("/@vite/client");
        if (result && result.code) {
          const sanitizedCode = result.code
            .replace(/await wsTransport\.connect\(handlers\);/g, "return;")
            .replace(
              /reject\(\/\* @__PURE__ \*\/ new Error\("WebSocket closed without opened\."\)\);/g,
              "resolve();"
            )
            .replace(
              /console\.error\(`\[vite\] failed to connect to websocket \(\$\{e\}\)\. `\);\s*throw e;/g,
              "/* WebSocket disabled */"
            )
            .replace(
              /send\(data\)\s*\{\s*ws\.send\(JSON\.stringify\(data\)\);\s*\}/g,
              "async send(data) { if (typeof ws !== 'undefined' && ws && typeof ws.send === 'function') { try { ws.send(JSON.stringify(data)); } catch {} } }"
            )
            .replace(
              /send\(data\)\s*\{\s*wsTransport\.send\(data\);\s*\}/g,
              "async send(data) { try { if (typeof wsTransport !== 'undefined' && wsTransport && typeof wsTransport.send === 'function') { await wsTransport.send(data); } } catch {} }"
            );
          res.setHeader("Content-Type", "application/javascript");
          res.setHeader("Cache-Control", "no-cache");
          return res.send(sanitizedCode);
        }
      } catch (err) {
        next(err);
        return;
      }
      next();
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    const distIndexPath = path.join(distDir, "index.html");
    if (!fs.existsSync(distIndexPath)) {
      throw new Error(
        "Production build not found at dist/index.html. Run 'npm run build' before starting in production mode."
      );
    }
    app.use(
      express.static(distDir, {
        setHeaders: (res, filePath) => {
          if (filePath.endsWith(".html")) {
            res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
            res.setHeader("Pragma", "no-cache");
            res.setHeader("Expires", "0");
          } else if (
            filePath.includes(`${path.sep}assets${path.sep}`) &&
            !filePath.includes("aistudio")
          ) {
            res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
          } else {
            res.setHeader("Cache-Control", "public, max-age=3600, must-revalidate");
          }
        },
      })
    );
    app.get("*", (_req, res) => {
      res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
      res.setHeader("Pragma", "no-cache");
      res.setHeader("Expires", "0");
      res.sendFile(distIndexPath);
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SUPER VOYAGER mission portal running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
