import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  Check,
  Copy,
  Globe,
  Loader2,
  Move,
  Pause,
  Play,
  RotateCcw,
  Send,
  Square,
  SquareStop,
  Volume2,
  WifiOff,
  X,
} from 'lucide-react';
import { NAV_ITEMS } from '../data/missionData';
import type {
  DistanceContextState,
  ExplorerContextState,
  JourneyContextState,
  PageId,
  PayloadContextState,
  PhenomenaContextState,
} from '../types/mission';
import { QuantaMarkdown } from './QuantaMarkdown';
import { VoiceInputButton, type VoiceStatus } from './VoiceInputButton';

interface QuantaChatbotProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  explorerContext?: ExplorerContextState;
  phenomenaContext?: PhenomenaContextState;
  distanceContext?: DistanceContextState;
  journeyContext?: JourneyContextState;
  payloadContext?: PayloadContextState;
  pendingPrompt?: { id: number; text: string } | null;
  isOpen?: boolean;
  onToggleOpen?: (open: boolean) => void;
}

interface GroundingSource {
  title: string;
  uri: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  followUps?: string[];
  groundingSources?: GroundingSource[];
  sourceMode?: 'corpus_only' | 'corpus_plus_web';
  providerMeta?: {
    providerName: string;
    modelId: string;
  };
}

interface LauncherPos {
  x: number;
  y: number;
}

const HISTORY_STORAGE_KEY = 'super_voyager_quanta_history_v1';
const POS_STORAGE_KEY = 'super_voyager_quanta_pos_v1';
const MAX_STORED_MESSAGES = 40;
const LAUNCHER_SIZE = 56;
const EDGE_MARGIN = 12;

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'model',
  text:
    'Welcome aboard. I am **QUANTA**, the mission research assistant for **SUPER VOYAGER** (`SV-001A / SV-001A-Q3B-3`).\n\nAsk me about the Mothercraft `MC-00` and six-probe cyclic architecture, scientific payloads (`191.67 kg / 218.82 W`), plasma/heliophysics equations, the one-light-day trajectory benchmark (`173.14 AU`), cost & risk boundaries, or request **Grade 10** explanations. Note that SUPER VOYAGER is an independent conceptual student research proposal, not an approved space agency programme.',
  sourceMode: 'corpus_only',
};

const SECTION_MENTIONS: Array<{ label: string; pageId: PageId }> = [
  { label: 'Mission Overview', pageId: 'overview' },
  { label: 'Scientific Motivation', pageId: 'motivation' },
  { label: 'Mission Journey', pageId: 'journey' },
  { label: 'Mission Architecture', pageId: 'architecture' },
  { label: '3D Mission Explorer', pageId: 'explorer' },
  { label: 'Scientific Phenomena Lab', pageId: 'phenomena' },
  { label: 'Cosmic Distance Simulator', pageId: 'distance' },
  { label: 'Scientific Payload', pageId: 'payload' },
  { label: 'Trajectory & Propulsion', pageId: 'trajectory' },
  { label: 'Mission Operations', pageId: 'operations' },
  { label: 'Communications & Data', pageId: 'communications' },
  { label: 'Cost & Feasibility', pageId: 'cost' },
  { label: 'Development Roadmap', pageId: 'roadmap' },
  { label: 'Risk Assessment', pageId: 'risk' },
  { label: 'Documentation Centre', pageId: 'documentation' },
  { label: 'About the Project', pageId: 'about' },
];

function getContextualStarterPrompts(
  activePage: PageId,
  explorerContext?: ExplorerContextState,
  phenomenaContext?: PhenomenaContextState,
  payloadContext?: PayloadContextState
): string[] {
  switch (activePage) {
    case 'explorer':
      return [
        `Explain ${explorerContext?.selectedCraft || 'MC-00'} role and limitations`,
        'Compare adjacent probe domain overlaps (3x redundancy)',
        'What is verified heritage vs proposed design here?',
      ];
    case 'phenomena':
      return [
        `Explain ${phenomenaContext?.moduleTitle || 'this heliophysics module'} at Grade 10 level`,
        'Walk through the governing equations with units',
        'How does this parameter regime impact spacecraft design?',
      ];
    case 'distance':
      return [
        'Show the step-by-step math for 173.14 AU in 25 years',
        'Why is 32.85 km/s an arithmetic average and not Delta-V?',
        'Compare SUPER VOYAGER vs Voyager 1 light-time RTT',
      ];
    case 'journey':
      return [
        'What in the active documentary scene is documented vs conceptual?',
        'Why do all six probes follow a 6-step cyclic deployment?',
        'Why is solar power impossible at 173.14 AU?',
      ];
    case 'payload':
      return [
        `Explain the ${payloadContext?.domainName || 'selected'} instrument approach`,
        'Break down the 191.67 kg / 218.82 W baseline vs bus exclusion',
        'What does the optional U-08 Pickup-Ion trade add?',
      ];
    default:
      return [
        'Explain the Mothercraft MC-00 and 6-probe cyclic ring',
        'Break down the 191.67 kg payload mass & ₹1,000 crore target',
        'Derive the 32.85 km/s speed for 1 light-day in 25 years',
        'What are the top unresolved blockers U-01 to U-10?',
      ];
  }
}

function getSuggestedNavPages(
  text: string,
  activePage: PageId
): Array<{ label: string; pageId: PageId }> {
  const lower = text.toLowerCase();
  return SECTION_MENTIONS.filter(
    (s) => s.pageId !== activePage && lower.includes(s.label.toLowerCase())
  ).slice(0, 3);
}

