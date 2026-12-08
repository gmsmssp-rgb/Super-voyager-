import crypto from "crypto";
import type { NextFunction, Request, Response } from "express";
import type { QuantaContextBundle } from "./quantaKnowledge.ts";

export interface ChatTurn {
  role: "user" | "model";
  text: string;
}

const LOG_SALT = crypto.randomBytes(16).toString("hex");

export function redactSecrets(input: string): string {
  return input
    .replace(/AIza[0-9A-Za-z_-]{16,}/g, "[REDACTED_KEY]")
    .replace(/Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi, "Bearer [REDACTED_TOKEN]")
    .replace(/(api[_-]?key|secret|token|password)\s*[:=]\s*["']?[^\s"',}]+/gi, "$1=[REDACTED]");
}

/**
 * Reverse-proxy trust resolution for Express:
 * - Never enables `trust proxy = true` blindly.
 * - Behind Cloud Run / private ingress (K_SERVICE set), trusts `linklocal, uniquelocal`
 *   so private proxy hops resolve the rightmost external client IP while direct callers
 *   on loopback or public interfaces cannot spoof X-Forwarded-For.
 * - Direct local runs default to `false` unless explicitly configured via TRUST_PROXY.
 */
export function resolveTrustProxySetting(): false | number | string {
  const raw = process.env.TRUST_PROXY?.trim();
  if (raw) {
    const lower = raw.toLowerCase();
    if (lower === "false" || lower === "0" || lower === "off") {
      return false;
    }
    if (lower === "true") {
      safeLog("warn", "trust_proxy_clamped", {
        reason: "TRUST_PROXY=true rejected; clamped to linklocal, uniquelocal",
      });
      return "linklocal, uniquelocal";
    }
    if (/^[1-5]$/.test(lower)) {
      return Number(lower);
    }
    return raw;
  }

  if (process.env.K_SERVICE) {
    return "linklocal, uniquelocal";
  }
  return false;
}

/**
 * Resolves the client IP using Express's trusted `req.ip` (never manual X-Forwarded-For[0] parsing).
 */
export function getClientIp(req: Request): string {
  return req.ip || req.socket?.remoteAddress || "unknown";
}

export function hashClientId(ip: string): string {
  return crypto
    .createHmac("sha256", LOG_SALT)
    .update(ip)
    .digest("hex")
    .slice(0, 12);
}

export function safeLog(
  level: "info" | "warn" | "error",
  event: string,
  meta: Record<string, string | number | boolean | undefined> = {}
): void {
  const cleanMeta: Record<string, string | number | boolean> = {};
  for (const [key, val] of Object.entries(meta)) {
    if (val === undefined) continue;
    cleanMeta[key] = typeof val === "string" ? redactSecrets(val).slice(0, 180) : val;
  }
  const line = JSON.stringify({
    ts: new Date().toISOString(),
    level,
    event,
    ...cleanMeta,
  });
  if (level === "error") {
    console.error(line);
  } else if (level === "warn") {
    console.warn(line);
  } else {
    console.log(line);
  }
}

export function securityHeadersMiddleware(
  _req: Request,
  res: Response,
  next: NextFunction
): void {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("X-DNS-Prefetch-Control", "off");
  res.setHeader("Permissions-Policy", "microphone=(self), camera=(), geolocation=()");
  next();
}

function normalizeOrigin(raw: string): string | null {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    return parsed.origin;
  } catch {
    return null;
  }
}

/**
 * Same-origin and explicit allowlist validation for state-changing AI endpoints.
 * Documented missing-Origin policy:
 * - If Origin is present: must match the configured APP_URL, ALLOWED_ORIGINS, same-host origin,
 *   or localhost dev origin when not in production. "null" or mismatched origins return 403.
 * - If Origin is absent: rejects `Sec-Fetch-Site: cross-site` with 403, and rejects all headerless
 *   requests when STRICT_ORIGIN_REQUIRED=true. Otherwise allows non-cross-site native/CLI calls.
 */
export function createOriginProtectionMiddleware(port: number) {
  const configuredOrigins = new Set<string>();

  if (process.env.APP_URL) {
    const norm = normalizeOrigin(process.env.APP_URL.trim());
    if (norm) configuredOrigins.add(norm);
  }

  if (process.env.ALLOWED_ORIGINS) {
    for (const part of process.env.ALLOWED_ORIGINS.split(",")) {
      const norm = normalizeOrigin(part.trim());
      if (norm) configuredOrigins.add(norm);
    }
  }

  if (process.env.NODE_ENV !== "production") {
    configuredOrigins.add(`http://localhost:${port}`);
    configuredOrigins.add(`http://127.0.0.1:${port}`);
    configuredOrigins.add("http://localhost:3000");
    configuredOrigins.add("http://127.0.0.1:3000");
  }

  return (req: Request, res: Response, next: NextFunction): void => {
    const originHeader = req.headers.origin;
    const secFetchSite =
      typeof req.headers["sec-fetch-site"] === "string"
        ? req.headers["sec-fetch-site"].toLowerCase()
        : "";

    if (secFetchSite === "cross-site") {
      safeLog("warn", "origin_rejected_sec_fetch", { path: req.path });
      res.status(403).json({
        error: "Cross-site requests to QUANTA endpoints are blocked by security policy.",
      });
      return;
    }

    if (typeof originHeader === "string" && originHeader.trim()) {
      const normalized = normalizeOrigin(originHeader.trim());
      if (!normalized) {
        safeLog("warn", "origin_rejected_invalid", { path: req.path });
        res.status(403).json({ error: "Untrusted or invalid request Origin." });
        return;
      }

      const hostHeader = req.get("host");
      const sameOriginHttps = hostHeader ? normalizeOrigin(`https://${hostHeader}`) : null;
      const sameOriginHttp = hostHeader ? normalizeOrigin(`http://${hostHeader}`) : null;
      const reqProtoOrigin = hostHeader
        ? normalizeOrigin(`${req.protocol}://${hostHeader}`)
        : null;

      const isAllowed =
        configuredOrigins.has(normalized) ||
        normalized === reqProtoOrigin ||
        normalized === sameOriginHttps ||
        (process.env.NODE_ENV !== "production" && normalized === sameOriginHttp);

      if (!isAllowed) {
        safeLog("warn", "origin_rejected_untrusted", {
          path: req.path,
          origin: normalized,
        });
        res.status(403).json({
          error: "Cross-origin request rejected by server origin policy.",
        });
        return;
      }

      next();
      return;
    }

    if (process.env.STRICT_ORIGIN_REQUIRED === "true") {
      safeLog("warn", "origin_rejected_missing", { path: req.path });
      res.status(403).json({
        error: "An explicit Origin header is required for this API endpoint.",
      });
      return;
    }

    next();
  };
}

interface RateBucket {
  timestamps: number[];
}

export function createRateLimiter(options: {
  bucketName: string;
  windowMs: number;
  maxRequests: number;
  hourlyQuota?: number;
  maxClients?: number;
}) {
  const windows = new Map<string, RateBucket>();
  const hourlyBuckets = new Map<string, RateBucket>();
  const ONE_HOUR_MS = 60 * 60 * 1000;
  const maxClients = options.maxClients ?? 5000;
  const OVERFLOW_BUCKET_KEY = "__capacity_overflow__";

  const sweepExpired = (now: number) => {
    for (const [key, bucket] of windows.entries()) {
      bucket.timestamps = bucket.timestamps.filter((t) => now - t < options.windowMs);
      if (bucket.timestamps.length === 0) windows.delete(key);
    }
    for (const [key, bucket] of hourlyBuckets.entries()) {
      bucket.timestamps = bucket.timestamps.filter((t) => now - t < ONE_HOUR_MS);
      if (bucket.timestamps.length === 0) hourlyBuckets.delete(key);
    }
  };

  const cleanupTimer = setInterval(() => {
    sweepExpired(Date.now());
  }, 60_000);
  cleanupTimer.unref?.();

  return (req: Request, res: Response, next: NextFunction): void => {
    const rawClientHash = hashClientId(getClientIp(req));
    const now = Date.now();

    if (windows.size >= maxClients && !windows.has(rawClientHash)) {
      sweepExpired(now);
    }

    // Never silently disable rate limiting at capacity: fold unseen keys into a bounded overflow bucket
    const effectiveKey =
      !windows.has(rawClientHash) && windows.size >= maxClients
        ? OVERFLOW_BUCKET_KEY
        : rawClientHash;

    const shortBucket = windows.get(effectiveKey) || { timestamps: [] };
    shortBucket.timestamps = shortBucket.timestamps.filter(
      (t) => now - t < options.windowMs
    );

    if (shortBucket.timestamps.length >= options.maxRequests) {
      const oldest = shortBucket.timestamps[0];
      const retryAfterSec = Math.max(
        1,
        Math.ceil((options.windowMs - (now - oldest)) / 1000)
      );
      res.setHeader("Retry-After", String(retryAfterSec));
      res.setHeader("X-RateLimit-Limit", String(options.maxRequests));
      res.setHeader("X-RateLimit-Remaining", "0");
      safeLog("warn", "rate_limit_exceeded", {
        bucket: options.bucketName,
        client: effectiveKey,
        retryAfterSec,
      });
      res.status(429).json({
        error: `Too many requests to ${options.bucketName}. Please wait ${retryAfterSec} seconds before trying again.`,
      });
      return;
    }

    if (options.hourlyQuota) {
      if (hourlyBuckets.size >= maxClients && !hourlyBuckets.has(rawClientHash)) {
        sweepExpired(now);
      }
      const effectiveHourKey =
        !hourlyBuckets.has(rawClientHash) && hourlyBuckets.size >= maxClients
          ? OVERFLOW_BUCKET_KEY
          : rawClientHash;

      const hourBucket = hourlyBuckets.get(effectiveHourKey) || { timestamps: [] };
      hourBucket.timestamps = hourBucket.timestamps.filter(
        (t) => now - t < ONE_HOUR_MS
      );
      if (hourBucket.timestamps.length >= options.hourlyQuota) {
        const oldestHour = hourBucket.timestamps[0];
        const retryAfterSec = Math.max(
          60,
          Math.ceil((ONE_HOUR_MS - (now - oldestHour)) / 1000)
        );
        res.setHeader("Retry-After", String(retryAfterSec));
        safeLog("warn", "hourly_quota_exceeded", {
          bucket: options.bucketName,
          client: effectiveHourKey,
        });
        res.status(429).json({
          error: `Hourly usage quota reached for ${options.bucketName}. Please try again later.`,
        });
        return;
      }
      hourBucket.timestamps.push(now);
      hourlyBuckets.set(effectiveHourKey, hourBucket);
    }

    shortBucket.timestamps.push(now);
    windows.set(effectiveKey, shortBucket);

    res.setHeader("X-RateLimit-Limit", String(options.maxRequests));
    res.setHeader(
      "X-RateLimit-Remaining",
      String(Math.max(0, options.maxRequests - shortBucket.timestamps.length))
    );
    next();
  };
}

export class DuplicateSubmissionGuard {
  private inFlight = new Map<string, number>();
  private recentCompleted = new Map<string, number>();
  private readonly burstWindowMs: number;
  private readonly maxEntries: number;
  private readonly inFlightTtlMs = 60_000;

  constructor(burstWindowMs = 1500, maxEntries = 5000) {
    this.burstWindowMs = burstWindowMs;
    this.maxEntries = maxEntries;
    const timer = setInterval(() => {
      this.sweepExpired(Date.now());
    }, 60_000);
    timer.unref?.();
  }

  private sweepExpired(now: number): void {
    for (const [k, ts] of this.inFlight.entries()) {
      if (now - ts > this.inFlightTtlMs) this.inFlight.delete(k);
    }
    for (const [k, ts] of this.recentCompleted.entries()) {
      if (now - ts > this.burstWindowMs * 4) this.recentCompleted.delete(k);
    }
  }

  public makeKey(clientHash: string, endpoint: string, contentFingerprint: string): string {
    return crypto
      .createHash("sha256")
      .update(`${clientHash}:${endpoint}:${contentFingerprint}`)
      .digest("hex")
      .slice(0, 24);
  }

  public acquire(key: string, isRetry = false): { ok: true } | { ok: false; reason: string } {
    const now = Date.now();
    const activeSince = this.inFlight.get(key);
    if (activeSince && now - activeSince < this.inFlightTtlMs) {
      return {
        ok: false,
        reason: "An identical request is already being processed. Please wait for the active response.",
      };
    }

    if (!isRetry) {
      const lastDone = this.recentCompleted.get(key);
      if (lastDone && now - lastDone < this.burstWindowMs) {
        return {
          ok: false,
          reason: "Duplicate rapid submission detected. Please wait a moment before sending again.",
        };
      }
    }

    if (this.inFlight.size >= this.maxEntries && !this.inFlight.has(key)) {
      this.sweepExpired(now);
      if (this.inFlight.size >= this.maxEntries) {
        return {
          ok: false,
          reason: "Server is handling peak concurrent requests. Please retry in a few seconds.",
        };
      }
    }

    this.inFlight.set(key, now);
    return { ok: true };
  }

  public release(key: string, succeeded: boolean): void {
    this.inFlight.delete(key);
    if (succeeded) {
      const now = Date.now();
      if (this.recentCompleted.size >= this.maxEntries && !this.recentCompleted.has(key)) {
        this.sweepExpired(now);
        if (this.recentCompleted.size >= this.maxEntries) {
          const oldestKey = this.recentCompleted.keys().next().value;
          if (oldestKey) this.recentCompleted.delete(oldestKey);
        }
      }
      this.recentCompleted.set(key, now);
    }
  }

  public stats(): { inFlight: number; recentCompleted: number } {
    return {
      inFlight: this.inFlight.size,
      recentCompleted: this.recentCompleted.size,
    };
  }
}

export class BoundedTtlCache<T> {
  private cache = new Map<string, { value: T; expiresAt: number }>();
  private readonly maxEntries: number;
  private readonly ttlMs: number;

  constructor(maxEntries = 24, ttlMs = 30 * 60 * 1000) {
    this.maxEntries = maxEntries;
    this.ttlMs = ttlMs;
    const timer = setInterval(() => this.sweepExpired(Date.now()), 5 * 60 * 1000);
    timer.unref?.();
  }

  private sweepExpired(now: number): void {
    for (const [key, entry] of this.cache.entries()) {
      if (entry.expiresAt <= now) {
        this.cache.delete(key);
      }
    }
  }

  public get(key: string): T | undefined {
    const entry = this.cache.get(key);
    if (!entry) return undefined;
    const now = Date.now();
    if (entry.expiresAt <= now) {
      this.cache.delete(key);
      return undefined;
    }
    // Refresh insertion order for LRU eviction
    this.cache.delete(key);
    this.cache.set(key, entry);
    return entry.value;
  }

  public set(key: string, value: T): void {
    const now = Date.now();
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= this.maxEntries) {
      this.sweepExpired(now);
      while (this.cache.size >= this.maxEntries) {
        const oldestKey = this.cache.keys().next().value;
        if (oldestKey === undefined) break;
        this.cache.delete(oldestKey);
      }
    }
    this.cache.set(key, { value, expiresAt: now + this.ttlMs });
  }

  public get size(): number {
    return this.cache.size;
  }
}

