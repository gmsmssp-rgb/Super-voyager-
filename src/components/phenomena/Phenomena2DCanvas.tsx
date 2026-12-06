import React, { useEffect, useRef } from 'react';
import type { PhenomenonModuleId } from '../../types/mission';

export interface Phenomena2DParams {
  // Module A: TP
  tpDensityCm3: number;
  tpTempK: number;
  tpFlowKmS: number;
  // Module C: EP/CR
  epcrEnergyMeV: number;
  epcrShieldingScale: number;
  epcrSpecies: 'H' | 'He' | 'Fe';
  // Module D: DUST
  dustRadiusUm: number;
  dustInflowKmS: number;
  dustMagFilterScale: number;
  // Module E: NA
  naSpeedKmS: number;
  naMagBarrierNt: number;
  naNeutralFractionPct: number;
  // Module F: PW
  pwElectronDensityCm3: number;
  pwWaveFreqKhz: number;
  pwAmplitudeMvM: number;
}

interface Phenomena2DCanvasProps {
  moduleId: Exclude<PhenomenonModuleId, 'MAG'>;
  params: Phenomena2DParams;
  isPlaying: boolean;
  zoomScale: number;
  resetSeq: number;
  showAnnotations: boolean;
}

interface PlasmaParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  isIon: boolean;
  seed: number;
}

interface CosmicParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  energyFactor: number;
  deflected: boolean;
  trail: Array<{ x: number; y: number }>;
}

interface DustGrain {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radiusScale: number;
  chargedSmall: boolean;
}

interface ImpactFlash {
  x: number;
  y: number;
  age: number;
  maxRadius: number;
}

interface NeutralIonParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  isNeutral: boolean;
  trail: Array<{ x: number; y: number }>;
}