function clampLauncherPos(pos: LauncherPos): LauncherPos {
  if (typeof window === 'undefined') return pos;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const bottomReserve = vw < 768 ? 84 : EDGE_MARGIN;
  const maxX = Math.max(EDGE_MARGIN, vw - LAUNCHER_SIZE - EDGE_MARGIN);
  const maxY = Math.max(EDGE_MARGIN, vh - LAUNCHER_SIZE - bottomReserve);
  return {
    x: Math.round(Math.min(maxX, Math.max(EDGE_MARGIN, pos.x))),
    y: Math.round(Math.min(maxY, Math.max(EDGE_MARGIN, pos.y))),
  };
}

function getDefaultLauncherPos(): LauncherPos {
  if (typeof window === 'undefined') return { x: 24, y: 24 };
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const bottomReserve = vw < 768 ? 92 : 24;
  return clampLauncherPos({
    x: vw - LAUNCHER_SIZE - (vw >= 640 ? 24 : 16),
    y: vh - LAUNCHER_SIZE - bottomReserve,
  });
}

function loadSavedHistory(): ChatMessage[] {
  try {
    const saved = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!saved) return [WELCOME_MESSAGE];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed) || parsed.length === 0) return [WELCOME_MESSAGE];
    const sanitized: ChatMessage[] = parsed
      .filter(
        (m): m is ChatMessage =>
          Boolean(m) &&
          typeof m.id === 'string' &&
          (m.role === 'user' || m.role === 'model') &&
          typeof m.text === 'string' &&
          m.text.trim().length > 0
      )
      .slice(-MAX_STORED_MESSAGES)
      .map((m) => ({
        id: m.id,
        role: m.role,
        text: m.text,
        followUps: Array.isArray(m.followUps)
          ? m.followUps.filter((f): f is string => typeof f === 'string').slice(0, 3)
          : undefined,
        groundingSources: Array.isArray(m.groundingSources)
          ? m.groundingSources
              .filter(
                (s): s is GroundingSource =>
                  Boolean(s) &&
                  typeof s.uri === 'string' &&
                  (s.uri.startsWith('https://') || s.uri.startsWith('http://'))
              )
              .slice(0, 6)
          : undefined,
        sourceMode: m.sourceMode === 'corpus_plus_web' ? 'corpus_plus_web' : 'corpus_only',
      }));
    return sanitized.length > 0 ? sanitized : [WELCOME_MESSAGE];
  } catch {
    return [WELCOME_MESSAGE];
  }
}

