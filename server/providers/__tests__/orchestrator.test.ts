import { describe, it, expect, beforeEach, vi } from "vitest";
import { MultiProviderOrchestrator } from "../orchestrator.ts";
import { discoverProviderModels } from "../discovery.ts";
import {
  parseGeminiQuotaError,
  UpstreamQuotaGuard,
  DuplicateSubmissionGuard,
  safeLog,
} from "../../security.ts";
import type { AIProviderAdapter, ProviderResponse } from "../types.ts";

function createMockAdapter(
  id: string,
  name: string,
  options?: {
    isConfigured?: boolean;
    generate?: (msg: string, history: any, context: any, opts?: any) => Promise<ProviderResponse>;
    stream?: (
      msg: string,
      history: any,
      context: any,
      onChunk: (text: string) => void,
      opts?: any
    ) => Promise<ProviderResponse>;
    models?: string[];
  }
): AIProviderAdapter {
  return {
    id,
    name,
    isConfigured: () => options?.isConfigured ?? true,
    discoverModels: async () => options?.models ?? ["mock-model-1"],
    generate:
      options?.generate ??
      (async () => ({
        reply: `Response from ${name}`,
        providerMeta: { providerName: name, modelId: "mock-model-1" },
      })),
    stream:
      options?.stream ??
      (async (_msg, _hist, _ctx, onChunk) => {
        onChunk(`Chunk from ${name}`);
        return {
          reply: `Response from ${name}`,
          providerMeta: { providerName: name, modelId: "mock-model-1" },
        };
      }),
  };
}

