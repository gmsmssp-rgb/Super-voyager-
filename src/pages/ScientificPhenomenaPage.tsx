import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Box,
  Eye,
  EyeOff,
  GraduationCap,
  Layers,
  MessageSquare,
  Microscope,
  Pause,
  Play,
  RotateCcw,
  Sliders,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { MagneticField3DCanvas } from '../components/phenomena/MagneticField3DCanvas';
import {
  Phenomena2DCanvas,
  type Phenomena2DParams,
} from '../components/phenomena/Phenomena2DCanvas';
import { PROBE_FLEET } from '../data/missionData';
import { PHENOMENA_MODULES } from '../data/phenomenaData';
import type {
  PageId,
  PhenomenaContextState,
  PhenomenonModuleId,
} from '../types/mission';

interface ScientificPhenomenaPageProps {
  onNavigate: (page: PageId) => void;
  onUpdateContext: (ctx: PhenomenaContextState) => void;
  onAskQuanta: (prompt: string, ctx: PhenomenaContextState) => void;
}

const DEFAULT_2D_PARAMS: Phenomena2DParams = {
  tpDensityCm3: 0.12,
  tpTempK: 35000,
  tpFlowKmS: 85,
  epcrEnergyMeV: 240,
  epcrShieldingScale: 1.0,
  epcrSpecies: 'H',
  dustRadiusUm: 0.35,
  dustInflowKmS: 26,
  dustMagFilterScale: 1.0,
  naSpeedKmS: 45,
  naMagBarrierNt: 0.65,
  naNeutralFractionPct: 55,
  pwElectronDensityCm3: 0.11,
  pwWaveFreqKhz: 3.4,
  pwAmplitudeMvM: 1.8,
};

const DEFAULT_MAG_PARAMS = {
  fieldStrengthNt: 0.45,
  thetaDeg: 35,
  phiDeg: 58,
  particleSpeedKmS: 180,
};