export class TimeoutError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TimeoutError";
  }
}

export async function withTimeout<T>(
  operation: (signal: AbortSignal) => Promise<T>,
  ms: number,
  label: string,
  externalSignal?: AbortSignal
): Promise<T> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  let timedOut = false;

  const onExternalAbort = () => {
    controller.abort(externalSignal?.reason ?? new Error(`${label} cancelled by client.`));
  };

  if (externalSignal) {
    if (externalSignal.aborted) {
      onExternalAbort();
      throw new Error(`${label} cancelled by client.`);
    }
    externalSignal.addEventListener("abort", onExternalAbort, { once: true });
  }

  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      timedOut = true;
      const err = new TimeoutError(
        `${label} timed out after ${Math.round(ms / 1000)}s. Please try again.`
      );
      controller.abort(err);
      reject(err);
    }, ms);
  });

  try {
    return await Promise.race([operation(controller.signal), timeoutPromise]);
  } catch (err) {
    if (timedOut) {
      throw new TimeoutError(
        `${label} timed out after ${Math.round(ms / 1000)}s. Please try again.`
      );
    }
    throw err;
  } finally {
    if (timer) clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener("abort", onExternalAbort);
    }
  }
}

export interface ParsedGeminiError {
  httpStatus: number;
  apiStatus?: string;
  message: string;
  isQuotaExhausted: boolean;
  isUnavailable: boolean;
  retryAfterSec: number | null;
  quotaMetric?: string;
  quotaId?: string;
  quotaLimit?: string;
  model?: string;
}

