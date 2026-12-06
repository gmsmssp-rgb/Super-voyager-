import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Loader2,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import { NAV_ITEMS } from '../data/missionData';
import type {
  DistanceContextState,
  ExplorerContextState,
  JourneyContextState,
  PageId,
  PhenomenaContextState,
} from '../types/mission';
import { VoiceInputButton } from './VoiceInputButton';

interface QuantaChatbotProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  explorerContext?: ExplorerContextState;
  phenomenaContext?: PhenomenaContextState;
  distanceContext?: DistanceContextState;
  journeyContext?: JourneyContextState;
  pendingPrompt?: { id: number; text: string } | null;
  isOpen?: boolean;
  onToggleOpen?: (open: boolean) => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'model',
  text:
    'Welcome aboard. I am **QUANTA**, the mission knowledge assistant for **SUPER VOYAGER** (`SV-001A / SV-001A-Q3B-3`).\n\nAsk me about the Mothercraft and six-probe cyclic architecture, scientific payloads (`191.67 kg / 218.82 W`), the one-light-day trajectory benchmark (`173.14 AU`), feasibility, risks, or where to find specific documents. Note that SUPER VOYAGER is an independent conceptual student research proposal, not an approved space agency programme.',
};

const STARTER_PROMPTS = [
  'Explain the Mothercraft and 6-probe architecture',
  'What is the payload mass and power budget?',
  'Can it reach 1 light-day in 25 years?',
  'What does the ₹1,000 crore target cover?',
];

const SECTION_MENTIONS: Array<{ label: string; pageId: PageId }> = [
  { label: 'Mission Overview', pageId: 'overview' },
  { label: 'Scientific Motivation', pageId: 'motivation' },
  { label: 'Mission Journey Documentary', pageId: 'journey' },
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

function renderFormattedText(text: string): React.ReactNode {
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    const tokens = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    const renderedTokens = tokens.map((tok, tokIdx) => {
      if (tok.startsWith('**') && tok.endsWith('**') && tok.length > 4) {
        return (
          <strong key={tokIdx} className="font-semibold text-white">
            {tok.slice(2, -2)}
          </strong>
        );
      }
      if (tok.startsWith('`') && tok.endsWith('`') && tok.length > 2) {
        return (
          <code
            key={tokIdx}
            className="bg-[#071525] px-1 py-0.5 font-mono text-[11px] text-[#55C8F2]"
          >
            {tok.slice(1, -1)}
          </code>
        );
      }
      return <React.Fragment key={tokIdx}>{tok}</React.Fragment>;
    });

    return (
      <React.Fragment key={lineIdx}>
        {renderedTokens}
        {lineIdx < lines.length - 1 && <br />}
      </React.Fragment>
    );
  });
}

function getSuggestedNavPages(text: string, activePage: PageId): Array<{ label: string; pageId: PageId }> {
  const lower = text.toLowerCase();
  return SECTION_MENTIONS.filter(
    (s) => s.pageId !== activePage && lower.includes(s.label.toLowerCase())
  ).slice(0, 3);
}