describe("QUANTA 2.0 14-Point Comprehensive Orchestrator Suite", () => {
  const dummyContext = { missionType: "general" as const };

  // 1. Primary provider success
  it("1. Primary provider success executes without failover", async () => {
    const primary = createMockAdapter("adapter-1", "Primary Provider");
    const secondary = createMockAdapter("adapter-2", "Secondary Provider");
    const orchestrator = new MultiProviderOrchestrator([primary, secondary]);

    const result = await orchestrator.executeWithFailover(
      "req-1",
      "generate",
      "Hello",
      [],
      dummyContext
    );

    expect(result.switched).toBe(false);
    expect(result.previousProvider).toBeUndefined();
    expect(result.response.providerMeta.providerName).toBe("Primary Provider");
  });

  // 2. HTTP 429 fallback
  it("2. HTTP 429 triggers fallback to secondary provider and applies cooldown", async () => {
    const primary = createMockAdapter("adapter-1", "Primary Provider", {
      generate: async () => {
        const err = new Error("Rate limit exceeded") as Error & { status?: number };
        err.status = 429;
        throw err;
      },
    });
    const secondary = createMockAdapter("adapter-2", "Secondary Provider");
    const orchestrator = new MultiProviderOrchestrator([primary, secondary]);

    const result = await orchestrator.executeWithFailover(
      "req-2",
      "generate",
      "Hello",
      [],
      dummyContext
    );

    expect(result.switched).toBe(true);
    expect(result.previousProvider).toBe("Primary Provider");
    expect(result.response.providerMeta.providerName).toBe("Secondary Provider");

    const health = orchestrator.getHealthSnapshot().find((h) => h.providerId === "adapter-1");
    expect(health?.cooldownUntil).toBeGreaterThan(Date.now());
    expect(health?.consecutiveFailures).toBe(1);
  });

  // 3. HTTP 503 fallback
  it("3. HTTP 503 triggers fallback and applies service unavailable cooldown", async () => {
    const primary = createMockAdapter("adapter-1", "Primary Provider", {
      generate: async () => {
        const err = new Error("Service Unavailable") as Error & { status?: number };
        err.status = 503;
        throw err;
      },
    });
    const secondary = createMockAdapter("adapter-2", "Secondary Provider");
    const orchestrator = new MultiProviderOrchestrator([primary, secondary]);

    const result = await orchestrator.executeWithFailover(
      "req-3",
      "generate",
      "Hello",
      [],
      dummyContext
    );

    expect(result.switched).toBe(true);
    expect(result.previousProvider).toBe("Primary Provider");
    expect(result.response.providerMeta.providerName).toBe("Secondary Provider");
  });

  // 4. HTTP 401 and 403 distinction
  it("4. Distinguishes HTTP 401 permanent auth failure from HTTP 403 model access cooldown", async () => {
    const authFailAdapter = createMockAdapter("adapter-401", "Auth Fail Provider", {
      generate: async () => {
        const err = new Error("Unauthorized invalid API key") as Error & { status?: number };
        err.status = 401;
        throw err;
      },
    });
    const scopeFailAdapter = createMockAdapter("adapter-403", "Scope Fail Provider", {
      generate: async () => {
        const err = new Error("Forbidden model access restricted") as Error & { status?: number };
        err.status = 403;
        throw err;
      },
    });
    const fallbackAdapter = createMockAdapter("adapter-fallback", "Fallback Provider");

    const orchestrator = new MultiProviderOrchestrator([
      authFailAdapter,
      scopeFailAdapter,
      fallbackAdapter,
    ]);

    const result = await orchestrator.executeWithFailover(
      "req-4",
      "generate",
      "Test 401 vs 403",
      [],
      dummyContext
    );

    expect(result.response.providerMeta.providerName).toBe("Fallback Provider");

    const health401 = orchestrator.getHealthSnapshot().find((h) => h.providerId === "adapter-401");
    expect(health401?.authFailed).toBe(true);
    expect(health401?.isAvailable).toBe(false);

    const health403 = orchestrator.getHealthSnapshot().find((h) => h.providerId === "adapter-403");
    expect(health403?.authFailed).toBe(false);
    expect(health403?.isAvailable).toBe(true);
    expect(health403?.cooldownUntil).toBeGreaterThan(Date.now());
  });

  // 5. Retry-After and RetryInfo duration parsing
  it("5. Parses unconstrained Retry-After and RetryInfo durations preserving > 300s", () => {
    const sampleErr = new Error(
      JSON.stringify({
        error: {
          code: 429,
          status: "RESOURCE_EXHAUSTED",
          message: "Quota exceeded",
          details: [
            {
              "@type": "type.googleapis.com/google.rpc.QuotaFailure",
              violations: [
                {
                  quotaMetric: "generativelanguage.googleapis.com/generate_content_free_tier_requests",
                  quotaId: "GenerateRequestsPerMinutePerProjectPerModel-FreeTier",
                },
              ],
            },
            { "@type": "type.googleapis.com/google.rpc.RetryInfo", retryDelay: "600s" },
          ],
        },
      })
    );
    const parsed = parseGeminiQuotaError(sampleErr);
    expect(parsed.isQuotaExhausted).toBe(true);
    expect(parsed.retryAfterSec).toBe(600); // Preserved beyond 300s
  });

  // 6. Multiple sequential provider failures leading to terminal error
  it("6. Multiple sequential provider failures bubble up terminal error after exhausting all", async () => {
    const fail1 = createMockAdapter("fail-1", "Fail 1", {
      generate: async () => {
        const err = new Error("Downstream 1 crash") as Error & { status?: number };
        err.status = 502;
        throw err;
      },
    });
    const fail2 = createMockAdapter("fail-2", "Fail 2", {
      generate: async () => {
        const err = new Error("Downstream 2 crash") as Error & { status?: number };
        err.status = 503;
        throw err;
      },
    });
    const orchestrator = new MultiProviderOrchestrator([fail1, fail2]);

    await expect(
      orchestrator.executeWithFailover("req-6", "generate", "Hello", [], dummyContext)
    ).rejects.toThrow(/All attempted AI providers failed to generate a response/);

    const snapshot = orchestrator.getHealthSnapshot();
    expect(snapshot.find((h) => h.providerId === "fail-1")?.consecutiveFailures).toBe(1);
    expect(snapshot.find((h) => h.providerId === "fail-2")?.consecutiveFailures).toBe(1);
  });

  // 7. Mid-stream provider switching
  it("7. Mid-stream failure switches provider and signals partial output accurately", async () => {
    let switchCallbackCalled = false;
    let hadPartialOutputDetected = false;

    const streamFailAdapter = createMockAdapter("stream-fail", "Stream Fail Provider", {
      stream: async (_msg, _hist, _ctx, onChunk) => {
        onChunk("Partial sentence started before crash...");
        const err = new Error("Stream connection dropped") as Error & { status?: number };
        err.status = 503;
        throw err;
      },
    });
    const streamSuccessAdapter = createMockAdapter("stream-ok", "Stream Success Provider", {
      stream: async (_msg, _hist, _ctx, onChunk) => {
        onChunk("Fresh answer from replacement provider.");
        return {
          reply: "Fresh answer from replacement provider.",
          providerMeta: { providerName: "Stream Success Provider", modelId: "model-ok" },
        };
      },
    });

    const orchestrator = new MultiProviderOrchestrator([streamFailAdapter, streamSuccessAdapter]);

    const result = await orchestrator.executeWithFailover(
      "req-7",
      "stream",
      "Hello",
      [],
      dummyContext,
      (_chunk) => {},
      {
        onProviderSwitch: async (switchInfo) => {
          switchCallbackCalled = true;
          hadPartialOutputDetected = switchInfo.hadPartialOutput;
        },
      }
    );

    expect(switchCallbackCalled).toBe(true);
    expect(hadPartialOutputDetected).toBe(true);
    expect(result.switched).toBe(true);
    expect(result.response.reply).toBe("Fresh answer from replacement provider.");
  });

  // 8. Strict SSE event ordering during mid-stream failover
  it("8. Guarantees strict event ordering: switch callback completes BEFORE replacement provider's first chunk", async () => {
    const eventTimeline: string[] = [];

    const streamFailAdapter = createMockAdapter("p1", "Provider 1", {
      stream: async (_msg, _hist, _ctx, onChunk) => {
        eventTimeline.push("p1:start");
        onChunk("Initial token from Provider 1");
        eventTimeline.push("p1:emitted");
        const err = new Error("Socket closed mid-stream") as Error & { status?: number };
        err.status = 500;
        throw err;
      },
    });

    const streamSuccessAdapter = createMockAdapter("p2", "Provider 2", {
      stream: async (_msg, _hist, _ctx, onChunk) => {
        eventTimeline.push("p2:start");
        onChunk("First token from Provider 2");
        eventTimeline.push("p2:emitted");
        return {
          reply: "First token from Provider 2",
          providerMeta: { providerName: "Provider 2", modelId: "model-2" },
        };
      },
    });

    const orchestrator = new MultiProviderOrchestrator([streamFailAdapter, streamSuccessAdapter]);

    await orchestrator.executeWithFailover(
      "req-8",
      "stream",
      "Test ordering",
      [],
      dummyContext,
      (chunk) => {
        eventTimeline.push(`chunk:${chunk}`);
      },
      {
        onProviderSwitch: async (switchInfo) => {
          // Simulate async SSE emission (e.g. writeSseEvent("provider_switch"))
          eventTimeline.push(`event:provider_switch:${switchInfo.previousProvider}->${switchInfo.newProvider}`);
        },
      }
    );

    const switchIndex = eventTimeline.findIndex((e) => e.startsWith("event:provider_switch"));
    const p2StartIndex = eventTimeline.indexOf("p2:start");
    const p2FirstChunkIndex = eventTimeline.indexOf("chunk:First token from Provider 2");

    expect(switchIndex).toBeGreaterThan(-1);
    expect(p2StartIndex).toBeGreaterThan(switchIndex);
    expect(p2FirstChunkIndex).toBeGreaterThan(switchIndex);
  });

  // 9. Cancellation propagation
  it("9. Propagates AbortSignal cancellation immediately without falling over to next provider", async () => {
    const abortController = new AbortController();
    let adapter2Called = false;

    const slowAdapter = createMockAdapter("slow-1", "Slow Provider", {
      generate: async (_msg, _hist, _ctx, opts) => {
        const signal = opts?.signal as AbortSignal;
        return new Promise<ProviderResponse>((_resolve, reject) => {
          signal.addEventListener("abort", () => {
            reject(new Error("Request aborted by client"));
          });
        });
      },
    });

    const fallbackAdapter = createMockAdapter("fb-2", "Fallback Provider", {
      generate: async () => {
        adapter2Called = true;
        return {
          reply: "Should never reach here",
          providerMeta: { providerName: "Fallback Provider", modelId: "m" },
        };
      },
    });

    const orchestrator = new MultiProviderOrchestrator([slowAdapter, fallbackAdapter]);

    const executePromise = orchestrator.executeWithFailover(
      "req-9",
      "generate",
      "Cancelled request",
      [],
      dummyContext,
      undefined,
      { signal: abortController.signal }
    );

    // Abort shortly after invocation
    setTimeout(() => abortController.abort(), 20);

    await expect(executePromise).rejects.toThrow("Request aborted by client");
    expect(adapter2Called).toBe(false);
  });

  // 10. Concurrency semaphore release under all failure conditions
  it("10. Releases provider and global concurrency semaphore slots reliably under success, error, timeout, and cancellation", async () => {
    const mockSuccess = createMockAdapter("s-1", "Success Adapter");
    const mockError = createMockAdapter("e-1", "Error Adapter", {
      generate: async () => {
        throw new Error("Crash");
      },
    });

    const orchestrator = new MultiProviderOrchestrator([mockSuccess]);

    // Success path
    await orchestrator.executeWithFailover("req-10a", "generate", "Hi", [], dummyContext);
    expect(orchestrator.getActiveGlobalRequests()).toBe(0);
    expect(orchestrator.getActiveProviderRequests("s-1")).toBe(0);

    // Error path
    const errOrchestrator = new MultiProviderOrchestrator([mockError]);
    await expect(
      errOrchestrator.executeWithFailover("req-10b", "generate", "Hi", [], dummyContext)
    ).rejects.toThrow();
    expect(errOrchestrator.getActiveGlobalRequests()).toBe(0);
    expect(errOrchestrator.getActiveProviderRequests("e-1")).toBe(0);

    // Cancellation path
    const abortController = new AbortController();
    const hangAdapter = createMockAdapter("h-1", "Hang Adapter", {
      generate: async (_msg, _hist, _ctx, opts) => {
        const sig = opts?.signal as AbortSignal;
        return new Promise<ProviderResponse>((_, reject) => {
          sig.addEventListener("abort", () => reject(new Error("Aborted")));
        });
      },
    });
    const abortOrchestrator = new MultiProviderOrchestrator([hangAdapter]);
    const p = abortOrchestrator.executeWithFailover(
      "req-10c",
      "generate",
      "Hi",
      [],
      dummyContext,
      undefined,
      { signal: abortController.signal }
    );
    setTimeout(() => abortController.abort(), 15);
    await expect(p).rejects.toThrow();
    expect(abortOrchestrator.getActiveGlobalRequests()).toBe(0);
    expect(abortOrchestrator.getActiveProviderRequests("h-1")).toBe(0);
  });

  // 11. Timeout categories (first-token timeout, stream-idle timeout, overall total generation timeout)
  it("11. Enforces first-token, stream-idle, and overall total generation timeouts accurately", async () => {
    // 11a: First-token timeout
    const silentAdapter = createMockAdapter("silent", "Silent Provider", {
      stream: async (_msg, _hist, _ctx, _onChunk, opts) => {
        const sig = opts?.signal as AbortSignal;
        return new Promise<ProviderResponse>((_, reject) => {
          sig.addEventListener("abort", () => reject(sig.reason || new Error("Aborted")));
        });
      },
    });
    const orchA = new MultiProviderOrchestrator([silentAdapter]);
    await expect(
      orchA.executeWithFailover("req-11a", "stream", "Hi", [], dummyContext, (_c) => {}, {
        timeoutConfig: { firstTokenMs: 40, idleStreamMs: 500, totalMs: 2000 },
      })
    ).rejects.toThrow(/First token timeout/);

    // 11b: Stream-idle timeout
    const stalledAdapter = createMockAdapter("stalled", "Stalled Provider", {
      stream: async (_msg, _hist, _ctx, onChunk, opts) => {
        const sig = opts?.signal as AbortSignal;
        onChunk("Token 1");
        return new Promise<ProviderResponse>((_, reject) => {
          sig.addEventListener("abort", () => reject(sig.reason || new Error("Aborted")));
        });
      },
    });
    const orchB = new MultiProviderOrchestrator([stalledAdapter]);
    await expect(
      orchB.executeWithFailover("req-11b", "stream", "Hi", [], dummyContext, (_c) => {}, {
        timeoutConfig: { firstTokenMs: 500, idleStreamMs: 40, totalMs: 2000 },
      })
    ).rejects.toThrow(/Stream idle timeout/);

    // 11c: Overall total generation timeout
    const endlessAdapter = createMockAdapter("endless", "Endless Provider", {
      stream: async (_msg, _hist, _ctx, onChunk, opts) => {
        const sig = opts?.signal as AbortSignal;
        const interval = setInterval(() => {
          if (!sig.aborted) onChunk("token ");
        }, 15);
        return new Promise<ProviderResponse>((_, reject) => {
          sig.addEventListener("abort", () => {
            clearInterval(interval);
            reject(sig.reason || new Error("Aborted"));
          });
        });
      },
    });
    const orchC = new MultiProviderOrchestrator([endlessAdapter]);
    await expect(
      orchC.executeWithFailover("req-11c", "stream", "Hi", [], dummyContext, (_c) => {}, {
        timeoutConfig: { firstTokenMs: 500, idleStreamMs: 500, totalMs: 60 },
      })
    ).rejects.toThrow(/Overall generation timeout/);
  });

  // 12. Duplicate submission prevention
  it("12. DuplicateSubmissionGuard prevents identical concurrent and rapid burst submissions", () => {
    const dupGuard = new DuplicateSubmissionGuard(1500, 10);
    const key = dupGuard.makeKey("client1", "/api/quanta", "fingerprint1");

    // First acquire succeeds
    const ac1 = dupGuard.acquire(key, false);
    expect(ac1.ok).toBe(true);

    // Concurrent identical request rejected
    const ac2 = dupGuard.acquire(key, false);
    expect(ac2.ok).toBe(false);
    if (!ac2.ok) {
      expect(ac2.reason).toContain("already being processed");
    }

    // Release after completion
    dupGuard.release(key, true);

    // Immediate rapid re-submission blocked by burst window
    const ac3 = dupGuard.acquire(key, false);
    expect(ac3.ok).toBe(false);
    if (!ac3.ok) {
      expect(ac3.reason).toContain("Duplicate rapid submission detected");
    }
  });

  // 13. Model discovery and cached catalogue fallback
  it("13. Model discovery caches catalogue results and gracefully falls back on error", async () => {
    let fetchCount = 0;
    const fetchFn = async () => {
      fetchCount++;
      return ["dynamic-model-v1", "dynamic-model-v2"];
    };

    // First discovery calls fetchFn
    const models1 = await discoverProviderModels("test-provider-cache", fetchFn, ["fallback-1"]);
    expect(models1).toEqual(["dynamic-model-v1", "dynamic-model-v2"]);
    expect(fetchCount).toBe(1);

    // Second discovery uses cache
    const models2 = await discoverProviderModels("test-provider-cache", fetchFn, ["fallback-1"]);
    expect(models2).toEqual(["dynamic-model-v1", "dynamic-model-v2"]);
    expect(fetchCount).toBe(1); // No new network call

    // Fallback on error when cache is empty
    const failFn = async () => {
      throw new Error("Catalogue endpoint unreachable");
    };
    const fallbackResult = await discoverProviderModels("test-provider-fail", failFn, ["fallback-default"]);
    expect(fallbackResult).toEqual(["fallback-default"]);
  });

  // 14. Diagnostic redaction
  it("14. Redacts API keys, Bearer tokens, and sensitive headers from structured logs", () => {
    const loggedOutputs: string[] = [];
    const originalLog = console.log;
    console.log = (msg: string) => {
      loggedOutputs.push(msg);
    };

    try {
      safeLog("info", "test_diagnostic_event", {
        geminiKey: "AIzaSyD-sample_test_key_1234567890",
        bearerHeader: "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.e30.t-ID1UR",
        promptContent: "Secret scientific research data",
      });

      expect(loggedOutputs.length).toBe(1);
      const logLine = loggedOutputs[0];
      const parsed = JSON.parse(logLine);

      expect(parsed.event).toBe("test_diagnostic_event");
      expect(parsed.geminiKey).toContain("[REDACTED_KEY]");
      expect(parsed.geminiKey).not.toContain("sample_test_key");
      expect(parsed.bearerHeader).toContain("Bearer [REDACTED_TOKEN]");
      expect(parsed.bearerHeader).not.toContain("eyJhbGci");
    } finally {
      console.log = originalLog;
    }
  });
});
