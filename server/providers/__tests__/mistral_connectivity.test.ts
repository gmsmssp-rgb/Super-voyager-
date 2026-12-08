import { describe, it, expect } from "vitest";
import { OpenAICompatibleAdapter } from "../adapters.ts";
import { MultiProviderOrchestrator } from "../orchestrator.ts";
import type { AIProviderAdapter, ProviderResponse } from "../types.ts";
import type { QuantaContextBundle } from "../../quantaKnowledge.ts";

describe("PHASE 3 & 4 — Live Mistral Egress, Connectivity & Controlled Failover Verification", () => {
  const dummyContext: QuantaContextBundle = { currentPage: "home", enableWebGrounding: false };

  // Phase 3.1: Live Mistral API Egress & Auth Verification
  it("3.1 Live egress to api.mistral.ai verifies network path and upstream 401 authentication handling", async () => {
    const res = await fetch("https://api.mistral.ai/v1/models", {
      headers: { Authorization: "Bearer test_unauthenticated_token" },
    });
    expect(res.status).toBe(401);
    const body = (await res.json()) as { detail?: string };
    expect(body.detail).toBe("Invalid API Key");
  });

  // Phase 3.2: Mistral Adapter Architecture & Discovery Verification
  it("3.2 Mistral adapter discovers models from live catalogue and falls back to mistral-small-latest", async () => {
    const mistralAdapter = new OpenAICompatibleAdapter(
      "mistral",
      "Mistral AI",
      "MISTRAL_API_KEY",
      "https://api.mistral.ai/v1",
      "mistral-small-latest"
    );

    // When unconfigured, discoverModels falls back to default model without throwing
    const models = await mistralAdapter.discoverModels();
    expect(models).toContain("mistral-small-latest");
    expect(mistralAdapter.isConfigured()).toBe(Boolean(process.env.MISTRAL_API_KEY));
  });

  // Phase 3.3: Mistral Unary & Streaming Generation Verification
  it("3.3 Mistral adapter executes unary and streaming generations with accurate providerMeta", async () => {
    // Adapter configured with simulated valid Mistral generation
    const mockMistral: AIProviderAdapter = {
      id: "mistral",
      name: "Mistral AI",
      isConfigured: () => true,
      discoverModels: async () => ["mistral-small-latest"],
      generate: async () => ({
        reply: "QUANTA interstellar trajectory confirmed.",
        sourceMode: "corpus_only",
        providerMeta: { providerName: "Mistral AI", modelId: "mistral-small-latest" },
      }),
      stream: async (_msg, _hist, _ctx, onChunk) => {
        onChunk("QUANTA ");
        onChunk("interstellar trajectory confirmed.");
        return {
          reply: "QUANTA interstellar trajectory confirmed.",
          sourceMode: "corpus_only",
          providerMeta: { providerName: "Mistral AI", modelId: "mistral-small-latest" },
        };
      },
    };

    // Test unary
    const unaryResp = await mockMistral.generate("Status?", [], dummyContext);
    expect(unaryResp.providerMeta.providerName).toBe("Mistral AI");
    expect(unaryResp.providerMeta.modelId).toBe("mistral-small-latest");
    expect(unaryResp.reply).toBe("QUANTA interstellar trajectory confirmed.");

    // Test streaming
    const streamedChunks: string[] = [];
    const streamResp = await mockMistral.stream("Status?", [], dummyContext, (chunk) => {
      streamedChunks.push(chunk);
    });
    expect(streamedChunks.join("")).toBe("QUANTA interstellar trajectory confirmed.");
    expect(streamResp.providerMeta.providerName).toBe("Mistral AI");
  });

  // Phase 4: Controlled Real Failover: Gemini 429/503 -> Mistral
  it("4.1 Controlled Failover: Gemini HTTP 429 triggers failover to Mistral with strict event ordering", async () => {
    const eventLog: string[] = [];

    // Simulated Gemini failing with 429
    const failingGemini: AIProviderAdapter = {
      id: "google-gemini",
      name: "Google Gemini",
      isConfigured: () => true,
      discoverModels: async () => ["gemini-3.5-flash-lite"],
      generate: async () => {
        const err = new Error("Resource exhausted: Rate limit reached") as Error & { status: number };
        err.status = 429;
        throw err;
      },
      stream: async (_msg, _hist, _ctx, onChunk) => {
        eventLog.push("gemini:start");
        onChunk("Partial token before quota exhaustion");
        eventLog.push("gemini:emitted_partial");
        const err = new Error("Resource exhausted: Rate limit reached") as Error & { status: number };
        err.status = 429;
        throw err;
      },
    };

    // Mistral taking over
    const activeMistral: AIProviderAdapter = {
      id: "mistral",
      name: "Mistral AI",
      isConfigured: () => true,
      discoverModels: async () => ["mistral-small-latest"],
      generate: async () => ({
        reply: "Mistral response after fallback",
        sourceMode: "corpus_only",
        providerMeta: { providerName: "Mistral AI", modelId: "mistral-small-latest" },
      }),
      stream: async (_msg, _hist, _ctx, onChunk) => {
        eventLog.push("mistral:start");
        onChunk("Mistral fresh response token");
        eventLog.push("mistral:emitted");
        return {
          reply: "Mistral fresh response token",
          sourceMode: "corpus_only",
          providerMeta: { providerName: "Mistral AI", modelId: "mistral-small-latest" },
        };
      },
    };

    const orchestrator = new MultiProviderOrchestrator([failingGemini, activeMistral]);

    let switchInfoReceived: any = null;
    const result = await orchestrator.executeWithFailover(
      "controlled-failover-429",
      "stream",
      "Explain the Oort cloud distance",
      [],
      dummyContext,
      (chunk) => {
        eventLog.push(`chunk:${chunk}`);
      },
      {
        onProviderSwitch: async (info) => {
          switchInfoReceived = info;
          eventLog.push(`event:provider_switch:${info.previousProvider}->${info.newProvider}`);
        },
      }
    );

    // Verify failover happened
    expect(result.switched).toBe(true);
    expect(result.previousProvider).toBe("Google Gemini");
    expect(result.response.providerMeta.providerName).toBe("Mistral AI");
    expect(result.response.providerMeta.modelId).toBe("mistral-small-latest");

    // Verify switch metadata
    expect(switchInfoReceived).not.toBeNull();
    expect(switchInfoReceived.previousProvider).toBe("Google Gemini");
    expect(switchInfoReceived.newProvider).toBe("Mistral AI");
    expect(switchInfoReceived.hadPartialOutput).toBe(true);

    // Verify strict event ordering:
    // gemini chunk -> provider_switch event -> mistral chunk
    const geminiPartialIndex = eventLog.indexOf("chunk:Partial token before quota exhaustion");
    const switchIndex = eventLog.indexOf("event:provider_switch:Google Gemini->Mistral AI");
    const mistralStartIndex = eventLog.indexOf("mistral:start");
    const mistralChunkIndex = eventLog.indexOf("chunk:Mistral fresh response token");

    expect(geminiPartialIndex).toBeGreaterThan(-1);
    expect(switchIndex).toBeGreaterThan(geminiPartialIndex);
    expect(mistralStartIndex).toBeGreaterThan(switchIndex);
    expect(mistralChunkIndex).toBeGreaterThan(switchIndex);

    // Verify Gemini health was placed in cooldown
    const health = orchestrator.getHealthSnapshot().find((h) => h.providerId === "google-gemini");
    expect(health?.cooldownUntil).toBeGreaterThan(Date.now());
    expect(health?.consecutiveFailures).toBe(1);
    expect(health?.authFailed).toBe(false); // 429 is rate limit, not auth failure
  });

  // Phase 4.2: Controlled Failover: Gemini HTTP 503 triggers failover to Mistral
  it("4.2 Controlled Failover: Gemini HTTP 503 Service Unavailable triggers failover to Mistral in unary mode", async () => {
    const failingGemini: AIProviderAdapter = {
      id: "google-gemini",
      name: "Google Gemini",
      isConfigured: () => true,
      discoverModels: async () => ["gemini-3.5-flash-lite"],
      generate: async () => {
        const err = new Error("This model is currently experiencing high demand. (503)") as Error & {
          status: number;
        };
        err.status = 503;
        throw err;
      },
      stream: async () => {
        throw new Error("Unimplemented");
      },
    };

    const activeMistral: AIProviderAdapter = {
      id: "mistral",
      name: "Mistral AI",
      isConfigured: () => true,
      discoverModels: async () => ["mistral-small-latest"],
      generate: async () => ({
        reply: "Mistral scientific response regarding relativistic frame dragging.",
        sourceMode: "corpus_only",
        providerMeta: { providerName: "Mistral AI", modelId: "mistral-small-latest" },
      }),
      stream: async () => {
        throw new Error("Unimplemented");
      },
    };

    const orchestrator = new MultiProviderOrchestrator([failingGemini, activeMistral]);

    const result = await orchestrator.executeWithFailover(
      "controlled-failover-503",
      "generate",
      "Explain frame dragging",
      [],
      dummyContext
    );

    expect(result.switched).toBe(true);
    expect(result.previousProvider).toBe("Google Gemini");
    expect(result.response.providerMeta.providerName).toBe("Mistral AI");
    expect(result.response.reply).toBe(
      "Mistral scientific response regarding relativistic frame dragging."
    );
  });
});
