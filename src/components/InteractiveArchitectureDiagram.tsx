import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, Layers, Radio } from 'lucide-react';
import {
  MOTHERCRAFT_SPEC,
  PROBE_FLEET,
  SCIENTIFIC_DOMAINS,
} from '../data/missionData';
import type { DomainId } from '../types/mission';

const DOMAIN_LIST: DomainId[] = ['TP', 'MAG', 'EPCR', 'DUST', 'NA', 'PW'];

const DOMAIN_COLORS: Record<DomainId, string> = {
  TP: '#55C8F2',
  MAG: '#FF9933',
  EPCR: '#A78BFA',
  DUST: '#34D399',
  NA: '#FBBF24',
  PW: '#F472B6',
};

export const InteractiveArchitectureDiagram: React.FC = () => {
  const [selectedProbeId, setSelectedProbeId] = useState<string>('P-01');
  const [activeDomainFilter, setActiveDomainFilter] = useState<DomainId | 'ALL'>('ALL');
  const [includePui, setIncludePui] = useState<boolean>(false);

  const selectedProbe = PROBE_FLEET.find((p) => p.id === selectedProbeId) || PROBE_FLEET[0];

  const ringRadius = 178;
  const centerX = 250;
  const centerY = 230;

  const getProbeCoords = (angleDeg: number) => {
    const rad = (angleDeg * Math.PI) / 180;
    return {
      x: centerX + ringRadius * Math.cos(rad),
      y: centerY + ringRadius * Math.sin(rad),
    };
  };

  return (
    <div className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-5 sm:p-8">
      <div className="flex flex-col gap-4 border-b border-[#55C8F2]/15 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="font-mono text-xs uppercase tracking-[0.16em] text-[#FF9933]">
            Interactive Topology Explorer · SV-001A-Q3B-3
          </div>
          <h3 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            Mothercraft & Six-Probe Cyclic Double-Overlap Ring
          </h3>
          <p className="mt-2 max-w-2xl text-sm text-[#B8C6D5]">
            Select any probe node or filter by scientific domain to inspect how six domains are distributed across six probes with three domains per probe and two shared domains between adjacent pairs.
          </p>
        </div>

        {/* PUI Trade Toggle */}
        <button
          type="button"
          onClick={() => setIncludePui(!includePui)}
          className={`inline-flex items-center gap-2 self-start border px-3.5 py-2 font-mono text-xs transition-colors ${
            includePui
              ? 'border-[#FF9933] bg-[#FF9933]/15 text-[#FF9933]'
              : 'border-[#55C8F2]/30 bg-[#10243C] text-[#B8C6D5] hover:text-white'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          <span>
            {includePui
              ? 'Optional PUI Overlay: ON (P-01..P-03 · 208.17 kg)'
              : 'Show Optional PUI Extension (+16.50 kg)'}
          </span>
        </button>
      </div>

      {/* Domain Filter Bar */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="mr-2 font-mono text-xs uppercase tracking-wider text-[#B8C6D5]">
          Highlight Domain:
        </span>
        <button
          type="button"
          onClick={() => setActiveDomainFilter('ALL')}
          className={`border px-3 py-1.5 font-mono text-xs transition-colors ${
            activeDomainFilter === 'ALL'
              ? 'border-[#55C8F2] bg-[#55C8F2]/15 text-white'
              : 'border-[#55C8F2]/20 bg-[#10243C] text-[#B8C6D5] hover:text-white'
          }`}
        >
          All 6 Domains
        </button>
        {DOMAIN_LIST.map((domainId) => {
          const dom = SCIENTIFIC_DOMAINS[domainId];
          const isActive = activeDomainFilter === domainId;
          return (
            <button
              key={domainId}
              type="button"
              onClick={() => setActiveDomainFilter(isActive ? 'ALL' : domainId)}
              className={`border px-3 py-1.5 font-mono text-xs transition-colors ${
                isActive
                  ? 'border-white bg-[#18344F] text-white'
                  : 'border-[#55C8F2]/20 bg-[#10243C] text-[#B8C6D5] hover:text-white'
              }`}
            >
              <span
                className="mr-1.5 inline-block h-2 w-2"
                style={{ backgroundColor: DOMAIN_COLORS[domainId] }}
                aria-hidden="true"
              />
              {dom.shortName}
            </button>
          );
        })}
      </div>

      {/* Main Split: SVG Ring Diagram + Selected Probe Specification */}
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* SVG Conceptual Topology */}
        <div className="lg:col-span-7 flex flex-col border border-[#55C8F2]/15 bg-[#071525] p-4 blueprint-grid-fine">
          <div className="flex items-center justify-between font-mono text-[11px] text-[#B8C6D5]">
            <span>CONCEPTUAL PAYLOAD TOPOLOGY (LOGICAL OVERLAP, NOT FLIGHT FORMATION)</span>
            <span className="text-[#55C8F2]">7 SPACECRAFT</span>
          </div>

          <div className="relative my-2 flex items-center justify-center">
            <svg
              viewBox="0 0 500 460"
              className="w-full max-w-[500px]"
              role="img"
              aria-label="Conceptual interactive diagram of SUPER VOYAGER Mothercraft and six scientific probes P-01 through P-06"
            >
              {/* Subtle reference rings */}
              <circle
                cx={centerX}
                cy={centerY}
                r={ringRadius}
                fill="none"
                stroke="#55C8F2"
                strokeOpacity="0.22"
                strokeWidth="1.2"
                strokeDasharray="4 4"
              />
              <circle
                cx={centerX}
                cy={centerY}
                r={88}
                fill="none"
                stroke="#55C8F2"
                strokeOpacity="0.12"
                strokeWidth="1"
              />

              {/* Adjacent double-overlap edges around the ring */}
              {PROBE_FLEET.map((probe, idx) => {
                const nextProbe = PROBE_FLEET[(idx + 1) % PROBE_FLEET.length];
                const p1 = getProbeCoords(probe.angleDeg);
                const p2 = getProbeCoords(nextProbe.angleDeg);
                const isAdjacentToSelected =
                  probe.id === selectedProbe.id || nextProbe.id === selectedProbe.id;

                return (
                  <line
                    key={`ring-${probe.id}-${nextProbe.id}`}
                    x1={p1.x}
                    y1={p1.y}
                    x2={p2.x}
                    y2={p2.y}
                    stroke={isAdjacentToSelected ? '#FF9933' : '#55C8F2'}
                    strokeOpacity={isAdjacentToSelected ? 0.75 : 0.28}
                    strokeWidth={isAdjacentToSelected ? 2 : 1.2}
                  />
                );
              })}

              {/* Candidate Mothercraft <-> Probe Relay Spokes */}
              {PROBE_FLEET.map((probe) => {
                const coords = getProbeCoords(probe.angleDeg);
                const isSelected = probe.id === selectedProbe.id;
                return (
                  <line
                    key={`spoke-${probe.id}`}
                    x1={centerX}
                    y1={centerY}
                    x2={coords.x}
                    y2={coords.y}
                    stroke={isSelected ? '#55C8F2' : '#B8C6D5'}
                    strokeOpacity={isSelected ? 0.85 : 0.2}
                    strokeWidth={isSelected ? 1.8 : 1}
                    strokeDasharray="3 3"
                  />
                );
              })}

              {/* Central Mothercraft Node */}
              <g>
                <polygon
                  points={`${centerX},${centerY - 40} ${centerX + 36},${centerY - 14} ${centerX + 26},${centerY + 34} ${centerX - 26},${centerY + 34} ${centerX - 36},${centerY - 14}`}
                  fill="#10243C"
                  stroke="#55C8F2"
                  strokeWidth="1.8"
                />
                <circle cx={centerX} cy={centerY - 4} r="10" fill="none" stroke="#FF9933" strokeWidth="1.4" />
                <text
                  x={centerX}
                  y={centerY + 18}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="11"
                  fontFamily="IBM Plex Mono, monospace"
                  fontWeight="600"
                >
                  MC-00
                </text>
                <text
                  x={centerX}
                  y={centerY + 52}
                  textAnchor="middle"
                  fill="#B8C6D5"
                  fontSize="10"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  MOTHERCRAFT
                </text>
              </g>

              {/* Six Probe Nodes */}
              {PROBE_FLEET.map((probe) => {
                const { x, y } = getProbeCoords(probe.angleDeg);
                const isSelected = probe.id === selectedProbe.id;
                const matchesFilter =
                  activeDomainFilter === 'ALL' || probe.domains.includes(activeDomainFilter);

                return (
                  <g
                    key={probe.id}
                    onClick={() => setSelectedProbeId(probe.id)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`Select ${probe.id}: ${probe.domainNames.join(', ')}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedProbeId(probe.id);
                      }
                    }}
                  >
                    <rect
                      x={x - 54}
                      y={y - 34}
                      width="108"
                      height="68"
                      fill={isSelected ? '#18344F' : '#10243C'}
                      stroke={isSelected ? '#55C8F2' : matchesFilter ? '#55C8F2' : '#18344F'}
                      strokeOpacity={isSelected ? 1 : matchesFilter ? 0.55 : 0.35}
                      strokeWidth={isSelected ? 2.2 : 1.2}
                      opacity={matchesFilter ? 1 : 0.38}
                    />

                    {/* Probe Label */}
                    <text
                      x={x}
                      y={y - 12}
                      textAnchor="middle"
                      fill={isSelected ? '#55C8F2' : '#FFFFFF'}
                      fontSize="12"
                      fontFamily="IBM Plex Mono, monospace"
                      fontWeight="700"
                      opacity={matchesFilter ? 1 : 0.45}
                    >
                      {probe.id}
                      {includePui && probe.puiCandidate ? ' +PUI' : ''}
                    </text>

                    {/* Three Domain Codes */}
                    <text
                      x={x}
                      y={y + 6}
                      textAnchor="middle"
                      fill="#B8C6D5"
                      fontSize="10"
                      fontFamily="IBM Plex Mono, monospace"
                      opacity={matchesFilter ? 1 : 0.45}
                    >
                      {probe.domains.join(' · ')}
                    </text>

                    {/* Three color swatches */}
                    {probe.domains.map((domId, dIdx) => (
                      <rect
                        key={`${probe.id}-${domId}`}
                        x={x - 26 + dIdx * 20}
                        y={y + 15}
                        width="14"
                        height="4"
                        fill={DOMAIN_COLORS[domId]}
                        opacity={
                          activeDomainFilter === 'ALL' || activeDomainFilter === domId ? 1 : 0.3
                        }
                      />
                    ))}
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="mt-auto border-t border-[#55C8F2]/15 pt-3 font-mono text-[11px] text-[#B8C6D5]">
            <span className="text-[#FF9933]">CONCEPTUAL VISUALISATION:</span> Orange perimeter links indicate two shared scientific domains between adjacent ring neighbours.
          </div>
        </div>

        {/* Selected Probe Details Panel */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-5">
          <div className="border border-[#55C8F2]/20 bg-[#10243C]/70 p-5">
            <div className="flex items-center justify-between border-b border-[#55C8F2]/15 pb-3">
              <div>
                <div className="font-mono text-xs uppercase tracking-widest text-[#55C8F2]">
                  Selected Probe Node
                </div>
                <h4 className="mt-0.5 font-display text-2xl font-bold text-white">
                  {selectedProbe.id} · {selectedProbe.name}
                </h4>
              </div>
              {includePui && selectedProbe.puiCandidate && (
                <span className="border border-[#FF9933]/60 bg-[#FF9933]/15 px-2.5 py-1 font-mono text-[11px] text-[#FF9933]">
                  +PUI Candidate
                </span>
              )}
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[#B8C6D5]">
              {selectedProbe.roleSummary}
            </p>

            <div className="mt-5">
              <div className="font-mono text-xs uppercase tracking-wider text-white">
                Assigned Primary Domains (3 of 6)
              </div>
              <div className="mt-2.5 space-y-2.5">
                {selectedProbe.domains.map((domId) => {
                  const dom = SCIENTIFIC_DOMAINS[domId];
                  return (
                    <div
                      key={domId}
                      className="border border-[#55C8F2]/15 bg-[#071525]/80 p-3"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span
                            className="inline-block h-2.5 w-2.5"
                            style={{ backgroundColor: DOMAIN_COLORS[domId] }}
                          />
                          <span className="font-display text-sm font-semibold text-white">
                            {dom.name}
                          </span>
                        </div>
                        <span className="font-mono text-[11px] text-[#B8C6D5]">
                          Also on: {dom.probes.filter((p) => p !== selectedProbe.id).join(', ')}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#B8C6D5]">
                        {dom.scientificPurpose}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Double Overlap Redundancy */}
            <div className="mt-5 border-t border-[#55C8F2]/15 pt-4">
              <div className="font-mono text-xs uppercase tracking-wider text-[#FF9933]">
                Adjacent Double-Overlap Links
              </div>
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="border border-[#55C8F2]/15 bg-[#071525] p-2.5 font-mono text-xs">
                  <div className="text-[#B8C6D5]">
                    With <span className="text-white">{selectedProbe.adjacentOverlapLeft.probeId}</span>
                  </div>
                  <div className="mt-1 text-[#55C8F2]">
                    Shares: {selectedProbe.adjacentOverlapLeft.shared.join(' + ')}
                  </div>
                </div>
                <div className="border border-[#55C8F2]/15 bg-[#071525] p-2.5 font-mono text-xs">
                  <div className="text-[#B8C6D5]">
                    With <span className="text-white">{selectedProbe.adjacentOverlapRight.probeId}</span>
                  </div>
                  <div className="mt-1 text-[#55C8F2]">
                    Shares: {selectedProbe.adjacentOverlapRight.shared.join(' + ')}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mothercraft Coordinator Summary + Engineering Boundary Disclaimer */}
          <div className="border border-[#55C8F2]/20 bg-[#10243C]/45 p-4 text-xs leading-relaxed text-[#B8C6D5]">
            <div className="flex items-start gap-2.5">
              <Radio className="mt-0.5 h-4 w-4 shrink-0 text-[#55C8F2]" />
              <div>
                <span className="font-semibold text-white">{MOTHERCRAFT_SPEC.designation}:</span>{' '}
                Coordinates fleet time-stamping, hosts remote UV/ENA imaging, and relays deep-space telemetry to Earth.
              </div>
            </div>
            <div className="mt-3 flex items-start gap-2.5 border-t border-[#55C8F2]/15 pt-3">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF9933]" />
              <div>
                <span className="font-semibold text-[#FF9933]">Unresolved Formation Geometry (U-01 / U-02):</span>{' '}
                Physical probe separation distances, deployment timing, release mechanisms, and long-term drift velocities require dedicated astrodynamics development.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Verification Strip */}
      <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#55C8F2]/15 pt-5 sm:grid-cols-4">
        <div className="border border-[#55C8F2]/15 bg-[#071525] p-3">
          <div className="font-mono text-[11px] text-[#B8C6D5]">TOTAL FLEET</div>
          <div className="mt-1 font-display text-lg font-bold text-white">1 MC + 6 Probes</div>
        </div>
        <div className="border border-[#55C8F2]/15 bg-[#071525] p-3">
          <div className="font-mono text-[11px] text-[#B8C6D5]">COVERAGE FACTOR</div>
          <div className="mt-1 font-display text-lg font-bold text-[#55C8F2]">3 Probes / Domain</div>
        </div>
        <div className="border border-[#55C8F2]/15 bg-[#071525] p-3">
          <div className="font-mono text-[11px] text-[#B8C6D5]">ASSIGNMENTS</div>
          <div className="mt-1 font-display text-lg font-bold text-white tabular-nums">18 Primary Slots</div>
        </div>
        <div className="border border-[#55C8F2]/15 bg-[#071525] p-3">
          <div className="font-mono text-[11px] text-[#B8C6D5]">LOSS TOLERANCE</div>
          <div className="mt-1 flex items-center gap-1.5 font-display text-sm font-semibold text-white">
            <CheckCircle2 className="h-4 w-4 text-[#55C8F2]" />
            <span>Survives Any 2 Probe Losses</span>
          </div>
        </div>
      </div>
    </div>
  );
};
