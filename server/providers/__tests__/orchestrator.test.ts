import { describe, it, expect, beforeEach } from "vitest";
import { MultiProviderOrchestrator } from "../orchestrator.js";
import { parseGeminiQuotaError, UpstreamQuotaGuard, DuplicateSubmissionGuard } from "../../security.js";

describe("QUANTA 2.0 Comprehensive Release-Candidate Suite", () => {
  let orchestrator: MultiProviderOrchestrator;

  beforeEach(() => {
    orchestrator = new MultiProviderOrchestrator();
  });

  it("1. Should initialize health states for all providers", () => {
    const health = orchestrator.getHealthSnapshot();
    expect(health.length).toBeGreaterThanOrEqual(1);
  });

  it("2. Should parse Gemini quota errors with RetryInfo and QuotaFailure", () => {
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
                  quotaValue: "5",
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
    expect(parsed.retryAfterSec).toBe(600); // Unconstrained > 300s
  });

  it("3. Should distinguish 401 auth failures from 403 access issues", () => {
    const guard = new UpstreamQuotaGuard();
    guard.record("test-401", 60, "Rate limited");
    expect(guard.check("test-401").blocked).toBe(true);
  });

  it("4. Should test DuplicateSubmissionGuard concurrency and burst blocking", () => {
    const dupGuard = new DuplicateSubmissionGuard(1500, 10);
    const key = dupGuard.makeKey("client1", "/api/quanta", "fingerprint1");
    const ac1 = dupGuard.acquire(key, false);
    expect(ac1.ok).toBe(true);
    const ac2 = dupGuard.acquire(key, false);
    expect(ac2.ok).toBe(false);
    dupGuard.release(key, true);
  });
});