export const Phenomena2DCanvas: React.FC<Phenomena2DCanvasProps> = ({
  moduleId,
  params,
  isPlaying,
  zoomScale,
  resetSeq,
  showAnnotations,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const stateRef = useRef({
    moduleId,
    params,
    isPlaying,
    zoomScale,
    showAnnotations,
  });
  stateRef.current = {
    moduleId,
    params,
    isPlaying,
    zoomScale,
    showAnnotations,
  };

  const resetCounterRef = useRef(0);
  useEffect(() => {
    resetCounterRef.current += 1;
  }, [resetSeq, moduleId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = Math.max(container.clientWidth, 320);
    let height = Math.max(container.clientHeight, 340);

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(Math.round(rect.width), 320);
      height = Math.max(Math.round(rect.height), 340);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    // Simulation state pools
    let tpParticles: PlasmaParticle[] = [];
    let epcrParticles: CosmicParticle[] = [];
    let dustGrains: DustGrain[] = [];
    let dustFlashes: ImpactFlash[] = [];
    let naParticles: NeutralIonParticle[] = [];

    const seedParticles = () => {
      tpParticles = Array.from({ length: 170 }, (_, i) => ({
        x: Math.random(),
        y: Math.random(),
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        isIon: i % 2 === 0,
        seed: Math.random() * Math.PI * 2,
      }));

      epcrParticles = Array.from({ length: 44 }, () => ({
        x: Math.random() * 0.35,
        y: 0.1 + Math.random() * 0.8,
        vx: 0.25 + Math.random() * 0.15,
        vy: (Math.random() - 0.5) * 0.06,
        energyFactor: 0.65 + Math.random() * 0.7,
        deflected: false,
        trail: [],
      }));

      dustGrains = Array.from({ length: 42 }, (_, i) => ({
        x: Math.random() * 0.8,
        y: 0.12 + Math.random() * 0.76,
        vx: 0.28 + Math.random() * 0.1,
        vy: 0,
        radiusScale: i % 3 === 0 ? 0.55 : 1.0,
        chargedSmall: i % 2 === 0,
      }));
      dustFlashes = [];

      naParticles = Array.from({ length: 46 }, (_, i) => ({
        x: Math.random() * 0.45,
        y: 0.14 + Math.random() * 0.72,
        vx: 0.26 + Math.random() * 0.08,
        vy: 0,
        isNeutral: i % 2 === 0,
        trail: [],
      }));
    };

    seedParticles();
    let lastResetCount = resetCounterRef.current;
    let simTime = 0;
    let lastTime = performance.now();
    let rafId = 0;
    let disposed = false;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const drawGridAndBg = (w: number, h: number) => {
      ctx.fillStyle = '#040B14';
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = 'rgba(85, 200, 242, 0.07)';
      ctx.lineWidth = 1;
      const step = 36;
      for (let x = step; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = step; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    };

    const drawLegendPill = (x: number, y: number, lines: string[], accent: string) => {
      if (!stateRef.current.showAnnotations) return;
      ctx.save();
      ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
      const maxTextW = Math.max(...lines.map((l) => ctx.measureText(l).width));
      const boxW = maxTextW + 20;
      const boxH = lines.length * 16 + 14;
      ctx.fillStyle = 'rgba(7, 21, 37, 0.9)';
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1;
      ctx.fillRect(x, y, boxW, boxH);
      ctx.strokeRect(x, y, boxW, boxH);
      lines.forEach((line, idx) => {
        ctx.fillStyle = idx === 0 ? accent : '#B8C6D5';
        ctx.fillText(line, x + 10, y + 18 + idx * 16);
      });
      ctx.restore();
    };

    const renderTP = (w: number, h: number, dt: number) => {
      const { tpDensityCm3, tpTempK, tpFlowKmS } = stateRef.current.params;
      const activeCount = Math.min(tpParticles.length, Math.max(24, Math.round(22 + tpDensityCm3 * 30)));
      const thermalSpeed = 0.08 + Math.sqrt(tpTempK / 5000) * 0.095;
      const bulkDrift = (tpFlowKmS / 220) * 0.24;
      const debyePx = Math.min(48, Math.max(11, 16 * Math.sqrt((tpTempK / 25000) / Math.max(0.05, tpDensityCm3))));

      // Background radial glow representing heliosheath->VLISM plasma slab
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 20, w * 0.5, h * 0.5, w * 0.55);
      grad.addColorStop(0, 'rgba(85, 200, 242, 0.08)');
      grad.addColorStop(1, 'rgba(4, 11, 20, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // SWAP-heritage aperture guide on right edge
      const apX = w * 0.88;
      ctx.strokeStyle = 'rgba(255, 153, 51, 0.6)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(apX, h * 0.3, 18, h * 0.4);
      ctx.fillStyle = 'rgba(255, 153, 51, 0.14)';
      ctx.fillRect(apX, h * 0.3, 18, h * 0.4);

      if (stateRef.current.isPlaying && !reducedMotion) {
        for (let i = 0; i < activeCount; i++) {
          const p = tpParticles[i];
          const jitterX = Math.cos(simTime * (p.isIon ? 3.1 : 6.4) + p.seed) * thermalSpeed * (p.isIon ? 0.55 : 1.0);
          const jitterY = Math.sin(simTime * (p.isIon ? 2.7 : 5.8) + p.seed * 1.4) * thermalSpeed * (p.isIon ? 0.55 : 1.0);
          p.x += (bulkDrift + jitterX * 0.55) * dt;
          p.y += jitterY * 0.55 * dt;
          if (p.x > 1.02) p.x = -0.02;
          if (p.x < -0.02) p.x = 1.02;
          if (p.y > 0.96) p.y = 0.04;
          if (p.y < 0.04) p.y = 0.96;
        }
      }

      // Draw Debye screening circles on first 4 ions
      for (let i = 0; i < Math.min(4, activeCount); i++) {
        const p = tpParticles[i * 2];
        if (!p) continue;
        const px = p.x * w;
        const py = p.y * h;
        ctx.beginPath();
        ctx.arc(px, py, debyePx, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(85, 200, 242, 0.25)';
        ctx.setLineDash([4, 3]);
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Draw electrons and protons
      for (let i = 0; i < activeCount; i++) {
        const p = tpParticles[i];
        const px = p.x * w;
        const py = p.y * h;
        ctx.beginPath();
        ctx.arc(px, py, p.isIon ? 4.2 : 2.3, 0, Math.PI * 2);
        ctx.fillStyle = p.isIon ? '#FF9933' : '#55C8F2';
        ctx.fill();
      }

      if (stateRef.current.showAnnotations) {
        ctx.fillStyle = '#FF9933';
        ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillText('E/q ANALYSER APERTURE', apX - 115, h * 0.26);
      }

      drawLegendPill(
        14,
        14,
        [
          `THERMAL PLASMA · n=${tpDensityCm3.toFixed(2)} cm⁻³`,
          `T=${tpTempK.toLocaleString()} K · Flow=${tpFlowKmS} km/s`,
          'Orange: Protons (H⁺) · Cyan: Electrons (e⁻) · Dashed: Debye λ_D',
        ],
        '#55C8F2'
      );
    };

    const renderEPCR = (w: number, h: number, dt: number) => {
      const { epcrEnergyMeV, epcrShieldingScale, epcrSpecies } = stateRef.current.params;
      const barrierX = w * 0.52;
      const barrierHalfW = 28 + epcrShieldingScale * 24;

      // Region shading: VLISM left vs Heliosphere right
      ctx.fillStyle = 'rgba(224, 108, 117, 0.05)';
      ctx.fillRect(0, 0, barrierX, h);
      ctx.fillStyle = 'rgba(85, 200, 242, 0.04)';
      ctx.fillRect(barrierX, 0, w - barrierX, h);

      // Heliospheric magnetic barrier wave arcs
      ctx.strokeStyle = `rgba(255, 153, 51, ${Math.min(0.85, 0.25 + epcrShieldingScale * 0.25)})`;
      ctx.lineWidth = 1.6;
      for (let lineIdx = -2; lineIdx <= 2; lineIdx++) {
        ctx.beginPath();
        const xOff = barrierX + lineIdx * (barrierHalfW * 0.34);
        for (let y = 10; y <= h - 10; y += 12) {
          const curveX = xOff - Math.cos(((y - h * 0.5) / (h * 0.5)) * 1.15) * 26;
          if (y === 10) ctx.moveTo(curveX, y);
          else ctx.lineTo(curveX, y);
        }
        ctx.stroke();
      }

      // Species atomic charge Z & mass number A
      const zNum = epcrSpecies === 'H' ? 1 : epcrSpecies === 'He' ? 2 : 26;
      const aNum = epcrSpecies === 'H' ? 1 : epcrSpecies === 'He' ? 4 : 56;
      // Rigidity proxy: higher MeV/nuc & higher A/Z increases penetration probability
      const rigidityRatio = ((epcrEnergyMeV * aNum) / (zNum * 180)) / Math.max(0.25, epcrShieldingScale);

      if (stateRef.current.isPlaying && !reducedMotion) {
        for (const p of epcrParticles) {
          const px = p.x * w;
          const distToBarrier = barrierX - px;

          if (!p.deflected && Math.abs(distToBarrier) < barrierHalfW * 0.8) {
            const threshold = rigidityRatio * p.energyFactor;
            if (threshold < 1.15) {
              p.deflected = true;
              p.vx = -Math.abs(p.vx) * 0.72;
              p.vy = (p.y < 0.5 ? -1 : 1) * (0.22 + Math.random() * 0.16);
            }
          }

          p.x += p.vx * (0.65 + Math.log10(epcrEnergyMeV + 10) * 0.28) * dt;
          p.y += p.vy * dt;

          p.trail.push({ x: p.x, y: p.y });
          if (p.trail.length > 16) p.trail.shift();

          if (p.x > 1.05 || p.x < -0.05 || p.y < -0.05 || p.y > 1.05) {
            p.x = -0.02;
            p.y = 0.1 + Math.random() * 0.8;
            p.vx = 0.25 + Math.random() * 0.18;
            p.vy = (Math.random() - 0.5) * 0.05;
            p.deflected = false;
            p.trail = [];
          }
        }
      }

      for (const p of epcrParticles) {
        if (p.trail.length > 1) {
          ctx.beginPath();
          p.trail.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(pt.x * w, pt.y * h);
            else ctx.lineTo(pt.x * w, pt.y * h);
          });
          ctx.strokeStyle = p.deflected ? 'rgba(255, 153, 51, 0.5)' : 'rgba(224, 108, 117, 0.75)';
          ctx.lineWidth = p.deflected ? 1.4 : 2.1;
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.deflected ? 3 : 4, 0, Math.PI * 2);
        ctx.fillStyle = p.deflected ? '#FF9933' : '#E06C75';
        ctx.fill();
      }

      if (stateRef.current.showAnnotations) {
        ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillStyle = '#E06C75';
        ctx.fillText('UNSHIELDED VLISM GCR FLUX', 16, h - 18);
        ctx.fillStyle = '#FF9933';
        ctx.fillText('HELIOPAUSE MAGNETIC BARRIER', barrierX - 95, 28);
        ctx.fillStyle = '#55C8F2';
        ctx.fillText('INNER HELIOSPHERE (MODULATED)', barrierX + 44, h - 18);
      }

      drawLegendPill(
        14,
        14,
        [
          `COSMIC RAYS · ${epcrSpecies} (Z=${zNum}) @ ${epcrEnergyMeV} MeV/nuc`,
          `Barrier Strength: ${epcrShieldingScale.toFixed(1)}× · Rigidity Index: ${rigidityRatio.toFixed(2)}`,
          'Coral: Penetrating GCRs · Amber: Scattered / Excluded Ions',
        ],
        '#E06C75'
      );
    };

    const renderDUST = (w: number, h: number, dt: number) => {
      const { dustRadiusUm, dustInflowKmS, dustMagFilterScale } = stateRef.current.params;
      const collectorX = w * 0.86;
      const magZoneX = w * 0.44;

      // Magnetic filter band
      ctx.fillStyle = `rgba(85, 200, 242, ${0.06 + dustMagFilterScale * 0.04})`;
      ctx.fillRect(magZoneX - 45, 0, 90, h);
      ctx.strokeStyle = 'rgba(85, 200, 242, 0.32)';
      ctx.setLineDash([5, 5]);
      ctx.strokeRect(magZoneX - 45, 10, 90, h - 20);
      ctx.setLineDash([]);

      // Collector impact plate on right
      ctx.fillStyle = 'rgba(217, 167, 74, 0.22)';
      ctx.strokeStyle = '#D9A74A';
      ctx.lineWidth = 2;
      ctx.fillRect(collectorX, h * 0.16, 16, h * 0.68);
      ctx.strokeRect(collectorX, h * 0.16, 16, h * 0.68);

      const speedNorm = (dustInflowKmS / 35) * 0.26;
      // q/m ~ 1 / a^2: grains <= 0.12 um are strongly deflected when filter scale is high
      const qOverM = (0.045 / (dustRadiusUm * dustRadiusUm)) * dustMagFilterScale;

      if (stateRef.current.isPlaying && !reducedMotion) {
        for (const g of dustGrains) {
          const gx = g.x * w;
          if (Math.abs(gx - magZoneX) < 55) {
            const deflectFactor = qOverM * (g.chargedSmall ? 1.15 : 0.45);
            g.vy += (g.y < 0.5 ? -1 : 1) * Math.min(1.4, deflectFactor * 0.35) * dt;
          }
          g.x += g.vx * (speedNorm / 0.24) * dt;
          g.y += g.vy * dt;

          // Impact check with collector plate
          if (g.x * w >= collectorX && g.y >= 0.16 && g.y <= 0.84) {
            dustFlashes.push({
              x: collectorX,
              y: g.y * h,
              age: 0,
              maxRadius: Math.min(46, 10 + dustRadiusUm * 24 * (dustInflowKmS / 40)),
            });
            g.x = -0.02;
            g.y = 0.16 + Math.random() * 0.68;
            g.vy = 0;
          } else if (g.x > 1.04 || g.y < -0.05 || g.y > 1.05) {
            g.x = -0.02;
            g.y = 0.14 + Math.random() * 0.72;
            g.vy = 0;
          }
        }

        for (let i = dustFlashes.length - 1; i >= 0; i--) {
          dustFlashes[i].age += dt * 1.9;
          if (dustFlashes[i].age >= 1) dustFlashes.splice(i, 1);
        }
      }

      // Draw impact ionisation plumes
      for (const fl of dustFlashes) {
        const r = fl.maxRadius * fl.age;
        const alpha = Math.max(0, 1 - fl.age);
        ctx.beginPath();
        ctx.arc(fl.x, fl.y, r, Math.PI * 0.5, Math.PI * 1.5);
        ctx.strokeStyle = `rgba(255, 196, 86, ${alpha})`;
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }

      // Draw grains
      const dotR = Math.min(8, Math.max(2.2, 2.2 + dustRadiusUm * 4.2));
      for (const g of dustGrains) {
        ctx.beginPath();
        ctx.arc(g.x * w, g.y * h, dotR * g.radiusScale, 0, Math.PI * 2);
        ctx.fillStyle = Math.abs(g.vy) > 0.08 ? '#55C8F2' : '#D9A74A';
        ctx.fill();
      }

      if (stateRef.current.showAnnotations) {
        ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillStyle = '#55C8F2';
        ctx.fillText('MAGNETIC FILTER (q/m ∝ a⁻²)', magZoneX - 82, 26);
        ctx.fillStyle = '#D9A74A';
        ctx.fillText('CDA IMPACT TARGET', collectorX - 105, h * 0.12);
      }

      drawLegendPill(
        14,
        14,
        [
          `INTERSTELLAR DUST · a=${dustRadiusUm.toFixed(2)} μm`,
          `Inflow=${dustInflowKmS} km/s · Magnetic Filter=${dustMagFilterScale.toFixed(1)}×`,
          'Gold: Ballistic Impacting Grains · Cyan: Deflected Low-Mass Grains',
        ],
        '#D9A74A'
      );
    };

    const renderNA = (w: number, h: number, dt: number) => {
      const { naSpeedKmS, naMagBarrierNt, naNeutralFractionPct } = stateRef.current.params;
      const barrierX = w * 0.56;
      const foilX = w * 0.87;

      // Magnetic + electrostatic deflector corridor
      ctx.strokeStyle = 'rgba(255, 153, 51, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(barrierX, h * 0.5, h * 0.38, Math.PI * 0.6, Math.PI * 1.4);
      ctx.stroke();

      // Electrostatic collimator corridor + Carbon foil aperture
      ctx.fillStyle = 'rgba(115, 217, 159, 0.16)';
      ctx.strokeStyle = '#73D99F';
      ctx.lineWidth = 2;
      ctx.fillRect(foilX, h * 0.25, 14, h * 0.5);
      ctx.strokeRect(foilX, h * 0.25, 14, h * 0.5);

      const speedFactor = (naSpeedKmS / 55) * 0.25;

      if (stateRef.current.isPlaying && !reducedMotion) {
        for (let idx = 0; idx < naParticles.length; idx++) {
          const p = naParticles[idx];
          const shouldBeNeutral = (idx / naParticles.length) * 100 < naNeutralFractionPct;
          p.isNeutral = shouldBeNeutral;

          const px = p.x * w;
          if (!p.isNeutral && px > barrierX - 55 && px < barrierX + 45) {
            // Charged ion suffers Lorentz / electrostatic deflection
            p.vy += (p.y < 0.5 ? -1 : 1) * (0.28 + naMagBarrierNt * 0.36) * dt;
            p.vx *= 1 - 0.18 * dt;
          }

          p.x += p.vx * (speedFactor / 0.24) * dt;
          p.y += p.vy * dt;
          p.trail.push({ x: p.x, y: p.y });
          if (p.trail.length > 14) p.trail.shift();

          if (p.x > 0.9 || p.y < 0.02 || p.y > 0.98) {
            p.x = -0.02;
            p.y = 0.22 + Math.random() * 0.56;
            p.vx = 0.26 + Math.random() * 0.08;
            p.vy = 0;
            p.trail = [];
          }
        }
      }

      for (const p of naParticles) {
        if (p.trail.length > 1) {
          ctx.beginPath();
          p.trail.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(pt.x * w, pt.y * h);
            else ctx.lineTo(pt.x * w, pt.y * h);
          });
          ctx.strokeStyle = p.isNeutral ? 'rgba(115, 217, 159, 0.65)' : 'rgba(255, 153, 51, 0.55)';
          ctx.lineWidth = p.isNeutral ? 1.8 : 1.5;
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.isNeutral ? 3.5 : 3.2, 0, Math.PI * 2);
        ctx.fillStyle = p.isNeutral ? '#73D99F' : '#FF9933';
        ctx.fill();
      }

      if (stateRef.current.showAnnotations) {
        ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillStyle = '#FF9933';
        ctx.fillText('MAGNETIC / COLLIMATOR DEFLECTOR', barrierX - 105, 26);
        ctx.fillStyle = '#73D99F';
        ctx.fillText('CARBON FOIL TOF', foilX - 96, h * 0.21);
      }

      drawLegendPill(
        14,
        14,
        [
          `NEUTRAL ATOMS (q=0) · v=${naSpeedKmS} km/s`,
          `Magnetic Barrier: ${naMagBarrierNt.toFixed(1)} nT · Neutral Ratio: ${naNeutralFractionPct}%`,
          'Emerald: Straight Ballistic Neutrals · Amber: Deflected Ions',
        ],
        '#73D99F'
      );
    };

    const renderPW = (w: number, h: number) => {
      const { pwElectronDensityCm3, pwWaveFreqKhz, pwAmplitudeMvM } = stateRef.current.params;
      const fpeKhz = 8.98 * Math.sqrt(pwElectronDensityCm3);
      const propagates = pwWaveFreqKhz >= fpeKhz;

      const splitY = h * 0.68;
      const waveCenterY = splitY * 0.52;
      const slabStartX = w * 0.28;

      // Plasma slab background
      ctx.fillStyle = 'rgba(167, 139, 250, 0.08)';
      ctx.fillRect(slabStartX, 16, w - slabStartX - 18, splitY - 32);
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.4)';
      ctx.strokeRect(slabStartX, 16, w - slabStartX - 18, splitY - 32);

      // Wave centerline
      ctx.strokeStyle = 'rgba(184, 198, 213, 0.2)';
      ctx.beginPath();
      ctx.moveTo(20, waveCenterY);
      ctx.lineTo(w - 20, waveCenterY);
      ctx.stroke();

      // Plot E-field wave propagation vs evanescent cutoff attenuation
      const maxAmp = Math.min(splitY * 0.34, 18 + pwAmplitudeMvM * 14);
      const kWave = 0.025 + pwWaveFreqKhz * 0.008;
      const omega = 2.4 + pwWaveFreqKhz * 0.65;

      ctx.beginPath();
      for (let x = 20; x <= w - 20; x += 3) {
        let env = 1.0;
        if (x > slabStartX && !propagates) {
          const decayFactor = Math.max(0.4, (fpeKhz - pwWaveFreqKhz) * 0.015 + 0.012);
          env = Math.exp(-(x - slabStartX) * decayFactor);
        }
        const phase = kWave * x - omega * simTime;
        const y = waveCenterY + Math.sin(phase) * maxAmp * env;
        if (x === 20) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = propagates ? '#A78BFA' : '#FF9933';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Lower Frequency Cutoff Spectrum Bar
      const specX = 28;
      const specW = w - 56;
      const specY = splitY + 34;
      const maxFreq = 16;
      const fpeX = specX + Math.min(1, fpeKhz / maxFreq) * specW;
      const fWaveX = specX + Math.min(1, pwWaveFreqKhz / maxFreq) * specW;

      ctx.fillStyle = 'rgba(255, 153, 51, 0.16)';
      ctx.fillRect(specX, specY - 12, Math.max(0, fpeX - specX), 24);
      ctx.fillStyle = 'rgba(167, 139, 250, 0.18)';
      ctx.fillRect(fpeX, specY - 12, Math.max(0, specX + specW - fpeX), 24);
      ctx.strokeStyle = 'rgba(184, 198, 213, 0.35)';
      ctx.strokeRect(specX, specY - 12, specW, 24);

      // f_pe cutoff marker
      ctx.strokeStyle = '#55C8F2';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(fpeX, specY - 18);
      ctx.lineTo(fpeX, specY + 18);
      ctx.stroke();

      // Selected wave frequency marker
      ctx.fillStyle = propagates ? '#73D99F' : '#FF9933';
      ctx.beginPath();
      ctx.arc(fWaveX, specY, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillStyle = '#55C8F2';
      ctx.fillText(`f_pe = ${fpeKhz.toFixed(2)} kHz`, Math.max(specX, Math.min(w - 135, fpeX - 42)), specY - 22);
      ctx.fillStyle = propagates ? '#73D99F' : '#FF9933';
      ctx.fillText(
        propagates ? `f = ${pwWaveFreqKhz.toFixed(1)} kHz (PROPAGATES)` : `f = ${pwWaveFreqKhz.toFixed(1)} kHz (EVANESCENT CUTOFF)`,
        specX,
        specY + 32
      );

      drawLegendPill(
        14,
        14,
        [
          `PLASMA WAVES · n_e=${pwElectronDensityCm3.toFixed(3)} cm⁻³ · f_pe=${fpeKhz.toFixed(2)} kHz`,
          `Probe Wave f=${pwWaveFreqKhz.toFixed(1)} kHz · E_0=${pwAmplitudeMvM.toFixed(1)} mV/m`,
          propagates ? 'Status: f ≥ f_pe — Wave Propagates Through Plasma' : 'Status: f < f_pe — Blocked & Reflected Below Cutoff',
        ],
        propagates ? '#A78BFA' : '#FF9933'
      );
    };

    const frame = (now: number) => {
      if (disposed) return;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (resetCounterRef.current !== lastResetCount) {
        lastResetCount = resetCounterRef.current;
        simTime = 0;
        seedParticles();
      }

      if (stateRef.current.isPlaying && !reducedMotion) {
        simTime += dt;
      }

      drawGridAndBg(width, height);

      ctx.save();
      const z = stateRef.current.zoomScale;
      if (z !== 1) {
        ctx.translate(width * 0.5, height * 0.5);
        ctx.scale(z, z);
        ctx.translate(-width * 0.5, -height * 0.5);
      }

      const mod = stateRef.current.moduleId;
      if (mod === 'TP') renderTP(width, height, dt);
      else if (mod === 'EPCR') renderEPCR(width, height, dt);
      else if (mod === 'DUST') renderDUST(width, height, dt);
      else if (mod === 'NA') renderNA(width, height, dt);
      else if (mod === 'PW') renderPW(width, height);

      ctx.restore();

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  return (
    <div ref={containerRef} className="relative h-full min-h-[360px] w-full overflow-hidden bg-[#040B14]">
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
};