export const ScientificPhenomenaPage: React.FC<ScientificPhenomenaPageProps> = ({
  onNavigate,
  onUpdateContext,
  onAskQuanta,
}) => {
  const [activeModule, setActiveModule] = useState<PhenomenonModuleId>('TP');
  const [params2D, setParams2D] = useState<Phenomena2DParams>(DEFAULT_2D_PARAMS);
  const [magParams, setMagParams] = useState(DEFAULT_MAG_PARAMS);

  const [isPlaying, setIsPlaying] = useState(true);
  const [zoomScale, setZoomScale] = useState(1.0);
  const [resetSeq, setResetSeq] = useState(0);
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [audienceLevel, setAudienceLevel] = useState<'technical' | 'beginner'>('technical');

  const activeSpec = useMemo(
    () => PHENOMENA_MODULES.find((m) => m.id === activeModule) || PHENOMENA_MODULES[0],
    [activeModule]
  );

  // Live physical computation from verified textbook constants
  const physicsSummary = useMemo(() => {
    const kB = 1.380649e-23;
    const mp = 1.67262192e-27;
    const me = 9.1093837e-31;
    const q = 1.60217663e-19;
    const eps0 = 8.8541878e-12;
    const mu0 = 1.25663706e-6;
    const c = 299792458;

    if (activeModule === 'TP') {
      const nM3 = params2D.tpDensityCm3 * 1e6;
      const vThKmS = Math.sqrt((2 * kB * params2D.tpTempK) / mp) / 1000;
      const debyeM = Math.sqrt((eps0 * kB * params2D.tpTempK) / (nM3 * q * q));
      const fpeKhz = 8.98 * Math.sqrt(params2D.tpDensityCm3);
      return {
        readouts: [
          { label: 'Proton Thermal Speed (v_th)', value: `${vThKmS.toFixed(2)} km/s` },
          { label: 'Debye Length (λ_D)', value: `${debyeM.toFixed(1)} m` },
          { label: 'Electron Plasma Freq (f_pe)', value: `${fpeKhz.toFixed(2)} kHz` },
        ],
        paramsText: `n=${params2D.tpDensityCm3.toFixed(2)} cm⁻³, T=${params2D.tpTempK.toLocaleString()} K, flow=${params2D.tpFlowKmS} km/s`,
        readoutText: `v_th=${vThKmS.toFixed(2)} km/s, λ_D=${debyeM.toFixed(1)} m, f_pe=${fpeKhz.toFixed(2)} kHz`,
      };
    }

    if (activeModule === 'MAG') {
      const bTesla = magParams.fieldStrengthNt * 1e-9;
      const vMs = magParams.particleSpeedKmS * 1000;
      const rProtonKm = (mp * vMs) / (q * bTesla) / 1000;
      const fciHz = (q * bTesla) / (2 * Math.PI * mp);
      const pMagPa = (bTesla * bTesla) / (2 * mu0);
      return {
        readouts: [
          { label: 'Proton Gyroradius (r_L, v⊥=v)', value: `${rProtonKm.toFixed(0)} km` },
          { label: 'Proton Cyclotron Freq (f_ci)', value: `${(fciHz * 1000).toFixed(2)} mHz` },
          { label: 'Magnetic Pressure (B²/2μ₀)', value: `${(pMagPa * 1e12).toFixed(3)} pPa` },
        ],
        paramsText: `|B|=${magParams.fieldStrengthNt.toFixed(2)} nT, azimuth=${magParams.thetaDeg}°, elevation=${magParams.phiDeg}°, v=${magParams.particleSpeedKmS} km/s`,
        readoutText: `Proton r_L=${rProtonKm.toFixed(0)} km, f_ci=${(fciHz * 1000).toFixed(2)} mHz, P_B=${(pMagPa * 1e12).toFixed(3)} pPa`,
      };
    }

    if (activeModule === 'EPCR') {
      const zNum = params2D.epcrSpecies === 'H' ? 1 : params2D.epcrSpecies === 'He' ? 2 : 26;
      const aNum = params2D.epcrSpecies === 'H' ? 1 : params2D.epcrSpecies === 'He' ? 4 : 56;
      const restMeVNuc = 931.494;
      const gamma = 1 + params2D.epcrEnergyMeV / restMeVNuc;
      const beta = Math.sqrt(Math.max(0, 1 - 1 / (gamma * gamma)));
      const pTotalGeVC = (aNum * restMeVNuc * Math.sqrt(gamma * gamma - 1)) / 1000;
      const rigidityGv = pTotalGeVC / zNum;
      return {
        readouts: [
          { label: 'Relativistic Speed (β = v/c)', value: `${(beta * 100).toFixed(1)}% c` },
          { label: 'Lorentz Factor (γ)', value: `${gamma.toFixed(3)}` },
          { label: 'Magnetic Rigidity (R = pc/Ze)', value: `${rigidityGv.toFixed(2)} GV` },
        ],
        paramsText: `Species=${params2D.epcrSpecies}, E_k=${params2D.epcrEnergyMeV} MeV/nuc, barrier=${params2D.epcrShieldingScale.toFixed(1)}×`,
        readoutText: `β=${(beta * 100).toFixed(1)}% c, γ=${gamma.toFixed(3)}, Rigidity R=${rigidityGv.toFixed(2)} GV`,
      };
    }

    if (activeModule === 'DUST') {
      const rM = params2D.dustRadiusUm * 1e-6;
      const rho = 2500; // kg/m³ silicate analogue
      const massKg = (4 / 3) * Math.PI * rho * rM * rM * rM;
      const vMs = params2D.dustInflowKmS * 1000;
      const ekJ = 0.5 * massKg * vMs * vMs;
      const regime =
        params2D.dustRadiusUm < 0.1
          ? 'Magnetically Deflected (q/m high)'
          : params2D.dustRadiusUm < 0.25
          ? 'Transitional Heliospheric Filter'
          : 'Ballistic VLISM Penetration';
      return {
        readouts: [
          { label: 'Silicate Grain Mass (ρ=2.5 g/cm³)', value: `${massKg.toExponential(2)} kg` },
          { label: 'Impact Kinetic Energy (E_k)', value: `${ekJ.toExponential(2)} J` },
          { label: 'Heliospheric Transport Regime', value: regime },
        ],
        paramsText: `a=${params2D.dustRadiusUm.toFixed(2)} μm, inflow=${params2D.dustInflowKmS} km/s, magFilter=${params2D.dustMagFilterScale.toFixed(1)}×`,
        readoutText: `m=${massKg.toExponential(2)} kg, E_k=${ekJ.toExponential(2)} J (${regime})`,
      };
    }

    if (activeModule === 'NA') {
      const daysPerAu = 149597870.7 / (params2D.naSpeedKmS * 86400);
      const yearsPer100Au = (daysPerAu * 100) / 365.25;
      const vMs = params2D.naSpeedKmS * 1000;
      const energyEv = (0.5 * mp * vMs * vMs) / q;
      return {
        readouts: [
          { label: 'Hydrogen Atom Kinetic Energy', value: `${energyEv.toFixed(1)} eV` },
          { label: 'Ballistic Time across 100 AU', value: `${yearsPer100Au.toFixed(2)} yr` },
          { label: 'Lorentz Deflection Force (q=0)', value: '0.00 N (Unbent)' },
        ],
        paramsText: `v_neutral=${params2D.naSpeedKmS} km/s, B_barrier=${params2D.naMagBarrierNt.toFixed(1)} nT, neutralFrac=${params2D.naNeutralFractionPct}%`,
        readoutText: `H⁰ Energy=${energyEv.toFixed(1)} eV, 100 AU transit=${yearsPer100Au.toFixed(2)} yr, F_Lorentz=0`,
      };
    }

    // PW
    const fpeKhz = 8.98 * Math.sqrt(params2D.pwElectronDensityCm3);
    const propagates = params2D.pwWaveFreqKhz >= fpeKhz;
    const wavelengthKm = propagates
      ? c / 1000 / Math.sqrt(Math.max(1e-6, params2D.pwWaveFreqKhz * 1e3 * params2D.pwWaveFreqKhz * 1e3 - fpeKhz * 1e3 * fpeKhz * 1e3))
      : null;
    return {
      readouts: [
        { label: 'Electron Plasma Cutoff (f_pe)', value: `${fpeKhz.toFixed(2)} kHz` },
        { label: 'Propagation Condition', value: propagates ? 'Propagating (f ≥ f_pe)' : 'Evanescent Cutoff (f < f_pe)' },
        { label: 'Cold-Plasma Wavelength', value: wavelengthKm ? `${wavelengthKm.toFixed(1)} km` : 'Attenuated' },
      ],
      paramsText: `n_e=${params2D.pwElectronDensityCm3.toFixed(3)} cm⁻³, f=${params2D.pwWaveFreqKhz.toFixed(1)} kHz, E₀=${params2D.pwAmplitudeMvM.toFixed(1)} mV/m`,
      readoutText: `f_pe=${fpeKhz.toFixed(2)} kHz (${propagates ? 'Propagates' : 'Cutoff below f_pe'})`,
    };
  }, [activeModule, params2D, magParams]);

  const currentContext: PhenomenaContextState = useMemo(
    () => ({
      activeModule,
      moduleTitle: activeSpec.title,
      parametersSummary: physicsSummary.paramsText,
      derivedReadout: physicsSummary.readoutText,
      audienceLevel,
    }),
    [activeModule, activeSpec.title, physicsSummary, audienceLevel]
  );

  useEffect(() => {
    onUpdateContext(currentContext);
  }, [currentContext, onUpdateContext]);

  const handleReset = () => {
    setParams2D(DEFAULT_2D_PARAMS);
    setMagParams(DEFAULT_MAG_PARAMS);
    setZoomScale(1.0);
    setResetSeq((s) => s + 1);
  };

  return (
    <div className="bg-[#071525] text-white">
      {/* Header Banner */}
      <section className="border-b border-[#55C8F2]/20 bg-[#040B14] py-8 sm:py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[#55C8F2]">
                <Microscope className="h-3.5 w-3.5 text-[#FF9933]" />
                <span>Interactive Space Physics Visualisation Laboratory · SV-001A-Q3B-3</span>
              </div>
              <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Scientific Phenomena Simulator
              </h1>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#B8C6D5]">
                Explore the six physical domains measured across SUPER VOYAGER’s distributed probe fleet (`P-01`–`P-06`) through real-time 2D and 3D educational simulations grounded in established plasma and particle physics.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigate('explorer')}
                className="inline-flex items-center gap-1.5 border border-[#55C8F2]/40 bg-[#10243C] px-3 py-2 font-mono text-xs text-[#55C8F2] transition-colors hover:bg-[#55C8F2] hover:text-[#071525]"
              >
                <Box className="h-3.5 w-3.5" />
                <span>3D Spacecraft Lab</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('distance')}
                className="inline-flex items-center gap-1.5 border border-[#FF9933]/40 bg-[#10243C] px-3 py-2 font-mono text-xs text-[#FF9933] transition-colors hover:bg-[#FF9933] hover:text-[#071525]"
              >
                <span>Cosmic Distance Sim</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* 6 Module Selector Tabs */}
          <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {PHENOMENA_MODULES.map((mod) => {
              const active = mod.id === activeModule;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => {
                    setActiveModule(mod.id);
                    setZoomScale(1.0);
                  }}
                  className={`flex flex-col items-start border p-3 text-left transition-all ${
                    active
                      ? 'border-[#55C8F2] bg-[#10243C] shadow-[0_0_18px_rgba(85,200,242,0.18)]'
                      : 'border-[#55C8F2]/20 bg-[#071525]/80 hover:border-[#55C8F2]/50 hover:bg-[#10243C]/60'
                  }`}
                >
                  <div className="flex w-full items-center justify-between font-mono text-[10px] tracking-wider">
                    <span style={{ color: mod.accentHex }}>{mod.code}</span>
                    <span className="border border-white/15 px-1 py-0.5 text-[9px] text-[#B8C6D5]">
                      {mod.renderType === '3d-threejs' ? '3D' : '2D'}
                    </span>
                  </div>
                  <div className="mt-1 font-display text-xs font-bold text-white sm:text-sm">
                    {mod.shortTitle}
                  </div>
                  <div className="mt-1 font-mono text-[10px] text-[#B8C6D5]/80">
                    {mod.probes.join(' · ')}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Simulation Workspace */}
      <section className="py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Simulation Viewport Column (8 cols) */}
            <div className="flex flex-col border border-[#55C8F2]/30 bg-[#040B14] lg:col-span-8">
              {/* Viewport Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#55C8F2]/20 bg-[#10243C] px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: activeSpec.accentHex }}
                  />
                  <span className="font-mono text-xs font-semibold text-white">
                    {activeSpec.title}
                  </span>
                  <span className="hidden border border-[#55C8F2]/30 bg-[#071525] px-2 py-0.5 font-mono text-[10px] text-[#55C8F2] sm:inline-block">
                    {activeSpec.renderType === '3d-threejs' ? 'Interactive 3D WebGL' : 'Interactive 2D Physics Canvas'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    className="inline-flex items-center gap-1 border border-[#55C8F2]/35 bg-[#071525] px-2.5 py-1 font-mono text-[11px] text-white hover:border-[#55C8F2]"
                  >
                    {isPlaying ? <Pause className="h-3.5 w-3.5 text-[#FF9933]" /> : <Play className="h-3.5 w-3.5 text-[#73D99F]" />}
                    <span>{isPlaying ? 'Pause' : 'Play'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    title="Reset parameters and simulation state"
                    className="inline-flex items-center gap-1 border border-[#55C8F2]/35 bg-[#071525] px-2.5 py-1 font-mono text-[11px] text-[#B8C6D5] hover:border-[#55C8F2] hover:text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoomScale((z) => Math.max(0.6, Number((z - 0.15).toFixed(2))))}
                    aria-label="Zoom out"
                    className="border border-[#55C8F2]/35 bg-[#071525] p-1 text-[#B8C6D5] hover:border-[#55C8F2] hover:text-white"
                  >
                    <ZoomOut className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-[42px] text-center font-mono text-[10px] text-[#B8C6D5] tabular-nums">
                    {Math.round(zoomScale * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setZoomScale((z) => Math.min(1.8, Number((z + 0.15).toFixed(2))))}
                    aria-label="Zoom in"
                    className="border border-[#55C8F2]/35 bg-[#071525] p-1 text-[#B8C6D5] hover:border-[#55C8F2] hover:text-white"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAnnotations((a) => !a)}
                    className="inline-flex items-center gap-1 border border-[#55C8F2]/35 bg-[#071525] px-2 py-1 font-mono text-[10px] text-[#B8C6D5] hover:border-[#55C8F2] hover:text-white"
                  >
                    {showAnnotations ? <Eye className="h-3 w-3 text-[#55C8F2]" /> : <EyeOff className="h-3 w-3" />}
                    <span className="hidden sm:inline">Labels</span>
                  </button>
                </div>
              </div>

              {/* Active Canvas Viewport */}
              <div className="h-[390px] w-full sm:h-[440px]">
                {activeModule === 'MAG' ? (
                  <MagneticField3DCanvas
                    fieldStrengthNt={magParams.fieldStrengthNt}
                    thetaDeg={magParams.thetaDeg}
                    phiDeg={magParams.phiDeg}
                    particleSpeedKmS={magParams.particleSpeedKmS}
                    isPlaying={isPlaying}
                    zoomScale={zoomScale}
                    resetSeq={resetSeq}
                    showAnnotations={showAnnotations}
                  />
                ) : (
                  <Phenomena2DCanvas
                    moduleId={activeModule}
                    params={params2D}
                    isPlaying={isPlaying}
                    zoomScale={zoomScale}
                    resetSeq={resetSeq}
                    showAnnotations={showAnnotations}
                  />
                )}
              </div>

              {/* Governing Equation Footer Bar */}
              <div className="border-t border-[#55C8F2]/20 bg-[#0A1B2E] px-4 py-3">
                <div className="font-mono text-[10px] uppercase tracking-widest text-[#FF9933]">
                  {activeSpec.equationLabel}
                </div>
                <div className="mt-1 font-mono text-xs text-[#55C8F2]">
                  {activeSpec.equationFormula}
                </div>
              </div>
            </div>

            {/* Control & Readout Panel (4 cols) */}
            <aside className="flex flex-col justify-between border border-[#55C8F2]/30 bg-[#10243C]/55 p-5 lg:col-span-4">
              <div>
                <div className="flex items-center justify-between border-b border-[#55C8F2]/20 pb-3">
                  <div className="flex items-center gap-2">
                    <Sliders className="h-4 w-4 text-[#55C8F2]" />
                    <h2 className="font-display text-base font-bold text-white">
                      Illustrative Parameters
                    </h2>
                  </div>
                  <span className="font-mono text-[10px] uppercase text-[#FF9933]">
                    Real-Time
                  </span>
                </div>

                {/* Module-specific interactive sliders */}
                <div className="mt-4 space-y-4">
                  {activeModule === 'TP' && (
                    <>
                      <SliderControl
                        label="Plasma Number Density (n)"
                        valueDisplay={`${params2D.tpDensityCm3.toFixed(2)} cm⁻³`}
                        min={0.02}
                        max={2.5}
                        step={0.02}
                        value={params2D.tpDensityCm3}
                        onChange={(v) => setParams2D((p) => ({ ...p, tpDensityCm3: v }))}
                        hint="VLISM ref ~0.05–0.15 cm⁻³; inner heliosheath higher"
                      />
                      <SliderControl
                        label="Ion Temperature (T)"
                        valueDisplay={`${params2D.tpTempK.toLocaleString()} K`}
                        min={5000}
                        max={200000}
                        step={2500}
                        value={params2D.tpTempK}
                        onChange={(v) => setParams2D((p) => ({ ...p, tpTempK: v }))}
                        hint="Cold VLISM ~7,000–30,000 K vs hot heliosheath"
                      />
                      <SliderControl
                        label="Bulk Flow Speed (v_flow)"
                        valueDisplay={`${params2D.tpFlowKmS} km/s`}
                        min={15}
                        max={400}
                        step={5}
                        value={params2D.tpFlowKmS}
                        onChange={(v) => setParams2D((p) => ({ ...p, tpFlowKmS: v }))}
                        hint="Slow interstellar wind ~26 km/s vs solar wind"
                      />
                    </>
                  )}

                  {activeModule === 'MAG' && (
                    <>
                      <SliderControl
                        label="Magnetic Field Strength (|B|)"
                        valueDisplay={`${magParams.fieldStrengthNt.toFixed(2)} nT`}
                        min={0.08}
                        max={1.8}
                        step={0.02}
                        value={magParams.fieldStrengthNt}
                        onChange={(v) => setMagParams((p) => ({ ...p, fieldStrengthNt: v }))}
                        hint="VLISM draped magnetic field typically ~0.1–0.5 nT"
                      />
                      <SliderControl
                        label="Field Azimuth Angle (θ)"
                        valueDisplay={`${magParams.thetaDeg}°`}
                        min={0}
                        max={360}
                        step={5}
                        value={magParams.thetaDeg}
                        onChange={(v) => setMagParams((p) => ({ ...p, thetaDeg: v }))}
                      />
                      <SliderControl
                        label="Field Elevation Tilt (φ)"
                        valueDisplay={`${magParams.phiDeg}°`}
                        min={-80}
                        max={80}
                        step={2}
                        value={magParams.phiDeg}
                        onChange={(v) => setMagParams((p) => ({ ...p, phiDeg: v }))}
                      />
                      <SliderControl
                        label="Test Particle Speed (v)"
                        valueDisplay={`${magParams.particleSpeedKmS} km/s`}
                        min={40}
                        max={450}
                        step={10}
                        value={magParams.particleSpeedKmS}
                        onChange={(v) => setMagParams((p) => ({ ...p, particleSpeedKmS: v }))}
                      />
                    </>
                  )}

                  {activeModule === 'EPCR' && (
                    <>
                      <div>
                        <label className="block font-mono text-[11px] uppercase tracking-wider text-[#B8C6D5]">
                          Cosmic Ray Nuclear Species
                        </label>
                        <div className="mt-1.5 grid grid-cols-3 gap-2">
                          {(['H', 'He', 'Fe'] as const).map((sp) => (
                            <button
                              key={sp}
                              type="button"
                              onClick={() => setParams2D((p) => ({ ...p, epcrSpecies: sp }))}
                              className={`border py-1.5 font-mono text-xs transition-colors ${
                                params2D.epcrSpecies === sp
                                  ? 'border-[#E06C75] bg-[#E06C75]/20 text-white'
                                  : 'border-[#55C8F2]/25 bg-[#071525] text-[#B8C6D5] hover:border-[#55C8F2]'
                              }`}
                            >
                              {sp === 'H' ? '¹H (p⁺)' : sp === 'He' ? '⁴He²⁺' : '⁵⁶Fe²⁶⁺'}
                            </button>
                          ))}
                        </div>
                      </div>
                      <SliderControl
                        label="Kinetic Energy (MeV/nuc)"
                        valueDisplay={`${params2D.epcrEnergyMeV} MeV/n`}
                        min={10}
                        max={2500}
                        step={10}
                        value={params2D.epcrEnergyMeV}
                        onChange={(v) => setParams2D((p) => ({ ...p, epcrEnergyMeV: v }))}
                        hint="Higher MeV increases magnetic rigidity & penetration"
                      />
                      <SliderControl
                        label="Heliospheric Barrier Strength"
                        valueDisplay={`${params2D.epcrShieldingScale.toFixed(1)}×`}
                        min={0.3}
                        max={2.4}
                        step={0.1}
                        value={params2D.epcrShieldingScale}
                        onChange={(v) => setParams2D((p) => ({ ...p, epcrShieldingScale: v }))}
                      />
                    </>
                  )}

                  {activeModule === 'DUST' && (
                    <>
                      <SliderControl
                        label="Grain Radius (a)"
                        valueDisplay={`${params2D.dustRadiusUm.toFixed(2)} μm`}
                        min={0.03}
                        max={1.2}
                        step={0.01}
                        value={params2D.dustRadiusUm}
                        onChange={(v) => setParams2D((p) => ({ ...p, dustRadiusUm: v }))}
                        hint="Grains <0.1 μm deflect strongly; >0.3 μm impact ballistically"
                      />
                      <SliderControl
                        label="Interstellar Inflow Speed"
                        valueDisplay={`${params2D.dustInflowKmS} km/s`}
                        min={15}
                        max={75}
                        step={1}
                        value={params2D.dustInflowKmS}
                        onChange={(v) => setParams2D((p) => ({ ...p, dustInflowKmS: v }))}
                        hint="Nominal VLISM dust inflow ~26 km/s + spacecraft ram speed"
                      />
                      <SliderControl
                        label="Heliospheric Magnetic Filtering"
                        valueDisplay={`${params2D.dustMagFilterScale.toFixed(1)}×`}
                        min={0.2}
                        max={2.0}
                        step={0.1}
                        value={params2D.dustMagFilterScale}
                        onChange={(v) => setParams2D((p) => ({ ...p, dustMagFilterScale: v }))}
                      />
                    </>
                  )}

                  {activeModule === 'NA' && (
                    <>
                      <SliderControl
                        label="Inflow / ENA Speed"
                        valueDisplay={`${params2D.naSpeedKmS} km/s`}
                        min={15}
                        max={140}
                        step={5}
                        value={params2D.naSpeedKmS}
                        onChange={(v) => setParams2D((p) => ({ ...p, naSpeedKmS: v }))}
                      />
                      <SliderControl
                        label="Magnetic / Electrostatic Deflector"
                        valueDisplay={`${params2D.naMagBarrierNt.toFixed(2)} nT`}
                        min={0.1}
                        max={2.5}
                        step={0.05}
                        value={params2D.naMagBarrierNt}
                        onChange={(v) => setParams2D((p) => ({ ...p, naMagBarrierNt: v }))}
                        hint="Rejects charged ions while neutral H⁰/He⁰ pass straight"
                      />
                      <SliderControl
                        label="Neutral Atom Population Share"
                        valueDisplay={`${params2D.naNeutralFractionPct}%`}
                        min={15}
                        max={90}
                        step={5}
                        value={params2D.naNeutralFractionPct}
                        onChange={(v) => setParams2D((p) => ({ ...p, naNeutralFractionPct: v }))}
                      />
                    </>
                  )}

                  {activeModule === 'PW' && (
                    <>
                      <SliderControl
                        label="Electron Density (n_e)"
                        valueDisplay={`${params2D.pwElectronDensityCm3.toFixed(3)} cm⁻³`}
                        min={0.01}
                        max={0.9}
                        step={0.01}
                        value={params2D.pwElectronDensityCm3}
                        onChange={(v) => setParams2D((p) => ({ ...p, pwElectronDensityCm3: v }))}
                        hint="Sets f_pe ≈ 8.98 √n_e kHz cutoff frequency"
                      />
                      <SliderControl
                        label="Probe Wave Frequency (f)"
                        valueDisplay={`${params2D.pwWaveFreqKhz.toFixed(1)} kHz`}
                        min={0.5}
                        max={14.0}
                        step={0.1}
                        value={params2D.pwWaveFreqKhz}
                        onChange={(v) => setParams2D((p) => ({ ...p, pwWaveFreqKhz: v }))}
                      />
                      <SliderControl
                        label="Wave Electric Amplitude (E₀)"
                        valueDisplay={`${params2D.pwAmplitudeMvM.toFixed(1)} mV/m`}
                        min={0.4}
                        max={4.5}
                        step={0.1}
                        value={params2D.pwAmplitudeMvM}
                        onChange={(v) => setParams2D((p) => ({ ...p, pwAmplitudeMvM: v }))}
                      />
                    </>
                  )}
                </div>

                {/* Live Derived Physical Readouts */}
                <div className="mt-5 border border-[#55C8F2]/25 bg-[#071525] p-3.5">
                  <div className="font-mono text-[10px] uppercase tracking-widest text-[#55C8F2]">
                    Computed Physical Quantities
                  </div>
                  <div className="mt-2.5 space-y-2">
                    {physicsSummary.readouts.map((r) => (
                      <div key={r.label} className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-[#B8C6D5]">{r.label}</span>
                        <span className="font-mono font-semibold text-white tabular-nums">
                          {r.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onAskQuanta(
                    `Explain what is happening right now in the ${activeSpec.title} simulation (${physicsSummary.paramsText}; computed: ${physicsSummary.readoutText}) and how SUPER VOYAGER probes (${activeSpec.probes.join(', ')}) measure it.`,
                    currentContext
                  )
                }
                className="mt-5 inline-flex w-full items-center justify-center gap-2 border border-[#55C8F2] bg-[#55C8F2]/15 px-4 py-2.5 font-display text-xs font-bold uppercase tracking-wider text-[#55C8F2] transition-colors hover:bg-[#55C8F2] hover:text-[#071525]"
              >
                <MessageSquare className="h-4 w-4" />
                <span>Ask QUANTA About This Simulation</span>
              </button>
            </aside>
          </div>

          {/* Bottom Section: Explanation Toggle + Epistemic Transparency + SUPER VOYAGER Probe Links */}
          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            {/* Explanation + Epistemic Boundaries (7 cols) */}
            <div className="border border-[#55C8F2]/25 bg-[#10243C]/45 p-6 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#55C8F2]/20 pb-4">
                <h3 className="font-display text-lg font-bold text-white">
                  Scientific Interpretation
                </h3>
                <div className="inline-flex border border-[#55C8F2]/35 bg-[#071525] p-0.5">
                  <button
                    type="button"
                    onClick={() => setAudienceLevel('technical')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 font-mono text-[11px] transition-colors ${
                      audienceLevel === 'technical'
                        ? 'bg-[#55C8F2] font-semibold text-[#071525]'
                        : 'text-[#B8C6D5] hover:text-white'
                    }`}
                  >
                    <Layers className="h-3 w-3" />
                    <span>Technical View</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAudienceLevel('beginner')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 font-mono text-[11px] transition-colors ${
                      audienceLevel === 'beginner'
                        ? 'bg-[#FF9933] font-semibold text-[#071525]'
                        : 'text-[#B8C6D5] hover:text-white'
                    }`}
                  >
                    <GraduationCap className="h-3 w-3" />
                    <span>Beginner Intuition</span>
                  </button>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#E4EDF5]">
                {audienceLevel === 'technical'
                  ? activeSpec.technicalExplanation
                  : activeSpec.beginnerExplanation}
              </p>

              {/* Explicit 3-tier Epistemic Breakdown */}
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <div className="border border-[#73D99F]/35 bg-[#071525]/80 p-3">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#73D99F]">
                    Established Science
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#B8C6D5]">
                    {activeSpec.establishedScience}
                  </p>
                </div>
                <div className="border border-[#55C8F2]/35 bg-[#071525]/80 p-3">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#55C8F2]">
                    Simplified Assumptions
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#B8C6D5]">
                    {activeSpec.simplifiedAssumptions}
                  </p>
                </div>
                <div className="border border-[#FF9933]/35 bg-[#071525]/80 p-3">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#FF9933]">
                    Illustrative Visuals
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#B8C6D5]">
                    {activeSpec.illustrativeVisuals}
                  </p>
                </div>
              </div>
            </div>

            {/* Linked SUPER VOYAGER Probes & Portal Docs (5 cols) */}
            <div className="flex flex-col justify-between border border-[#55C8F2]/25 bg-[#10243C]/45 p-6 lg:col-span-5">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-[#FF9933]">
                  SV-001A-Q3B-3 Probe Allocation
                </div>
                <h3 className="mt-1 font-display text-lg font-bold text-white">
                  Assigned Fleet Probes & References
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#B8C6D5]">
                  {activeSpec.missionRoleSummary}
                </p>

                <div className="mt-4 space-y-2.5">
                  {PROBE_FLEET.filter((p) => activeSpec.probes.includes(p.id)).map((probe) => (
                    <div
                      key={probe.id}
                      className="border border-[#55C8F2]/25 bg-[#071525] p-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[#55C8F2]">
                          {probe.id} · {probe.name}
                        </span>
                        <span className="font-mono text-[10px] text-[#FF9933]">
                          {probe.domains.join(' / ')}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-[#B8C6D5]">
                        {probe.roleSummary}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 border-t border-[#55C8F2]/20 pt-4">
                <div className="font-mono text-[10px] text-[#B8C6D5]">
                  Archive Reference: <span className="text-white">{activeSpec.archiveRef}</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate(activeSpec.relatedPage)}
                    className="inline-flex items-center gap-1 border border-[#55C8F2]/40 bg-[#071525] px-3 py-1.5 font-mono text-[11px] text-[#55C8F2] hover:bg-[#55C8F2] hover:text-[#071525]"
                  >
                    <span>{activeSpec.relatedPageLabel}</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('explorer')}
                    className="inline-flex items-center gap-1 border border-[#55C8F2]/40 bg-[#071525] px-3 py-1.5 font-mono text-[11px] text-white hover:border-[#55C8F2]"
                  >
                    <Box className="h-3 w-3 text-[#55C8F2]" />
                    <span>Inspect Probes in 3D</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('documentation')}
                    className="inline-flex items-center gap-1 border border-[#FF9933]/40 bg-[#071525] px-3 py-1.5 font-mono text-[11px] text-[#FF9933] hover:bg-[#FF9933] hover:text-[#071525]"
                  >
                    <BookOpen className="h-3 w-3" />
                    <span>Source PDFs</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

interface SliderControlProps {
  label: string;
  valueDisplay: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (v: number) => void;
  hint?: string;
}

const SliderControl: React.FC<SliderControlProps> = ({
  label,
  valueDisplay,
  min,
  max,
  step,
  value,
  onChange,
  hint,
}) => (
  <div>
    <div className="flex items-center justify-between gap-2 text-xs">
      <span className="font-medium text-[#E4EDF5]">{label}</span>
      <span className="font-mono font-semibold text-[#55C8F2] tabular-nums">
        {valueDisplay}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="mt-1.5 h-1.5 w-full cursor-pointer appearance-none bg-[#071525] accent-[#55C8F2]"
    />
    {hint && (
      <div className="mt-1 text-[10px] leading-snug text-[#B8C6D5]/80">{hint}</div>
    )}
  </div>
);