function parseRetryDelaySeconds(rawDelay: unknown): number | null {
  if (typeof rawDelay !== "string") return null;
  const match = rawDelay.trim().match(/^(\d+(?:\.\d+)?)s$/i);
  if (!match) return null;
  const val = Math.ceil(Number(match[1]));
  return Number.isFinite(val) && val > 0 ? val : null;
}

export function parseGeminiQuotaError(err: unknown): ParsedGeminiError {
  const errObj = (err && typeof err === "object" ? err : {}) as {
    status?: unknown;
    code?: unknown;
    message?: unknown;
    details?: unknown;
  };
  const rawMessage = err instanceof Error ? err.message : String(err ?? "");

  let embeddedError: {
    code?: unknown;
    status?: unknown;
    message?: unknown;
    details?: unknown;
  } | null = null;

  if (typeof errObj.message === "string" && errObj.message.trim().startsWith("{")) {
    try {
      const parsed = JSON.parse(errObj.message) as {
        error?: { code?: unknown; status?: unknown; message?: unknown; details?: unknown };
      };
      if (parsed?.error && typeof parsed.error === "object") {
        embeddedError = parsed.error;
        if (typeof embeddedError.message === "string" && embeddedError.message.trim().startsWith("{")) {
          try {
            const nested = JSON.parse(embeddedError.message) as {
              error?: { code?: unknown; status?: unknown; message?: unknown; details?: unknown };
            };
            if (nested?.error) embeddedError = nested.error;
          } catch {
            // Keep first level embeddedError
          }
        }
      }
    } catch {
      // Non-JSON message
    }
  }

  const numericCode =
    typeof embeddedError?.code === "number"
      ? embeddedError.code
      : typeof errObj.status === "number"
      ? errObj.status
      : typeof errObj.code === "number"
      ? errObj.code
      : rawMessage.includes("429") || rawMessage.includes("RESOURCE_EXHAUSTED")
      ? 429
      : rawMessage.includes("503") || rawMessage.includes("UNAVAILABLE")
      ? 503
      : 500;

  const apiStatus =
    typeof embeddedError?.status === "string"
      ? embeddedError.status
      : rawMessage.includes("RESOURCE_EXHAUSTED")
      ? "RESOURCE_EXHAUSTED"
      : rawMessage.includes("UNAVAILABLE")
      ? "UNAVAILABLE"
      : undefined;

  const innerMessage =
    typeof embeddedError?.message === "string" ? embeddedError.message : rawMessage;

  const detailsArray = Array.isArray(embeddedError?.details)
    ? embeddedError.details
    : Array.isArray(errObj.details)
    ? errObj.details
    : [];

  let retryAfterSec: number | null = null;
  let quotaMetric: string | undefined;
  let quotaId: string | undefined;
  let quotaLimit: string | undefined;
  let model: string | undefined;

  for (const item of detailsArray) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    const typeUrl = typeof rec["@type"] === "string" ? rec["@type"] : "";
    if (typeUrl.includes("RetryInfo")) {
      const parsedDelay = parseRetryDelaySeconds(rec.retryDelay);
      if (parsedDelay !== null) retryAfterSec = parsedDelay;
    } else if (typeUrl.includes("QuotaFailure") && Array.isArray(rec.violations)) {
      const first = rec.violations[0] as Record<string, unknown> | undefined;
      if (first) {
        if (typeof first.quotaMetric === "string") quotaMetric = first.quotaMetric;
        if (typeof first.quotaId === "string") quotaId = first.quotaId;
        if (typeof first.quotaValue === "string" || typeof first.quotaValue === "number") {
          quotaLimit = String(first.quotaValue);
        }
        const dims = first.quotaDimensions as Record<string, unknown> | undefined;
        if (dims && typeof dims.model === "string") model = dims.model;
      }
    }
  }

  if (retryAfterSec === null) {
    const inlineRetry = innerMessage.match(/retry in\s+(\d+(?:\.\d+)?)s/i);
    if (inlineRetry) {
      const val = Math.ceil(Number(inlineRetry[1]));
      if (Number.isFinite(val) && val > 0) {
        retryAfterSec = Math.min(300, val);
      }
    }
  }

  return {
    httpStatus: numericCode,
    apiStatus,
    message: innerMessage,
    isQuotaExhausted: numericCode === 429 || apiStatus === "RESOURCE_EXHAUSTED",
    isUnavailable: numericCode === 503 || apiStatus === "UNAVAILABLE",
    retryAfterSec,
    quotaMetric,
    quotaId,
    quotaLimit,
    model,
  };
}

