import { safeLog } from "../security.ts";
import type {
  AIProviderAdapter,
  ChatTurn,
  ProviderHealthState,
  ProviderRequestOptions,
  ProviderResponse,
} from "./types.ts";
import { GeminiAdapter, OpenAICompatibleAdapter } from "./adapters.ts";

export class MultiProviderOrchestrator {
  private adapters: AIProviderAdapter[] = [];
  private health = new Map<string, ProviderHealthState>();
  private activeGlobalRequests = 0;
  private maxGlobalConcurrent = 25;
  private providerConcurrent = new Map<string, number>();
  private maxProviderConcurrent = 8;

  constructor(customAdapters?: AIProviderAdapter[]) {
    if (customAdapters && customAdapters.length > 0) {
      this.adapters = customAdapters;
    } else {
      this.adapters = [
        new GeminiAdapter(),
        new OpenAICompatibleAdapter(
          "sambanova-1",
          "SambaNova (Key 1)",
          "SAMBANOVA_API_KEY",
          "https://api.sambanova.ai/v1",
          "Meta-Llama-3.3-70B-Instruct",
          "key1"
        ),
        new OpenAICompatibleAdapter(
          "sambanova-2",
          "SambaNova (Key 2)",
          "SAMBANOVA_API_KEY_2",
          "https://api.sambanova.ai/v1",
          "Meta-Llama-3.3-70B-Instruct",
          "key2"
        ),
        new OpenAICompatibleAdapter(
          "mistral",
          "Mistral AI",
          "MISTRAL_API_KEY",
          "https://api.mistral.ai/v1",
          "mistral-small-latest"
        ),
        new OpenAICompatibleAdapter(
          "cohere",
          "Cohere",
          "COHERE_API_KEY",
          "https://api.cohere.com/v1",
          "command-a-03-2025"
        ),
        new OpenAICompatibleAdapter(
          "openrouter",
          "OpenRouter",
          "OPENROUTER_API_KEY",
          "https://openrouter.ai/api/v1",
          "meta-llama/llama-3.3-70b-instruct"
        ),
      ];
    }

    for (const ad of this.adapters) {
      this.health.set(ad.id, {
        providerId: ad.id,
        isAvailable: true,
        cooldownUntil: 0,
        retryAfterSec: null,
        consecutiveFailures: 0,
        authFailed: false,
      });
    }
  }

  public getUsableAdapters(): AIProviderAdapter[] {
    const now = Date.now();
    return this.adapters.filter((ad) => {
      if (!ad.isConfigured()) return false;
      const h = this.health.get(ad.id);
      if (!h || !h.isAvailable || h.authFailed) return false;
      if (h.cooldownUntil > now) return false;
      return true;
    });
  }

  public getHealthSnapshot(): ProviderHealthState[] {
    return Array.from(this.health.values());
  }

  public getActiveGlobalRequests(): number {
    return this.activeGlobalRequests;
  }

  public getActiveProviderRequests(providerId: string): number {
    return this.providerConcurrent.get(providerId) || 0;
  }

  private parseRetryAfterSeconds(errMessage: string, errHeaders?: Headers): number | null {
    if (errHeaders) {
      const h = errHeaders.get("retry-after");
      if (h) {
        const num = Number(h);
        if (Number.isFinite(num) && num > 0) return Math.ceil(num);
        const parsedDate = Date.parse(h);
        if (!isNaN(parsedDate)) {
          const diffSec = Math.ceil((parsedDate - Date.now()) / 1000);
          if (diffSec > 0) return diffSec;
        }
      }
    }
    const match = errMessage.match(/retry in\s+(\d+(?:\.\d+)?)s/i);
    if (match) {
      const val = Math.ceil(Number(match[1]));
      if (Number.isFinite(val) && val > 0) return val;
    }
    return null;
  }

  private recordFailure(providerId: string, status: number, message: string, headers?: Headers) {
    const h = this.health.get(providerId);
    if (!h) return;

    h.consecutiveFailures++;
    h.lastError = message;

    if (status === 401) {
      h.authFailed = true;
      h.isAvailable = false;
      safeLog("error", "provider_auth_failed_401", { provider: providerId });
      return;
    }

    if (status === 429 || status === 503 || status === 403) {
      const retrySec = this.parseRetryAfterSeconds(message, headers) ?? (status === 429 ? 45 : 10);
      h.cooldownUntil = Date.now() + retrySec * 1000;
      h.retryAfterSec = retrySec;
      safeLog("warn", "provider_cooldown_triggered", {
        provider: providerId,
        status,
        retrySec,
      });
    }
  }

  private recordSuccess(providerId: string) {
    const h = this.health.get(providerId);
    if (!h) return;
    h.consecutiveFailures = 0;
    h.cooldownUntil = 0;
    h.retryAfterSec = null;
  }