function stripMarkdownForSpeech(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, ' Code block omitted. ')
    .replace(/\$\$[\s\S]*?\$\$/g, ' equation. ')
    .replace(/\$([^$]+)\$/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_`#>|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export const QuantaChatbot: React.FC<QuantaChatbotProps> = ({
  activePage,
  onNavigate,
  explorerContext,
  phenomenaContext,
  distanceContext,
  journeyContext,
  payloadContext,
  pendingPrompt,
  isOpen: externalIsOpen,
  onToggleOpen: externalOnToggleOpen,
}) => {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const isOpen = externalIsOpen !== undefined ? externalIsOpen : internalIsOpen;

  const launcherBtnRef = useRef<HTMLButtonElement>(null);

  const setIsOpen = useCallback(
    (val: boolean | ((prev: boolean) => boolean)) => {
      const nextVal = typeof val === 'function' ? val(isOpen) : val;
      if (externalOnToggleOpen) {
        externalOnToggleOpen(nextVal);
      } else {
        setInternalIsOpen(nextVal);
      }
    },
    [externalOnToggleOpen, isOpen]
  );

  // Movable floating popup icon state + persistence
  const [customPos, setCustomPos] = useState<LauncherPos | null>(() => {
    try {
      const raw = localStorage.getItem(POS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<LauncherPos>;
        if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
          return clampLauncherPos({ x: parsed.x, y: parsed.y });
        }
      }
    } catch {
      // Ignore storage error
    }
    return null;
  });
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);
  const suppressNextClickRef = useRef(false);

  const effectivePos = useMemo(
    () => (customPos ? clampLauncherPos(customPos) : getDefaultLauncherPos()),
    [customPos]
  );

  useEffect(() => {
    const handleResize = () => {
      setCustomPos((prev) => (prev ? clampLauncherPos(prev) : null));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    try {
      if (customPos) {
        localStorage.setItem(POS_STORAGE_KEY, JSON.stringify(customPos));
      } else {
        localStorage.removeItem(POS_STORAGE_KEY);
      }
    } catch {
      // Ignore storage error
    }
  }, [customPos]);

  // Chat state & controls
  const [messages, setMessages] = useState<ChatMessage[]>(() => loadSavedHistory());
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);
  const [retryCooldownSec, setRetryCooldownSec] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [enableWebGrounding, setEnableWebGrounding] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatus>('idle');
  const [voiceElapsed, setVoiceElapsed] = useState(0);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    if (retryCooldownSec <= 0) return;
    const timer = window.setTimeout(() => {
      setRetryCooldownSec((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [retryCooldownSec]);

  // Per-message TTS narration state
  const [ttsState, setTtsState] = useState<{
    msgId: string;
    status: 'loading' | 'playing' | 'paused';
    mode: 'cloud' | 'browser';
  } | null>(null);
  const [ttsNotice, setTtsNotice] = useState<string | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const audioObjectUrlRef = useRef<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const threadEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const currentPageLabel = NAV_ITEMS.find((item) => item.id === activePage)?.label || 'Home';

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        HISTORY_STORAGE_KEY,
        JSON.stringify(messages.slice(-MAX_STORED_MESSAGES))
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [messages]);

  useEffect(() => {
    if (isOpen) {
      threadEndRef.current?.scrollIntoView({ behavior: isStreaming ? 'auto' : 'smooth' });
    }
  }, [messages, isLoading, isStreaming, isOpen]);

  useEffect(() => {
    if (isOpen) {
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 80);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen]);

  // Escape key closes chat and restores focus
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        setIsOpen(false);
        launcherBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, setIsOpen]);

  // Cleanup audio & active requests on unmount
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      stopAllTtsPlayback();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stopAllTtsPlayback = useCallback(() => {
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.src = '';
      audioElRef.current = null;
    }
    if (audioObjectUrlRef.current) {
      URL.revokeObjectURL(audioObjectUrlRef.current);
      audioObjectUrlRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setTtsState(null);
  }, []);

  const resolveSpeechVoices = useCallback((): Promise<SpeechSynthesisVoice[]> => {
    const synth = window.speechSynthesis;
    const immediate = synth.getVoices();
    if (immediate.length > 0) {
      return Promise.resolve(immediate);
    }
    return new Promise((resolve) => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        synth.removeEventListener?.('voiceschanged', finish);
        resolve(synth.getVoices());
      };
      synth.addEventListener?.('voiceschanged', finish);
      window.setTimeout(finish, 400);
    });
  }, []);

  const startBrowserSpeechFallback = useCallback(
    async (msgId: string, text: string) => {
      if (
        typeof window === 'undefined' ||
        !('speechSynthesis' in window) ||
        typeof SpeechSynthesisUtterance === 'undefined'
      ) {
        setTtsNotice(
          'Text-only mode: voice narration is unavailable in this browser. Your response remains fully readable.'
        );
        setTtsState(null);
        return;
      }

      const clean = stripMarkdownForSpeech(text).slice(0, 2200);
      if (!clean) {
        setTtsState(null);
        return;
      }

      const voices = await resolveSpeechVoices();
      if (voices.length === 0) {
        setTtsNotice(
          'Text-only mode: no usable speech synthesis voice is installed in this browser.'
        );
        setTtsState(null);
        return;
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(clean);
      const englishVoice =
        voices.find((v) => v.lang?.toLowerCase().startsWith('en')) || voices[0];
      if (englishVoice) {
        utterance.voice = englishVoice;
      }
      utterance.rate = 0.98;
      utterance.pitch = 0.96;
      utterance.onend = () => setTtsState(null);
      utterance.onerror = () => {
        setTtsState(null);
        setTtsNotice('Text-only mode: browser voice narration could not complete.');
      };

      setTtsNotice('Using local browser speech synthesis fallback.');
      setTtsState({ msgId, status: 'playing', mode: 'browser' });
      window.speechSynthesis.speak(utterance);
    },
    [resolveSpeechVoices]
  );

  const handleToggleTts = async (msg: ChatMessage) => {
    setTtsNotice(null);

    if (ttsState && ttsState.msgId === msg.id) {
      if (ttsState.status === 'loading') {
        stopAllTtsPlayback();
        return;
      }
      if (ttsState.status === 'playing') {
        if (ttsState.mode === 'cloud' && audioElRef.current) {
          audioElRef.current.pause();
        } else if (ttsState.mode === 'browser' && 'speechSynthesis' in window) {
          window.speechSynthesis.pause();
        }
        setTtsState({ ...ttsState, status: 'paused' });
        return;
      }
      if (ttsState.status === 'paused') {
        if (ttsState.mode === 'cloud' && audioElRef.current) {
          void audioElRef.current.play();
        } else if (ttsState.mode === 'browser' && 'speechSynthesis' in window) {
          window.speechSynthesis.resume();
        }
        setTtsState({ ...ttsState, status: 'playing' });
        return;
      }
    }

    stopAllTtsPlayback();

    if (!isOnline) {
      void startBrowserSpeechFallback(msg.id, msg.text);
      return;
    }

    setTtsState({ msgId: msg.id, status: 'loading', mode: 'cloud' });
    try {
      const res = await fetch('/api/quanta/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: msg.text }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || typeof data.audioBase64 !== 'string') {
        throw new Error(
          typeof data.error === 'string' ? data.error : 'Cloud speech synthesis unavailable.'
        );
      }

      const byteChars = atob(data.audioBase64);
      const byteArr = new Uint8Array(byteChars.length);
      for (let i = 0; i < byteChars.length; i++) {
        byteArr[i] = byteChars.charCodeAt(i);
      }
      const blob = new Blob([byteArr], {
        type: typeof data.mimeType === 'string' ? data.mimeType : 'audio/wav',
      });
      const url = URL.createObjectURL(blob);
      audioObjectUrlRef.current = url;

      const audio = new Audio(url);
      audioElRef.current = audio;
      audio.onended = () => {
        stopAllTtsPlayback();
      };
      audio.onerror = () => {
        stopAllTtsPlayback();
        void startBrowserSpeechFallback(msg.id, msg.text);
      };
      setTtsState({ msgId: msg.id, status: 'playing', mode: 'cloud' });
      await audio.play();
    } catch {
      void startBrowserSpeechFallback(msg.id, msg.text);
    }
  };

  const sendMessage = useCallback(
    async (rawPrompt: string, options?: { isRetry?: boolean }) => {
      const trimmed = rawPrompt.trim();
      if (!trimmed || isLoading) return;

      if (!isOnline) {
        setErrorMsg(
          'Internet connection is offline. QUANTA requires network access to query Gemini mission intelligence. Your saved conversation history remains accessible.'
        );
        setLastFailedPrompt(trimmed);
        return;
      }

      if (retryCooldownSec > 0 && !(enableWebGrounding === false && errorMsg?.includes('Web Search grounding'))) {
        setErrorMsg(`Please wait ${retryCooldownSec}s for the Gemini quota window before sending another request.`);
        return;
      }

      setErrorMsg(null);
      setLastFailedPrompt(null);
      setRetryCooldownSec(0);

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: trimmed,
      };
      const streamingModelId = `m-${Date.now() + 1}`;
      const requestId =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      const historyForApi = messages
        .filter((m) => m.id !== 'welcome')
        .slice(-20)
        .map((m) => ({ role: m.role, text: m.text }));

      setMessages((prev) => [...prev, userMsg]);
      if (!options?.isRetry) {
        setInput('');
      }
      setIsLoading(true);
      setIsStreaming(true);

      const controller = new AbortController();
      abortControllerRef.current = controller;

      let addedStreamingPlaceholder = false;
      let accumulatedText = '';

      try {
        const res = await fetch('/api/quanta', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            message: trimmed,
            history: historyForApi,
            stream: true,
            isRetry: options?.isRetry === true,
            requestId,
            enableWebGrounding,
            currentPage: currentPageLabel,
            explorerContext: activePage === 'explorer' ? explorerContext : undefined,
            phenomenaContext: activePage === 'phenomena' ? phenomenaContext : undefined,
            distanceContext: activePage === 'distance' ? distanceContext : undefined,
            journeyContext: activePage === 'journey' ? journeyContext : undefined,
            payloadContext: activePage === 'payload' ? payloadContext : undefined,
          }),
        });

        const contentType = res.headers.get('content-type') || '';

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          const headerRetry = Number(res.headers.get('Retry-After'));
          const bodyRetry =
            typeof errData.retryAfterSec === 'number' ? errData.retryAfterSec : NaN;
          const waitSec =
            Number.isFinite(bodyRetry) && bodyRetry > 0
              ? Math.ceil(bodyRetry)
              : Number.isFinite(headerRetry) && headerRetry > 0
              ? Math.ceil(headerRetry)
              : res.status === 429
              ? 30
              : 0;
          if (waitSec > 0) {
            setRetryCooldownSec(waitSec);
          }
          throw new Error(
            typeof errData.error === 'string'
              ? errData.error
              : `Request failed with status ${res.status}.`
          );
        }

        // Standard JSON response fallback
        if (!contentType.includes('text/event-stream') || !res.body) {
          const data = await res.json().catch(() => ({}));
          if (typeof data.reply !== 'string' || !data.reply.trim()) {
            throw new Error('QUANTA returned an empty reply. Please try again.');
          }
          const modelMsg: ChatMessage = {
            id: streamingModelId,
            role: 'model',
            text: data.reply.trim(),
            followUps: Array.isArray(data.followUps) ? data.followUps : undefined,
            groundingSources: Array.isArray(data.groundingSources)
              ? data.groundingSources
              : undefined,
            sourceMode:
              data.sourceMode === 'corpus_plus_web' ? 'corpus_plus_web' : 'corpus_only',
            providerMeta:
              data.providerMeta && typeof data.providerMeta === 'object'
                ? (data.providerMeta as { providerName: string; modelId: string })
                : undefined,
          };
          setMessages((prev) => [...prev, modelMsg]);
          return;
        }

        // SSE streaming reader
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let currentEvent = 'message';
        let streamDone = false;

        const appendPlaceholderOrUpdate = (
          text: string,
          extras?: Partial<ChatMessage>
        ) => {
          if (!addedStreamingPlaceholder) {
            addedStreamingPlaceholder = true;
            setMessages((prev) => [
              ...prev,
              {
                id: streamingModelId,
                role: 'model',
                text,
                ...extras,
              },
            ]);
          } else {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === streamingModelId ? { ...m, text, ...extras } : m
              )
            );
          }
        };

        while (!streamDone) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';

          for (const rawLine of lines) {
            const line = rawLine.trimEnd();
            if (!line) {
              currentEvent = 'message';
              continue;
            }
            if (line.startsWith('event:')) {
              currentEvent = line.slice(6).trim();
              continue;
            }
            if (line.startsWith('data:')) {
              const jsonStr = line.slice(5).trim();
              if (!jsonStr) continue;
              let payload: Record<string, unknown>;
              try {
                payload = JSON.parse(jsonStr) as Record<string, unknown>;
              } catch {
                continue;
              }

              if (currentEvent === 'chunk' && typeof payload.text === 'string') {
                accumulatedText += payload.text;
                appendPlaceholderOrUpdate(accumulatedText);
              } else if (currentEvent === 'provider_switch') {
                // Clear incomplete response buffer and display notice of failover switch
                accumulatedText = '';
                if (addedStreamingPlaceholder) {
                  setMessages((prev) => prev.filter((m) => m.id !== streamingModelId));
                  addedStreamingPlaceholder = false;
                }
              } else if (currentEvent === 'done') {
                streamDone = true;
                const finalReply =
                  typeof payload.reply === 'string' && payload.reply.trim()
                    ? payload.reply.trim()
                    : accumulatedText.trim();
                appendPlaceholderOrUpdate(finalReply, {
                  followUps: Array.isArray(payload.followUps)
                    ? (payload.followUps as string[])
                    : undefined,
                  groundingSources: Array.isArray(payload.groundingSources)
                    ? (payload.groundingSources as GroundingSource[])
                    : undefined,
                  sourceMode:
                    payload.sourceMode === 'corpus_plus_web'
                      ? 'corpus_plus_web'
                      : 'corpus_only',
                  providerMeta:
                    payload.providerMeta && typeof payload.providerMeta === 'object'
                      ? (payload.providerMeta as { providerName: string; modelId: string })
                      : undefined,
                });
              } else if (currentEvent === 'error') {
                if (
                  typeof payload.retryAfterSec === 'number' &&
                  Number.isFinite(payload.retryAfterSec) &&
                  payload.retryAfterSec > 0
                ) {
                  setRetryCooldownSec(Math.ceil(payload.retryAfterSec));
                } else if (payload.status === 429) {
                  setRetryCooldownSec(30);
                }
                throw new Error(
                  typeof payload.error === 'string'
                    ? payload.error
                    : 'Streaming interrupted by server error.'
                );
              }
            }
          }
        }
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') {
          if (accumulatedText.trim()) {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === streamingModelId
                  ? { ...m, text: `${accumulatedText.trim()}\n\n*[Generation stopped by user]*` }
                  : m
              )
            );
          }
        } else {
          const msg =
            err instanceof Error
              ? err.message
              : 'Unable to reach QUANTA right now. Please try again.';
          setErrorMsg(msg);
          setLastFailedPrompt(trimmed);
          if (addedStreamingPlaceholder && !accumulatedText.trim()) {
            setMessages((prev) => prev.filter((m) => m.id !== streamingModelId));
          }
        }
      } finally {
        abortControllerRef.current = null;
        setIsLoading(false);
        setIsStreaming(false);
      }
    },
    [
      activePage,
      currentPageLabel,
      distanceContext,
      enableWebGrounding,
      explorerContext,
      isLoading,
      isOnline,
      journeyContext,
      messages,
      payloadContext,
      phenomenaContext,
    ]
  );

  useEffect(() => {
    if (pendingPrompt && pendingPrompt.text.trim()) {
      setIsOpen(true);
      void sendMessage(pendingPrompt.text);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt?.id]);

  const handleStopGeneration = () => {
    abortControllerRef.current?.abort();
  };

  const handleReset = () => {
    if (isLoading) return;
    stopAllTtsPlayback();
    setMessages([WELCOME_MESSAGE]);
    try {
      localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setErrorMsg(null);
    setLastFailedPrompt(null);
    setRetryCooldownSec(0);
    setTtsNotice(null);
    setInput('');
  };

  const handleRetry = () => {
    if (!lastFailedPrompt || isLoading || retryCooldownSec > 0) return;
    setMessages((prev) => {
      const copy = [...prev];
      if (copy.length > 0 && copy[copy.length - 1].role === 'user') {
        copy.pop();
      }
      return copy;
    });
    void sendMessage(lastFailedPrompt, { isRetry: true });
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard
      ?.writeText(text)
      .then(() => {
        setCopiedId(id);
        window.setTimeout(() => setCopiedId(null), 2000);
      })
      .catch(() => {});
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(input);
    }
  };

  // Drag handlers for movable floating QUANTA launcher icon
  const handleLauncherPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const startPos = effectivePos;
    dragRef.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: startPos.x,
      origY: startPos.y,
      moved: false,
    };
    suppressNextClickRef.current = false;
  };

  const handleLauncherPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startClientX;
    const dy = e.clientY - drag.startClientY;
    if (!drag.moved && Math.hypot(dx, dy) > 6) {
      drag.moved = true;
      setIsDragging(true);
    }
    if (drag.moved) {
      setCustomPos(
        clampLauncherPos({
          x: drag.origX + dx,
          y: drag.origY + dy,
        })
      );
    }
  };

  const handleLauncherPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    if (drag.moved) {
      suppressNextClickRef.current = true;
    }
    dragRef.current = null;
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if already released
    }
  };

  const handleLauncherKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (!e.altKey) return;
    const step = 24;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
      e.preventDefault();
      const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
      const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
      setCustomPos(clampLauncherPos({ x: effectivePos.x + dx, y: effectivePos.y + dy }));
    }
  };

  // Compute intelligent desktop dialog placement near custom launcher position
  const desktopDialogStyle = useMemo<React.CSSProperties>(() => {
    if (typeof window === 'undefined' || window.innerWidth < 640) {
      return {};
    }
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const dialogW = Math.min(440, vw - 32);
    const dialogH = Math.min(Math.round(vh * 0.78), 600);
    const left = Math.round(
      Math.min(vw - dialogW - 16, Math.max(16, effectivePos.x + LAUNCHER_SIZE - dialogW))
    );
    const top =
      effectivePos.y > dialogH + 24
        ? Math.max(16, effectivePos.y - dialogH - 12)
        : Math.min(vh - dialogH - 16, effectivePos.y + LAUNCHER_SIZE + 12);
    return {
      left: `${left}px`,
      top: `${top}px`,
      width: `${dialogW}px`,
      height: `${dialogH}px`,
    };
  }, [effectivePos]);

  const showStarterPrompts = messages.length === 1 && !isLoading;
  const starterPrompts = getContextualStarterPrompts(
    activePage,
    explorerContext,
    phenomenaContext,
    payloadContext
  );

  // Build concise active context badge text
  const contextSublabel = useMemo(() => {
    if (activePage === 'explorer' && explorerContext) {
      return `${explorerContext.selectedCraft}${
        explorerContext.selectedInstrumentName
          ? ` · ${explorerContext.selectedInstrumentName.split('(')[0].trim()}`
          : ''
      }`;
    }
    if (activePage === 'phenomena' && phenomenaContext) {
      return `${phenomenaContext.activeModule} · ${
        phenomenaContext.audienceLevel === 'beginner' ? 'Grade 10' : 'Technical'
      }`;
    }
    if (activePage === 'distance' && distanceContext) {
      return `${distanceContext.benchmarkYears} yr target`;
    }
    if (activePage === 'journey' && journeyContext) {
      return `Scene ${journeyContext.activeSceneNumber}${
        journeyContext.isPlaying ? ' · Playing' : ''
      }`;
    }
    if (activePage === 'payload' && payloadContext) {
      return `${payloadContext.domainCode} · ${payloadContext.domainName}`;
    }
    return null;
  }, [
    activePage,
    distanceContext,
    explorerContext,
    journeyContext,
    payloadContext,
    phenomenaContext,
  ]);

  const latestModelId = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'model' && messages[i].id !== 'welcome') {
        return messages[i].id;
      }
    }
    return null;
  }, [messages]);

  return (
    <>
      {/* Chat Window */}
      {isOpen && (
        <section
          role="dialog"
          aria-modal="false"
          aria-label="QUANTA Mission Knowledge Assistant"
          style={desktopDialogStyle}
          className="fixed bottom-20 left-3 right-3 z-[51] flex h-[min(74vh,580px)] flex-col border border-[#55C8F2]/45 bg-[#071525] shadow-[0_0_36px_rgba(85,200,242,0.24)] sm:bottom-auto sm:left-auto sm:right-auto"
        >
          {/* Aerospace Header */}
          <header className="border-b border-[#55C8F2]/25 bg-[#10243C] px-3.5 py-2.5 blueprint-grid-fine">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#55C8F2]/60 bg-[#071525] shadow-[0_0_12px_rgba(85,200,242,0.28)]">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4 text-[#55C8F2]"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="8"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeDasharray="2.5 2"
                    />
                    <circle cx="12" cy="12" r="2.6" fill="#FF9933" />
                    <circle cx="12" cy="4" r="1.2" fill="#55C8F2" />
                    <circle cx="19" cy="16" r="1.2" fill="#55C8F2" />
                    <circle cx="5" cy="16" r="1.2" fill="#55C8F2" />
                  </svg>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-sm font-bold tracking-wider text-white">
                      QUANTA
                    </h2>
                    <span className="font-mono text-[10px] uppercase tracking-widest text-[#FF9933]">
                      RESEARCH AI
                    </span>
                  </div>
                  <div className="truncate font-mono text-[10px] text-[#B8C6D5]">
                    {currentPageLabel}
                    {contextSublabel ? ` · ${contextSublabel}` : ''}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                {customPos && (
                  <button
                    type="button"
                    onClick={() => setCustomPos(null)}
                    title="Snap launcher icon back to default corner"
                    aria-label="Reset QUANTA button position"
                    className="inline-flex h-9 w-9 items-center justify-center border border-[#55C8F2]/25 bg-[#071525]/80 text-[#B8C6D5] transition-colors hover:border-[#55C8F2] hover:text-white"
                  >
                    <Move className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={isLoading || messages.length === 1}
                  title="New chat / Reset conversation"
                  aria-label="Reset conversation"
                  className="inline-flex h-9 w-9 items-center justify-center border border-[#55C8F2]/25 bg-[#071525]/80 text-[#B8C6D5] transition-colors hover:border-[#55C8F2] hover:text-white disabled:opacity-40"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsOpen(false);
                    launcherBtnRef.current?.focus();
                  }}
                  title="Close QUANTA (Esc)"
                  aria-label="Close QUANTA chat"
                  className="inline-flex h-9 w-9 items-center justify-center border border-[#55C8F2]/25 bg-[#071525]/80 text-[#B8C6D5] transition-colors hover:border-[#55C8F2] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Source Mode Bar (SV-001A Corpus Only vs + External Web Sources) */}
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#55C8F2]/15 pt-2 font-mono text-[10px]">
              <button
                type="button"
                onClick={() =>
                  setEnableWebGrounding((prev) => {
                    const next = !prev;
                    if (!next && errorMsg?.includes('Web Search grounding')) {
                      setRetryCooldownSec(0);
                      setErrorMsg(null);
                    }
                    return next;
                  })
                }
                aria-pressed={enableWebGrounding}
                title="Toggle Google Search external astrophysics grounding (SV-001A corpus always retains priority)"
                className={`inline-flex items-center gap-1.5 border px-2 py-1 transition-colors ${
                  enableWebGrounding
                    ? 'border-[#73D99F]/70 bg-[#73D99F]/15 text-[#73D99F]'
                    : 'border-[#55C8F2]/25 bg-[#071525]/80 text-[#B8C6D5] hover:border-[#55C8F2]/60 hover:text-white'
                }`}
              >
                {enableWebGrounding ? (
                  <>
                    <Globe className="h-3 w-3" />
                    <span>Corpus + Web Search: ON</span>
                  </>
                ) : (
                  <>
                    <BookOpen className="h-3 w-3 text-[#55C8F2]" />
                    <span>Source: SV-001A Corpus Only</span>
                  </>
                )}
              </button>

              {ttsNotice && (
                <span className="truncate text-[10px] text-[#FF9933]">{ttsNotice}</span>
              )}
            </div>
          </header>

          {/* Offline Mode Information Banner */}
          {!isOnline && (
            <div className="flex items-start gap-2 border-b border-[#FF9933]/35 bg-[#FF9933]/10 px-3.5 py-2 text-[11px] text-[#FF9933]">
              <WifiOff className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                Offline: Saved chat history is available. New QUANTA AI replies, web search, and voice transcription require internet access.
              </span>
            </div>
          )}

          {/* Scrollable Message Thread */}
          <div className="flex-1 space-y-4 overflow-y-auto px-3.5 py-3.5 sm:px-4">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              const navLinks =
                !isUser && msg.id !== 'welcome'
                  ? getSuggestedNavPages(msg.text, activePage)
                  : [];
              const msgTts = ttsState?.msgId === msg.id ? ttsState : null;
              const isLatestModel = msg.id === latestModelId && !isStreaming;

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div className="mb-1 flex w-full items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider text-[#B8C6D5]/80">
                    <span className="flex items-center gap-1.5">
                      <span>{isUser ? 'Visitor' : 'QUANTA · SV-001A'}</span>
                      {!isUser && msg.id !== 'welcome' && (
                        <>
                          <span
                            className={`border px-1.5 py-0.5 text-[9px] ${
                              msg.sourceMode === 'corpus_plus_web'
                                ? 'border-[#73D99F]/40 text-[#73D99F]'
                                : 'border-[#55C8F2]/25 text-[#55C8F2]'
                            }`}
                          >
                            {msg.sourceMode === 'corpus_plus_web'
                              ? 'Corpus + Web'
                              : 'Corpus'}
                          </span>
                          {msg.providerMeta && (
                            <span className="border border-[#55C8F2]/20 px-1.5 py-0.5 text-[9px] text-[#B8C6D5]/80">
                              {msg.providerMeta.providerName.replace(/\s*\([^)]*\)/, '')} · {msg.providerMeta.modelId.replace(/^models\//, '')}
                            </span>
                          )}
                        </>
                      )}
                    </span>

                    {!isUser && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleToggleTts(msg)}
                          className="inline-flex min-h-[28px] items-center gap-1 px-1 normal-case tracking-normal text-[#55C8F2] transition-colors hover:text-white"
                          title={
                            msgTts?.status === 'playing'
                              ? 'Pause narration'
                              : msgTts?.status === 'paused'
                              ? 'Resume narration'
                              : 'Listen to response'
                          }
                        >
                          {msgTts?.status === 'loading' ? (
                            <>
                              <Loader2 className="h-3 w-3 animate-spin" />
                              <span>Audio...</span>
                            </>
                          ) : msgTts?.status === 'playing' ? (
                            <>
                              <Pause className="h-3 w-3 text-[#FF9933]" />
                              <span className="text-[#FF9933]">Pause</span>
                            </>
                          ) : msgTts?.status === 'paused' ? (
                            <>
                              <Play className="h-3 w-3 text-[#73D99F]" />
                              <span className="text-[#73D99F]">Resume</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="h-3 w-3" />
                              <span>Listen</span>
                            </>
                          )}
                        </button>

                        {msgTts && (
                          <button
                            type="button"
                            onClick={stopAllTtsPlayback}
                            className="inline-flex min-h-[28px] items-center gap-1 px-1 normal-case tracking-normal text-[#FF9933] hover:text-white"
                            title="Stop audio narration"
                          >
                            <Square className="h-2.5 w-2.5 fill-current" />
                            <span>Stop</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleCopy(msg.text, msg.id)}
                          className="inline-flex min-h-[28px] items-center gap-1 px-1 normal-case tracking-normal text-[#55C8F2] transition-colors hover:text-white"
                          title="Copy response to clipboard"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="h-3 w-3 text-[#73D99F]" />
                              <span className="text-[#73D99F]">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>

                  <div
                    className={`w-full max-w-[94%] border px-3.5 py-2.5 ${
                      isUser
                        ? 'border-[#55C8F2]/50 bg-[#18344F] text-white'
                        : 'border-[#55C8F2]/25 bg-[#10243C]/85 text-[#D2DFEC]'
                    }`}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-wrap text-xs leading-relaxed sm:text-[13px]">
                        {msg.text}
                      </p>
                    ) : (
                      <QuantaMarkdown content={msg.text} />
                    )}

                    {/* External Web Grounding Citations (strictly separated from SV-001A corpus) */}
                    {msg.groundingSources && msg.groundingSources.length > 0 && (
                      <div className="mt-2.5 border-t border-[#73D99F]/25 pt-2">
                        <div className="mb-1.5 flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-[#73D99F]">
                          <Globe className="h-3 w-3" />
                          <span>External Web Sources (Supplemental)</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {msg.groundingSources.map((src) => (
                            <a
                              key={src.uri}
                              href={src.uri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex max-w-full items-center gap-1 border border-[#73D99F]/35 bg-[#071525] px-2 py-1 font-mono text-[10px] text-[#73D99F] hover:bg-[#73D99F] hover:text-[#071525]"
                            >
                              <span className="truncate">{src.title}</span>
                              <ArrowUpRight className="h-3 w-3 shrink-0" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Portal Section Navigation Links */}
                    {navLinks.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-[#55C8F2]/15 pt-2">
                        {navLinks.map((link) => (
                          <button
                            key={link.pageId}
                            type="button"
                            onClick={() => onNavigate(link.pageId)}
                            className="inline-flex min-h-[32px] items-center gap-1 border border-[#55C8F2]/40 bg-[#071525] px-2 py-1 font-mono text-[10px] text-[#55C8F2] transition-colors hover:bg-[#55C8F2] hover:text-[#071525]"
                          >
                            <span>Go to {link.label}</span>
                            <ArrowUpRight className="h-3 w-3" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Dynamic Follow-Up Questions */}
                  {isLatestModel && msg.followUps && msg.followUps.length > 0 && (
                    <div className="mt-2 w-full max-w-[94%] space-y-1">
                      <div className="font-mono text-[9.5px] uppercase tracking-widest text-[#FF9933]">
                        Follow-Up Questions
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.followUps.map((fq) => (
                          <button
                            key={fq}
                            type="button"
                            disabled={isLoading}
                            onClick={() => void sendMessage(fq)}
                            className="border border-[#55C8F2]/30 bg-[#0A1B2E] px-2.5 py-1.5 text-left text-[11px] text-[#B8C6D5] transition-colors hover:border-[#55C8F2] hover:text-white disabled:opacity-45"
                          >
                            {fq}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Context-Aware Starter Prompts */}
            {showStarterPrompts && (
              <div className="space-y-1.5 pt-1">
                <div className="font-mono text-[10px] uppercase tracking-widest text-[#FF9933]">
                  Suggested Questions ({currentPageLabel})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {starterPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      className="min-h-[36px] border border-[#55C8F2]/30 bg-[#10243C]/70 px-2.5 py-1.5 text-left text-[11px] text-[#B8C6D5] transition-colors hover:border-[#55C8F2] hover:text-white"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Loading / Streaming Indicator with Stop Generating control */}
            {isLoading && (
              <div className="flex items-center justify-between gap-2 border border-[#55C8F2]/25 bg-[#10243C]/65 px-3 py-2 font-mono text-xs text-[#55C8F2]">
                <div className="flex items-center gap-2">
                  <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
                  <span>
                    {isStreaming
                      ? 'Streaming QUANTA analysis...'
                      : 'Reviewing SV-001A records...'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleStopGeneration}
                  className="inline-flex items-center gap-1 border border-[#FF9933]/50 bg-[#071525] px-2 py-1 text-[10px] text-[#FF9933] hover:bg-[#FF9933] hover:text-[#071525]"
                >
                  <SquareStop className="h-3 w-3" />
                  <span>Stop</span>
                </button>
              </div>
            )}

            {/* Error State + Duplicate-Free Retry */}
            {errorMsg && (
              <div
                role="alert"
                className="border border-[#FF9933]/50 bg-[#10243C] p-3 text-xs text-[#B8C6D5]"
              >
                <div className="flex items-start gap-2 text-[#FF9933]">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
                {lastFailedPrompt && (
                  <button
                    type="button"
                    onClick={handleRetry}
                    disabled={retryCooldownSec > 0}
                    className="mt-2 min-h-[34px] border border-[#55C8F2]/40 bg-[#071525] px-2.5 py-1 font-mono text-[11px] text-[#55C8F2] hover:bg-[#18344F] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {retryCooldownSec > 0
                      ? `Retry available in ${retryCooldownSec}s`
                      : 'Retry Last Question'}
                  </button>
                )}
              </div>
            )}

            <div ref={threadEndRef} />
          </div>

          {/* Input Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(input);
            }}
            className="border-t border-[#55C8F2]/25 bg-[#0A1B2E] p-3"
          >
            {voiceStatus !== 'idle' && (
              <div
                aria-live="polite"
                className="mb-2 flex items-center justify-between border border-[#FF9933]/40 bg-[#071525] px-2.5 py-1.5 font-mono text-[10.5px] text-[#FF9933]"
              >
                <span>
                  {voiceStatus === 'recording'
                    ? `Recording (${Math.floor(voiceElapsed / 60)}:${String(
                        voiceElapsed % 60
                      ).padStart(2, '0')} / 1:00) — click Stop to review transcript`
                    : 'Transcribing speech into editable draft...'}
                </span>
              </div>
            )}

            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask QUANTA or speak to edit draft..."
                disabled={isLoading}
                maxLength={2000}
                aria-label="Message QUANTA"
                className="max-h-24 min-h-[44px] flex-1 resize-none border border-[#55C8F2]/30 bg-[#071525] px-3 py-2.5 text-xs text-white placeholder-[#B8C6D5]/55 focus:border-[#55C8F2] focus:outline-none disabled:opacity-60 sm:text-sm"
              />
              <VoiceInputButton
                compact
                disabled={isLoading}
                onStatusChange={(s, elapsed) => {
                  setVoiceStatus(s);
                  setVoiceElapsed(elapsed);
                }}
                onTranscript={(transcript) => {
                  setErrorMsg(null);
                  setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
                  inputRef.current?.focus();
                }}
                onError={(msg) => setErrorMsg(msg)}
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim() || !isOnline}
                aria-label="Send message to QUANTA"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-[#55C8F2] bg-[#55C8F2] px-3.5 font-display text-xs font-bold uppercase tracking-wider text-[#071525] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-2 font-mono text-[10px] text-[#B8C6D5]/75">
              <span>Grounded in SV-001A · Independent research portal</span>
              <span className="hidden sm:inline">Drag icon to move · Alt+Arrows</span>
            </div>
          </form>
        </section>
      )}

      {/* Movable Floating Launcher Button */}
      <button
        ref={launcherBtnRef}
        type="button"
        onPointerDown={handleLauncherPointerDown}
        onPointerMove={handleLauncherPointerMove}
        onPointerUp={handleLauncherPointerUp}
        onPointerCancel={handleLauncherPointerUp}
        onKeyDown={handleLauncherKeyDown}
        onClick={(e) => {
          if (suppressNextClickRef.current) {
            e.preventDefault();
            suppressNextClickRef.current = false;
            return;
          }
          setIsOpen((prev) => !prev);
        }}
        style={{
          left: `${effectivePos.x}px`,
          top: `${effectivePos.y}px`,
          touchAction: 'none',
        }}
        aria-label={
          isOpen
            ? 'Close QUANTA Assistant (drag to move button)'
            : 'Open QUANTA Assistant (drag to move button)'
        }
        aria-expanded={isOpen}
        title="Ask QUANTA — Drag to move anywhere on screen"
        className={`group fixed z-50 ${
          isOpen ? 'hidden sm:flex' : 'flex'
        } h-14 w-14 select-none items-center justify-center rounded-full border border-[#55C8F2]/80 bg-[#071525] text-[#55C8F2] shadow-[0_0_24px_rgba(85,200,242,0.38)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#55C8F2] ${
          isDragging
            ? 'scale-105 cursor-grabbing border-[#FF9933] shadow-[0_0_32px_rgba(255,153,51,0.55)]'
            : 'cursor-grab transition-shadow duration-200 hover:scale-105 hover:border-white hover:bg-[#10243C] hover:shadow-[0_0_30px_rgba(85,200,242,0.58)]'
        }`}
      >
        {isOpen ? (
          <X className="h-6 w-6 text-white" />
        ) : (
          <svg
            viewBox="0 0 36 36"
            className="h-7 w-7 transition-transform duration-300 group-hover:rotate-12"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="18"
              cy="18"
              r="13"
              stroke="#55C8F2"
              strokeWidth="1.4"
              strokeDasharray="3 2.5"
            />
            <circle cx="18" cy="18" r="8" stroke="#55C8F2" strokeOpacity="0.45" strokeWidth="1" />
            <circle cx="18" cy="18" r="3.2" fill="#FF9933" />
            <circle cx="18" cy="5" r="1.8" fill="#55C8F2" />
            <circle cx="29.3" cy="24.5" r="1.8" fill="#55C8F2" />
            <circle cx="6.7" cy="24.5" r="1.8" fill="#55C8F2" />
          </svg>
        )}
      </button>
    </>
  );
};
