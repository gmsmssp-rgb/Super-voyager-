import React, { useState } from 'react';
import { PAYLOAD_BUDGET_SUMMARY } from '../data/missionData';

export const HeroSpacecraftArtwork: React.FC = () => {
  return (
    <figure className="relative border border-[#55C8F2]/25 bg-[#071525]/90 p-3 sm:p-4 blueprint-grid">
      <div className="flex items-center justify-between border-b border-[#55C8F2]/15 pb-2 font-mono text-[10px] tracking-widest text-[#B8C6D5]">
        <span>FIG SV-001A-01 · DEEP-SPACE CONSTELLATION CONCEPT</span>
        <span className="text-[#FF9933]">CONCEPTUAL VISUALISATION</span>
      </div>

      <svg
        viewBox="0 0 720 430"
        className="mt-2 w-full"
        role="img"
        aria-label="Conceptual visualisation of the SUPER VOYAGER mothercraft and six distributed scientific probes entering interstellar space"
      >
        <defs>
          <radialGradient id="heroGlow" cx="22%" cy="52%" r="65%">
            <stop offset="0%" stopColor="#18344F" stopOpacity="0.65" />
            <stop offset="55%" stopColor="#10243C" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#071525" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="heliopauseArc" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#55C8F2" stopOpacity="0.05" />
            <stop offset="50%" stopColor="#55C8F2" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#55C8F2" stopOpacity="0.05" />
          </linearGradient>
        </defs>

        <rect width="720" height="430" fill="#071525" />
        <rect width="720" height="430" fill="url(#heroGlow)" />

        {/* Subtle starfield (deterministic positions) */}
        {[
          [42, 46, 1.1], [95, 110, 0.8], [134, 34, 1.3], [210, 82, 0.9], [285, 42, 1.2],
          [350, 128, 0.7], [430, 56, 1.1], [520, 38, 1.4], [610, 72, 0.9], [678, 118, 1.2],
          [64, 240, 0.8], [118, 360, 1.2], [202, 320, 0.9], [295, 384, 1.1], [412, 368, 0.8],
          [545, 348, 1.3], [662, 305, 1.0], [690, 392, 0.8], [488, 224, 0.7], [590, 178, 1.1],
        ].map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} fill="#FFFFFF" opacity={0.45 + (i % 3) * 0.18} />
        ))}

        {/* Heliopause / Interstellar Frontier Boundary Arc */}
        <path
          d="M 155,15 C 85,125 85,305 155,415"
          fill="none"
          stroke="url(#heliopauseArc)"
          strokeWidth="2"
          strokeDasharray="6 4"
        />
        <text x="112" y="34" fill="#55C8F2" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" opacity="0.85">
          HELIOPAUSE FRONTIER (~120 AU)
        </text>
        <line x1="65" y1="215" x2="108" y2="215" stroke="#FF9933" strokeWidth="1" strokeOpacity="0.6" />
        <circle cx="52" cy="215" r="7" fill="#FF9933" fillOpacity="0.85" />
        <text x="26" y="238" fill="#B8C6D5" fontSize="9" fontFamily="IBM Plex Mono, monospace">
          SOLAR SYSTEM
        </text>

        {/* Trajectory / Relay Vectors */}
        {[
          [445, 92, 'P-01'],
          [535, 130, 'P-02'],
          [575, 205, 'P-03'],
          [560, 292, 'P-04'],
          [475, 346, 'P-05'],
          [385, 325, 'P-06'],
        ].map(([px, py, label]) => (
          <g key={String(label)}>
            <line
              x1="318"
              y1="214"
              x2={Number(px)}
              y2={Number(py)}
              stroke="#55C8F2"
              strokeWidth="1"
              strokeOpacity="0.38"
              strokeDasharray="3 3"
            />
            {/* Conceptual Probe Node */}
            <g transform={`translate(${Number(px)}, ${Number(py)})`}>
              <rect x="-12" y="-7" width="24" height="14" fill="#10243C" stroke="#55C8F2" strokeWidth="1.4" />
              <line x1="12" y1="0" x2="26" y2="-6" stroke="#FF9933" strokeWidth="1.1" />
              <circle cx="26" cy="-6" r="2" fill="#FF9933" />
              <line x1="-12" y1="0" x2="-24" y2="6" stroke="#55C8F2" strokeWidth="1" />
              <text
                x="0"
                y="22"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="10"
                fontFamily="IBM Plex Mono, monospace"
                fontWeight="600"
              >
                {label}
              </text>
            </g>
          </g>
        ))}

        {/* Conceptual Mothercraft Spacecraft (MC-00) */}
        <g transform="translate(305, 214)">
          {/* High-Gain Dish Antenna facing Earth (left) */}
          <path
            d="M -42,-36 Q -18,0 -42,36"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.4"
          />
          <path
            d="M -42,-36 Q -25,0 -42,36 L -34,30 Q -20,0 -34,-30 Z"
            fill="#18344F"
            stroke="#55C8F2"
            strokeWidth="1"
          />
          <line x1="-34" y1="0" x2="-58" y2="0" stroke="#55C8F2" strokeWidth="1.6" />
          <circle cx="-58" cy="0" r="3" fill="#55C8F2" />

          {/* Main Hexagonal Bus */}
          <rect x="-26" y="-16" width="46" height="32" fill="#10243C" stroke="#55C8F2" strokeWidth="1.8" />
          <rect x="-18" y="-9" width="30" height="18" fill="#18344F" stroke="#55C8F2" strokeOpacity="0.4" strokeWidth="1" />

          {/* RTG Finned Units */}
          <rect x="-8" y="-38" width="16" height="18" fill="#18344F" stroke="#FF9933" strokeWidth="1.3" />
          <line x1="-12" y1="-34" x2="12" y2="-34" stroke="#FF9933" strokeWidth="1" />
          <line x1="-12" y1="-28" x2="12" y2="-28" stroke="#FF9933" strokeWidth="1" />

          {/* Magnetometer / Sensor Boom */}
          <line x1="20" y1="0" x2="68" y2="0" stroke="#B8C6D5" strokeWidth="1.6" />
          <circle cx="68" cy="0" r="3.2" fill="#55C8F2" />

          {/* Optical Laser Terminal */}
          <rect x="6" y="16" width="14" height="12" fill="#10243C" stroke="#55C8F2" strokeWidth="1.2" />

          <text
            x="0"
            y="48"
            textAnchor="middle"
            fill="#55C8F2"
            fontSize="10.5"
            fontFamily="IBM Plex Mono, monospace"
            fontWeight="600"
          >
            MC-00 MOTHERCRAFT
          </text>
        </g>

        {/* Earth Back-link Beam Arrow */}
        <line x1="165" y1="214" x2="245" y2="214" stroke="#55C8F2" strokeWidth="1" strokeDasharray="2 3" />
        <text x="165" y="198" fill="#B8C6D5" fontSize="9" fontFamily="IBM Plex Mono, monospace">
          RF / OPTICAL RELAY TO EARTH
        </text>

        {/* Benchmark Readout Box */}
        <rect x="468" y="378" width="232" height="36" fill="#10243C" stroke="#55C8F2" strokeOpacity="0.35" strokeWidth="1" />
        <text x="480" y="394" fill="#FF9933" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
          BENCHMARK: 1 LIGHT-DAY (173.14 AU)
        </text>
        <text x="480" y="407" fill="#B8C6D5" fontSize="9" fontFamily="IBM Plex Mono, monospace">
          25.902 × 10⁹ km · 48h ROUND-TRIP LIGHT TIME
        </text>
      </svg>

      <figcaption className="mt-2.5 flex flex-col gap-1 border-t border-[#55C8F2]/15 pt-2.5 text-[11px] text-[#B8C6D5] sm:flex-row sm:items-center sm:justify-between">
        <span>
          <strong className="text-white">Conceptual Visualisation:</strong> Illustrative representation of the Mothercraft and six probes. Not actual spacecraft photography or scaled flight formation.
        </span>
        <span className="font-mono text-[#55C8F2]">BASELINE SV-001A</span>
      </figcaption>
    </figure>
  );
};