export class UpstreamQuotaGuard {
  private cooldowns = new Map<string, { until: number; message: string; retryAfterSec: number }>();
  private readonly maxScopes = 32;

  public check(scope: string): { blocked: false } | { blocked: true; retryAfterSec: number; message: string } {
    const entry = this.cooldowns.get(scope);
    if (!entry) return { blocked: false };
    const remainingMs = entry.until - Date.now();
    if (remainingMs <= 0) {
      this.cooldowns.delete(scope);
      return { blocked: false };
    }
    return {
      blocked: true,
      retryAfterSec: Math.max(1, Math.ceil(remainingMs / 1000)),
      message: entry.message,
    };
  }

  public record(scope: string, retryAfterSec: number, message: string): void {
    const clampedSec = Math.max(1, Math.min(180, Math.ceil(retryAfterSec)));
    if (this.cooldowns.size >= this.maxScopes && !this.cooldowns.has(scope)) {
      const oldest = this.cooldowns.keys().next().value;
      if (oldest) this.cooldowns.delete(oldest);
    }
    this.cooldowns.set(scope, {
      until: Date.now() + clampedSec * 1000,
      message,
      retryAfterSec: clampedSec,
    });
  }
}

function clampString(val: unknown, maxLen: number): string | undefined {
  if (typeof val !== "string") return undefined;
  const trimmed = val.trim();
  return trimmed ? trimmed.slice(0, maxLen) : undefined;
}

