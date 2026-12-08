import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Compass,
  Copy,
  Check,
  Download,
  Film,
  Loader2,
  Orbit,
  Pause,
  Play,
  Radio,
  AlertTriangle,
  Sparkles,
  Clock,
  Send,
} from 'lucide-react';
import { DocumentaryCinemaStage } from '../components/journey/DocumentaryCinemaStage';
import { VoiceInputButton } from '../components/VoiceInputButton';
import {
  DOCUMENTARY_MISSION_TIMELINE,
  DOCUMENTARY_SCENES,
  DOCUMENTARY_TOTAL_DURATION_SEC,
  buildSrtTranscript,
  buildWebVttTranscript,
  type DocumentarySceneSpec,
} from '../data/documentaryData';
import { PROBE_FLEET, SCIENTIFIC_DOMAINS } from '../data/missionData';
import type { JourneyContextState, PageId } from '../types/mission';
import {
  DocumentaryAudioEngine,
  type DocumentaryAudioState,
} from '../utils/documentaryAudioEngine';

interface MissionJourneyPageProps {
  onNavigate: (page: PageId) => void;
  onUpdateContext: (ctx: JourneyContextState) => void;
  onAskQuanta: (prompt: string, ctx: JourneyContextState) => void;
}

type JourneyTab = 'timeline' | 'probes' | 'distance' | 'production';

const QUICK_JOURNEY_QUESTIONS = [
  'Why target 1 light-day within 25 years?',
  'Why are six independent probes needed?',
  'What does Probe P-04 investigate?',
  'Why does Mothercraft MC-00 continue operating?',
];

