import React, { useEffect, useRef } from 'react';
import {
  ASTRONOMICAL_CONSTANTS,
  ASTRONOMICAL_MILESTONES,
  ONE_LIGHT_DAY_AU,
  type AstronomicalMilestone,
} from '../../data/distanceData';

interface LogScaleExplorerCanvasProps {
  selectedMilestoneId: string;
  viewLogCenterAu: number; // log10(AU) center
  zoomSpanDecades: number; // visible width in log10 decades (e.g. 2.2 to 10.2)
  timelineDistanceAu: number;
  benchmarkTargetAu: number;
  onSelectMilestone: (m: AstronomicalMilestone) => void;
}

const LOG_MIN = -4.55;
const LOG_MAX = 5.65;

export const LogScaleExplorerCanvas: React.FC<LogScaleExplorerCanvasProps> = ({
  selectedMilestoneId,
  viewLogCenterAu,
  zoomSpanDecades,
  timelineDistanceAu,
  benchmarkTargetAu,
  onSelectMilestone,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const stateRef = useRef({
    selectedMilestoneId,
    targetCenter: viewLogCenterAu,
    targetSpan: zoomSpanDecades,
    timelineDistanceAu,
    benchmarkTargetAu,
  });
  stateRef.current = {
    selectedMilestoneId,
    targetCenter: viewLogCenterAu,
    targetSpan: zoomSpanDecades,
    timelineDistanceAu,
    benchmarkTargetAu,
  };

  const hitTargetsRef = useRef<Array<{ x: number; y: number; r: number; milestone: AstronomicalMilestone }>>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = Math.max(container.clientWidth, 320);
    let height = Math.max(container.clientHeight, 300);

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(Math.round(rect.width), 320);
      height = Math.max(Math.round(rect.height), 300);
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

    let currentCenter = viewLogCenterAu;
    let currentSpan = zoomSpanDecades;
    let rafId = 0;
    let disposed = false;
    let lastTs = performance.now();

    const formatAuLabel = (au: number) => {
      if (au < 0.001) return `${(au * ASTRONOMICAL_CONSTANTS.auInKm).toFixed(0)} km`;
      if (au < 0.1) return `${au.toFixed(3)} AU`;
      if (au < 1000) return `${au.toFixed(au < 10 ? 1 : 0)} AU`;
      return `${au.toExponential(0).replace('+', '')} AU`;
    };

    const draw = (now: number) => {
      if (disposed) return;
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;

      const smooth = 1 - Math.exp(-7.5 * dt);
      currentCenter += (stateRef.current.targetCenter - currentCenter) * smooth;
      currentSpan += (stateRef.current.targetSpan - currentSpan) * smooth;

      const minLog = Math.max(LOG_MIN - 0.3, currentCenter - currentSpan * 0.5);
      const maxLog = Math.min(LOG_MAX + 0.3, currentCenter + currentSpan * 0.5);
      const actualSpan = Math.max(0.6, maxLog - minLog);

      const padX = 48;
      const trackW = width - padX * 2;
      const axisY = height * 0.54;

      const logToX = (logVal: number) => padX + ((logVal - minLog) / actualSpan) * trackW;

      // Deep space background
      ctx.fillStyle = '#040B14';
      ctx.fillRect(0, 0, width, height);

      // Subtle regime color bands
      const bands = [
        { from: -5, to: 0.4, color: 'rgba(85, 200, 242, 0.05)', label: 'INNER / PLANETARY' },
        { from: 0.4, to: 1.9, color: 'rgba(115, 217, 159, 0.04)', label: 'OUTER SYSTEM & KUIPER BELT' },
        { from: 1.9, to: 2.6, color: 'rgba(255, 153, 51, 0.06)', label: 'HELIOPAUSE & 1 LIGHT-DAY' },
        { from: 2.6, to: 6.0, color: 'rgba(167, 139, 250, 0.05)', label: 'VLISM & INTERSTELLAR' },
      ];

      bands.forEach((b) => {
        const x1 = Math.max(0, logToX(b.from));
        const x2 = Math.min(width, logToX(b.to));
        if (x2 > x1) {
          ctx.fillStyle = b.color;
          ctx.fillRect(x1, 0, x2 - x1, height);
          if (x2 - x1 > 95) {
            ctx.font = '10px ui-monospace, SFMono-Regular, Menlo, monospace';
            ctx.fillStyle = 'rgba(184, 198, 213, 0.45)';
            ctx.fillText(b.label, x1 + 10, 24);
          }
        }
      });

      // Decade vertical grid lines (-4 to +5)
      ctx.font = '10px ui-monospace, SFMono-Regular, Menlo, monospace';
      for (let dec = -4; dec <= 5; dec++) {
        const gx = logToX(dec);
        if (gx < 18 || gx > width - 18) continue;
        ctx.strokeStyle = dec === 0 ? 'rgba(85, 200, 242, 0.25)' : 'rgba(85, 200, 242, 0.09)';
        ctx.lineWidth = dec === 0 ? 1.4 : 1;
        ctx.beginPath();
        ctx.moveTo(gx, 36);
        ctx.lineTo(gx, height - 34);
        ctx.stroke();

        ctx.fillStyle = '#B8C6D5';
        const txt = formatAuLabel(Math.pow(10, dec));
        const tw = ctx.measureText(txt).width;
        ctx.fillText(txt, gx - tw * 0.5, height - 14);
      }

      // Main logarithmic spine
      ctx.strokeStyle = 'rgba(85, 200, 242, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(padX - 18, axisY);
      ctx.lineTo(width - padX + 18, axisY);
      ctx.stroke();

      // Highlight One Light-Day vertical guide (173.1446 AU)
      const ldLog = Math.log10(ONE_LIGHT_DAY_AU);
      const ldX = logToX(ldLog);
      if (ldX >= 10 && ldX <= width - 10) {
        ctx.strokeStyle = 'rgba(255, 153, 51, 0.72)';
        ctx.setLineDash([5, 4]);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(ldX, 42);
        ctx.lineTo(ldX, height - 36);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#FF9933';
        ctx.fillText('1 LIGHT-DAY (173.14 AU)', Math.min(width - 155, Math.max(12, ldX - 68)), 42);
      }

      // Live Timeline Probe Progress Beam from Earth origin -> timelineDistanceAu
      if (stateRef.current.timelineDistanceAu > 0.0001) {
        const originX = Math.max(padX, logToX(Math.log10(0.0000426)));
        const progX = Math.min(width - 12, Math.max(padX, logToX(Math.log10(stateRef.current.timelineDistanceAu))));
        if (progX > originX) {
          ctx.strokeStyle = '#73D99F';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(originX, axisY);
          ctx.lineTo(progX, axisY);
          ctx.stroke();

          ctx.fillStyle = '#73D99F';
          ctx.beginPath();
          ctx.arc(progX, axisY, 5.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillText(
            `SIM CRAFT: ${stateRef.current.timelineDistanceAu.toFixed(1)} AU`,
            Math.max(14, Math.min(width - 140, progX - 45)),
            axisY + 24
          );
        }
      }

      // Plot milestones along axis with staggered vertical offsets to prevent overlaps
      const hits: Array<{ x: number; y: number; r: number; milestone: AstronomicalMilestone }> = [];
      let labelSlot = 0;

      ASTRONOMICAL_MILESTONES.forEach((m) => {
        const mLog = Math.log10(Math.max(1e-6, m.distanceAu));
        const mx = logToX(mLog);
        if (mx < 14 || mx > width - 14) return;

        const isSelected = m.id === stateRef.current.selectedMilestoneId;
        const isOneLightDay = m.id === 'one-light-day-voyager';
        const staggerY = labelSlot % 2 === 0 ? -36 - (labelSlot % 4) * 14 : 42 + (labelSlot % 4) * 14;
        labelSlot += 1;

        const dotColor = isOneLightDay
          ? '#FF9933'
          : m.statusTag === 'Deferred Outside Baseline'
          ? '#A78BFA'
          : isSelected
          ? '#FFFFFF'
          : '#55C8F2';

        // Stem line
        ctx.strokeStyle = isSelected ? '#FFFFFF' : 'rgba(85, 200, 242, 0.45)';
        ctx.lineWidth = isSelected ? 1.8 : 1;
        ctx.beginPath();
        ctx.moveTo(mx, axisY);
        ctx.lineTo(mx, axisY + staggerY);
        ctx.stroke();

        // Node circle on axis
        ctx.beginPath();
        ctx.arc(mx, axisY, isSelected ? 7.5 : isOneLightDay ? 6.5 : 4.8, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();
        if (isSelected) {
          ctx.strokeStyle = '#55C8F2';
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        // Crisp label text
        const shortName =
          m.name.length > 24 ? m.name.replace(' (Reference Origin)', '').replace(' (Outer Planets Limit)', '').replace(' (Nearest Star)', '') : m.name;
        ctx.font = isSelected
          ? 'bold 11px ui-monospace, SFMono-Regular, Menlo, monospace'
          : '10px ui-monospace, SFMono-Regular, Menlo, monospace';
        const tw = ctx.measureText(shortName).width;
        const labelX = Math.max(8, Math.min(width - tw - 10, mx - tw * 0.5));
        const labelY = axisY + staggerY + (staggerY < 0 ? -6 : 13);

        ctx.fillStyle = isSelected ? '#FFFFFF' : dotColor;
        ctx.fillText(shortName, labelX, labelY);

        hits.push({ x: mx, y: axisY, r: 16, milestone: m });
      });

      hitTargetsRef.current = hits;
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [viewLogCenterAu, zoomSpanDecades]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;

    let closest: { dist: number; m: AstronomicalMilestone } | null = null;
    for (const hit of hitTargetsRef.current) {
      const d = Math.hypot(cx - hit.x, cy - hit.y);
      if (d <= 28 && (!closest || d < closest.dist)) {
        closest = { dist: d, m: hit.milestone };
      }
    }
    if (closest) {
      onSelectMilestone(closest.m);
    }
  };

  return (
    <div ref={containerRef} className="relative h-[320px] w-full overflow-hidden bg-[#040B14] sm:h-[360px]">
      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        className="block h-full w-full cursor-pointer"
        title="Click any cosmic anchor along the logarithmic distance ruler"
      />
      <div className="pointer-events-none absolute bottom-2 right-3 border border-[#FF9933]/35 bg-[#071525]/90 px-2.5 py-1 font-mono text-[10px] text-[#FF9933]">
        Logarithmic position scale — marker icons are NOT drawn to true physical object sizes.
      </div>
    </div>
  );
};