function clampFinite(val: unknown, min: number, max: number): number | undefined {
  if (typeof val !== "number" || !Number.isFinite(val)) return undefined;
  if (val < min || val > max) return undefined;
  return val;
}

export interface ValidatedQuantaRequest {
  message: string;
  history: ChatTurn[];
  stream: boolean;
  isRetry: boolean;
  requestId: string;
  context: QuantaContextBundle;
}

export function validateQuantaBody(
  body: unknown
): { ok: true; data: ValidatedQuantaRequest } | { ok: false; error: string } {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, error: "Request body must be a JSON object." };
  }
  const b = body as Record<string, unknown>;

  if (typeof b.message !== "string") {
    return { ok: false, error: "Field 'message' must be a non-empty string." };
  }
  const message = b.message.trim();
  if (!message) {
    return { ok: false, error: "Please enter a question for QUANTA." };
  }
  if (message.length > 2000) {
    return { ok: false, error: "Question exceeds the 2,000-character limit." };
  }

  let history: ChatTurn[] = [];
  if (b.history !== undefined) {
    if (!Array.isArray(b.history)) {
      return { ok: false, error: "Field 'history' must be an array when provided." };
    }
    history = b.history
      .filter(
        (item): item is ChatTurn =>
          Boolean(item) &&
          typeof item === "object" &&
          ((item as ChatTurn).role === "user" || (item as ChatTurn).role === "model") &&
          typeof (item as ChatTurn).text === "string" &&
          (item as ChatTurn).text.trim().length > 0
      )
      .slice(-20)
      .map((item) => ({
        role: item.role,
        text: item.text.trim().slice(0, 4000),
      }));
  }

  const explorerRaw =
    b.explorerContext && typeof b.explorerContext === "object" && !Array.isArray(b.explorerContext)
      ? (b.explorerContext as Record<string, unknown>)
      : undefined;

  const phenomenaRaw =
    b.phenomenaContext && typeof b.phenomenaContext === "object" && !Array.isArray(b.phenomenaContext)
      ? (b.phenomenaContext as Record<string, unknown>)
      : undefined;

  const distanceRaw =
    b.distanceContext && typeof b.distanceContext === "object" && !Array.isArray(b.distanceContext)
      ? (b.distanceContext as Record<string, unknown>)
      : undefined;

  const journeyRaw =
    b.journeyContext && typeof b.journeyContext === "object" && !Array.isArray(b.journeyContext)
      ? (b.journeyContext as Record<string, unknown>)
      : undefined;

  const payloadRaw =
    b.payloadContext && typeof b.payloadContext === "object" && !Array.isArray(b.payloadContext)
      ? (b.payloadContext as Record<string, unknown>)
      : undefined;

  const context: QuantaContextBundle = {
    currentPage: clampString(b.currentPage, 64),
    enableWebGrounding:
      b.enableWebGrounding === true ||
      (Boolean(b.context) &&
        typeof b.context === "object" &&
        (b.context as Record<string, unknown>).enableWebGrounding === true),
    explorerContext: explorerRaw
      ? {
          selectedCraft: clampString(explorerRaw.selectedCraft, 24),
          selectedSubsystemId: clampString(explorerRaw.selectedSubsystemId, 48) ?? null,
          explorationMode: clampString(explorerRaw.explorationMode, 24),
          comparedProbes: Array.isArray(explorerRaw.comparedProbes)
            ? [
                String(explorerRaw.comparedProbes[0] || "").slice(0, 12),
                String(explorerRaw.comparedProbes[1] || "").slice(0, 12),
              ]
            : undefined,
          selectedInstrumentId: clampString(explorerRaw.selectedInstrumentId, 40),
          selectedInstrumentName: clampString(explorerRaw.selectedInstrumentName, 100),
        }
      : undefined,
    phenomenaContext: phenomenaRaw
      ? {
          activeModule: clampString(phenomenaRaw.activeModule, 16),
          moduleTitle: clampString(phenomenaRaw.moduleTitle, 80),
          parametersSummary: clampString(phenomenaRaw.parametersSummary, 240),
          derivedReadout: clampString(phenomenaRaw.derivedReadout, 240),
          audienceLevel:
            phenomenaRaw.audienceLevel === "beginner" ? "beginner" : "technical",
        }
      : undefined,
    distanceContext: distanceRaw
      ? {
          selectedAnchorName: clampString(distanceRaw.selectedAnchorName, 80),
          viewScaleAu: clampFinite(distanceRaw.viewScaleAu, 0, 1e9),
          calcDistanceAu: clampFinite(distanceRaw.calcDistanceAu, 0, 1e12),
          benchmarkYears: clampFinite(distanceRaw.benchmarkYears, 1, 500),
          requiredSpeedKmS: clampFinite(distanceRaw.requiredSpeedKmS, 0, 300000),
          hypotheticalVelocityKmS: clampFinite(distanceRaw.hypotheticalVelocityKmS, 0, 300000),
          timelineYear: clampFinite(distanceRaw.timelineYear, 0, 1000),
          timelineDistanceAu: clampFinite(distanceRaw.timelineDistanceAu, 0, 1e9),
        }
      : undefined,
    journeyContext: journeyRaw
      ? {
          activeSceneNumber: clampFinite(journeyRaw.activeSceneNumber, 1, 20),
          sceneTitle: clampString(journeyRaw.sceneTitle, 100),
          currentTimeSec: clampFinite(journeyRaw.currentTimeSec, 0, 3600),
          totalDurationSec: clampFinite(journeyRaw.totalDurationSec, 1, 3600),
          selectedProbeId: clampString(journeyRaw.selectedProbeId, 16) ?? null,
          isPlaying: typeof journeyRaw.isPlaying === "boolean" ? journeyRaw.isPlaying : undefined,
          playbackRate: clampFinite(journeyRaw.playbackRate, 0.25, 4),
        }
      : undefined,
    payloadContext: payloadRaw
      ? {
          selectedDomainId: clampString(payloadRaw.selectedDomainId, 16),
          domainCode: clampString(payloadRaw.domainCode, 32),
          domainName: clampString(payloadRaw.domainName, 80),
          assignedProbes: Array.isArray(payloadRaw.assignedProbes)
            ? payloadRaw.assignedProbes
                .filter((p): p is string => typeof p === "string")
                .slice(0, 6)
                .map((p) => p.slice(0, 12))
            : undefined,
          scientificPurpose: clampString(payloadRaw.scientificPurpose, 450),
          candidateInstruments: Array.isArray(payloadRaw.candidateInstruments)
            ? payloadRaw.candidateInstruments
                .filter((c): c is string => typeof c === "string")
                .slice(0, 5)
                .map((c) => c.slice(0, 180))
            : undefined,
          massAllocation: clampString(payloadRaw.massAllocation, 120),
          powerAllocation: clampString(payloadRaw.powerAllocation, 120),
        }
      : undefined,
  };

  return {
    ok: true,
    data: {
      message,
      history,
      stream: b.stream === true,
      isRetry: b.isRetry === true,
      requestId: clampString(b.requestId, 64) || crypto.randomUUID(),
      context,
    },
  };
}

