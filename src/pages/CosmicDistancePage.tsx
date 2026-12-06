import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Box,
  Clock,
  Compass,
  Gauge,
  MessageSquare,
  Microscope,
  Orbit,
  Pause,
  Play,
  RotateCcw,
  Target,
} from 'lucide-react';
import { LogScaleExplorerCanvas } from '../components/distance/LogScaleExplorerCanvas';
import {
  ASTRONOMICAL_CONSTANTS,
  ASTRONOMICAL_MILESTONES,
  LIGHT_UNIT_COMPARISONS,
  ONE_LIGHT_DAY_AU,
  ONE_LIGHT_DAY_KM,
  ONE_LIGHT_HOUR_KM,
  ONE_LIGHT_MINUTE_KM,
  ONE_LIGHT_SECOND_KM,
  ONE_LIGHT_YEAR_AU,
  ONE_LIGHT_YEAR_KM,
  type AstronomicalMilestone,
} from '../data/distanceData';
import type { DistanceContextState, PageId } from '../types/mission';

interface CosmicDistancePageProps {
  onNavigate: (page: PageId) => void;
  onUpdateContext: (ctx: DistanceContextState) => void;
  onAskQuanta: (prompt: string, ctx: DistanceContextState) => void;
}

type DistanceUnit = 'AU' | 'km' | 'ls' | 'lm' | 'lh' | 'ld' | 'ly';
type SpeedUnit = 'km/s' | 'km/h' | 'AU/yr' | '%c';

const VOYAGER_1_SPEED_KMS = 17.0; // NASA Voyager reference (~61,155 km/h)

