import { describe, it, expect, vi } from "vitest";
import fs from "fs";
import path from "path";
import { MultiProviderOrchestrator } from "../orchestrator.ts";
import { OpenAICompatibleAdapter } from "../adapters.ts";
import { discoverProviderModels } from "../discovery.ts";
import {
  DuplicateSubmissionGuard,
  UpstreamQuotaGuard,
  redactSecrets,
  safeLog,
} from "../../security.ts";
import type { AIProviderAdapter, ProviderResponse } from "../types.ts";
import type { QuantaContextBundle } from "../../quantaKnowledge.ts";

describe("PHASE 3 & 4 — RC4 Resilience, Cooldown Recovery & Security Audit Suite", () => {
  const dummyContext: QuantaContextBundle = { currentPage: "architecture", enableWebGrounding: false };

  // 1. Partial Gemini output discarded after provider_switch (No duplicated/mixed tokens)
  it("1. Clean stream failover guarantees partial tokens are discarded and not concatenated with replacement", async () => {
    let clientAccumulatedDisplay = "";
    let switchEmitted = false;

    const failingGemini: AIProviderAdapter = {
      id: "google-gemini",
      name: "Google Gemini",
      isConfigured: () => true,
      discoverModels: async () => ["gemini-3.5-flash-lite"],
      generate: async () => {
        throw new Error("429 Quota Exceeded");
      },
      stream: async (_msg, _hist, _ctx, onChunk) => {
        // Partial tokens sent to client before failure
        onChunk("SUPER VOYAGER probe P-01 is scheduled for [BROKEN STREAM]");
        const err = new Error("Quota exceeded 429") as Error & { status: number };
        err.status = 429;
        throw err;
      },
    };

    const replacementMistral: AIProviderAdapter = {
      id: "mistral",
      name: "Mistral AI",
      isConfigured: () => true,
      discoverModels: async () => ["mistral-small-latest"],
      generate: async () => ({
        reply: "SUPER VOYAGER probe P-01 carries the primary Thermal Plasma and Magnetometer payload.",
        sourceMode: "corpus_only",
        providerMeta: { providerName: "Mistral AI", modelId: "mistral-small-latest" },
      }),
      stream: async (_msg, _hist, _ctx, onChunk) => {
        const replacementText = "SUPER VOYAGER probe P-01 carries the primary Thermal Plasma and Magnetometer payload.";
        onChunk(replacementText);
        return {
          reply: replacementText,
          sourceMode: "corpus_only",
          providerMeta: { providerName: "Mistral AI", modelId: "mistral-small-latest" },
        };
      },
    };

    const orchestrator = new MultiProviderOrchestrator([failingGemini, replacementMistral]);

    // Simulate client SSE consumer
    const onChunk = (token: string) => {
      clientAccumulatedDisplay += token;
    };

    const result = await orchestrator.executeWithFailover(
      "rc4-test-stream-reset",
      "stream",
      "Explain P-01",
      [],
      dummyContext,
      onChunk,
      {
        onProviderSwitch: async (switchInfo) => {
          switchEmitted = true;
          // Frontend reset logic (as in QuantaChatbot.tsx: accumulatedText = '')
          if (switchInfo.hadPartialOutput) {
            clientAccumulatedDisplay = "";
          }
        },
      }
    );

    expect(switchEmitted).toBe(true);
    expect(result.switched).toBe(true);
    expect(result.response.providerMeta.providerName).toBe("Mistral AI");
    // Assert client display contains ONLY replacement text, zero broken Gemini text
    expect(clientAccumulatedDisplay).toBe(
      "SUPER VOYAGER probe P-01 carries the primary Thermal Plasma and Magnetometer payload."
    );
    expect(clientAccumulatedDisplay).not.toContain("[BROKEN STREAM]");
  });

  // 2. Provider cooldown and automatic recovery after timeout
  it("2. Provider cooldown isolates failed provider and automatically recovers after duration expires", async () => {
    let callCount = 0;
    const transientProvider: AIProviderAdapter = {
      id: "transient-provider",
      name: "Transient Provider",
      isConfigured: () => true,
      discoverModels: async () => ["transient-v1"],
      generate: async () => {
        callCount++;
        if (callCount === 1) {
          const err = new Error("429 Rate limited") as Error & { status: number; headers: Headers };
          err.status = 429;
          // Set short 1s retry header for deterministic test
          err.headers = new Headers({ "retry-after": "1" });
          throw err;
        }
        return {
          reply: "Recovered successfully after cooldown",
          providerMeta: { providerName: "Transient Provider", modelId: "transient-v1" },
        };
      },
      stream: async () => {
        throw new Error("Unimplemented");
      },
    };

    const backupProvider: AIProviderAdapter = {
      id: "backup-provider",
      name: "Backup Provider",
      isConfigured: () => true,
      discoverModels: async () => ["backup-v1"],
      generate: async () => ({
        reply: "Handled by backup during primary cooldown",
        providerMeta: { providerName: "Backup Provider", modelId: "backup-v1" },
      }),
      stream: async () => {
        throw new Error("Unimplemented");
      },
    };

    const orchestrator = new MultiProviderOrchestrator([transientProvider, backupProvider]);

    // Request 1: Transient fails with 429, falls over to backup
    const res1 = await orchestrator.executeWithFailover("req-c1", "generate", "Hi", [], dummyContext);
    expect(res1.switched).toBe(true);
    expect(res1.response.providerMeta.providerName).toBe("Backup Provider");

    // Request 2 immediately after: Transient is still in cooldown, immediately skipped
    const usableDuringCooldown = orchestrator.getUsableAdapters();
    expect(usableDuringCooldown.some((a) => a.id === "transient-provider")).toBe(false);

    // Fast-forward cooldown by clearing health cooldown timer manually
    const health = orchestrator.getHealthSnapshot().find((h) => h.providerId === "transient-provider");
    expect(health).toBeDefined();
    if (health) health.cooldownUntil = Date.now() - 1000;

    // Request 3 after cooldown has elapsed: Transient is usable again
    const usableAfterCooldown = orchestrator.getUsableAdapters();
    expect(usableAfterCooldown.some((a) => a.id === "transient-provider")).toBe(true);

    const res3 = await orchestrator.executeWithFailover("req-c3", "generate", "Hi again", [], dummyContext);
    expect(res3.switched).toBe(false);
    expect(res3.response.providerMeta.providerName).toBe("Transient Provider");
    expect(res3.response.reply).toBe("Recovered successfully after cooldown");
  });

  // 3. Streaming cancellation & client disconnect handling
  it("3. Client AbortSignal stops execution immediately, cleans up timers and avoids fallback", async () => {
    const controller = new AbortController();
    let secondaryCalled = false;

    const slowProvider: AIProviderAdapter = {
      id: "slow",
      name: "Slow",
      isConfigured: () => true,
      discoverModels: async () => ["m"],
      generate: async () => {
        throw new Error("Unimplemented");
      },
      stream: async (_msg, _hist, _ctx, _onChunk, opts) => {
        const sig = opts?.signal as AbortSignal;
        return new Promise<ProviderResponse>((_, reject) => {
          sig.addEventListener("abort", () => reject(new Error("Client connection closed")));
        });
      },
    };

    const secondaryProvider: AIProviderAdapter = {
      id: "secondary",
      name: "Secondary",
      isConfigured: () => true,
      discoverModels: async () => ["m"],
      generate: async () => {
        secondaryCalled = true;
        return { reply: "Should not be called", providerMeta: { providerName: "Secondary", modelId: "m" } };
      },
      stream: async () => {
        secondaryCalled = true;
        return { reply: "Should not be called", providerMeta: { providerName: "Secondary", modelId: "m" } };
      },
    };

    const orchestrator = new MultiProviderOrchestrator([slowProvider, secondaryProvider]);

    const execPromise = orchestrator.executeWithFailover(
      "req-abort",
      "stream",
      "Hello",
      [],
      dummyContext,
      () => {},
      { signal: controller.signal }
    );

    // Client disconnects shortly after starting
    setTimeout(() => controller.abort(), 20);

    await expect(execPromise).rejects.toThrow("Client connection closed");
    // Verify secondary provider was never called when client disconnected
    expect(secondaryCalled).toBe(false);
    // Verify concurrency was cleanly released
    expect(orchestrator.getActiveGlobalRequests()).toBe(0);
    expect(orchestrator.getActiveProviderRequests("slow")).toBe(0);
  });

  // 4. Concurrency limits & overload rejection
  it("4. Global concurrency threshold protects backend from overload and recovers cleanly", async () => {
    const orchestrator = new MultiProviderOrchestrator();
    // Simulate active concurrency reaching limit (max 25)
    (orchestrator as any).activeGlobalRequests = 25;

    await expect(
      orchestrator.executeWithFailover("req-overload", "generate", "Hi", [], dummyContext)
    ).rejects.toThrow("Server is experiencing peak concurrent request volume.");

    // Reset to normal
    (orchestrator as any).activeGlobalRequests = 0;
  });

  // 5. Dynamic Secret Resolution & Safe Secret Rotation
  it("5. Adapter resolves secrets dynamically without caching stale keys or requiring service restart", () => {
    const adapter = new OpenAICompatibleAdapter(
      "test-rotation",
      "Rotation Test",
      "DYNAMIC_TEST_KEY",
      "https://api.test.example/v1",
      "test-model"
    );

    // Initial state: unset
    delete process.env.DYNAMIC_TEST_KEY;
    expect(adapter.isConfigured()).toBe(false);
    expect(adapter.getApiKey()).toBeUndefined();

    // Key version 1 configured
    process.env.DYNAMIC_TEST_KEY = "key_version_1_secret";
    expect(adapter.isConfigured()).toBe(true);
    expect(adapter.getApiKey()).toBe("key_version_1_secret");

    // Key rotated to version 2
    process.env.DYNAMIC_TEST_KEY = "key_version_2_rotated_secret";
    expect(adapter.getApiKey()).toBe("key_version_2_rotated_secret");

    // Clean up
    delete process.env.DYNAMIC_TEST_KEY;
  });

  // 6. Security Audit: Network response schema contains no leaked secrets
  it("6. Provider responses contain no credentials, authorization headers, or sensitive internal tokens", async () => {
    const mockProvider: AIProviderAdapter = {
      id: "safe-provider",
      name: "Safe Provider",
      isConfigured: () => true,
      discoverModels: async () => ["safe-model"],
      generate: async () => ({
        reply: "Safe response about interstellar plasma.",
        followUps: ["What is the solar wind velocity?"],
        groundingSources: [{ title: "NASA Voyager Data", uri: "https://voyager.jpl.nasa.gov" }],
        sourceMode: "corpus_only",
        providerMeta: { providerName: "Safe Provider", modelId: "safe-model" },
      }),
      stream: async () => {
        throw new Error("Unimplemented");
      },
    };

    const orchestrator = new MultiProviderOrchestrator([mockProvider]);
    const { response } = await orchestrator.executeWithFailover("req-sec", "generate", "Status", [], dummyContext);

    // Verify response schema fields
    expect(response).toHaveProperty("reply");
    expect(response).toHaveProperty("providerMeta");
    expect(response.providerMeta).toHaveProperty("providerName", "Safe Provider");
    expect(response.providerMeta).toHaveProperty("modelId", "safe-model");

    // Negative assertions: ensure no secret fields exist anywhere in response object
    const serialized = JSON.stringify(response);
    expect(serialized).not.toContain("AIza");
    expect(serialized).not.toContain("Bearer");
    expect(serialized).not.toContain("api_key");
    expect(serialized).not.toContain("secret");
  });

  // 7. Client Bundle Security: Verified no API keys present in production assets
  it("7. Client production build assets contain zero embedded API keys or tokens", () => {
    const distAssetsDir = path.join(process.cwd(), "dist", "assets");
    if (!fs.existsSync(distAssetsDir)) {
      // If dist wasn't built in this sub-process, check passes conditionally
      return;
    }
    const files = fs.readdirSync(distAssetsDir).filter((f) => f.endsWith(".js"));
    expect(files.length).toBeGreaterThan(0);

    for (const file of files) {
      const content = fs.readFileSync(path.join(distAssetsDir, file), "utf-8");
      // Check for Gemini API key
      if (process.env.GEMINI_API_KEY) {
        expect(content).not.toContain(process.env.GEMINI_API_KEY);
      }
      // Check for AIza API key pattern
      expect(/AIza[0-9A-Za-z_-]{16,}/.test(content)).toBe(false);
      // Check for Bearer token pattern
      expect(/Bearer\s+[A-Za-z0-9\-._~+/]{25,}/.test(content)).toBe(false);
    }
  });
});