  /**
   * Executes AI generation or streaming with atomic provider switching,
   * fine-grained timeout protection (connect, first-token, idle, total),
   * reliable try/finally semaphore slot release, and structured diagnostics.
   */
  public async executeWithFailover(
    requestId: string,
    operationName: "generate" | "stream",
    message: string,
    history: ChatTurn[],
    context: any,
    onChunk?: (text: string) => void,
    options?: ProviderRequestOptions
  ): Promise<{ response: ProviderResponse; switched: boolean; previousProvider?: string }> {
    if (this.activeGlobalRequests >= this.maxGlobalConcurrent) {
      safeLog("warn", "global_concurrency_rejected", { requestId, active: this.activeGlobalRequests });
      throw new Error("Server is experiencing peak concurrent request volume. Please try again shortly.");
    }

    this.activeGlobalRequests++;
    try {
      const usable = this.getUsableAdapters();
      if (usable.length === 0) {
        throw new Error("All configured AI providers are currently rate-limited or unavailable. Please wait a moment.");
      }

      let primaryProviderName: string | undefined;
      let switched = false;
      let totalEmitted = 0;
      let lastFailureMessage: string | undefined;

      for (let i = 0; i < usable.length; i++) {
        const ad = usable[i];
        const curConc = this.providerConcurrent.get(ad.id) || 0;
        if (curConc >= this.maxProviderConcurrent) continue;

        if (i > 0) {
          switched = true;
        }

        const startTime = Date.now();
        this.providerConcurrent.set(ad.id, curConc + 1);

        const timeoutConfig = options?.timeoutConfig;
        const firstTokenMs = timeoutConfig?.firstTokenMs ?? 15000;
        const idleStreamMs = timeoutConfig?.idleStreamMs ?? 15000;
        const totalMs = timeoutConfig?.totalMs ?? 60000;

        const controller = new AbortController();
        const totalTimer = setTimeout(() => controller.abort(new Error(`Overall generation timeout after ${totalMs}ms`)), totalMs);

        let firstTokenReceived = false;
        let firstTokenTimer: ReturnType<typeof setTimeout> | undefined;
        let idleTimer: ReturnType<typeof setTimeout> | undefined;

        const resetIdleTimer = () => {
          if (idleTimer) clearTimeout(idleTimer);
          idleTimer = setTimeout(() => {
            controller.abort(new Error(`Stream idle timeout after ${idleStreamMs}ms without new tokens.`));
          }, idleStreamMs);
        };

        if (operationName === "stream") {
          firstTokenTimer = setTimeout(() => {
            if (!firstTokenReceived) {
              controller.abort(new Error(`First token timeout after ${firstTokenMs}ms.`));
            }
          }, firstTokenMs);
        }

        const userSignal = options?.signal;
        const abortListener = () => controller.abort(userSignal?.reason);
        if (userSignal) {
          if (userSignal.aborted) {
            controller.abort(userSignal.reason);
          } else {
            userSignal.addEventListener("abort", abortListener, { once: true });
          }
        }

        let emittedThisAttempt = 0;
        const trackingChunk = (chunkText: string) => {
          if (!firstTokenReceived) {
            firstTokenReceived = true;
            if (firstTokenTimer) clearTimeout(firstTokenTimer);
          }
          resetIdleTimer();
          emittedThisAttempt += chunkText.length;
          totalEmitted += chunkText.length;
          onChunk?.(chunkText);
        };

        try {
          let res: ProviderResponse;
          if (operationName === "stream" && onChunk) {
            res = await ad.stream(message, history, context, trackingChunk, {
              ...options,
              signal: controller.signal,
            });
          } else {
            res = await ad.generate(message, history, context, {
              ...options,
              signal: controller.signal,
            });
          }

          const latencyMs = Date.now() - startTime;
          this.recordSuccess(ad.id);

          // Structured diagnostics (excluding prompt, api keys, or headers)
          safeLog("info", "provider_request_success_diagnostics", {
            requestId,
            provider: ad.id,
            model: res.providerMeta.modelId,
            latencyMs,
            statusCode: 200,
            switched,
          });

          return { response: res, switched, previousProvider: primaryProviderName };
        } catch (err) {
          const latencyMs = Date.now() - startTime;
          const errObj = err as Error & { status?: number; headers?: Headers };
          const status = errObj.status || 500;
          const msg = errObj.message || String(err);
          const healthEntry = this.health.get(ad.id);
          const cooldownDuration = healthEntry?.retryAfterSec || 0;

          // If user aborted, do not failover to next provider or penalize provider health
          if (userSignal?.aborted) {
            safeLog("info", "provider_request_user_aborted", { requestId, provider: ad.id });
            throw err;
          }

          lastFailureMessage = msg;
          this.recordFailure(ad.id, status, msg, errObj.headers);
          primaryProviderName = ad.name;

          // Structured failure diagnostics
          safeLog("error", "provider_request_failure_diagnostics", {
            requestId,
            provider: ad.id,
            latencyMs,
            statusCode: status,
            fallbackReason: msg.slice(0, 120),
            cooldownDurationSec: cooldownDuration,
          });

          // If partial tokens were emitted or we are failing over to another provider,
          // invoke onProviderSwitch callback before the next provider begins streaming
          const nextProvider = usable[i + 1];
          if (nextProvider && options?.onProviderSwitch) {
            try {
              const discoveredNextModels = await nextProvider.discoverModels().catch(() => []);
              await options.onProviderSwitch({
                previousProvider: ad.name,
                newProvider: nextProvider.name,
                modelId: discoveredNextModels[0] || "fallback",
                reason: msg.slice(0, 100),
                hadPartialOutput: emittedThisAttempt > 0,
              });
            } catch (switchErr) {
              safeLog("warn", "provider_switch_callback_failed", { error: String(switchErr) });
            }
          }
        } finally {
          if (firstTokenTimer) clearTimeout(firstTokenTimer);
          if (idleTimer) clearTimeout(idleTimer);
          clearTimeout(totalTimer);
          if (userSignal) {
            userSignal.removeEventListener("abort", abortListener);
          }
          // Guaranteed provider concurrency slot release in every exit path
          const c = this.providerConcurrent.get(ad.id) || 1;
          this.providerConcurrent.set(ad.id, Math.max(0, c - 1));
        }
      }

      throw new Error(
        lastFailureMessage
          ? `All attempted AI providers failed to generate a response: ${lastFailureMessage}`
          : "All attempted AI providers failed to generate a response."
      );
    } finally {
      this.activeGlobalRequests = Math.max(0, this.activeGlobalRequests - 1);
    }
  }
}

export const globalOrchestrator = new MultiProviderOrchestrator();
