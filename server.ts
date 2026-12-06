import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { buildQuantaSystemInstruction } from "./server/quantaKnowledge.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

interface ChatTurn {
  role: "user" | "model";
  text: string;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured. Please add your key in Settings > Secrets."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function getGeminiBetaClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured. Please add your key in Settings > Secrets."
    );
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: "v1beta",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function formatGeminiError(
  err: unknown,
  serviceLabel = "QUANTA"
): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes("GEMINI_API_KEY")) {
    return { status: 500, message: raw };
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
  if (raw.includes("429") || raw.includes("RESOURCE_EXHAUSTED")) {
    return {
      status: 429,
      message: `${serviceLabel} is experiencing high request volume (rate limit reached). Please wait a moment and try again.`,
    };
  }
  if (raw.includes("503") || raw.includes("UNAVAILABLE")) {
    return {
      status: 503,
      message: `${serviceLabel}: The Gemini model is temporarily experiencing high demand. Please retry in a few seconds.`,
    };
  }
  const safeSnippet = raw.replace(/AIza[0-9A-Za-z_-]{20,}/g, "[REDACTED]").slice(0, 240);
  return {
    status: 500,
    message: safeSnippet
      ? `${serviceLabel} encountered an error: ${safeSnippet}`
      : `${serviceLabel} encountered a temporary issue. Please try again.`,
  };
}