export const HeliosphereBoundaryDiagram: React.FC = () => {
  const milestones = [
    { label: 'Earth', au: '1 AU', x: 60, note: '100% Solar Flux' },
    { label: 'Saturn', au: '10 AU', x: 145, note: '1/100 Solar · 83m 1-way' },
    { label: 'Kuiper Belt', au: '50 AU', x: 255, note: '1/2,500 Solar · 6.9h 1-way' },
    { label: 'Term. Shock', au: '~90 AU', x: 375, note: 'Solar wind slows subsonically' },
    { label: 'Heliopause', au: '~120 AU', x: 490, note: 'Solar–Interstellar Boundary' },
    { label: '1 Light-Day', au: '173.14 AU', x: 645, note: '24h 1-way · Voyager 1 (Nov 2026)' },
  ];

  return (
    <div className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-5">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="font-mono text-xs uppercase tracking-widest text-[#FF9933]">
            Heliospheric Environment Cross-Section
          </div>
          <h3 className="font-display text-xl font-bold text-white">
            From Solar Wind Dominance to the Very Local Interstellar Medium (VLISM)
          </h3>
        </div>
        <span className="font-mono text-[11px] text-[#B8C6D5]">CONCEPTUAL SCHEMATIC (NON-LINEAR SCALE)</span>
      </div>

      <div className="mt-4 overflow-x-auto">
        <svg
          viewBox="0 0 720 210"
          className="min-w-[640px] w-full"
          role="img"
          aria-label="Conceptual schematic of heliospheric boundaries from 1 AU to 173.14 AU one light-day benchmark"
        >
          <rect width="720" height="210" fill="#071525" />

          {/* Region Shading */}
          <rect x="40" y="30" width="335" height="110" fill="#10243C" fillOpacity="0.45" />
          <rect x="375" y="30" width="115" height="110" fill="#18344F" fillOpacity="0.55" />
          <rect x="490" y="30" width="210" height="110" fill="#0D2238" fillOpacity="0.7" />

          <text x="200" y="50" textAnchor="middle" fill="#B8C6D5" fontSize="10" fontFamily="IBM Plex Mono, monospace">
            SUPERSONIC SOLAR WIND CAVITY
          </text>
          <text x="432" y="50" textAnchor="middle" fill="#55C8F2" fontSize="10" fontFamily="IBM Plex Mono, monospace">
            HELIOSHEATH
          </text>
          <text x="595" y="50" textAnchor="middle" fill="#FF9933" fontSize="10" fontFamily="IBM Plex Mono, monospace">
            VLISM (INTERSTELLAR SPACE)
          </text>

          {/* Main axis */}
          <line x1="40" y1="100" x2="690" y2="100" stroke="#55C8F2" strokeWidth="1.6" />

          {/* Boundary vertical dividers */}
          <line x1="375" y1="30" x2="375" y2="140" stroke="#55C8F2" strokeWidth="1.5" strokeDasharray="3 3" />
          <line x1="490" y1="30" x2="490" y2="140" stroke="#FF9933" strokeWidth="2" />

          {milestones.map((m) => (
            <g key={m.label}>
              <circle
                cx={m.x}
                cy="100"
                r={m.label === '1 Light-Day' ? 5.5 : 4}
                fill={m.label === '1 Light-Day' || m.label === 'Heliopause' ? '#FF9933' : '#55C8F2'}
              />
              <text
                x={m.x}
                y="84"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="10.5"
                fontFamily="Chakra Petch, sans-serif"
                fontWeight="700"
              >
                {m.label}
              </text>
              <text
                x={m.x}
                y="120"
                textAnchor="middle"
                fill="#55C8F2"
                fontSize="10"
                fontFamily="IBM Plex Mono, monospace"
              >
                {m.au}
              </text>
              <text
                x={m.x}
                y="164"
                textAnchor="middle"
                fill="#B8C6D5"
                fontSize="8.8"
                fontFamily="IBM Plex Sans, sans-serif"
              >
                {m.note}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
};

export const TrajectoryComparisonChart: React.FC = () => {
  const [selectedYear, setSelectedYear] = useState<number>(25);

  const scenarios = [
    { name: '25-Yr Benchmark', auYr: 6.93, kmS: '32.85 km/s', color: '#FF9933', yearsTo173: 25 },
    { name: '30-Yr Trade Study', auYr: 5.77, kmS: '27.4 km/s', color: '#55C8F2', yearsTo173: 30 },
    { name: '40-Yr Trade Study', auYr: 4.33, kmS: '20.5 km/s', color: '#A78BFA', yearsTo173: 40 },
    { name: 'Voyager 1 Reference', auYr: 3.52, kmS: '~17.0 km/s', color: '#B8C6D5', yearsTo173: 49.2 },
  ];

  const maxYears = 50;
  const maxAU = 185;
  const plotLeft = 65;
  const plotRight = 665;
  const plotTop = 30;
  const plotBottom = 250;

  const xForYear = (yr: number) => plotLeft + (yr / maxYears) * (plotRight - plotLeft);
  const yForAU = (au: number) => plotBottom - (Math.min(au, maxAU) / maxAU) * (plotBottom - plotTop);

  return (
    <div className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-5 sm:p-6">
      <div className="flex flex-col gap-4 border-b border-[#55C8F2]/15 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="font-mono text-xs uppercase tracking-widest text-[#FF9933]">
            Interactive Arithmetic Transit Comparison
          </div>
          <h3 className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
            Cumulative Heliocentric Distance vs. Transit Duration (to 173.14 AU)
          </h3>
        </div>
        <div className="flex items-center gap-3">
          <label htmlFor="year-slider" className="font-mono text-xs text-[#B8C6D5]">
            Inspect Year: <span className="font-bold text-[#55C8F2] tabular-nums">{selectedYear} yr</span>
          </label>
          <input
            id="year-slider"
            type="range"
            min={5}
            max={50}
            step={1}
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="w-36 accent-[#55C8F2]"
          />
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <svg viewBox="0 0 700 295" className="min-w-[600px] w-full">
          <rect width="700" height="295" fill="#071525" />

          {/* Horizontal Grid Lines */}
          {[0, 50, 100, 150, 173.14].map((au) => {
            const y = yForAU(au);
            const isTarget = au === 173.14;
            return (
              <g key={au}>
                <line
                  x1={plotLeft}
                  y1={y}
                  x2={plotRight}
                  y2={y}
                  stroke={isTarget ? '#FF9933' : '#55C8F2'}
                  strokeOpacity={isTarget ? 0.65 : 0.14}
                  strokeDasharray={isTarget ? '5 4' : undefined}
                />
                <text
                  x={plotLeft - 8}
                  y={y + 3}
                  textAnchor="end"
                  fill={isTarget ? '#FF9933' : '#B8C6D5'}
                  fontSize="10"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {au === 173.14 ? '173.1 AU' : `${au}`}
                </text>
              </g>
            );
          })}

          {/* Vertical Year Ticks */}
          {[0, 10, 20, 25, 30, 40, 50].map((yr) => {
            const x = xForYear(yr);
            return (
              <g key={yr}>
                <line x1={x} y1={plotTop} x2={x} y2={plotBottom} stroke="#55C8F2" strokeOpacity="0.1" />
                <text
                  x={x}
                  y={plotBottom + 18}
                  textAnchor="middle"
                  fill="#B8C6D5"
                  fontSize="10"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {yr} yr
                </text>
              </g>
            );
          })}

          {/* Selected Year Inspection Line */}
          <line
            x1={xForYear(selectedYear)}
            y1={plotTop}
            x2={xForYear(selectedYear)}
            y2={plotBottom}
            stroke="#FFFFFF"
            strokeOpacity="0.35"
            strokeWidth="1.2"
          />

          {/* Curves (Arithmetic average rate lines capped at 173.14 AU benchmark) */}
          {scenarios.map((s) => {
            const endYear = Math.min(s.yearsTo173, maxYears);
            const endAU = Math.min(endYear * s.auYr, 173.14);
            const inspectAU = Math.min(selectedYear * s.auYr, 173.14);

            return (
              <g key={s.name}>
                <line
                  x1={xForYear(0)}
                  y1={yForAU(0)}
                  x2={xForYear(endYear)}
                  y2={yForAU(endAU)}
                  stroke={s.color}
                  strokeWidth="2.4"
                />
                <circle cx={xForYear(endYear)} cy={yForAU(endAU)} r="4" fill={s.color} />
                <circle
                  cx={xForYear(selectedYear)}
                  cy={yForAU(inspectAU)}
                  r="4.5"
                  fill="#071525"
                  stroke={s.color}
                  strokeWidth="2"
                />
              </g>
            );
          })}

          <text x={plotLeft} y="18" fill="#55C8F2" fontSize="10" fontFamily="IBM Plex Mono, monospace">
            DISTANCE (AU) · ONE LIGHT-DAY = 173.14 AU
          </text>
        </svg>
      </div>

      {/* Live Readout Strip at Inspected Year */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {scenarios.map((s) => {
          const distAtYr = Math.min(selectedYear * s.auYr, 173.14);
          const reached = selectedYear >= s.yearsTo173;
          return (
            <div key={s.name} className="border border-[#55C8F2]/15 bg-[#071525] p-3">
              <div className="flex items-center gap-2">
                <span className="inline-block h-2.5 w-2.5" style={{ backgroundColor: s.color }} />
                <span className="font-mono text-xs font-semibold text-white">{s.name}</span>
              </div>
              <div className="mt-1.5 font-display text-lg font-bold text-white tabular-nums">
                {distAtYr.toFixed(1)} AU {reached ? '(≥ 1 Light-Day)' : ''}
              </div>
              <div className="font-mono text-[11px] text-[#B8C6D5]">
                Avg: {s.kmS} ({s.auYr} AU/yr)
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-3 text-xs leading-relaxed text-[#B8C6D5]">
        <strong className="text-[#FF9933]">Methodological Note:</strong> Curves plot constant-rate arithmetic averages (173.14 AU ÷ target years) for direct benchmark comparison. Real deep-space trajectories experience inner-planet gravity-assist delays and asymptotic solar-gravity deceleration.
      </p>
    </div>
  );
};

export const PayloadMassPowerChart: React.FC = () => {
  const baselineMass = PAYLOAD_BUDGET_SUMMARY.baselineProbesMassKg;
  const augMass = PAYLOAD_BUDGET_SUMMARY.augmentedProbesMassKg;
  const baselinePower = PAYLOAD_BUDGET_SUMMARY.baselineProbesPowerW;
  const augPower = PAYLOAD_BUDGET_SUMMARY.augmentedProbesPowerW;

  return (
    <div className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-5">
      <div className="font-mono text-xs uppercase tracking-widest text-[#FF9933]">
        Preliminary Fleet Payload Totals (6 Probes Only)
      </div>
      <h3 className="mt-1 font-display text-xl font-bold text-white">
        Baseline vs. Optional Pickup-Ion (PUI) Augmentation
      </h3>

      <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Mass Bars */}
        <div className="border border-[#55C8F2]/15 bg-[#071525] p-4">
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-xs text-[#B8C6D5]">TOTAL PAYLOAD MASS (kg)</span>
            <span className="font-mono text-xs text-[#FF9933]">+8.61% with PUI</span>
          </div>
          <div className="mt-4 space-y-4">
            <div>
              <div className="flex justify-between text-xs text-white">
                <span>Baseline 6-Probe Suite</span>
                <span className="font-mono font-semibold tabular-nums">{baselineMass.toFixed(2)} kg</span>
              </div>
              <div className="mt-1.5 h-3 w-full bg-[#10243C]">
                <div
                  className="h-3 bg-[#55C8F2]"
                  style={{ width: `${(baselineMass / augMass) * 100}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs text-white">
                <span>With PUI on P-01..P-03 (+{PAYLOAD_BUDGET_SUMMARY.puiDeltaMassKg.toFixed(2)} kg)</span>
                <span className="font-mono font-semibold text-[#FF9933] tabular-nums">
                  {augMass.toFixed(2)} kg
                </span>
              </div>
              <div className="mt-1.5 h-3 w-full bg-[#10243C]">
                <div className="h-3 bg-[#FF9933]" style={{ width: '100%' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Power Bars */}
        <div className="border border-[#55C8F2]/15 bg-[#071525] p-4">
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-xs text-[#B8C6D5]">TOTAL PAYLOAD POWER (W)</span>
            <span className="font-mono text-xs text-[#FF9933]">+5.48% with PUI</span>
          </div>
          <div className="mt-4 space-y-4">
            <div>
              <div className="flex justify-between text-xs text-white">
                <span>Baseline 6-Probe Suite</span>
                <span className="font-mono font-semibold tabular-nums">{baselinePower.toFixed(2)} W</span>
              </div>
              <div className="mt-1.5 h-3 w-full bg-[#10243C]">
                <div
                  className="h-3 bg-[#55C8F2]"
                  style={{ width: `${(baselinePower / augPower) * 100}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs text-white">
                <span>With PUI on P-01..P-03 (+{PAYLOAD_BUDGET_SUMMARY.puiDeltaPowerW.toFixed(2)} W)</span>
                <span className="font-mono font-semibold text-[#FF9933] tabular-nums">
                  {augPower.toFixed(2)} W
                </span>
              </div>
              <div className="mt-1.5 h-3 w-full bg-[#10243C]">
                <div className="h-3 bg-[#FF9933]" style={{ width: '100%' }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-[#B8C6D5]">
        {PAYLOAD_BUDGET_SUMMARY.disclaimer}
      </p>
    </div>
  );
};

export const DesignTradeTriangle: React.FC = () => {
  return (
    <div className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-5">
      <div className="font-mono text-xs uppercase tracking-widest text-[#FF9933]">
        Fundamental Mission Trade Space
      </div>
      <h3 className="mt-1 font-display text-xl font-bold text-white">
        Three-Cornered Aerospace Design Tension
      </h3>
      <div className="mt-4 grid grid-cols-1 items-center gap-6 md:grid-cols-12">
        <div className="md:col-span-6">
          <svg viewBox="0 0 360 250" className="w-full max-w-[360px] mx-auto">
            <rect width="360" height="250" fill="#071525" />
            <polygon
              points="180,38 56,204 304,204"
              fill="#10243C"
              fillOpacity="0.65"
              stroke="#55C8F2"
              strokeWidth="1.8"
            />
            <circle cx="180" cy="146" r="28" fill="#18344F" stroke="#FF9933" strokeWidth="1.4" strokeDasharray="3 3" />
            <text x="180" y="143" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontFamily="IBM Plex Mono, monospace" fontWeight="600">
              SV-001A
            </text>
            <text x="180" y="156" textAnchor="middle" fill="#FF9933" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
              TRADE ZONE
            </text>

            <text x="180" y="24" textAnchor="middle" fill="#55C8F2" fontSize="10.5" fontFamily="Chakra Petch, sans-serif" fontWeight="700">
              DISTRIBUTED SCIENCE (7 CRAFT)
            </text>
            <text x="58" y="224" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontFamily="Chakra Petch, sans-serif" fontWeight="700">
              HIGH CRUISE SPEED
            </text>
            <text x="58" y="237" textAnchor="middle" fill="#B8C6D5" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
              (25-YR TARGET · LOW MASS)
            </text>
            <text x="292" y="224" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontFamily="Chakra Petch, sans-serif" fontWeight="700">
              25–40 YR ENDURANCE
            </text>
            <text x="292" y="237" textAnchor="middle" fill="#B8C6D5" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
              (RTG + REDUNDANCY)
            </text>
          </svg>
        </div>
        <div className="md:col-span-6 space-y-3 text-sm leading-relaxed text-[#B8C6D5]">
          <p>
            Adding six distributed probes multiplies spatial science resolution but adds structural, power, and relay bus mass that works directly against high hyperbolic escape speed.
          </p>
          <p>
            Extending spacecraft endurance to 30 or 40 years eases launch energy requirements but stresses radioisotope fuel decay and multi-decade institutional operations.
          </p>
        </div>
      </div>
    </div>
  );
};

export const ThreeTierCommsDiagram: React.FC = () => {
  return (
    <div className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-5">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="font-mono text-xs uppercase tracking-widest text-[#FF9933]">
            Communications & Authority Relay Architecture
          </div>
          <h3 className="font-display text-xl font-bold text-white">
            Hybrid RF + Optical Backhaul and Three-Tier Control Loop
          </h3>
        </div>
        <span className="font-mono text-[11px] text-[#B8C6D5]">CONCEPTUAL SCHEMATIC</span>
      </div>

      <div className="mt-4 overflow-x-auto">
        <svg viewBox="0 0 720 220" className="min-w-[620px] w-full">
          <rect width="720" height="220" fill="#071525" />

          {/* Box 1: Earth */}
          <rect x="20" y="45" width="185" height="130" fill="#10243C" stroke="#55C8F2" strokeWidth="1.5" />
          <text x="34" y="68" fill="#55C8F2" fontSize="10" fontFamily="IBM Plex Mono, monospace">GROUP 1 · STRATEGIC</text>
          <text x="34" y="90" fill="#FFFFFF" fontSize="14" fontFamily="Chakra Petch, sans-serif" fontWeight="700">Earth Ground Segment</text>
          <text x="34" y="112" fill="#B8C6D5" fontSize="10" fontFamily="IBM Plex Sans, sans-serif">• 70m-class RF Arrays (X/Ka)</text>
          <text x="34" y="129" fill="#B8C6D5" fontSize="10" fontFamily="IBM Plex Sans, sans-serif">• Optical Receivers (DSOC lineage)</text>
          <text x="34" y="146" fill="#B8C6D5" fontSize="10" fontFamily="IBM Plex Sans, sans-serif">• Campaign & patch approvals</text>

          {/* Deep Space Link */}
          <line x1="205" y1="95" x2="295" y2="95" stroke="#55C8F2" strokeWidth="2" />
          <line x1="205" y1="125" x2="295" y2="125" stroke="#FF9933" strokeWidth="1.6" strokeDasharray="4 3" />
          <text x="250" y="84" textAnchor="middle" fill="#55C8F2" fontSize="9" fontFamily="IBM Plex Mono, monospace">RF BASELINE</text>
          <text x="250" y="142" textAnchor="middle" fill="#FF9933" fontSize="9" fontFamily="IBM Plex Mono, monospace">OPTICAL (CAND.)</text>
          <text x="250" y="164" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontFamily="IBM Plex Mono, monospace">24h 1-Way / 48h RTT</text>

          {/* Box 2: Mothercraft */}
          <rect x="295" y="45" width="195" height="130" fill="#18344F" stroke="#55C8F2" strokeWidth="1.8" />
          <text x="309" y="68" fill="#FF9933" fontSize="10" fontFamily="IBM Plex Mono, monospace">GROUP 2 · COORDINATOR</text>
          <text x="309" y="90" fill="#FFFFFF" fontSize="14" fontFamily="Chakra Petch, sans-serif" fontWeight="700">MC-00 Mothercraft</text>
          <text x="309" y="112" fill="#B8C6D5" fontSize="10" fontFamily="IBM Plex Sans, sans-serif">• High-gain Earth relay terminal</text>
          <text x="309" y="129" fill="#B8C6D5" fontSize="10" fontFamily="IBM Plex Sans, sans-serif">• Time-sync & cross-probe queues</text>
          <text x="309" y="146" fill="#B8C6D5" fontSize="10" fontFamily="IBM Plex Sans, sans-serif">• Remote UV / ENA observatory</text>

          {/* Local Links */}
          <line x1="490" y1="110" x2="545" y2="110" stroke="#55C8F2" strokeWidth="1.8" strokeDasharray="3 3" />
          <text x="517" y="98" textAnchor="middle" fill="#B8C6D5" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">LOCAL</text>
          <text x="517" y="125" textAnchor="middle" fill="#B8C6D5" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">RELAY</text>

          {/* Box 3: 6 Probes */}
          <rect x="545" y="35" width="155" height="150" fill="#10243C" stroke="#55C8F2" strokeWidth="1.5" />
          <text x="558" y="57" fill="#55C8F2" fontSize="10" fontFamily="IBM Plex Mono, monospace">GROUP 3 · AUTONOMOUS</text>
          <text x="558" y="78" fill="#FFFFFF" fontSize="13.5" fontFamily="Chakra Petch, sans-serif" fontWeight="700">Probes P-01..P-06</text>
          <text x="558" y="100" fill="#B8C6D5" fontSize="9.5" fontFamily="IBM Plex Sans, sans-serif">• Local deterministic FDIR</text>
          <text x="558" y="117" fill="#B8C6D5" fontSize="9.5" fontFamily="IBM Plex Sans, sans-serif">• Millisecond fault containment</text>
          <text x="558" y="134" fill="#B8C6D5" fontSize="9.5" fontFamily="IBM Plex Sans, sans-serif">• 3 domains per probe</text>
          <text x="558" y="151" fill="#FF9933" fontSize="9.2" fontFamily="IBM Plex Sans, sans-serif">• Direct beacon option (U-07)</text>
        </svg>
      </div>
    </div>
  );
};