function formatDurationHuman(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '—';
  if (seconds < 60) return `${seconds.toFixed(3)} sec`;
  if (seconds < 3600) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins} min ${secs.toFixed(1)} s`;
  }
  if (seconds < 86400) {
    const hrs = Math.floor(seconds / 3600);
    const mins = ((seconds % 3600) / 60).toFixed(1);
    return `${hrs} hr ${mins} min`;
  }
  if (seconds < ASTRONOMICAL_CONSTANTS.secondsPerJulianYear) {
    const days = seconds / 86400;
    return `${days.toFixed(3)} days (${(days * 24).toFixed(1)} hr)`;
  }
  const years = seconds / ASTRONOMICAL_CONSTANTS.secondsPerJulianYear;
  return `${years.toFixed(3)} Julian yr (${(years * 365.25).toFixed(1)} days)`;
}

export const CosmicDistancePage: React.FC<CosmicDistancePageProps> = ({
  onNavigate,
  onUpdateContext,
  onAskQuanta,
}) => {
  // 1. Logarithmic Explorer State
  const [selectedMilestone, setSelectedMilestone] = useState<AstronomicalMilestone>(
    ASTRONOMICAL_MILESTONES.find((m) => m.id === 'one-light-day-voyager') ||
      ASTRONOMICAL_MILESTONES[8]
  );
  const [viewLogCenter, setViewLogCenter] = useState<number>(Math.log10(ONE_LIGHT_DAY_AU));
  const [zoomSpanDecades, setZoomSpanDecades] = useState<number>(9.8);

  // 2. Light-Travel Time Calculator State
  const [calcValue, setCalcValue] = useState<number>(173.1446);
  const [calcUnit, setCalcUnit] = useState<DistanceUnit>('AU');

  // 3. Velocity Simulator & SUPER VOYAGER Benchmark State
  const [simTargetAu, setSimTargetAu] = useState<number>(ONE_LIGHT_DAY_AU);
  const [speedValue, setSpeedValue] = useState<number>(32.85);
  const [speedUnit, setSpeedUnit] = useState<SpeedUnit>('km/s');
  const [benchmarkYears, setBenchmarkYears] = useState<number>(25);

  // 4. Interactive Journey Timeline Scrubber
  const [timelineYear, setTimelineYear] = useState<number>(25);
  const [timelinePlaying, setTimelinePlaying] = useState<boolean>(false);

  // Playback loop for Journey Timeline Scrubber
  useEffect(() => {
    if (!timelinePlaying) return;
    const id = window.setInterval(() => {
      setTimelineYear((prev) => {
        const next = prev + 0.25;
        if (next >= 50) {
          setTimelinePlaying(false);
          return 50;
        }
        return Number(next.toFixed(2));
      });
    }, 80);
    return () => window.clearInterval(id);
  }, [timelinePlaying]);

  // Derived Calculator Math (t = d / c)
  const calcStats = useMemo(() => {
    const val = Math.max(0, Number.isFinite(calcValue) ? calcValue : 0);
    let km = 0;
    if (calcUnit === 'km') km = val;
    else if (calcUnit === 'AU') km = val * ASTRONOMICAL_CONSTANTS.auInKm;
    else if (calcUnit === 'ls') km = val * ONE_LIGHT_SECOND_KM;
    else if (calcUnit === 'lm') km = val * ONE_LIGHT_MINUTE_KM;
    else if (calcUnit === 'lh') km = val * ONE_LIGHT_HOUR_KM;
    else if (calcUnit === 'ld') km = val * ONE_LIGHT_DAY_KM;
    else if (calcUnit === 'ly') km = val * ONE_LIGHT_YEAR_KM;

    const au = km / ASTRONOMICAL_CONSTANTS.auInKm;
    const oneWaySec = km / ASTRONOMICAL_CONSTANTS.speedOfLightKmS;
    const rttSec = oneWaySec * 2;
    return {
      km,
      au,
      oneWaySec,
      rttSec,
      oneWayHuman: formatDurationHuman(oneWaySec),
      rttHuman: formatDurationHuman(rttSec),
      lightDays: oneWaySec / 86400,
    };
  }, [calcValue, calcUnit]);

  // Derived Speed in km/s
  const hypotheticalVelocityKmS = useMemo(() => {
    const v = Math.max(0.01, Number.isFinite(speedValue) ? speedValue : 1);
    if (speedUnit === 'km/s') return v;
    if (speedUnit === 'km/h') return v / 3600;
    if (speedUnit === 'AU/yr') {
      return (v * ASTRONOMICAL_CONSTANTS.auInKm) / ASTRONOMICAL_CONSTANTS.secondsPerJulianYear;
    }
    return (v / 100) * ASTRONOMICAL_CONSTANTS.speedOfLightKmS;
  }, [speedValue, speedUnit]);

  // Derived Transit & Benchmark Math
  const transitStats = useMemo(() => {
    const targetKm = simTargetAu * ASTRONOMICAL_CONSTANTS.auInKm;
    const simSeconds = targetKm / Math.max(0.001, hypotheticalVelocityKmS);
    const simYears = simSeconds / ASTRONOMICAL_CONSTANTS.secondsPerJulianYear;
    const voyagerSeconds = targetKm / VOYAGER_1_SPEED_KMS;
    const voyagerYears = voyagerSeconds / ASTRONOMICAL_CONSTANTS.secondsPerJulianYear;

    // Benchmark calculation specifically for 1 light-day over benchmarkYears
    const benchmarkSec = benchmarkYears * ASTRONOMICAL_CONSTANTS.secondsPerJulianYear;
    const requiredSpeedKmS = ONE_LIGHT_DAY_KM / benchmarkSec;
    const requiredSpeedAuYr = ONE_LIGHT_DAY_AU / benchmarkYears;
    const voyagerMultiple = requiredSpeedKmS / VOYAGER_1_SPEED_KMS;

    return {
      simYears,
      voyagerYears,
      requiredSpeedKmS,
      requiredSpeedAuYr,
      voyagerMultiple,
      auPerYearAtSimSpeed:
        (hypotheticalVelocityKmS * ASTRONOMICAL_CONSTANTS.secondsPerJulianYear) /
        ASTRONOMICAL_CONSTANTS.auInKm,
    };
  }, [simTargetAu, hypotheticalVelocityKmS, benchmarkYears]);

  // Derived Timeline Scrubber Distance at active hypothetical speed
  const timelineStats = useMemo(() => {
    const elapsedSec = timelineYear * ASTRONOMICAL_CONSTANTS.secondsPerJulianYear;
    const distKm = hypotheticalVelocityKmS * elapsedSec;
    const distAu = distKm / ASTRONOMICAL_CONSTANTS.auInKm;
    const lightTimeSec = distKm / ASTRONOMICAL_CONSTANTS.speedOfLightKmS;
    const pctLightDay = (distAu / ONE_LIGHT_DAY_AU) * 100;

    const crossed = ASTRONOMICAL_MILESTONES.filter(
      (m) => m.id !== 'earth-surface' && distAu >= m.distanceAu
    );
    const latestCrossed = crossed[crossed.length - 1] || null;

    return {
      distKm,
      distAu,
      lightTimeHuman: formatDurationHuman(lightTimeSec),
      pctLightDay,
      latestCrossed,
    };
  }, [timelineYear, hypotheticalVelocityKmS]);

  const currentContext: DistanceContextState = useMemo(
    () => ({
      selectedAnchorName: selectedMilestone.name,
      viewScaleAu: selectedMilestone.distanceAu,
      calcDistanceAu: calcStats.au,
      benchmarkYears,
      requiredSpeedKmS: transitStats.requiredSpeedKmS,
      hypotheticalVelocityKmS,
      timelineYear,
      timelineDistanceAu: timelineStats.distAu,
    }),
    [
      selectedMilestone,
      calcStats.au,
      benchmarkYears,
      transitStats.requiredSpeedKmS,
      hypotheticalVelocityKmS,
      timelineYear,
      timelineStats.distAu,
    ]
  );

  useEffect(() => {
    onUpdateContext(currentContext);
  }, [currentContext, onUpdateContext]);

  const handleSelectMilestone = (m: AstronomicalMilestone) => {
    setSelectedMilestone(m);
    setViewLogCenter(Math.log10(Math.max(1e-5, m.distanceAu)));
  };

  const applyCalcPreset = (val: number, unit: DistanceUnit) => {
    setCalcValue(val);
    setCalcUnit(unit);
  };

  const applyVelocityPreset = (kms: number) => {
    setSpeedUnit('km/s');
    setSpeedValue(kms);
  };

  return (
    <div className="bg-[#071525] text-white">
      {/* 1. Header & Core Benchmark Statement */}
      <section className="border-b border-[#55C8F2]/20 bg-[#040B14] py-8 sm:py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#FF9933]">
                <Compass className="h-3.5 w-3.5" />
                <span>Astronomical Scale & Deep-Space Kinematics Laboratory</span>
              </div>
              <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Cosmic Distance Simulator
              </h1>
              <div className="mt-3 inline-flex flex-wrap items-center gap-2 border border-[#FF9933]/45 bg-[#10243C] px-3.5 py-2">
                <Target className="h-4 w-4 text-[#FF9933]" />
                <span className="font-mono text-xs font-bold tracking-wider text-white">
                  PROPOSED CONCEPT TARGET: REACH ONE LIGHT-DAY FROM EARTH WITHIN 25 YEARS
                </span>
                <span className="border border-[#FF9933]/40 bg-[#071525] px-2 py-0.5 font-mono text-[10px] text-[#FF9933]">
                  Conceptual Target · Not Yet Achieved
                </span>
              </div>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#B8C6D5]">
                Explore true astronomical distances from Earth to interstellar space, calculate exact light-travel delays, and test the mathematical speed benchmarks required to span <strong className="text-white">25.902 billion km (173.14 AU)</strong>—the distance NASA’s Voyager 1 reached on 18 November 2026 after ~49.2 years of flight.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigate('trajectory')}
                className="inline-flex items-center gap-1.5 border border-[#55C8F2]/40 bg-[#10243C] px-3 py-2 font-mono text-xs text-[#55C8F2] hover:bg-[#55C8F2] hover:text-[#071525]"
              >
                <span>Trajectory & Propulsion</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('phenomena')}
                className="inline-flex items-center gap-1.5 border border-[#55C8F2]/40 bg-[#10243C] px-3 py-2 font-mono text-xs text-white hover:border-[#55C8F2]"
              >
                <Microscope className="h-3.5 w-3.5 text-[#55C8F2]" />
                <span>Phenomena Lab</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('explorer')}
                className="inline-flex items-center gap-1.5 border border-[#55C8F2]/40 bg-[#10243C] px-3 py-2 font-mono text-xs text-white hover:border-[#55C8F2]"
              >
                <Box className="h-3.5 w-3.5 text-[#FF9933]" />
                <span>3D Spacecraft Lab</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Interactive Logarithmic Scale Explorer */}
      <section className="border-b border-[#55C8F2]/20 py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-[#55C8F2]">
                Module 1 · Smooth-Zoom Logarithmic Astronomical Scale
              </div>
              <h2 className="mt-0.5 font-display text-xl font-bold text-white">
                Earth to Interstellar Space Explorer
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 border border-[#55C8F2]/30 bg-[#10243C] px-3 py-1.5">
                <span className="font-mono text-[10px] uppercase text-[#B8C6D5]">Zoom Span</span>
                <input
                  type="range"
                  min={2.2}
                  max={10.2}
                  step={0.2}
                  value={zoomSpanDecades}
                  onChange={(e) => setZoomSpanDecades(parseFloat(e.target.value))}
                  aria-label="Logarithmic zoom span in decades"
                  className="h-1.5 w-28 cursor-pointer accent-[#55C8F2]"
                />
                <span className="font-mono text-[10px] text-[#55C8F2] tabular-nums">
                  {zoomSpanDecades.toFixed(1)} dec
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setZoomSpanDecades(9.8);
                  setViewLogCenter(0.5);
                }}
                className="inline-flex items-center gap-1 border border-[#55C8F2]/35 bg-[#10243C] px-2.5 py-1.5 font-mono text-[11px] text-[#B8C6D5] hover:border-[#55C8F2] hover:text-white"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Full Cosmic View</span>
              </button>
            </div>
          </div>

          <div className="mt-4 border border-[#55C8F2]/35 bg-[#040B14]">
            <LogScaleExplorerCanvas
              selectedMilestoneId={selectedMilestone.id}
              viewLogCenterAu={viewLogCenter}
              zoomSpanDecades={zoomSpanDecades}
              timelineDistanceAu={timelineStats.distAu}
              benchmarkTargetAu={ONE_LIGHT_DAY_AU}
              onSelectMilestone={handleSelectMilestone}
            />
          </div>

          {/* Milestone Quick Anchor Strip + Active Anchor Detail */}
          <div className="mt-4 grid gap-4 lg:grid-cols-12">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:col-span-7 xl:grid-cols-4">
              {ASTRONOMICAL_MILESTONES.map((m) => {
                const active = m.id === selectedMilestone.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleSelectMilestone(m)}
                    className={`border p-2.5 text-left transition-colors ${
                      active
                        ? 'border-[#55C8F2] bg-[#10243C]'
                        : 'border-[#55C8F2]/20 bg-[#0A1B2E] hover:border-[#55C8F2]/50'
                    }`}
                  >
                    <div className="font-mono text-[9px] uppercase tracking-wider text-[#FF9933]">
                      {m.lightTimeLabel}
                    </div>
                    <div className="mt-0.5 truncate font-display text-xs font-bold text-white">
                      {m.name}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col justify-between border border-[#55C8F2]/35 bg-[#10243C]/65 p-4 lg:col-span-5">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="border border-[#FF9933]/45 bg-[#071525] px-2 py-0.5 font-mono text-[10px] uppercase text-[#FF9933]">
                    {selectedMilestone.statusTag}
                  </span>
                  <span className="font-mono text-[10px] text-[#B8C6D5]">
                    {selectedMilestone.sourceCitation}
                  </span>
                </div>
                <h3 className="mt-2 font-display text-lg font-bold text-white">
                  {selectedMilestone.name}
                </h3>
                <div className="mt-1 font-mono text-xs text-[#55C8F2]">
                  {selectedMilestone.distanceDisplay} · {selectedMilestone.lightTimeLabel}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#E4EDF5]">
                  {selectedMilestone.summary}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onAskQuanta(
                    `In the Cosmic Distance Simulator, I selected "${selectedMilestone.name}" (${selectedMilestone.distanceDisplay}, ${selectedMilestone.lightTimeLabel}). How does this milestone relate to SUPER VOYAGER and Voyager 1?`,
                    currentContext
                  )
                }
                className="mt-3 inline-flex items-center gap-1.5 self-start border border-[#55C8F2]/40 bg-[#071525] px-3 py-1.5 font-mono text-[11px] text-[#55C8F2] hover:bg-[#55C8F2] hover:text-[#071525]"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>Ask QUANTA About This Milestone</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Light-Travel Calculator & One-Light-Day Deep Dive */}
      <section className="border-b border-[#55C8F2]/20 py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Light-Travel Time Calculator (6 cols) */}
            <div className="border border-[#55C8F2]/30 bg-[#10243C]/45 p-6 lg:col-span-6">
              <div className="flex items-center justify-between border-b border-[#55C8F2]/20 pb-3">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-widest text-[#55C8F2]">
                    Module 2 · Exact Physics Equation (t = d / c)
                  </div>
                  <h2 className="mt-0.5 font-display text-xl font-bold text-white">
                    Light-Travel Time Calculator
                  </h2>
                </div>
                <Clock className="h-5 w-5 text-[#55C8F2]" />
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {[
                  { label: '1 AU', val: 1, unit: 'AU' as DistanceUnit },
                  { label: '1 Light-Hour', val: 1, unit: 'lh' as DistanceUnit },
                  { label: 'Heliopause (121.6 AU)', val: 121.6, unit: 'AU' as DistanceUnit },
                  { label: '1 Light-Day', val: 1, unit: 'ld' as DistanceUnit },
                  { label: '1 Light-Year', val: 1, unit: 'ly' as DistanceUnit },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => applyCalcPreset(preset.val, preset.unit)}
                    className="border border-[#55C8F2]/30 bg-[#071525] px-2.5 py-1 font-mono text-[11px] text-[#55C8F2] hover:bg-[#55C8F2] hover:text-[#071525]"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="block font-mono text-[10px] uppercase text-[#B8C6D5]">
                    Distance Input (d)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={calcValue}
                    onChange={(e) => setCalcValue(parseFloat(e.target.value) || 0)}
                    className="mt-1 w-full border border-[#55C8F2]/35 bg-[#071525] px-3 py-2 font-mono text-sm text-white focus:border-[#55C8F2] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase text-[#B8C6D5]">
                    Unit
                  </label>
                  <select
                    value={calcUnit}
                    onChange={(e) => setCalcUnit(e.target.value as DistanceUnit)}
                    className="mt-1 w-full border border-[#55C8F2]/35 bg-[#071525] px-2.5 py-2 font-mono text-sm text-white focus:border-[#55C8F2] focus:outline-none"
                  >
                    <option value="AU">AU</option>
                    <option value="km">km</option>
                    <option value="ls">Light-Seconds</option>
                    <option value="lm">Light-Minutes</option>
                    <option value="lh">Light-Hours</option>
                    <option value="ld">Light-Days</option>
                    <option value="ly">Light-Years</option>
                  </select>
                </div>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="border border-[#55C8F2]/25 bg-[#071525] p-3.5">
                  <div className="font-mono text-[10px] uppercase text-[#B8C6D5]">
                    One-Way Signal Latency (t = d/c)
                  </div>
                  <div className="mt-1 font-mono text-base font-bold text-[#55C8F2] tabular-nums">
                    {calcStats.oneWayHuman}
                  </div>
                  <div className="mt-1 font-mono text-[10px] text-[#B8C6D5]/80 tabular-nums">
                    {calcStats.oneWaySec.toExponential(3)} seconds
                  </div>
                </div>
                <div className="border border-[#FF9933]/25 bg-[#071525] p-3.5">
                  <div className="font-mono text-[10px] uppercase text-[#B8C6D5]">
                    Two-Way Round-Trip Time (2t)
                  </div>
                  <div className="mt-1 font-mono text-base font-bold text-[#FF9933] tabular-nums">
                    {calcStats.rttHuman}
                  </div>
                  <div className="mt-1 font-mono text-[10px] text-[#B8C6D5]/80">
                    Minimum radio/optical command turnaround
                  </div>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border border-[#55C8F2]/15 bg-[#040B14] px-3.5 py-2.5 font-mono text-xs text-[#B8C6D5]">
                <span>Equivalent Span:</span>
                <span className="text-white tabular-nums">
                  {calcStats.au.toLocaleString(undefined, { maximumFractionDigits: 3 })} AU ·{' '}
                  {(calcStats.km / 1e9).toFixed(4)} billion km
                </span>
              </div>
            </div>

            {/* One-Light-Day Deep Explorer (6 cols) */}
            <div className="border border-[#FF9933]/35 bg-[#10243C]/45 p-6 lg:col-span-6">
              <div className="flex items-center justify-between border-b border-[#FF9933]/25 pb-3">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-widest text-[#FF9933]">
                    Module 3 · One-Light-Day Explorer (Historical & Target Anchor)
                  </div>
                  <h2 className="mt-0.5 font-display text-xl font-bold text-white">
                    What Is One Light-Day?
                  </h2>
                </div>
                <Orbit className="h-5 w-5 text-[#FF9933]" />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <StatBox label="Exact Metric Span" value="25.902 B km" sub="25,902,068,371.2 km" />
                <StatBox label="Astronomical Units" value="173.14 AU" sub="5.76× Neptune orbit" />
                <StatBox label="Solar Flux Remaining" value="0.0033%" sub="1 / 29,977 of 1 AU" />
              </div>

              <div className="mt-4 space-y-2.5 text-xs leading-relaxed text-[#E4EDF5]">
                <p>
                  <strong className="text-[#73D99F]">Historical Fact:</strong> On 18 November 2026, NASA’s Voyager 1 crossed one light-day from Earth after ~49.2 years of flight at ~17.0 km/s—requiring a full 48-hour minimum wait for a radio command and confirmation reply.
                </p>
                <p>
                  <strong className="text-[#FF9933]">Engineering Consequence:</strong> Because sunlight dims by 29,977× at 173.14 AU, solar panels cannot power instruments; radioisotope or nuclear systems are mandatory, and local deterministic FDIR autonomy (`Group 3`) must resolve spacecraft faults in milliseconds without waiting two Earth days.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Spacecraft Velocity Simulator, SUPER VOYAGER Benchmark & Journey Timeline */}
      <section className="border-b border-[#55C8F2]/20 py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Velocity & Benchmark Simulator (7 cols) */}
            <div className="border border-[#55C8F2]/30 bg-[#10243C]/45 p-6 lg:col-span-7">
              <div className="flex items-center justify-between border-b border-[#55C8F2]/20 pb-3">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-widest text-[#55C8F2]">
                    Module 4 · Mathematical Speed & Transit Benchmark (v_avg = d / t)
                  </div>
                  <h2 className="mt-0.5 font-display text-xl font-bold text-white">
                    Spacecraft Velocity & 25-Year Benchmark Simulator
                  </h2>
                </div>
                <Gauge className="h-5 w-5 text-[#55C8F2]" />
              </div>

              {/* Hypothetical Velocity Controls */}
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="block font-mono text-[10px] uppercase text-[#B8C6D5]">
                    Target Distance
                  </label>
                  <select
                    value={simTargetAu}
                    onChange={(e) => setSimTargetAu(parseFloat(e.target.value))}
                    className="mt-1 w-full border border-[#55C8F2]/35 bg-[#071525] px-2.5 py-2 font-mono text-xs text-white"
                  >
                    <option value={30.05}>Neptune Orbit (30.05 AU)</option>
                    <option value={121.6}>Heliopause (121.6 AU)</option>
                    <option value={ONE_LIGHT_DAY_AU}>One Light-Day (173.14 AU)</option>
                    <option value={1000}>1,000 AU Deep VLISM</option>
                    <option value={ONE_LIGHT_YEAR_AU}>1 Light-Year (63,241 AU)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase text-[#B8C6D5]">
                    Hypothetical Avg Speed
                  </label>
                  <input
                    type="number"
                    min={0.1}
                    step="any"
                    value={speedValue}
                    onChange={(e) => setSpeedValue(parseFloat(e.target.value) || 0.1)}
                    className="mt-1 w-full border border-[#55C8F2]/35 bg-[#071525] px-3 py-2 font-mono text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase text-[#B8C6D5]">
                    Speed Unit
                  </label>
                  <select
                    value={speedUnit}
                    onChange={(e) => setSpeedUnit(e.target.value as SpeedUnit)}
                    className="mt-1 w-full border border-[#55C8F2]/35 bg-[#071525] px-2.5 py-2 font-mono text-xs text-white"
                  >
                    <option value="km/s">km/s</option>
                    <option value="km/h">km/h</option>
                    <option value="AU/yr">AU / year</option>
                    <option value="%c">% speed of light (c)</option>
                  </select>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {[
                  { label: 'Voyager 1 (~17.0 km/s)', v: 17.0 },
                  { label: '40-yr Benchmark (20.5 km/s)', v: 20.5 },
                  { label: '30-yr Benchmark (27.4 km/s)', v: 27.4 },
                  { label: '25-yr SV Target (32.85 km/s)', v: 32.85 },
                  { label: 'High-ΔV Trade (50 km/s)', v: 50.0 },
                ].map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => applyVelocityPreset(p.v)}
                    className="border border-[#55C8F2]/25 bg-[#071525] px-2 py-1 font-mono text-[10px] text-[#B8C6D5] hover:border-[#55C8F2] hover:text-white"
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <StatBox
                  label="Simulated Speed"
                  value={`${hypotheticalVelocityKmS.toFixed(2)} km/s`}
                  sub={`${transitStats.auPerYearAtSimSpeed.toFixed(2)} AU/yr`}
                />
                <StatBox
                  label="Arrival Time to Target"
                  value={`${transitStats.simYears.toFixed(1)} yr`}
                  sub={`At ${simTargetAu.toFixed(1)} AU constant avg`}
                />
                <StatBox
                  label="Voyager 1 Comparison"
                  value={`${transitStats.voyagerYears.toFixed(1)} yr`}
                  sub="At 17.0 km/s historical ref."
                />
              </div>

              {/* SUPER VOYAGER Target Duration Slider */}
              <div className="mt-5 border border-[#FF9933]/40 bg-[#071525] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#FF9933]">
                    SUPER VOYAGER One-Light-Day Benchmark Trade Slider (Arithmetic Average)
                  </span>
                  <span className="font-mono text-xs font-bold text-white tabular-nums">
                    Target Window: {benchmarkYears} Years
                  </span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={60}
                  step={1}
                  value={benchmarkYears}
                  onChange={(e) => setBenchmarkYears(parseInt(e.target.value, 10))}
                  aria-label="Target years to reach one light-day"
                  className="mt-2 h-1.5 w-full cursor-pointer accent-[#FF9933]"
                />
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-[#B8C6D5]">
                    Required Avg Speed for 1 Light-Day in {benchmarkYears} yr:
                  </span>
                  <span className="font-mono font-bold text-[#FF9933] tabular-nums">
                    {transitStats.requiredSpeedKmS.toFixed(2)} km/s ({transitStats.requiredSpeedAuYr.toFixed(2)} AU/yr · {transitStats.voyagerMultiple.toFixed(2)}× Voyager 1)
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] text-[#B8C6D5]/80">
                  Pure arithmetic distance/time benchmark—does not claim a converged multi-gravity-assist or propulsion trajectory (SV-001A Open Question U-04).
                </p>
              </div>
            </div>

            {/* Interactive Journey Timeline Scrubber (5 cols) */}
            <div className="flex flex-col justify-between border border-[#55C8F2]/30 bg-[#10243C]/45 p-6 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between border-b border-[#55C8F2]/20 pb-3">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-widest text-[#73D99F]">
                      Module 5 · Illustrative Kinematic Timeline
                    </div>
                    <h2 className="mt-0.5 font-display text-xl font-bold text-white">
                      Journey Timeline Scrubber
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTimelinePlaying((p) => !p)}
                    className="inline-flex items-center gap-1 border border-[#73D99F]/50 bg-[#071525] px-2.5 py-1 font-mono text-[11px] text-[#73D99F]"
                  >
                    {timelinePlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                    <span>{timelinePlaying ? 'Pause' : 'Play'}</span>
                  </button>
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#B8C6D5]">Elapsed Mission Year</span>
                    <span className="font-mono text-base font-bold text-[#73D99F] tabular-nums">
                      Year {timelineYear.toFixed(1)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={50}
                    step={0.25}
                    value={timelineYear}
                    onChange={(e) => setTimelineYear(parseFloat(e.target.value))}
                    aria-label="Elapsed flight years"
                    className="mt-2 h-1.5 w-full cursor-pointer accent-[#73D99F]"
                  />
                </div>

                <div className="mt-4 space-y-2.5 border border-[#55C8F2]/25 bg-[#071525] p-4 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#B8C6D5]">Simulated Distance (at {hypotheticalVelocityKmS.toFixed(2)} km/s)</span>
                    <span className="font-mono font-bold text-white tabular-nums">
                      {timelineStats.distAu.toFixed(2)} AU
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#B8C6D5]">Metric Distance</span>
                    <span className="font-mono text-[#55C8F2] tabular-nums">
                      {(timelineStats.distKm / 1e9).toFixed(2)} billion km
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#B8C6D5]">One-Way Light-Travel Delay</span>
                    <span className="font-mono text-[#FF9933] tabular-nums">
                      {timelineStats.lightTimeHuman}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#B8C6D5]">Progress Toward 1 Light-Day</span>
                    <span className="font-mono font-bold text-[#73D99F] tabular-nums">
                      {Math.min(100, timelineStats.pctLightDay).toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-2 w-full bg-[#10243C]">
                    <div
                      className="h-full bg-[#73D99F] transition-all"
                      style={{ width: `${Math.min(100, timelineStats.pctLightDay)}%` }}
                    />
                  </div>
                  <div className="pt-1 font-mono text-[10px] text-[#B8C6D5]">
                    Latest Crossed Milestone:{' '}
                    <span className="text-white">
                      {timelineStats.latestCrossed ? timelineStats.latestCrossed.name : 'Near-Earth / Inner Heliosphere'}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onAskQuanta(
                    `In the Cosmic Distance Simulator, I set a hypothetical average velocity of ${hypotheticalVelocityKmS.toFixed(2)} km/s and scrubbed to Year ${timelineYear.toFixed(1)} (${timelineStats.distAu.toFixed(2)} AU, ${timelineStats.pctLightDay.toFixed(1)}% of 1 light-day). How does this compare to SUPER VOYAGER's 25-year benchmark (${transitStats.requiredSpeedKmS.toFixed(2)} km/s) and why are propulsion options still open?`,
                    currentContext
                  )
                }
                className="mt-4 inline-flex w-full items-center justify-center gap-2 border border-[#55C8F2] bg-[#55C8F2]/15 px-4 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-[#55C8F2] hover:bg-[#55C8F2] hover:text-[#071525]"
              >
                <MessageSquare className="h-4 w-4" />
                <span>Ask QUANTA About This Benchmark</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Educational Light-Unit Comparison Table */}
      <section className="py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="border border-[#55C8F2]/25 bg-[#10243C]/40 p-6">
            <div className="font-mono text-[10px] uppercase tracking-widest text-[#55C8F2]">
              Module 6 · Astronomical Light-Distance Reference Table
            </div>
            <h2 className="mt-1 font-display text-xl font-bold text-white">
              Light-Second to Light-Year Comparison
            </h2>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#55C8F2]/25 font-mono text-[10px] uppercase tracking-wider text-[#B8C6D5]">
                    <th className="py-2.5 pr-4">Light Unit</th>
                    <th className="py-2.5 pr-4">Signal Duration</th>
                    <th className="py-2.5 pr-4">Exact Kilometres</th>
                    <th className="py-2.5 pr-4">Astronomical Units</th>
                    <th className="py-2.5">Cosmic Scale Analogy</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#55C8F2]/10">
                  {LIGHT_UNIT_COMPARISONS.map((row) => (
                    <tr
                      key={row.unit}
                      className={row.unit === '1 Light-Day' ? 'bg-[#FF9933]/10' : ''}
                    >
                      <td className="py-3 pr-4 font-display font-bold text-white">{row.unit}</td>
                      <td className="py-3 pr-4 font-mono text-[#B8C6D5]">{row.durationBase}</td>
                      <td className="py-3 pr-4 font-mono text-[#55C8F2] tabular-nums">
                        {row.distanceKm.toLocaleString(undefined, { maximumFractionDigits: 1 })} km
                      </td>
                      <td className="py-3 pr-4 font-mono text-white tabular-nums">
                        {row.distanceAuLabel}
                      </td>
                      <td className="py-3 text-[#E4EDF5]">{row.analogy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

const StatBox: React.FC<{ label: string; value: string; sub: string }> = ({
  label,
  value,
  sub,
}) => (
  <div className="border border-[#55C8F2]/25 bg-[#071525] p-3">
    <div className="font-mono text-[10px] uppercase tracking-wider text-[#B8C6D5]">{label}</div>
    <div className="mt-1 font-mono text-base font-bold text-white tabular-nums">{value}</div>
    <div className="mt-0.5 font-mono text-[10px] text-[#55C8F2]/85">{sub}</div>
  </div>
);