function isTransientError(err: unknown): boolean {
  const raw = err instanceof Error ? err.message : String(err);
  return (
    raw.includes("503") ||
    raw.includes("UNAVAILABLE") ||
    raw.includes("ETIMEDOUT") ||
    raw.includes("ECONNRESET")
  );
}

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const ttsAudioCache = new Map<string, { audioBase64: string; mimeType: string }>();

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "15mb" }));

  app.post("/api/quanta", async (req, res) => {
    try {
      const {
        message,
        history,
        currentPage,
        explorerContext,
        phenomenaContext,
        distanceContext,
        journeyContext,
      } = req.body || {};
      if (typeof message !== "string" || !message.trim()) {
        res.status(400).json({ error: "Please enter a question for QUANTA." });
        return;
      }

      const trimmedMessage = message.trim().slice(0, 2000);
      const safeHistory: ChatTurn[] = Array.isArray(history)
        ? history
            .filter(
              (item): item is ChatTurn =>
                item &&
                (item.role === "user" || item.role === "model") &&
                typeof item.text === "string" &&
                item.text.trim().length > 0
            )
            .slice(-20)
        : [];

      const safeExplorerContext =
        explorerContext && typeof explorerContext === "object"
          ? {
              selectedCraft:
                typeof explorerContext.selectedCraft === "string"
                  ? explorerContext.selectedCraft.slice(0, 24)
                  : undefined,
              selectedSubsystemId:
                typeof explorerContext.selectedSubsystemId === "string"
                  ? explorerContext.selectedSubsystemId.slice(0, 48)
                  : null,
              explorationMode:
                typeof explorerContext.explorationMode === "string"
                  ? explorerContext.explorationMode.slice(0, 24)
                  : undefined,
              comparedProbes: Array.isArray(explorerContext.comparedProbes)
                ? ([
                    String(explorerContext.comparedProbes[0] || "").slice(0, 12),
                    String(explorerContext.comparedProbes[1] || "").slice(0, 12),
                  ] as [string, string])
                : undefined,
            }
          : undefined;

      const safePhenomenaContext =
        phenomenaContext && typeof phenomenaContext === "object"
          ? {
              activeModule:
                typeof phenomenaContext.activeModule === "string"
                  ? phenomenaContext.activeModule.slice(0, 16)
                  : undefined,
              moduleTitle:
                typeof phenomenaContext.moduleTitle === "string"
                  ? phenomenaContext.moduleTitle.slice(0, 80)
                  : undefined,
              parametersSummary:
                typeof phenomenaContext.parametersSummary === "string"
                  ? phenomenaContext.parametersSummary.slice(0, 220)
                  : undefined,
              derivedReadout:
                typeof phenomenaContext.derivedReadout === "string"
                  ? phenomenaContext.derivedReadout.slice(0, 220)
                  : undefined,
              audienceLevel:
                typeof phenomenaContext.audienceLevel === "string"
                  ? phenomenaContext.audienceLevel.slice(0, 20)
                  : undefined,
            }
          : undefined;

      const safeDistanceContext =
        distanceContext && typeof distanceContext === "object"
          ? {
              selectedAnchorName:
                typeof distanceContext.selectedAnchorName === "string"
                  ? distanceContext.selectedAnchorName.slice(0, 80)
                  : undefined,
              viewScaleAu:
                typeof distanceContext.viewScaleAu === "number" &&
                Number.isFinite(distanceContext.viewScaleAu)
                  ? distanceContext.viewScaleAu
                  : undefined,
              calcDistanceAu:
                typeof distanceContext.calcDistanceAu === "number" &&
                Number.isFinite(distanceContext.calcDistanceAu)
                  ? distanceContext.calcDistanceAu
                  : undefined,
              benchmarkYears:
                typeof distanceContext.benchmarkYears === "number" &&
                Number.isFinite(distanceContext.benchmarkYears)
                  ? distanceContext.benchmarkYears
                  : undefined,
              requiredSpeedKmS:
                typeof distanceContext.requiredSpeedKmS === "number" &&
                Number.isFinite(distanceContext.requiredSpeedKmS)
                  ? distanceContext.requiredSpeedKmS
                  : undefined,
              hypotheticalVelocityKmS:
                typeof distanceContext.hypotheticalVelocityKmS === "number" &&
                Number.isFinite(distanceContext.hypotheticalVelocityKmS)
                  ? distanceContext.hypotheticalVelocityKmS
                  : undefined,
              timelineYear:
                typeof distanceContext.timelineYear === "number" &&
                Number.isFinite(distanceContext.timelineYear)
                  ? distanceContext.timelineYear
                  : undefined,
              timelineDistanceAu:
                typeof distanceContext.timelineDistanceAu === "number" &&
                Number.isFinite(distanceContext.timelineDistanceAu)
                  ? distanceContext.timelineDistanceAu
                  : undefined,
            }
          : undefined;

      const safeJourneyContext =
        journeyContext && typeof journeyContext === "object"
          ? {
              activeSceneNumber:
                typeof journeyContext.activeSceneNumber === "number" &&
                Number.isFinite(journeyContext.activeSceneNumber)
                  ? journeyContext.activeSceneNumber
                  : undefined,
              sceneTitle:
                typeof journeyContext.sceneTitle === "string"
                  ? journeyContext.sceneTitle.slice(0, 100)
                  : undefined,
              currentTimeSec:
                typeof journeyContext.currentTimeSec === "number" &&
                Number.isFinite(journeyContext.currentTimeSec)
                  ? journeyContext.currentTimeSec
                  : undefined,
              totalDurationSec:
                typeof journeyContext.totalDurationSec === "number" &&
                Number.isFinite(journeyContext.totalDurationSec)
                  ? journeyContext.totalDurationSec
                  : undefined,
              selectedProbeId:
                typeof journeyContext.selectedProbeId === "string"
                  ? journeyContext.selectedProbeId.slice(0, 16)
                  : null,
            }
          : undefined;

      const ai = getGeminiClient();
      const systemInstruction = buildQuantaSystemInstruction(
        typeof currentPage === "string" ? currentPage : undefined,
        safeExplorerContext,
        safePhenomenaContext,
        safeDistanceContext,
        safeJourneyContext
      );

      let reply = "";
      const maxAttempts = 3;
      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
          const chat = ai.chats.create({
            model: "gemini-4-hydrogen",
            history: safeHistory.map((turn) => ({
              role: turn.role,
              parts: [{ text: turn.text.slice(0, 4000) }],
            })),
            config: {
              systemInstruction,
              thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            },
          });

          const response = await chat.sendMessage({ message: trimmedMessage });
          reply = (response.text ?? "").trim();
          break;
        } catch (err) {
          if (attempt < maxAttempts && isTransientError(err)) {
            await sleep(700 * attempt);
            continue;
          }
          throw err;
        }
      }

      if (!reply) {
        throw new Error("QUANTA received an empty response from the model. Please try again.");
      }

      res.json({ reply });
    } catch (err) {
      console.error("[/api/quanta error]", err);
      const { status, message } = formatGeminiError(err, "QUANTA");
      res.status(status).json({ error: message });
    }
  });

  // Audio transcription endpoint (gemini-3.5-transcribe via Interactions API)
  app.post("/api/transcribe", async (req, res) => {
    try {
      const { audioBase64, mimeType } = req.body || {};
      if (typeof audioBase64 !== "string" || audioBase64.length < 20) {
        res.status(400).json({ error: "No audio recording payload provided." });
        return;
      }
      const cleanMime =
        typeof mimeType === "string" && mimeType.startsWith("audio/")
          ? mimeType.split(";")[0].trim()
          : "audio/webm";

      const ai = getGeminiBetaClient();
      const interaction = await ai.interactions.create({
        model: "gemini-3.5-transcribe",
        input: [
          { type: "audio", data: audioBase64, mime_type: cleanMime },
          { type: "text", text: "Transcribe this audio accurately." },
        ],
      });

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

      res.json({ transcript });
    } catch (err) {
      console.error("[/api/transcribe error]", err);
      const { status, message } = formatGeminiError(err, "Audio transcription");
      res.status(status).json({ error: message });
    }
  });

  // Documentary voice-over TTS endpoint (gemini-3.8-flash-lite-tts via Interactions API)
  app.post("/api/documentary/tts", async (req, res) => {
    try {
      const { sceneNumber, text } = req.body || {};
      if (typeof text !== "string" || !text.trim()) {
        res.status(400).json({ error: "Narration text is required for TTS synthesis." });
        return;
      }

      const trimmedText = text.trim().slice(0, 2500);
      const cacheKey = `${Number(sceneNumber) || 0}:${trimmedText.slice(0, 120)}`;
      const cached = ttsAudioCache.get(cacheKey);
      if (cached) {
        res.json(cached);
        return;
      }

      const ai = getGeminiBetaClient();
      const interaction = await ai.interactions.create({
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
      });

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
      if (ttsAudioCache.size >= 24) {
        const firstKey = ttsAudioCache.keys().next().value;
        if (firstKey) ttsAudioCache.delete(firstKey);
      }
      ttsAudioCache.set(cacheKey, payload);
      res.json(payload);
    } catch (err) {
      console.error("[/api/documentary/tts error]", err);
      const { status, message } = formatGeminiError(err, "Documentary voice-over");
      res.status(status).json({ error: message });
    }
  });

  // On-demand documentary video clip generation (gemini-omni-1.2-flash via Interactions API)
  app.post("/api/documentary/generate-video", async (req, res) => {
    try {
      const { prompt, aspectRatio } = req.body || {};
      if (typeof prompt !== "string" || !prompt.trim()) {
        res.status(400).json({ error: "A visual prompt is required to generate a video clip." });
        return;
      }

      const trimmedPrompt = prompt.trim().slice(0, 2000);
      const safeAspect = aspectRatio === "9:16" ? "9:16" : "16:9";

      const ai = getGeminiBetaClient();
      const interaction = await ai.interactions.create(
        {
          model: "gemini-omni-1.2-flash",
          input: trimmedPrompt,
          background: false,
          store: false,
          stream: false,
          response_format: {
            type: "video",
            aspect_ratio: safeAspect,
            duration: "8s",
            resolution: "720p",
          },
        },
        { timeout: 300000 }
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

      res.json({
        videoBase64: videoOutput.data,
        mimeType: videoOutput.mime_type || "video/mp4",
        aspectRatio: safeAspect,
      });
    } catch (err) {
      console.error("[/api/documentary/generate-video error]", err);
      const raw = err instanceof Error ? err.message : String(err);
      if (
        raw.toLowerCase().includes("billing") ||
        raw.toLowerCase().includes("paid") ||
        raw.includes("403") ||
        raw.includes("PERMISSION_DENIED") ||
        raw.includes("402")
      ) {
        res.status(403).json({
          error:
            "gemini-omni-1.2-flash video generation requires a paid Gemini API key with billing enabled. The real-time 9-scene 3D documentary player remains fully functional without a paid key.",
        });
        return;
      }
      const { status, message } = formatGeminiError(err, "Video generation");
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

    // In dev mode, serve a self-contained Service Worker that clears old caches
    // and satisfies PWA installability without importing production-only workbox chunks.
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
          } else if (filePath.includes(`${path.sep}assets${path.sep}`) && !filePath.includes("aistudio")) {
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
