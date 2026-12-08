import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Compass,
  Eye,
  GitCompare,
  Layers,
  MessageSquare,
  Microscope,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  RotateCcw,
  RotateCw,
  Sliders,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { SpacecraftViewport } from '../components/SpacecraftViewport';
import {
  CAMERA_PRESETS,
  DOMAIN_VISUAL_META,
  EXPLORATION_MODES,
  INSTRUMENT_EXPLORER_ENTRIES,
  MOTHERCRAFT_SUBSYSTEMS,
  PROBE_SUBSYSTEM_SPEC,
} from '../data/explorer3dData';
import { MISSION_META, PROBE_FLEET, SCIENTIFIC_DOMAINS } from '../data/missionData';
import type {
  AudioMode,
  CameraPreset,
  DomainId,
  ExplorerContextState,
  ExplorerMode,
  PageId,
  SpacecraftCraftId,
} from '../types/mission';
import { SpaceAudioEngine, type SpaceAudioStatus } from '../utils/spaceAudioEngine';

interface MissionExplorer3DPageProps {
  onNavigate: (page: PageId) => void;
  onUpdateContext: (ctx: ExplorerContextState) => void;
  onAskQuanta: (prompt: string, ctx: ExplorerContextState) => void;
}

type InspectorTab = 'inspector' | 'instruments' | 'compare';