export const MissionJourneyPage: React.FC<MissionJourneyPageProps> = ({
  onNavigate,
  onUpdateContext,
  onAskQuanta,
}) => {
  const [hasStarted, setHasStarted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTimeSec, setCurrentTimeSec] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [selectedProbeId, setSelectedProbeId] = useState<string>('P-01');
  const [activeTab, setActiveTab] = useState<JourneyTab>('timeline');
  const [voiceFeedbackErr, setVoiceFeedbackErr] = useState<string | null>(null);
  const [voiceDraft, setVoiceDraft] = useState('');
  const [copiedSceneNum, setCopiedSceneNum] = useState<number | null>(null);

  // On-demand Video Clip Studio state (gemini-omni-1.2-flash)
  const [studioSceneNum, setStudioSceneNum] = useState<number>(1);
  const [studioAspect, setStudioAspect] = useState<'16:9' | '9:16'>('16:9');
  const [studioPrompt, setStudioPrompt] = useState<string>(
    DOCUMENTARY_SCENES[0].omniVideoPrompt
  );
  const [studioGenerating, setStudioGenerating] = useState(false);
  const [studioError, setStudioError] = useState<string | null>(null);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);

  const [audioState, setAudioState] = useState<DocumentaryAudioState>({
    voiceEnabled: true,
    musicEnabled: true,
    volume: 0.72,
    voiceStatus: 'idle',
    voiceNote: null,
  });

  const audioEngineRef = useRef<DocumentaryAudioEngine | null>(null);
  const lastTickRef = useRef<number | null>(null);

  const activeScene = useMemo(
    () =>
      DOCUMENTARY_SCENES.find(
        (s) => currentTimeSec >= s.startSec && currentTimeSec < s.endSec
      ) || DOCUMENTARY_SCENES[DOCUMENTARY_SCENES.length - 1],
    [currentTimeSec]
  );

  const journeyContext = useMemo<JourneyContextState>(
    () => ({
      activeSceneNumber: activeScene.sceneNumber,
      sceneTitle: activeScene.title,
      currentTimeSec,
      totalDurationSec: DOCUMENTARY_TOTAL_DURATION_SEC,
      selectedProbeId,
      isPlaying,
      playbackRate,
    }),
    [
      activeScene.sceneNumber,
      activeScene.title,
      currentTimeSec,
      selectedProbeId,
      isPlaying,
      playbackRate,
    ]
  );

  useEffect(() => {
    onUpdateContext(journeyContext);
  }, [journeyContext, onUpdateContext]);

  useEffect(() => {
    const engine = new DocumentaryAudioEngine((next) => setAudioState(next));
    audioEngineRef.current = engine;
    return () => {
      engine.dispose();
      audioEngineRef.current = null;
    };
  }, []);

  // Continuous playback clock loop
  useEffect(() => {
    if (!isPlaying) {
      lastTickRef.current = null;
      return;
    }

    lastTickRef.current = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const prev = lastTickRef.current ?? now;
      lastTickRef.current = now;
      const deltaSec = ((now - prev) / 1000) * playbackRate;

      setCurrentTimeSec((curr) => {
        const next = curr + deltaSec;
        if (next >= DOCUMENTARY_TOTAL_DURATION_SEC) {
          setIsPlaying(false);
          return DOCUMENTARY_TOTAL_DURATION_SEC;
        }
        return next;
      });
    }, 50);

    return () => window.clearInterval(timer);
  }, [isPlaying, playbackRate]);

  // Synchronise Gemini TTS voice & scene-adaptive score
  useEffect(() => {
    if (!hasStarted) return;
    audioEngineRef.current?.syncPlayback(
      isPlaying,
      activeScene.sceneNumber,
      Math.max(0, currentTimeSec - activeScene.startSec),
      playbackRate
    );
  }, [
    hasStarted,
    isPlaying,
    activeScene.sceneNumber,
    activeScene.startSec,
    playbackRate,
    // Deliberately keep currentTimeSec out except via activeScene transitions;
    // seek/chapter handlers explicitly trigger audio seek.
  ]);

  const handleStartDocumentary = () => {
    setHasStarted(true);
    if (currentTimeSec >= DOCUMENTARY_TOTAL_DURATION_SEC - 0.5) {
      setCurrentTimeSec(0);
    }
    setIsPlaying(true);
    const startScene =
      DOCUMENTARY_SCENES.find(
        (s) => currentTimeSec >= s.startSec && currentTimeSec < s.endSec
      ) || DOCUMENTARY_SCENES[0];
    audioEngineRef.current?.syncPlayback(
      true,
      startScene.sceneNumber,
      Math.max(0, currentTimeSec - startScene.startSec),
      playbackRate
    );
  };

  const handlePlayPause = () => {
    if (!hasStarted) {
      handleStartDocumentary();
      return;
    }
    if (!isPlaying && currentTimeSec >= DOCUMENTARY_TOTAL_DURATION_SEC - 0.5) {
      setCurrentTimeSec(0);
      setIsPlaying(true);
      audioEngineRef.current?.syncPlayback(true, 1, 0, playbackRate);
      return;
    }
    const nextPlay = !isPlaying;
    setIsPlaying(nextPlay);
    audioEngineRef.current?.syncPlayback(
      nextPlay,
      activeScene.sceneNumber,
      Math.max(0, currentTimeSec - activeScene.startSec),
      playbackRate
    );
  };

  const handleReplay = () => {
    setHasStarted(true);
    setCurrentTimeSec(0);
    setIsPlaying(true);
    audioEngineRef.current?.syncPlayback(true, 1, 0, playbackRate);
    audioEngineRef.current?.triggerSceneNarration(1, 0);
  };

  const handleSeek = (sec: number) => {
    const clamped = Math.max(0, Math.min(DOCUMENTARY_TOTAL_DURATION_SEC, sec));
    setCurrentTimeSec(clamped);
    const targetScene =
      DOCUMENTARY_SCENES.find((s) => clamped >= s.startSec && clamped < s.endSec) ||
      DOCUMENTARY_SCENES[DOCUMENTARY_SCENES.length - 1];
    if (hasStarted) {
      audioEngineRef.current?.syncPlayback(
        isPlaying,
        targetScene.sceneNumber,
        Math.max(0, clamped - targetScene.startSec),
        playbackRate
      );
      audioEngineRef.current?.triggerSceneNarration(
        targetScene.sceneNumber,
        Math.max(0, clamped - targetScene.startSec)
      );
    }
  };

  const handleSelectChapter = (scene: DocumentarySceneSpec) => {
    setHasStarted(true);
    setCurrentTimeSec(scene.startSec);
    setIsPlaying(true);
    audioEngineRef.current?.syncPlayback(true, scene.sceneNumber, 0, playbackRate);
    audioEngineRef.current?.triggerSceneNarration(scene.sceneNumber, 0);
  };

  const handleDownloadTranscript = (format: 'vtt' | 'srt') => {
    const content =
      format === 'vtt' ? buildWebVttTranscript() : buildSrtTranscript();
    const blob = new Blob([content], {
      type: format === 'vtt' ? 'text/vtt;charset=utf-8' : 'application/x-subrip;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `super-voyager-mission-journey.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyPrompt = async (sceneNumber: number, prompt: string) => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopiedSceneNum(sceneNumber);
      window.setTimeout(() => setCopiedSceneNum(null), 1800);
    } catch {
      // Ignore clipboard permissions
    }
  };

  const handleSelectStudioScene = (sceneNumber: number) => {
    setStudioSceneNum(sceneNumber);
    const found = DOCUMENTARY_SCENES.find((s) => s.sceneNumber === sceneNumber);
    if (found) {
      setStudioPrompt(found.omniVideoPrompt);
    }
    setStudioError(null);
  };

  const handleGenerateOmniClip = async () => {
    if (studioGenerating || !studioPrompt.trim()) return;
    setStudioGenerating(true);
    setStudioError(null);
    setGeneratedVideoUrl(null);

    try {
      const res = await fetch('/api/documentary/generate-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sceneNumber: studioSceneNum,
          prompt: studioPrompt.trim(),
          aspectRatio: studioAspect,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.videoBase64) {
        throw new Error(
          typeof data.error === 'string'
            ? data.error
            : `Video generation failed with status ${res.status}.`
        );
      }
      const mime = typeof data.mimeType === 'string' ? data.mimeType : 'video/mp4';
      setGeneratedVideoUrl(`data:${mime};base64,${data.videoBase64}`);
    } catch (err) {
      setStudioError(
        err instanceof Error
          ? err.message
          : 'Unable to generate AI video clip right now.'
      );
    } finally {
      setStudioGenerating(false);
    }
  };

  const selectedProbe = useMemo(
    () => PROBE_FLEET.find((p) => p.id === selectedProbeId) || PROBE_FLEET[0],
    [selectedProbeId]
  );

  return (
    <div className="min-h-screen bg-[#071525] text-white">
      {/* Documentary Page Header */}
      <section className="border-b border-[#55C8F2]/20 bg-[#0A1B2E] blueprint-grid-fine">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="max-w-4xl">
              <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#FF9933]">
                SUPER VOYAGER · CINEMATIC AEROSPACE DOCUMENTARY · SV-001A / SV-001A-Q3B-3
              </div>
              <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
                THE MISSION JOURNEY — FROM EARTH TO THE INTERSTELLAR FRONTIER
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#B8C6D5]">
                A continuous nine-scene aerospace documentary tracing SUPER VOYAGER from conceptual Earth departure through outer-heliosphere transit, the proposed one-light-day benchmark (~173.14 AU within 25 years), and sequential deployment of six independent scientific probes (P1–P6).
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigate('explorer')}
                className="inline-flex items-center gap-1.5 border border-[#FF9933]/60 bg-[#071525] px-3 py-2 font-mono text-xs text-[#FF9933] transition-colors hover:bg-[#FF9933] hover:text-[#071525]"
              >
                <span>3D Mission Explorer</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('architecture')}
                className="inline-flex items-center gap-1.5 border border-[#55C8F2]/40 bg-[#071525] px-3 py-2 font-mono text-xs text-[#55C8F2] transition-colors hover:bg-[#55C8F2] hover:text-[#071525]"
              >
                <span>Mission Architecture</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('documentation')}
                className="inline-flex items-center gap-1.5 border border-[#55C8F2]/30 bg-[#071525] px-3 py-2 font-mono text-xs text-[#B8C6D5] transition-colors hover:border-[#55C8F2] hover:text-white"
              >
                <span>Source PDFs</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="mt-5 border-l-2 border-[#FF9933] bg-[#071525]/85 px-4 py-2.5 text-xs text-[#B8C6D5]">
            <strong className="font-mono uppercase tracking-wider text-[#FF9933]">
              Scientific Honesty Notice:
            </strong>{' '}
            SUPER VOYAGER is an independent conceptual student research proposal, not an approved space agency mission. Visualisations of launch vehicles, propulsion regimes, and outer-cruise scenes are conceptual models anchored in SV-001A / SV-001A-Q3B-3 documentation.
          </div>
        </div>
      </section>

      {/* Main Cinema Stage + Active Scene Inspector */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <DocumentaryCinemaStage
          currentTimeSec={currentTimeSec}
          isPlaying={isPlaying}
          hasStarted={hasStarted}
          playbackRate={playbackRate}
          audioState={audioState}
          onPlayPause={handlePlayPause}
          onStartDocumentary={handleStartDocumentary}
          onReplay={handleReplay}
          onSeek={handleSeek}
          onChangeSpeed={setPlaybackRate}
          onToggleVoice={() =>
            audioEngineRef.current?.setVoiceEnabled(
              !audioState.voiceEnabled,
              activeScene.sceneNumber,
              Math.max(0, currentTimeSec - activeScene.startSec)
            )
          }
          onToggleMusic={() =>
            audioEngineRef.current?.setMusicEnabled(!audioState.musicEnabled)
          }
          onChangeVolume={(vol) => audioEngineRef.current?.setVolume(vol)}
          onSelectChapter={handleSelectChapter}
        />

        {/* Active Scene Narration Card & Voice/Text QUANTA Prompt Bar */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="border border-[#55C8F2]/25 bg-[#10243C]/55 p-5 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#55C8F2]/15 pb-3">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#FF9933]">
                  Now Showing · {activeScene.chapterLabel}
                </span>
                <h2 className="mt-0.5 font-display text-lg font-bold text-white">
                  {activeScene.title}
                </h2>
              </div>
              <span className="border border-[#55C8F2]/35 bg-[#071525] px-2.5 py-1 font-mono text-[10px] text-[#55C8F2]">
                {activeScene.epistemicTag}
              </span>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[#E2EDF8]">
              “{activeScene.narrationScript}”
            </p>

            <div className="mt-4 grid gap-2 sm:grid-cols-3">
              {activeScene.keyFacts.map((fact) => (
                <div
                  key={fact}
                  className="border border-[#55C8F2]/15 bg-[#071525]/85 p-2.5 text-xs leading-snug text-[#B8C6D5]"
                >
                  {fact}
                </div>
              ))}
            </div>

            <div className="mt-3 font-mono text-[11px] text-[#B8C6D5]/80">
              Musical Cue: <span className="text-[#FF9933]">{activeScene.musicalCue}</span>
            </div>
          </div>

          {/* Ask QUANTA via Text or Voice Microphone (gemini-3.5-transcribe) */}
          <div className="flex flex-col justify-between border border-[#55C8F2]/25 bg-[#0A1B2E] p-5 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="font-mono text-[11px] uppercase tracking-widest text-[#55C8F2]">
                  Ask QUANTA About This Scene
                </div>
                <VoiceInputButton
                  onTranscript={(transcript) => {
                    setVoiceFeedbackErr(null);
                    setVoiceDraft((prev) => (prev ? `${prev} ${transcript}` : transcript));
                  }}
                  onError={(err) => setVoiceFeedbackErr(err)}
                  label="Speak Question"
                />
              </div>

              <p className="mt-2 text-xs leading-relaxed text-[#B8C6D5]">
                Speak with your microphone or type below to review and edit your question before asking QUANTA with live scene context ({activeScene.title}).
              </p>

              {voiceFeedbackErr && (
                <div className="mt-2 border border-[#FF9933]/50 bg-[#071525] p-2 font-mono text-[11px] text-[#FF9933]">
                  {voiceFeedbackErr}
                </div>
              )}

              <div className="mt-3 space-y-2 border border-[#55C8F2]/25 bg-[#071525] p-2.5">
                <label htmlFor="journey-voice-draft" className="sr-only">
                  Review or edit your question for QUANTA
                </label>
                <textarea
                  id="journey-voice-draft"
                  rows={2}
                  value={voiceDraft}
                  onChange={(e) => setVoiceDraft(e.target.value)}
                  placeholder="Transcribed voice text appears here for review/editing, or type your scene question..."
                  maxLength={2000}
                  className="w-full resize-none border border-[#55C8F2]/20 bg-[#0A1B2E] p-2 text-xs text-white placeholder-[#B8C6D5]/55 focus:border-[#55C8F2] focus:outline-none"
                />
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setVoiceDraft('');
                      setVoiceFeedbackErr(null);
                    }}
                    disabled={!voiceDraft}
                    className="border border-[#55C8F2]/20 px-2.5 py-1 font-mono text-[10px] text-[#B8C6D5] hover:border-[#55C8F2] hover:text-white disabled:opacity-40"
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const trimmed = voiceDraft.trim();
                      if (!trimmed) return;
                      onAskQuanta(trimmed, journeyContext);
                      setVoiceDraft('');
                    }}
                    disabled={!voiceDraft.trim()}
                    className="inline-flex min-h-[34px] items-center gap-1.5 border border-[#55C8F2] bg-[#55C8F2] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#071525] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Send className="h-3 w-3" />
                    <span>Ask QUANTA</span>
                  </button>
                </div>
              </div>

              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {QUICK_JOURNEY_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => onAskQuanta(q, journeyContext)}
                    className="border border-[#55C8F2]/25 bg-[#071525] px-3 py-2 text-left text-xs text-[#B8C6D5] transition-colors hover:border-[#55C8F2] hover:text-white"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-[#55C8F2]/15 pt-3 font-mono text-[10px] text-[#B8C6D5]/80">
              <span>
                Voice transcription powered by <code className="text-[#55C8F2]">gemini-3.5-transcribe</code>
              </span>
              <button
                type="button"
                onClick={() =>
                  onAskQuanta(
                    `Explain Scene ${activeScene.sceneNumber} (${activeScene.title}) and distinguish what is documented vs. conceptual.`,
                    journeyContext
                  )
                }
                className="text-[#FF9933] hover:underline"
              >
                Explain Active Scene →
              </button>
            </div>
          </div>
        </div>

        {/* Companion Interactive Exploration Modules Tabs */}
        <div className="mt-10 border border-[#55C8F2]/25 bg-[#0A1B2E]">
          <div className="flex flex-wrap border-b border-[#55C8F2]/20 bg-[#071525]">
            {[
              { id: 'timeline', label: 'A · Mission Timeline & Scenes', icon: Clock },
              { id: 'probes', label: 'B · Six-Probe Deployment Explorer', icon: Orbit },
              { id: 'distance', label: 'C · One-Light-Day Distance Tracker', icon: Compass },
              { id: 'production', label: 'D · Script, Subtitles & Video Studio', icon: Film },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as JourneyTab)}
                  className={`flex items-center gap-2 border-r border-[#55C8F2]/15 px-4 py-3 font-mono text-xs transition-colors ${
                    isActive
                      ? 'bg-[#10243C] font-semibold text-[#55C8F2] shadow-[inset_0_-2px_0_#55C8F2]'
                      : 'text-[#B8C6D5] hover:bg-[#10243C]/40 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="p-5 sm:p-6">
            {/* TAB A: Mission Timeline & Scene Index */}
            {activeTab === 'timeline' && (
              <div className="space-y-6">
                <div>
                  <h3 className="font-display text-lg font-bold text-white">
                    Mission Phase Timeline — Documented Objectives vs. Hypothetical Timing
                  </h3>
                  <p className="mt-1 text-xs text-[#B8C6D5]">
                    Calendar launch years and propulsion schedules are not fixed in SV-001A. Illustrative phases below separate confirmed objectives from unresolved timing studies.
                  </p>

                  <div className="mt-4 grid gap-3 md:grid-cols-5">
                    {DOCUMENTARY_MISSION_TIMELINE.map((phase) => (
                      <div
                        key={phase.phaseCode}
                        className="flex flex-col justify-between border border-[#55C8F2]/20 bg-[#071525] p-3.5"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-bold text-[#55C8F2]">
                              {phase.phaseCode}
                            </span>
                            <span
                              className={`px-1.5 py-0.5 font-mono text-[9px] uppercase ${
                                phase.epistemicStatus === 'Documented Objective'
                                  ? 'border border-[#73D99F]/40 text-[#73D99F]'
                                  : 'border border-[#FF9933]/40 text-[#FF9933]'
                              }`}
                            >
                              {phase.epistemicStatus === 'Documented Objective'
                                ? 'Documented'
                                : 'Conceptual'}
                            </span>
                          </div>
                          <div className="mt-2 text-sm font-semibold text-white">
                            {phase.title}
                          </div>
                          <div className="mt-1 font-mono text-[10px] text-[#FF9933]">
                            {phase.timingLabel}
                          </div>
                          <p className="mt-2 text-xs leading-relaxed text-[#B8C6D5]">
                            {phase.summary}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-[#55C8F2]/15 pt-5">
                  <div className="mb-3 font-mono text-xs uppercase tracking-widest text-[#55C8F2]">
                    All Nine Documentary Chapters (Select Any Scene to Watch)
                  </div>
                  <div className="grid gap-3 md:grid-cols-3">
                    {DOCUMENTARY_SCENES.map((scene) => {
                      const active = scene.sceneNumber === activeScene.sceneNumber;
                      return (
                        <button
                          key={scene.sceneNumber}
                          type="button"
                          onClick={() => handleSelectChapter(scene)}
                          className={`border p-3.5 text-left transition-colors ${
                            active
                              ? 'border-[#55C8F2] bg-[#10243C]'
                              : 'border-[#55C8F2]/20 bg-[#071525] hover:border-[#55C8F2]/50'
                          }`}
                        >
                          <div className="flex items-center justify-between font-mono text-[10px]">
                            <span className="text-[#FF9933]">{scene.chapterLabel}</span>
                            <span className="text-[#55C8F2]">{scene.durationSec}s</span>
                          </div>
                          <div className="mt-1 text-sm font-semibold text-white">
                            {scene.title}
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-[#B8C6D5]">
                            {scene.shortSummary}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB B: Six-Probe Deployment Explorer */}
            {activeTab === 'probes' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-bold text-white">
                      Six-Probe Cyclic Double-Overlap Allocation (SV-001A-Q3B-3)
                    </h3>
                    <p className="mt-1 text-xs text-[#B8C6D5]">
                      Select any deployed probe (P1–P6) to verify its three scientific domains, overlapping neighbour calibrations, and mission links.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleSeek(308)}
                      className="inline-flex items-center gap-1.5 border border-[#FF9933] bg-[#FF9933]/15 px-3 py-1.5 font-mono text-xs text-[#FF9933] hover:bg-[#FF9933] hover:text-[#071525]"
                    >
                      <Play className="h-3.5 w-3.5" />
                      <span>Jump to Scene 7 Deployment</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('phenomena')}
                      className="inline-flex items-center gap-1.5 border border-[#55C8F2]/40 bg-[#071525] px-3 py-1.5 font-mono text-xs text-[#55C8F2] hover:bg-[#55C8F2] hover:text-[#071525]"
                    >
                      <span>Open Phenomena Lab</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
                  {PROBE_FLEET.map((probe) => {
                    const isSel = probe.id === selectedProbe.id;
                    return (
                      <button
                        key={probe.id}
                        type="button"
                        onClick={() => setSelectedProbeId(probe.id)}
                        className={`border p-3 text-left transition-colors ${
                          isSel
                            ? 'border-[#55C8F2] bg-[#10243C] text-white'
                            : 'border-[#55C8F2]/20 bg-[#071525] text-[#B8C6D5] hover:border-[#55C8F2]/50'
                        }`}
                      >
                        <div className="font-mono text-xs font-bold text-[#FF9933]">
                          {probe.id}
                        </div>
                        <div className="mt-1 font-mono text-[10px] text-[#55C8F2]">
                          {probe.domains.join(' · ')}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="grid gap-5 border border-[#55C8F2]/25 bg-[#071525] p-5 lg:grid-cols-12">
                  <div className="lg:col-span-5">
                    <div className="font-mono text-[10px] uppercase tracking-widest text-[#FF9933]">
                      Selected Spacecraft Node
                    </div>
                    <h4 className="mt-1 font-display text-xl font-bold text-white">
                      {selectedProbe.name}
                    </h4>
                    <p className="mt-2 text-xs leading-relaxed text-[#B8C6D5]">
                      {selectedProbe.roleSummary}
                    </p>
                    <div className="mt-4 space-y-1.5 border-t border-[#55C8F2]/15 pt-3 font-mono text-[11px]">
                      <div className="text-[#B8C6D5]">
                        Left Overlap:{' '}
                        <span className="text-[#55C8F2]">
                          {selectedProbe.adjacentOverlapLeft.probeId} (
                          {selectedProbe.adjacentOverlapLeft.shared.join(', ')})
                        </span>
                      </div>
                      <div className="text-[#B8C6D5]">
                        Right Overlap:{' '}
                        <span className="text-[#55C8F2]">
                          {selectedProbe.adjacentOverlapRight.probeId} (
                          {selectedProbe.adjacentOverlapRight.shared.join(', ')})
                        </span>
                      </div>
                      <div className="text-[#B8C6D5]">
                        Optional PUI Trade:{' '}
                        <span className="text-[#FF9933]">
                          {selectedProbe.puiCandidate
                            ? 'Candidate (U-08 open)'
                            : 'Not baseline candidate'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3 lg:col-span-7">
                    {selectedProbe.domains.map((domId) => {
                      const dom = SCIENTIFIC_DOMAINS[domId];
                      return (
                        <div
                          key={domId}
                          className="border border-[#55C8F2]/20 bg-[#10243C]/65 p-3.5"
                        >
                          <div className="font-mono text-[10px] uppercase text-[#55C8F2]">
                            {dom.code}
                          </div>
                          <div className="mt-1 text-sm font-semibold text-white">
                            {dom.name}
                          </div>
                          <p className="mt-2 text-xs leading-relaxed text-[#B8C6D5]">
                            {dom.scientificPurpose}
                          </p>
                          <div className="mt-3 font-mono text-[10px] text-[#FF9933]">
                            Payload domain slice: {dom.preliminaryMassKg} · {dom.preliminaryPowerW}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB C: One-Light-Day Distance Tracker */}
            {activeTab === 'distance' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-bold text-white">
                      One-Light-Day Scale & Trajectory Benchmark Tracker
                    </h3>
                    <p className="mt-1 text-xs text-[#B8C6D5]">
                      Anchored to physical constants (c = 299,792.458 km/s) and NASA’s 18 November 2026 Voyager 1 confirmation.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleSeek(205)}
                      className="inline-flex items-center gap-1.5 border border-[#FF9933] bg-[#FF9933]/15 px-3 py-1.5 font-mono text-xs text-[#FF9933] hover:bg-[#FF9933] hover:text-[#071525]"
                    >
                      <Play className="h-3.5 w-3.5" />
                      <span>Watch Scene 5 Benchmark</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('distance')}
                      className="inline-flex items-center gap-1.5 border border-[#55C8F2]/40 bg-[#071525] px-3 py-1.5 font-mono text-xs text-[#55C8F2] hover:bg-[#55C8F2] hover:text-[#071525]"
                    >
                      <span>Open Cosmic Distance Simulator</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-4">
                  <div className="border border-[#55C8F2]/25 bg-[#071525] p-4">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#55C8F2]">
                      Exact One Light-Day
                    </div>
                    <div className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
                      173.14 AU
                    </div>
                    <div className="mt-1 font-mono text-[11px] text-[#B8C6D5]">
                      25.902 billion km · 24h one-way / 48h RTT
                    </div>
                  </div>
                  <div className="border border-[#73D99F]/30 bg-[#071525] p-4">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#73D99F]">
                      Voyager 1 (Historical Fact)
                    </div>
                    <div className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
                      ~49.2 yr
                    </div>
                    <div className="mt-1 font-mono text-[11px] text-[#B8C6D5]">
                      Reached 18 Nov 2026 at ~17.0 km/s (~61,155 km/h)
                    </div>
                  </div>
                  <div className="border border-[#FF9933]/40 bg-[#071525] p-4">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#FF9933]">
                      SUPER VOYAGER Benchmark
                    </div>
                    <div className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
                      ≤ 25 yr
                    </div>
                    <div className="mt-1 font-mono text-[11px] text-[#B8C6D5]">
                      ~32.85 km/s average (~6.93 AU/yr · 1.93× Voyager 1)
                    </div>
                  </div>
                  <div className="border border-[#55C8F2]/25 bg-[#071525] p-4">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#55C8F2]">
                      Solar Intensity at 173.14 AU
                    </div>
                    <div className="mt-1 font-mono text-2xl font-bold text-white tabular-nums">
                      0.0033%
                    </div>
                    <div className="mt-1 font-mono text-[11px] text-[#B8C6D5]">
                      1 / 29,977 of Earth irradiance · RPS/RTG essential
                    </div>
                  </div>
                </div>

                {/* Comparison Progress Bars */}
                <div className="space-y-3 border border-[#55C8F2]/20 bg-[#071525] p-4">
                  <div className="font-mono text-[11px] uppercase tracking-widest text-[#B8C6D5]">
                    Illustrative Average Cruise Speeds Required to Reach 173.14 AU
                  </div>
                  {[
                    {
                      label: 'Voyager 1 Historical Benchmark (~49.2 yr)',
                      speed: '17.0 km/s',
                      pct: 52,
                      color: 'bg-[#73D99F]',
                    },
                    {
                      label: 'SUPER VOYAGER 40-Year Trade Study',
                      speed: '20.5 km/s',
                      pct: 62,
                      color: 'bg-[#55C8F2]/70',
                    },
                    {
                      label: 'SUPER VOYAGER 30-Year Trade Study',
                      speed: '27.4 km/s',
                      pct: 83,
                      color: 'bg-[#55C8F2]',
                    },
                    {
                      label: 'SUPER VOYAGER 25-Year Target Benchmark (Unresolved U-04)',
                      speed: '32.85 km/s',
                      pct: 100,
                      color: 'bg-[#FF9933]',
                    },
                  ].map((row) => (
                    <div key={row.label} className="space-y-1">
                      <div className="flex justify-between font-mono text-xs">
                        <span className="text-[#B8C6D5]">{row.label}</span>
                        <span className="font-bold text-white tabular-nums">{row.speed}</span>
                      </div>
                      <div className="h-2 w-full bg-[#10243C]">
                        <div className={`h-full ${row.color}`} style={{ width: `${row.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB D: Full Narration Script, Subtitles & Gemini Omni 1.2 Flash Video Studio */}
            {activeTab === 'production' && (
              <div className="space-y-6">
                {/* Subtitle Download Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 border border-[#55C8F2]/25 bg-[#071525] p-4">
                  <div>
                    <div className="font-mono text-[11px] uppercase tracking-widest text-[#55C8F2]">
                      Synchronised English Subtitles & Narration Transcript
                    </div>
                    <p className="mt-1 text-xs text-[#B8C6D5]">
                      Download timed caption tracks (.VTT / .SRT) matching all nine documentary scenes (00:00 – 07:30).
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleDownloadTranscript('vtt')}
                      className="inline-flex items-center gap-1.5 border border-[#55C8F2] bg-[#10243C] px-3 py-2 font-mono text-xs text-[#55C8F2] hover:bg-[#55C8F2] hover:text-[#071525]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download .VTT</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadTranscript('srt')}
                      className="inline-flex items-center gap-1.5 border border-[#55C8F2]/40 bg-[#0A1B2E] px-3 py-2 font-mono text-xs text-[#B8C6D5] hover:border-[#55C8F2] hover:text-white"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download .SRT</span>
                    </button>
                  </div>
                </div>

                {/* On-Demand Gemini Omni 1.2 Flash Video Studio */}
                <div className="border border-[#FF9933]/35 bg-[#071525] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#55C8F2]/15 pb-3">
                    <div>
                      <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-[#FF9933]">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>On-Demand AI Video Clip Studio · gemini-omni-1.2-flash</span>
                      </div>
                      <h3 className="mt-1 font-display text-base font-bold text-white">
                        Generate an 8-Second Cinematic Shot from Scene Prompts
                      </h3>
                    </div>
                    <span className="border border-[#FF9933]/40 bg-[#10243C] px-2.5 py-1 font-mono text-[10px] text-[#FF9933]">
                      Paid Gemini API Key Required
                    </span>
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-[#B8C6D5]">
                    Pre-rendered MP4 video clips are not bundled in the repository because <code className="text-[#55C8F2]">gemini-omni-1.2-flash</code> video generation requires a paid Gemini API key. If your deployment uses a paid key, select any scene and aspect ratio (<code className="text-[#55C8F2]">16:9</code> or <code className="text-[#55C8F2]">9:16</code>) to render an 8-second 720p clip via the Interactions API.
                  </p>

                  <div className="mt-4 grid gap-4 md:grid-cols-12">
                    <div className="space-y-3 md:col-span-5">
                      <div>
                        <label
                          htmlFor="studio-scene-select"
                          className="block font-mono text-[10px] uppercase tracking-wider text-[#B8C6D5]"
                        >
                          Source Documentary Scene
                        </label>
                        <select
                          id="studio-scene-select"
                          value={studioSceneNum}
                          onChange={(e) => handleSelectStudioScene(Number(e.target.value))}
                          className="mt-1 w-full border border-[#55C8F2]/30 bg-[#0A1B2E] px-3 py-2 text-xs text-white focus:border-[#55C8F2] focus:outline-none"
                        >
                          {DOCUMENTARY_SCENES.map((s) => (
                            <option key={s.sceneNumber} value={s.sceneNumber}>
                              {s.chapterLabel} ({s.durationSec}s)
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <div className="font-mono text-[10px] uppercase tracking-wider text-[#B8C6D5]">
                          Aspect Ratio
                        </div>
                        <div className="mt-1 flex gap-2">
                          {(['16:9', '9:16'] as const).map((ar) => (
                            <button
                              key={ar}
                              type="button"
                              onClick={() => setStudioAspect(ar)}
                              className={`flex-1 border px-3 py-2 font-mono text-xs ${
                                studioAspect === ar
                                  ? 'border-[#55C8F2] bg-[#10243C] font-bold text-[#55C8F2]'
                                  : 'border-[#55C8F2]/25 bg-[#0A1B2E] text-[#B8C6D5]'
                              }`}
                            >
                              {ar === '16:9' ? '16:9 Landscape' : '9:16 Vertical'}
                            </button>
                          ))}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => void handleGenerateOmniClip()}
                        disabled={studioGenerating}
                        className="inline-flex w-full items-center justify-center gap-2 border border-[#FF9933] bg-[#FF9933] px-4 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-[#071525] transition-colors hover:bg-white disabled:opacity-50"
                      >
                        {studioGenerating ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Rendering 8s Clip...</span>
                          </>
                        ) : (
                          <>
                            <Film className="h-4 w-4" />
                            <span>Generate Video Clip ({studioAspect})</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="md:col-span-7">
                      <label
                        htmlFor="studio-prompt-input"
                        className="block font-mono text-[10px] uppercase tracking-wider text-[#B8C6D5]"
                      >
                        gemini-omni-1.2-flash Visual Prompt
                      </label>
                      <textarea
                        id="studio-prompt-input"
                        rows={5}
                        value={studioPrompt}
                        onChange={(e) => setStudioPrompt(e.target.value)}
                        className="mt-1 w-full border border-[#55C8F2]/30 bg-[#0A1B2E] p-3 text-xs leading-relaxed text-white focus:border-[#55C8F2] focus:outline-none"
                      />
                    </div>
                  </div>

                  {studioError && (
                    <div className="mt-4 flex items-start gap-2 border border-[#FF9933]/50 bg-[#10243C] p-3 text-xs text-[#FF9933]">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{studioError}</span>
                    </div>
                  )}

                  {generatedVideoUrl && (
                    <div className="mt-4 border border-[#55C8F2]/35 bg-[#040B14] p-3">
                      <div className="mb-2 flex items-center justify-between font-mono text-[11px] text-[#73D99F]">
                        <span>Generated Clip · Scene {studioSceneNum} ({studioAspect})</span>
                        <a
                          href={generatedVideoUrl}
                          download={`super-voyager-scene-${studioSceneNum}.mp4`}
                          className="text-[#55C8F2] hover:underline"
                        >
                          Download MP4
                        </a>
                      </div>
                      <video
                        controls
                        src={generatedVideoUrl}
                        className={`mx-auto bg-black ${
                          studioAspect === '9:16' ? 'max-h-[420px]' : 'w-full max-w-2xl'
                        }`}
                      />
                    </div>
                  )}
                </div>

                {/* Full Nine-Scene Script & Storyboard Prompts */}
                <div>
                  <div className="mb-3 font-mono text-xs uppercase tracking-widest text-[#55C8F2]">
                    Complete Nine-Scene Production Script & Visual Prompts
                  </div>
                  <div className="space-y-3">
                    {DOCUMENTARY_SCENES.map((scene) => (
                      <div
                        key={scene.sceneNumber}
                        className="border border-[#55C8F2]/20 bg-[#071525] p-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-[#FF9933]">
                              {scene.chapterLabel}
                            </span>
                            <span className="font-mono text-[11px] text-[#55C8F2]">
                              [{scene.startSec}s–{scene.endSec}s]
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleSelectChapter(scene)}
                              className="inline-flex items-center gap-1 border border-[#55C8F2]/35 px-2 py-1 font-mono text-[10px] text-[#55C8F2] hover:bg-[#55C8F2] hover:text-[#071525]"
                            >
                              <Radio className="h-3 w-3" />
                              <span>Play Scene</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void handleCopyPrompt(scene.sceneNumber, scene.omniVideoPrompt)
                              }
                              className="inline-flex items-center gap-1 border border-[#55C8F2]/25 px-2 py-1 font-mono text-[10px] text-[#B8C6D5] hover:border-[#55C8F2] hover:text-white"
                            >
                              {copiedSceneNum === scene.sceneNumber ? (
                                <>
                                  <Check className="h-3 w-3 text-[#73D99F]" />
                                  <span className="text-[#73D99F]">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" />
                                  <span>Copy Video Prompt</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-[#E2EDF8]">
                          <strong className="font-mono text-[10px] uppercase text-[#B8C6D5]">
                            Narration:{' '}
                          </strong>
                          {scene.narrationScript}
                        </p>
                        <p className="mt-1.5 text-[11px] leading-relaxed text-[#B8C6D5]">
                          <strong className="font-mono text-[10px] uppercase text-[#55C8F2]">
                            Visual Direction:{' '}
                          </strong>
                          {scene.visualDirection}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