export const QuantaChatbot: React.FC<QuantaChatbotProps> = ({
  activePage,
  onNavigate,
  explorerContext,
  phenomenaContext,
  distanceContext,
  journeyContext,
  pendingPrompt,
  isOpen: externalIsOpen,
  onToggleOpen: externalOnToggleOpen,
}) => {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const isOpen = externalIsOpen !== undefined ? externalIsOpen : internalIsOpen;
  const setIsOpen = (val: boolean | ((prev: boolean) => boolean)) => {
    const nextVal = typeof val === 'function' ? val(isOpen) : val;
    if (externalOnToggleOpen) {
      externalOnToggleOpen(nextVal);
    } else {
      setInternalIsOpen(nextVal);
    }
  };
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  const threadEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const currentPageLabel =
    NAV_ITEMS.find((item) => item.id === activePage)?.label || 'Home';

  useEffect(() => {
    if (isOpen) {
      threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, isOpen]);

  useEffect(() => {
    if (isOpen) {
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 80);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    if (pendingPrompt && pendingPrompt.text.trim()) {
      setIsOpen(true);
      void sendMessage(pendingPrompt.text);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt?.id]);

  const sendMessage = async (rawPrompt: string) => {
    const trimmed = rawPrompt.trim();
    if (!trimmed || isLoading) return;

    setErrorMsg(null);
    setLastFailedPrompt(null);

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const historyForApi = messages
      .filter((m) => m.id !== 'welcome')
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/quanta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historyForApi,
          currentPage: currentPageLabel,
          explorerContext: activePage === 'explorer' ? explorerContext : undefined,
          phenomenaContext: activePage === 'phenomena' ? phenomenaContext : undefined,
          distanceContext: activePage === 'distance' ? distanceContext : undefined,
          journeyContext: activePage === 'journey' ? journeyContext : undefined,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          typeof data.error === 'string'
            ? data.error
            : `Request failed with status ${res.status}.`
        );
      }

      if (typeof data.reply !== 'string' || !data.reply.trim()) {
        throw new Error('QUANTA returned an empty reply. Please try again.');
      }

      const modelMsg: ChatMessage = {
        id: `m-${Date.now()}`,
        role: 'model',
        text: data.reply.trim(),
      };
      setMessages((prev) => [...prev, modelMsg]);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to reach QUANTA right now. Please try again.';
      setErrorMsg(msg);
      setLastFailedPrompt(trimmed);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    if (isLoading) return;
    setMessages([WELCOME_MESSAGE]);
    setErrorMsg(null);
    setLastFailedPrompt(null);
    setInput('');
  };

  const handleRetry = () => {
    if (!lastFailedPrompt || isLoading) return;
    // Remove the failed duplicate user message before retrying cleanly
    setMessages((prev) => {
      const copy = [...prev];
      if (copy.length > 0 && copy[copy.length - 1].role === 'user') {
        copy.pop();
      }
      return copy;
    });
    void sendMessage(lastFailedPrompt);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(input);
    }
  };

  const showStarterPrompts = messages.length === 1 && !isLoading;

  return (
    <>
      {/* Chat Window */}
      {isOpen && (
        <section
          role="dialog"
          aria-label="QUANTA Mission Knowledge Assistant"
          className="fixed bottom-24 right-4 z-50 flex h-[min(74vh,560px)] w-[calc(100vw-2rem)] flex-col border border-[#55C8F2]/40 bg-[#071525] shadow-[0_0_32px_rgba(85,200,242,0.22)] sm:right-6 sm:w-[410px]"
        >
          {/* Aerospace Header */}
          <header className="flex items-center justify-between border-b border-[#55C8F2]/25 bg-[#10243C] px-4 py-3 blueprint-grid-fine">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full border border-[#55C8F2]/60 bg-[#071525] shadow-[0_0_12px_rgba(85,200,242,0.28)]">
                <svg viewBox="0 0 24 24" className="h-4 w-4 text-[#55C8F2]" fill="none" aria-hidden="true">
                  <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.4" strokeDasharray="2.5 2" />
                  <circle cx="12" cy="12" r="2.6" fill="#FF9933" />
                  <circle cx="12" cy="4" r="1.2" fill="#55C8F2" />
                  <circle cx="19" cy="16" r="1.2" fill="#55C8F2" />
                  <circle cx="5" cy="16" r="1.2" fill="#55C8F2" />
                </svg>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-sm font-bold tracking-wider text-white">
                    QUANTA
                  </h2>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#FF9933]">
                    AI ASSISTANT
                  </span>
                </div>
                <div className="font-mono text-[10px] text-[#B8C6D5]">
                  Context: {currentPageLabel}
                  {activePage === 'explorer' && explorerContext
                    ? ` · ${explorerContext.selectedCraft}`
                    : ''}
                  {activePage === 'phenomena' && phenomenaContext
                    ? ` · ${phenomenaContext.activeModule}`
                    : ''}
                  {activePage === 'distance' && distanceContext
                    ? ` · ${distanceContext.benchmarkYears} yr target`
                    : ''}
                  {activePage === 'journey' && journeyContext
                    ? ` · Scene ${journeyContext.activeSceneNumber}`
                    : ''}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleReset}
                disabled={isLoading || messages.length === 1}
                title="Reset conversation"
                aria-label="Reset conversation"
                className="border border-[#55C8F2]/25 bg-[#071525]/80 p-1.5 text-[#B8C6D5] transition-colors hover:border-[#55C8F2] hover:text-white disabled:opacity-40"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close QUANTA"
                aria-label="Close QUANTA chat"
                className="border border-[#55C8F2]/25 bg-[#071525]/80 p-1.5 text-[#B8C6D5] transition-colors hover:border-[#55C8F2] hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </header>

          {/* Scrollable Message Thread */}
          <div className="flex-1 space-y-3.5 overflow-y-auto px-4 py-4">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              const navLinks =
                !isUser && msg.id !== 'welcome'
                  ? getSuggestedNavPages(msg.text, activePage)
                  : [];

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-[#B8C6D5]/80">
                    {isUser ? 'Visitor' : 'QUANTA · SV-001A'}
                  </div>
                  <div
                    className={`max-w-[90%] border px-3.5 py-2.5 text-xs leading-relaxed sm:text-[13px] ${
                      isUser
                        ? 'border-[#55C8F2]/50 bg-[#18344F] text-white'
                        : 'border-[#55C8F2]/25 bg-[#10243C]/85 text-[#B8C6D5]'
                    }`}
                  >
                    {renderFormattedText(msg.text)}

                    {navLinks.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-[#55C8F2]/15 pt-2">
                        {navLinks.map((link) => (
                          <button
                            key={link.pageId}
                            type="button"
                            onClick={() => onNavigate(link.pageId)}
                            className="inline-flex items-center gap-1 border border-[#55C8F2]/40 bg-[#071525] px-2 py-1 font-mono text-[10px] text-[#55C8F2] transition-colors hover:bg-[#55C8F2] hover:text-[#071525]"
                          >
                            <span>Go to {link.label}</span>
                            <ArrowUpRight className="h-3 w-3" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Starter Prompt Suggestions */}
            {showStarterPrompts && (
              <div className="space-y-1.5 pt-1">
                <div className="font-mono text-[10px] uppercase tracking-widest text-[#FF9933]">
                  Suggested Mission Questions
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      className="border border-[#55C8F2]/30 bg-[#10243C]/70 px-2.5 py-1.5 text-left text-[11px] text-[#B8C6D5] transition-colors hover:border-[#55C8F2] hover:text-white"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Loading State */}
            {isLoading && (
              <div className="flex items-start gap-2 border border-[#55C8F2]/25 bg-[#10243C]/65 px-3.5 py-2.5 font-mono text-xs text-[#55C8F2]">
                <Loader2 className="mt-0.5 h-3.5 w-3.5 shrink-0 animate-spin" />
                <span>QUANTA is reviewing mission records...</span>
              </div>
            )}

            {/* Error State */}
            {errorMsg && (
              <div className="border border-[#FF9933]/50 bg-[#10243C] p-3 text-xs text-[#B8C6D5]">
                <div className="flex items-start gap-2 text-[#FF9933]">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
                {lastFailedPrompt && (
                  <button
                    type="button"
                    onClick={handleRetry}
                    className="mt-2 border border-[#55C8F2]/40 bg-[#071525] px-2.5 py-1 font-mono text-[11px] text-[#55C8F2] hover:bg-[#18344F]"
                  >
                    Retry Last Question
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
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask QUANTA about SUPER VOYAGER..."
                disabled={isLoading}
                maxLength={2000}
                aria-label="Message QUANTA"
                className="max-h-24 min-h-[38px] flex-1 resize-none border border-[#55C8F2]/30 bg-[#071525] px-3 py-2 text-xs text-white placeholder-[#B8C6D5]/55 focus:border-[#55C8F2] focus:outline-none disabled:opacity-60 sm:text-sm"
              />
              <VoiceInputButton
                compact
                disabled={isLoading}
                onTranscript={(transcript) =>
                  setInput((prev) => (prev ? `${prev} ${transcript}` : transcript))
                }
                onError={(msg) => setErrorMsg(msg)}
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                aria-label="Send message to QUANTA"
                className="inline-flex h-[38px] items-center justify-center border border-[#55C8F2] bg-[#55C8F2] px-3.5 font-display text-xs font-bold uppercase tracking-wider text-[#071525] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-1.5 font-mono text-[10px] text-[#B8C6D5]/75">
              Grounded in SV-001A conceptual proposal · Independent research portal
            </div>
          </form>
        </section>
      )}

      {/* Floating Circular Bottom-Right Launcher */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'Close QUANTA Assistant' : 'Open QUANTA Assistant'}
        aria-expanded={isOpen}
        title="Ask QUANTA — SUPER VOYAGER AI Assistant"
        className="group fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full border border-[#55C8F2]/80 bg-[#071525] text-[#55C8F2] shadow-[0_0_24px_rgba(85,200,242,0.38)] transition-all duration-200 hover:scale-105 hover:border-white hover:bg-[#10243C] hover:shadow-[0_0_30px_rgba(85,200,242,0.58)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#55C8F2] sm:right-6"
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
            <circle cx="18" cy="18" r="13" stroke="#55C8F2" strokeWidth="1.4" strokeDasharray="3 2.5" />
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