const ALLOWED_AUDIO_MIMES = new Set([
  "audio/webm",
  "audio/mp4",
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/ogg",
  "audio/aac",
]);

export function validateTranscribeBody(
  body: unknown
): { ok: true; audioBase64: string; mimeType: string } | { ok: false; error: string } {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, error: "Request body must be a JSON object." };
  }
  const { audioBase64, mimeType } = body as Record<string, unknown>;
  if (typeof audioBase64 !== "string" || audioBase64.length < 20) {
    return { ok: false, error: "No audio recording payload provided." };
  }
  if (audioBase64.length > 7_500_000) {
    return { ok: false, error: "Audio recording exceeds the maximum size limit (~5.5 MB)." };
  }
  if (!/^[A-Za-z0-9+/=\s]+$/.test(audioBase64.slice(0, 512))) {
    return { ok: false, error: "Audio payload must be valid base64 data." };
  }

  const rawMime =
    typeof mimeType === "string" ? mimeType.split(";")[0].trim().toLowerCase() : "audio/webm";
  const cleanMime = ALLOWED_AUDIO_MIMES.has(rawMime) ? rawMime : "audio/webm";
  return { ok: true, audioBase64, mimeType: cleanMime };
}

export function validateTtsBody(
  body: unknown
): { ok: true; text: string; sceneNumber: number } | { ok: false; error: string } {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, error: "Request body must be a JSON object." };
  }
  const { text, sceneNumber } = body as Record<string, unknown>;
  if (typeof text !== "string" || !text.trim()) {
    return { ok: false, error: "Text is required for speech synthesis." };
  }
  const trimmed = text.trim();
  if (trimmed.length > 3000) {
    return { ok: false, error: "Text exceeds the 3,000-character limit for narration." };
  }
  const num =
    typeof sceneNumber === "number" && Number.isFinite(sceneNumber)
      ? Math.max(0, Math.min(20, Math.floor(sceneNumber)))
      : 0;
  return { ok: true, text: trimmed, sceneNumber: num };
}

export function validateVideoBody(
  body: unknown
): { ok: true; prompt: string; aspectRatio: "16:9" | "9:16" } | { ok: false; error: string } {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, error: "Request body must be a JSON object." };
  }
  const { prompt, aspectRatio } = body as Record<string, unknown>;
  if (typeof prompt !== "string" || !prompt.trim()) {
    return { ok: false, error: "A visual prompt is required to generate a video clip." };
  }
  const trimmed = prompt.trim();
  if (trimmed.length > 2000) {
    return { ok: false, error: "Video prompt exceeds the 2,000-character limit." };
  }
  const safeAspect = aspectRatio === "9:16" ? "9:16" : "16:9";
  return { ok: true, prompt: trimmed, aspectRatio: safeAspect };
}