export const MissionExplorer3DPage: React.FC<MissionExplorer3DPageProps> = ({
  onNavigate,
  onUpdateContext,
  onAskQuanta,
}) => {
  const [mode, setMode] = useState<ExplorerMode>('full');
  const [selectedCraft, setSelectedCraft] = useState<SpacecraftCraftId>('MC-00');
  const [selectedSubsystemId, setSelectedSubsystemId] = useState<string | null>('mc-comms');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('iso');
  const [presetTrigger, setPresetTrigger] = useState(0);
  const [resetTrigger, setResetTrigger] = useState(0);
  const [zoomTrigger, setZoomTrigger] = useState<{ dir: 1 | -1; seq: number }>({ dir: 1, seq: 0 });
  const [autoRotate, setAutoRotate] = useState(true);
  const [explodeAmount, setExplodeAmount] = useState(0);

  // Panels default collapsed on < 1280px viewports so the central 3D model stays unobstructed
  const [leftOpen, setLeftOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1280 : true
  );
  const [rightOpen, setRightOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : false
  );
  const [rightTab, setRightTab] = useState<InspectorTab>('inspector');

  // Two-probe comparison state
  const [compareProbeA, setCompareProbeA] = useState<string>('P-01');
  const [compareProbeB, setCompareProbeB] = useState<string>('P-02');

  // Instrument selection state
  const [selectedInstrumentId, setSelectedInstrumentId] = useState<string>(
    INSTRUMENT_EXPLORER_ENTRIES[0].id
  );

  // 3-state Ambient Space Audio Engine (Strictly Silent on initial mount — no autoplay)
  const audioEngineRef = useRef<SpaceAudioEngine | null>(null);
  const [audioStatus, setAudioStatus] = useState<SpaceAudioStatus>({
    mode: 'silent',
    volume: 0.45,
    source: 'idle',
    isLoading: false,
    errorNote: null,
  });

  useEffect(() => {
    const engine = new SpaceAudioEngine((status) => setAudioStatus(status));
    audioEngineRef.current = engine;
    setAudioStatus(engine.getStatus());
    return () => {
      engine.dispose();
      audioEngineRef.current = null;
    };
  }, []);

  const activeInstrument = useMemo(
    () =>
      INSTRUMENT_EXPLORER_ENTRIES.find((i) => i.id === selectedInstrumentId) ||
      INSTRUMENT_EXPLORER_ENTRIES[0],
    [selectedInstrumentId]
  );

  // Keep parent App & QUANTA synchronized with current 3D state
  useEffect(() => {
    onUpdateContext({
      selectedCraft,
      selectedSubsystemId,
      explorationMode: mode,
      comparedProbes: [compareProbeA, compareProbeB],
      selectedInstrumentId: activeInstrument.id,
      selectedInstrumentName: activeInstrument.name,
    });
  }, [
    selectedCraft,
    selectedSubsystemId,
    mode,
    compareProbeA,
    compareProbeB,
    activeInstrument.id,
    activeInstrument.name,
    onUpdateContext,
  ]);

  const activeProbeSpec = useMemo(
    () => PROBE_FLEET.find((p) => p.id === selectedCraft) || null,
    [selectedCraft]
  );

  const activeSubsystem = useMemo(() => {
    if (selectedCraft === 'MC-00') {
      return (
        MOTHERCRAFT_SUBSYSTEMS.find((s) => s.id === selectedSubsystemId) ||
        MOTHERCRAFT_SUBSYSTEMS[0]
      );
    }
    return PROBE_SUBSYSTEM_SPEC;
  }, [selectedCraft, selectedSubsystemId]);

  const activeModeSpec = useMemo(
    () => EXPLORATION_MODES.find((m) => m.id === mode) || EXPLORATION_MODES[0],
    [mode]
  );

  const handleSelectCraft = (craftId: SpacecraftCraftId, subsystemId: string | null = null) => {
    setSelectedCraft(craftId);
    if (craftId === 'MC-00') {
      setSelectedSubsystemId(subsystemId || 'mc-structure');
      if (mode === 'probe') setMode('mothercraft');
    } else {
      setSelectedSubsystemId('probe-architecture');
      if (mode === 'mothercraft') setMode('probe');
    }
    setRightTab('inspector');
    if (typeof window !== 'undefined' && window.innerWidth >= 768) {
      setRightOpen(true);
    }
  };

  const handleModeChange = (nextMode: ExplorerMode) => {
    setMode(nextMode);
    if (nextMode === 'mothercraft') {
      setSelectedCraft('MC-00');
      if (!selectedSubsystemId || selectedSubsystemId === 'probe-architecture') {
        setSelectedSubsystemId('mc-comms');
      }
    } else if (nextMode === 'probe' && selectedCraft === 'MC-00') {
      setSelectedCraft('P-01');
      setSelectedSubsystemId('probe-architecture');
    } else if (nextMode === 'exploded') {
      setExplodeAmount((prev) => (prev < 0.35 ? 0.9 : prev));
    } else {
      setExplodeAmount(0);
    }
    if (nextMode === 'payload') {
      setRightTab('instruments');
    }
  };

  const handleResetView = () => {
    setCameraPreset('iso');
    setAutoRotate(true);
    setExplodeAmount(mode === 'exploded' ? 0.9 : 0);
    setResetTrigger((n) => n + 1);
  };

  const handleAudioModeChange = (nextAudio: AudioMode) => {
    void audioEngineRef.current?.setMode(nextAudio);
  };

  const handleVolumeChange = (val: number) => {
    audioEngineRef.current?.setVolume(val);
  };

  // Two-probe comparison calculations
  const probeA = PROBE_FLEET.find((p) => p.id === compareProbeA) || PROBE_FLEET[0];
  const probeB = PROBE_FLEET.find((p) => p.id === compareProbeB) || PROBE_FLEET[1];
  const sharedDomains = probeA.domains.filter((d) => probeB.domains.includes(d));
  const uniqueA = probeA.domains.filter((d) => !probeB.domains.includes(d));
  const uniqueB = probeB.domains.filter((d) => !probeA.domains.includes(d));

  const currentContext: ExplorerContextState = {
    selectedCraft,
    selectedSubsystemId,
    explorationMode: mode,
    comparedProbes: [compareProbeA, compareProbeB],
    selectedInstrumentId: activeInstrument.id,
    selectedInstrumentName: activeInstrument.name,
  };

  const askQuantaSelection = () => {
    const label =
      selectedCraft === 'MC-00'
        ? `${activeSubsystem.name} on Mothercraft MC-00`
        : `${selectedCraft} (${activeProbeSpec?.domainNames.join(', ')})`;
    onAskQuanta(
      `Explain the engineering role, scientific significance, and conceptual limitations of ${label} while I inspect it in the ${activeModeSpec.label}.`,
      currentContext
    );
  };

  const askQuantaComparison = () => {
    onAskQuanta(
      `Compare scientific probes ${probeA.id} and ${probeB.id}: how do their overlapping and unique measurement domains support distributed cross-calibration?`,
      currentContext
    );
  };

  return (
    <div className="flex flex-col bg-[#040B14] text-white">
      {/* Top Laboratory Telemetry Bar */}
      <div className="border-b border-[#55C8F2]/25 bg-[#071525] px-4 py-2.5 sm:px-6">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setLeftOpen((v) => !v)}
              aria-label={leftOpen ? 'Collapse spacecraft fleet panel' : 'Open spacecraft fleet panel'}
              className="inline-flex items-center gap-1.5 border border-[#55C8F2]/35 bg-[#10243C] px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[#55C8F2] transition-colors hover:border-[#55C8F2] hover:text-white"
            >
              {leftOpen ? <PanelLeftClose className="h-3.5 w-3.5" /> : <PanelLeftOpen className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">Fleet</span>
            </button>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-sm font-bold tracking-wider text-white sm:text-base">
                  3D MISSION EXPLORER
                </h1>
                <span className="border border-[#FF9933]/50 bg-[#FF9933]/12 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#FF9933]">
                  Conceptual Visualisation
                </span>
              </div>
              <p className="hidden font-mono text-[11px] text-[#B8C6D5] md:block">
                SV-001A-Q3B-3 · 1 Mothercraft + 6 Probes · Active Mode: {activeModeSpec.code}. {activeModeSpec.label}
              </p>
            </div>
          </div>

          {/* Right Quick Actions & Panel Toggle */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={askQuantaSelection}
              className="inline-flex items-center gap-1.5 border border-[#55C8F2] bg-[#55C8F2]/14 px-2.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#55C8F2] transition-colors hover:bg-[#55C8F2] hover:text-[#071525]"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Ask QUANTA</span>
            </button>

            <button
              type="button"
              onClick={() => setRightOpen((v) => !v)}
              aria-label={rightOpen ? 'Collapse telemetry inspector' : 'Open telemetry inspector'}
              className="inline-flex items-center gap-1.5 border border-[#55C8F2]/35 bg-[#10243C] px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[#55C8F2] transition-colors hover:border-[#55C8F2] hover:text-white"
            >
              <span className="hidden sm:inline">Inspector</span>
              {rightOpen ? <PanelRightClose className="h-3.5 w-3.5" /> : <PanelRightOpen className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Main 3D Stage + Side Aerospace Telemetry Drawers */}
      <div className="relative flex min-h-[540px] h-[calc(100vh-12.5rem)] max-h-[820px] w-full overflow-hidden bg-[#040B14]">
        {/* Left Collapsible Fleet & Subsystem Drawer (Zero backdrop-blur over WebGL) */}
        {leftOpen && (
          <aside
            aria-label="Spacecraft Fleet and Subsystems"
            className="z-20 flex w-72 shrink-0 flex-col border-r border-[#55C8F2]/25 bg-[#071525] overflow-y-auto max-md:absolute max-md:inset-y-0 max-md:left-0 max-md:shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#55C8F2]/20 bg-[#10243C] px-3.5 py-2.5">
              <span className="font-mono text-[11px] uppercase tracking-widest text-[#55C8F2]">
                Fleet Selector (7 Craft)
              </span>
              <button
                type="button"
                onClick={() => setLeftOpen(false)}
                className="text-[#B8C6D5] hover:text-white xl:hidden"
                aria-label="Close fleet drawer"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            </div>

            {/* Mothercraft MC-00 */}
            <div className="border-b border-[#55C8F2]/15 p-3">
              <button
                type="button"
                onClick={() => handleSelectCraft('MC-00', 'mc-structure')}
                className={`w-full border p-2.5 text-left transition-colors ${
                  selectedCraft === 'MC-00'
                    ? 'border-[#FF9933] bg-[#18344F]'
                    : 'border-[#55C8F2]/20 bg-[#10243C]/70 hover:border-[#55C8F2]/60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-bold text-white">MC-00 · MOTHERCRAFT</span>
                  <span className="font-mono text-[10px] text-[#FF9933]">GROUP 2</span>
                </div>
                <p className="mt-1 text-[11px] leading-snug text-[#B8C6D5]">
                  Central observatory, long-haul relay & persistent fleet coordinator.
                </p>
              </button>

              {/* Mothercraft Subsystems Quick Jump */}
              <div className="mt-2.5">
                <div className="mb-1.5 font-mono text-[10px] uppercase tracking-widest text-[#B8C6D5]/80">
                  MC-00 Subsystems
                </div>
                <div className="grid grid-cols-1 gap-1">
                  {MOTHERCRAFT_SUBSYSTEMS.map((sub) => {
                    const active = selectedCraft === 'MC-00' && selectedSubsystemId === sub.id;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => {
                          setSelectedCraft('MC-00');
                          setSelectedSubsystemId(sub.id);
                          if (mode === 'probe') setMode('mothercraft');
                          setRightTab('inspector');
                        }}
                        className={`flex items-center justify-between border px-2 py-1.5 text-left text-[11px] transition-colors ${
                          active
                            ? 'border-[#55C8F2] bg-[#18344F] text-white'
                            : 'border-[#55C8F2]/10 bg-[#0A1B2E] text-[#B8C6D5] hover:border-[#55C8F2]/40 hover:text-white'
                        }`}
                      >
                        <span className="truncate pr-2">{sub.name.replace(' (Conceptual)', '')}</span>
                        <span className="shrink-0 font-mono text-[9px] text-[#55C8F2]">{sub.shortTag}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 6 Independent Scientific Probes */}
            <div className="p-3">
              <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-[#B8C6D5]/85">
                <span>Scientific Probes (P-01–P-06)</span>
                <span className="text-[#55C8F2]">3-Domain</span>
              </div>
              <div className="space-y-1.5">
                {PROBE_FLEET.map((probe) => {
                  const active = selectedCraft === probe.id;
                  return (
                    <button
                      key={probe.id}
                      type="button"
                      onClick={() => handleSelectCraft(probe.id as SpacecraftCraftId)}
                      className={`w-full border p-2 text-left transition-colors ${
                        active
                          ? 'border-[#FF9933] bg-[#18344F]'
                          : 'border-[#55C8F2]/18 bg-[#0A1B2E] hover:border-[#55C8F2]/55'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-display text-xs font-bold text-white">
                          {probe.id} · {probe.name}
                        </span>
                        {probe.puiCandidate && (
                          <span className="border border-[#55C8F2]/40 px-1 py-0.5 font-mono text-[9px] text-[#55C8F2]">
                            +PUI Opt
                          </span>
                        )}
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {probe.domains.map((dom) => {
                          const meta = DOMAIN_VISUAL_META[dom];
                          return (
                            <span
                              key={dom}
                              style={{ borderColor: meta.colorHex, color: meta.colorHex }}
                              className="border bg-[#071525] px-1.5 py-0.5 font-mono text-[9px] font-semibold"
                            >
                              {meta.shortCode}
                            </span>
                          );
                        })}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        )}

        {/* Center Unobstructed 3D Spacecraft Canvas */}
        <div className="relative flex-1 overflow-hidden">
          <SpacecraftViewport
            mode={mode}
            selectedCraft={selectedCraft}
            selectedSubsystemId={selectedSubsystemId}
            cameraPreset={cameraPreset}
            presetTrigger={presetTrigger}
            resetTrigger={resetTrigger}
            zoomTrigger={zoomTrigger}
            autoRotate={autoRotate}
            explodeAmount={explodeAmount}
            onSelectPart={(craftId, subId) => handleSelectCraft(craftId, subId)}
          />

          {/* Compact Corner Telemetry Reticle Overlay (Pointer-events-none, zero backdrop-blur) */}
          <div className="pointer-events-none absolute left-3 top-3 border border-[#55C8F2]/30 bg-[#071525]/88 px-3 py-2 font-mono text-[10px]">
            <div className="text-[#55C8F2]">
              ACTIVE TARGET: <span className="font-semibold text-white">{selectedCraft}</span>
              {selectedCraft === 'MC-00' && activeSubsystem ? ` // ${activeSubsystem.shortTag}` : ''}
            </div>
            <div className="mt-0.5 text-[#B8C6D5]">
              DRAG TO ORBIT · SCROLL ZOOM · CLICK CRAFT OR SUBSYSTEM
            </div>
          </div>
        </div>

        {/* Right Collapsible Inspector / Instruments / Compare Drawer (Zero backdrop-blur) */}
        {rightOpen && (
          <aside
            aria-label="Engineering Inspector and Instrument Explorer"
            className="z-20 flex w-80 shrink-0 flex-col border-l border-[#55C8F2]/25 bg-[#071525] sm:w-96 max-md:absolute max-md:inset-y-0 max-md:right-0 max-md:shadow-2xl"
          >
            {/* 3-Tab Header */}
            <div className="flex items-center border-b border-[#55C8F2]/20 bg-[#10243C]">
              {(
                [
                  { id: 'inspector', label: 'Inspector', icon: Eye },
                  { id: 'instruments', label: 'Instruments', icon: Microscope },
                  { id: 'compare', label: 'Compare', icon: GitCompare },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = rightTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setRightTab(tab.id)}
                    className={`flex flex-1 items-center justify-center gap-1.5 border-b-2 px-2 py-2.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                      active
                        ? 'border-[#55C8F2] bg-[#071525] text-[#55C8F2]'
                        : 'border-transparent text-[#B8C6D5] hover:text-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* TAB 1: COMPONENT & PROBE INSPECTOR */}
              {rightTab === 'inspector' && (
                <>
                  {selectedCraft === 'MC-00' ? (
                    <>
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10px] uppercase tracking-widest text-[#FF9933]">
                            MC-00 Subsystem · {activeSubsystem.shortTag}
                          </span>
                          <span className="font-mono text-[10px] text-[#55C8F2]">
                            {activeSubsystem.relatedDocCode}
                          </span>
                        </div>
                        <h2 className="mt-1 font-display text-base font-bold text-white">
                          {activeSubsystem.name}
                        </h2>
                      </div>

                      <div className="border border-[#55C8F2]/20 bg-[#0A1B2E] p-3">
                        <div className="font-mono text-[10px] uppercase tracking-widest text-[#55C8F2]">
                          Functional Role
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#B8C6D5]">
                          {activeSubsystem.functionSummary}
                        </p>
                      </div>

                      <div className="border border-[#55C8F2]/20 bg-[#0A1B2E] p-3">
                        <div className="font-mono text-[10px] uppercase tracking-widest text-[#55C8F2]">
                          Mission Importance
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#B8C6D5]">
                          {activeSubsystem.missionImportance}
                        </p>
                      </div>

                      <div>
                        <div className="mb-1.5 font-mono text-[10px] uppercase tracking-widest text-[#FF9933]">
                          Documented Baseline Facts & Open Trades
                        </div>
                        <ul className="space-y-1.5">
                          {activeSubsystem.documentedSpecs.map((item, idx) => (
                            <li
                              key={idx}
                              className="border-l-2 border-[#55C8F2]/50 bg-[#0A1B2E] px-2.5 py-1.5 text-xs leading-relaxed text-[#B8C6D5]"
                            >
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="border border-[#FF9933]/35 bg-[#FF9933]/8 p-2.5 text-[11px] leading-relaxed text-[#B8C6D5]">
                        <strong className="text-[#FF9933]">Conceptual Scope Note: </strong>
                        {activeSubsystem.conceptualNotes}
                      </div>

                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => onNavigate(activeSubsystem.relatedPage)}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 border border-[#55C8F2]/50 bg-[#10243C] px-3 py-2 font-mono text-[11px] text-[#55C8F2] transition-colors hover:bg-[#55C8F2] hover:text-[#071525]"
                        >
                          <span>Open {activeSubsystem.relatedPageLabel}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={askQuantaSelection}
                          className="inline-flex items-center justify-center gap-1.5 border border-[#FF9933]/60 bg-[#FF9933]/12 px-3 py-2 font-mono text-[11px] text-[#FF9933] transition-colors hover:bg-[#FF9933] hover:text-[#071525]"
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                          <span>Ask QUANTA</span>
                        </button>
                      </div>
                    </>
                  ) : activeProbeSpec ? (
                    <>
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] uppercase tracking-widest text-[#FF9933]">
                            Independent Probe · Group 3 Autonomy
                          </span>
                          <span className="font-mono text-[10px] text-[#55C8F2]">
                            {activeProbeSpec.puiCandidate ? 'PUI Candidate' : 'Core Suite'}
                          </span>
                        </div>
                        <h2 className="mt-1 font-display text-lg font-bold text-white">
                          {activeProbeSpec.id} — {activeProbeSpec.name}
                        </h2>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#B8C6D5]">
                          {activeProbeSpec.roleSummary}
                        </p>
                      </div>

                      {/* Assigned 3 Scientific Domains */}
                      <div>
                        <div className="mb-1.5 font-mono text-[10px] uppercase tracking-widest text-[#55C8F2]">
                          Assigned Tri-Domain Payload
                        </div>
                        <div className="space-y-2">
                          {activeProbeSpec.domains.map((domId) => {
                            const dom = SCIENTIFIC_DOMAINS[domId];
                            const vis = DOMAIN_VISUAL_META[domId];
                            return (
                              <div
                                key={domId}
                                style={{ borderLeftColor: vis.colorHex }}
                                className="border border-[#55C8F2]/20 border-l-4 bg-[#0A1B2E] p-2.5"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="font-display text-xs font-bold text-white">
                                    {dom.name}
                                  </span>
                                  <span style={{ color: vis.colorHex }} className="font-mono text-[10px]">
                                    {vis.shortCode}
                                  </span>
                                </div>
                                <p className="mt-1 text-[11px] leading-relaxed text-[#B8C6D5]">
                                  {dom.scientificPurpose}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Neighbor Double-Overlap & Mothercraft Relationship */}
                      <div className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-3 text-xs space-y-2">
                        <div className="font-mono text-[10px] uppercase tracking-widest text-[#55C8F2]">
                          Cyclic Overlap & MC-00 Role
                        </div>
                        <div className="text-[#B8C6D5]">
                          <span className="text-white font-semibold">Left Overlap ({activeProbeSpec.adjacentOverlapLeft.probeId}):</span>{' '}
                          Shares {activeProbeSpec.adjacentOverlapLeft.shared.join(' & ')}
                        </div>
                        <div className="text-[#B8C6D5]">
                          <span className="text-white font-semibold">Right Overlap ({activeProbeSpec.adjacentOverlapRight.probeId}):</span>{' '}
                          Shares {activeProbeSpec.adjacentOverlapRight.shared.join(' & ')}
                        </div>
                        <div className="text-[11px] text-[#B8C6D5] border-t border-[#55C8F2]/15 pt-1.5">
                          Deploys directly from MC-00 (Mothercraft), aggregates packets via local RF relay, and maintains autonomous Group 3 safety FDIR. Physical separation distances remain open (U-01).
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => onNavigate('architecture')}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 border border-[#55C8F2]/50 bg-[#10243C] px-3 py-2 font-mono text-[11px] text-[#55C8F2] transition-colors hover:bg-[#55C8F2] hover:text-[#071525]"
                        >
                          <span>Architecture Matrix</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={askQuantaSelection}
                          className="inline-flex items-center justify-center gap-1.5 border border-[#FF9933]/60 bg-[#FF9933]/12 px-3 py-2 font-mono text-[11px] text-[#FF9933] transition-colors hover:bg-[#FF9933] hover:text-[#071525]"
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                          <span>Ask QUANTA</span>
                        </button>
                      </div>
                    </>
                  ) : null}
                </>
              )}

              {/* TAB 2: SCIENTIFIC INSTRUMENT EXPLORER */}
              {rightTab === 'instruments' && (
                <>
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-widest text-[#FF9933]">
                      Instrument Explorer · 191.67 kg / 218.82 W Fleet Baseline
                    </div>
                    <p className="mt-1 text-[11px] text-[#B8C6D5]">
                      Select an instrument concept to inspect measurement principles, candidate heritage, and confirmed vs. proposed boundaries.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    {INSTRUMENT_EXPLORER_ENTRIES.map((entry) => {
                      const active = entry.id === activeInstrument.id;
                      const badgeColor = entry.domainId
                        ? DOMAIN_VISUAL_META[entry.domainId].colorHex
                        : '#FF9933';
                      return (
                        <button
                          key={entry.id}
                          type="button"
                          onClick={() => setSelectedInstrumentId(entry.id)}
                          className={`border px-2 py-1.5 text-left text-[11px] transition-colors ${
                            active
                              ? 'border-[#55C8F2] bg-[#18344F] text-white'
                              : 'border-[#55C8F2]/20 bg-[#0A1B2E] text-[#B8C6D5] hover:border-[#55C8F2]/60'
                          }`}
                        >
                          <div style={{ color: badgeColor }} className="font-mono text-[9px] font-bold">
                            {entry.domainId || 'MC-00'}
                          </div>
                          <div className="truncate font-semibold">{entry.name.split('(')[0]}</div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-3 space-y-2.5">
                    <div>
                      <div className="font-mono text-[10px] text-[#55C8F2]">{activeInstrument.domainLabel}</div>
                      <h3 className="font-display text-sm font-bold text-white">{activeInstrument.name}</h3>
                    </div>

                    <div>
                      <div className="font-mono text-[9px] uppercase tracking-widest text-[#B8C6D5]/75">
                        Measurement Objective
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#B8C6D5]">
                        {activeInstrument.measurementObjective}
                      </p>
                    </div>

                    <div>
                      <div className="font-mono text-[9px] uppercase tracking-widest text-[#B8C6D5]/75">
                        Operating Principle
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#B8C6D5]">
                        {activeInstrument.operatingPrinciple}
                      </p>
                    </div>

                    <div>
                      <div className="font-mono text-[9px] uppercase tracking-widest text-[#B8C6D5]/75">
                        Confirmed Heritage vs. Proposed Design
                      </div>
                      <div className="mt-1 space-y-1 text-[11px]">
                        <div className="border-l-2 border-[#73D99F] bg-[#071525] px-2 py-1 text-[#B8C6D5]">
                          <strong className="text-[#73D99F]">Confirmed Principle:</strong> {activeInstrument.confirmedPrinciple}
                        </div>
                        <div className="border-l-2 border-[#FF9933] bg-[#071525] px-2 py-1 text-[#B8C6D5]">
                          <strong className="text-[#FF9933]">Proposed Architecture:</strong> {activeInstrument.proposedDesign}
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="font-mono text-[9px] uppercase tracking-widest text-[#B8C6D5]/75">
                        Associated Craft (Click to Focus in 3D)
                      </div>
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {activeInstrument.associatedCrafts.map((craft) => (
                          <button
                            key={craft}
                            type="button"
                            onClick={() => {
                              setSelectedCraft(craft);
                              setMode(craft === 'MC-00' ? 'mothercraft' : 'probe');
                              setSelectedSubsystemId(craft === 'MC-00' ? 'mc-payload' : 'probe-architecture');
                            }}
                            className="border border-[#55C8F2]/50 bg-[#10243C] px-2 py-1 font-mono text-[10px] text-[#55C8F2] hover:bg-[#55C8F2] hover:text-[#071525]"
                          >
                            Focus {craft}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="border-t border-[#55C8F2]/15 pt-2 font-mono text-[10px] text-[#B8C6D5]">
                      Ref: {activeInstrument.archiveReference}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onNavigate('payload')}
                    className="inline-flex w-full items-center justify-center gap-1.5 border border-[#55C8F2]/50 bg-[#10243C] px-3 py-2 font-mono text-[11px] text-[#55C8F2] transition-colors hover:bg-[#55C8F2] hover:text-[#071525]"
                  >
                    <span>Full Scientific Payload Page</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </>
              )}

              {/* TAB 3: TWO-PROBE COMPARISON TOOL */}
              {rightTab === 'compare' && (
                <>
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-widest text-[#FF9933]">
                      Two-Probe Comparison Tool
                    </div>
                    <p className="mt-1 text-[11px] text-[#B8C6D5]">
                      Compare domain overlaps, cross-calibration paths, and unique scientific specialization between any two probes.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="block">
                      <span className="font-mono text-[10px] uppercase text-[#55C8F2]">Probe A</span>
                      <select
                        value={compareProbeA}
                        onChange={(e) => setCompareProbeA(e.target.value)}
                        className="mt-1 w-full border border-[#55C8F2]/35 bg-[#0A1B2E] px-2 py-1.5 font-mono text-xs text-white focus:border-[#55C8F2] focus:outline-none"
                      >
                        {PROBE_FLEET.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.id} ({p.domains.join('/')})
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block">
                      <span className="font-mono text-[10px] uppercase text-[#FF9933]">Probe B</span>
                      <select
                        value={compareProbeB}
                        onChange={(e) => setCompareProbeB(e.target.value)}
                        className="mt-1 w-full border border-[#55C8F2]/35 bg-[#0A1B2E] px-2 py-1.5 font-mono text-xs text-white focus:border-[#55C8F2] focus:outline-none"
                      >
                        {PROBE_FLEET.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.id} ({p.domains.join('/')})
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  {/* Shared Domains */}
                  <div className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-3">
                    <div className="font-mono text-[10px] uppercase tracking-widest text-[#73D99F]">
                      Shared Overlapping Domains ({sharedDomains.length})
                    </div>
                    {sharedDomains.length > 0 ? (
                      <div className="mt-2 space-y-1.5">
                        {sharedDomains.map((domId: DomainId) => (
                          <div key={domId} className="border-l-2 border-[#73D99F] bg-[#071525] px-2.5 py-1.5 text-xs">
                            <span className="font-semibold text-white">{SCIENTIFIC_DOMAINS[domId].name}</span>
                            <span className="ml-1.5 font-mono text-[10px] text-[#73D99F]">({domId})</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-1.5 text-xs text-[#B8C6D5]">
                        Opposite-ring probes share 0 direct domains; inter-calibration flows through intermediate adjacent probes.
                      </p>
                    )}
                  </div>

                  {/* Unique Capabilities */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="border border-[#55C8F2]/20 bg-[#0A1B2E] p-2.5">
                      <div className="font-mono text-[10px] text-[#55C8F2]">Unique to {probeA.id}</div>
                      <ul className="mt-1.5 space-y-1 text-xs text-[#B8C6D5]">
                        {uniqueA.length > 0 ? (
                          uniqueA.map((d) => <li key={d}>• {SCIENTIFIC_DOMAINS[d].shortName}</li>)
                        ) : (
                          <li>• Identical pair</li>
                        )}
                      </ul>
                      <button
                        type="button"
                        onClick={() => handleSelectCraft(probeA.id as SpacecraftCraftId)}
                        className="mt-2 w-full border border-[#55C8F2]/40 bg-[#10243C] py-1 font-mono text-[10px] text-[#55C8F2] hover:bg-[#55C8F2] hover:text-[#071525]"
                      >
                        Focus {probeA.id}
                      </button>
                    </div>

                    <div className="border border-[#FF9933]/20 bg-[#0A1B2E] p-2.5">
                      <div className="font-mono text-[10px] text-[#FF9933]">Unique to {probeB.id}</div>
                      <ul className="mt-1.5 space-y-1 text-xs text-[#B8C6D5]">
                        {uniqueB.length > 0 ? (
                          uniqueB.map((d) => <li key={d}>• {SCIENTIFIC_DOMAINS[d].shortName}</li>)
                        ) : (
                          <li>• Identical pair</li>
                        )}
                      </ul>
                      <button
                        type="button"
                        onClick={() => handleSelectCraft(probeB.id as SpacecraftCraftId)}
                        className="mt-2 w-full border border-[#FF9933]/40 bg-[#10243C] py-1 font-mono text-[10px] text-[#FF9933] hover:bg-[#FF9933] hover:text-[#071525]"
                      >
                        Focus {probeB.id}
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={askQuantaComparison}
                    className="inline-flex w-full items-center justify-center gap-1.5 border border-[#FF9933]/60 bg-[#FF9933]/12 px-3 py-2 font-mono text-[11px] text-[#FF9933] transition-colors hover:bg-[#FF9933] hover:text-[#071525]"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    <span>Ask QUANTA to Compare {probeA.id} & {probeB.id}</span>
                  </button>
                </>
              )}
            </div>
          </aside>
        )}
      </div>

      {/* Bottom Aerospace Control Dock (6 Exploration Modes + Camera + Audio) */}
      <div className="border-t border-[#55C8F2]/25 bg-[#071525] px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-[1600px] flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          {/* Group 1: 6 Exploration Modes */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-widest text-[#B8C6D5]">
              <Layers className="h-3.5 w-3.5 text-[#55C8F2]" />
              Modes:
            </span>
            {EXPLORATION_MODES.map((m) => {
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleModeChange(m.id)}
                  title={m.description}
                  className={`border px-2.5 py-1.5 font-mono text-[11px] transition-colors ${
                    active
                      ? 'border-[#55C8F2] bg-[#55C8F2] font-semibold text-[#071525]'
                      : 'border-[#55C8F2]/25 bg-[#10243C] text-[#B8C6D5] hover:border-[#55C8F2] hover:text-white'
                  }`}
                >
                  {m.code}. {m.shortLabel}
                </button>
              );
            })}

            {/* Exploded View Separation Slider */}
            {(mode === 'exploded' || explodeAmount > 0) && (
              <label className="ml-1 inline-flex items-center gap-2 border border-[#FF9933]/40 bg-[#10243C] px-2.5 py-1 font-mono text-[10px] text-[#FF9933]">
                <Sliders className="h-3 w-3" />
                <span>Explode</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={explodeAmount}
                  onChange={(e) => setExplodeAmount(Number(e.target.value))}
                  aria-label="Exploded view separation amount"
                  className="w-20 accent-[#FF9933]"
                />
              </label>
            )}
          </div>

          {/* Group 2: Camera Presets + Zoom + Auto-Rotate + Reset */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-widest text-[#B8C6D5]">
              <Compass className="h-3.5 w-3.5 text-[#55C8F2]" />
              View:
            </span>
            {CAMERA_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setCameraPreset(preset.id);
                  setPresetTrigger((n) => n + 1);
                }}
                className={`border px-2 py-1 font-mono text-[10px] transition-colors ${
                  cameraPreset === preset.id
                    ? 'border-[#55C8F2] bg-[#18344F] text-[#55C8F2]'
                    : 'border-[#55C8F2]/20 bg-[#0A1B2E] text-[#B8C6D5] hover:text-white'
                }`}
              >
                {preset.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setZoomTrigger((z) => ({ dir: 1, seq: z.seq + 1 }))}
              aria-label="Zoom in"
              title="Zoom In"
              className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-1.5 text-[#B8C6D5] hover:border-[#55C8F2] hover:text-white"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoomTrigger((z) => ({ dir: -1, seq: z.seq + 1 }))}
              aria-label="Zoom out"
              title="Zoom Out"
              className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-1.5 text-[#B8C6D5] hover:border-[#55C8F2] hover:text-white"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setAutoRotate((v) => !v)}
              aria-pressed={autoRotate}
              title="Toggle Slow Auto-Rotation"
              className={`inline-flex items-center gap-1 border px-2 py-1 font-mono text-[10px] transition-colors ${
                autoRotate
                  ? 'border-[#55C8F2]/70 bg-[#18344F] text-[#55C8F2]'
                  : 'border-[#55C8F2]/20 bg-[#0A1B2E] text-[#B8C6D5]'
              }`}
            >
              <RotateCw className="h-3 w-3" />
              <span>Orbit {autoRotate ? 'ON' : 'OFF'}</span>
            </button>
            <button
              type="button"
              onClick={handleResetView}
              title="Reset Camera View"
              className="inline-flex items-center gap-1 border border-[#55C8F2]/25 bg-[#0A1B2E] px-2 py-1 font-mono text-[10px] text-[#B8C6D5] hover:border-[#55C8F2] hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset</span>
            </button>
          </div>

          {/* Group 3: 3-State Ambient Space Audio Bar */}
          <div className="flex flex-wrap items-center gap-2 border border-[#55C8F2]/20 bg-[#0A1B2E] px-2.5 py-1.5">
            <button
              type="button"
              onClick={() =>
                handleAudioModeChange(audioStatus.mode === 'silent' ? 'ambient' : 'silent')
              }
              aria-label={audioStatus.mode === 'silent' ? 'Enable ambient space audio' : 'Mute space audio'}
              className="text-[#55C8F2] hover:text-white"
            >
              {audioStatus.mode === 'silent' ? (
                <VolumeX className="h-4 w-4 text-[#B8C6D5]" />
              ) : (
                <Volume2 className="h-4 w-4 text-[#55C8F2]" />
              )}
            </button>

            <div className="flex items-center gap-1">
              {(['silent', 'ambient', 'immersive'] as AudioMode[]).map((aMode) => {
                const active = audioStatus.mode === aMode;
                return (
                  <button
                    key={aMode}
                    type="button"
                    onClick={() => handleAudioModeChange(aMode)}
                    className={`border px-2 py-0.5 font-mono text-[10px] uppercase transition-colors ${
                      active
                        ? 'border-[#55C8F2] bg-[#55C8F2]/20 text-[#55C8F2]'
                        : 'border-transparent text-[#B8C6D5] hover:text-white'
                    }`}
                  >
                    {aMode}
                  </button>
                );
              })}
            </div>

            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={audioStatus.volume}
              onChange={(e) => handleVolumeChange(Number(e.target.value))}
              aria-label="Space audio volume"
              className="w-16 accent-[#55C8F2]"
            />

            {audioStatus.mode !== 'silent' && (
              <span className="inline-flex items-center gap-1.5 font-mono text-[9px] text-[#73D99F]">
                <span className="inline-flex items-end gap-0.5 h-3" aria-hidden="true">
                  <span className="w-0.5 h-1.5 bg-[#73D99F]" />
                  <span className="w-0.5 h-3 bg-[#55C8F2]" />
                  <span className="w-0.5 h-2 bg-[#73D99F]" />
                </span>
                <span>{audioStatus.mode === 'immersive' ? 'Deep Space' : 'Ambient'}</span>
              </span>
            )}
          </div>
        </div>

        {/* Scientific Disclaimer Footer Bar */}
        <div className="mx-auto mt-2.5 flex max-w-[1600px] flex-wrap items-center justify-between gap-2 border-t border-[#55C8F2]/12 pt-2 font-mono text-[10px] text-[#B8C6D5]/80">
          <span>{MISSION_META.mandatoryFooterDisclaimer}</span>
          <span>Baseline: {MISSION_META.baselineCode}</span>
        </div>
      </div>
    </div>
  );
};
