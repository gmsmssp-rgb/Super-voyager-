import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Cpu, Layers, MessageSquare, Radio } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { PayloadMassPowerChart } from '../components/ConceptualVisuals';
import { PAYLOAD_BUDGET_SUMMARY, SCIENTIFIC_DOMAINS } from '../data/missionData';
import type { DomainId, PageId, PayloadContextState } from '../types/mission';

interface ScientificPayloadPageProps {
  onNavigate: (page: PageId) => void;
  onUpdateContext?: (ctx: PayloadContextState) => void;
  onAskQuanta?: (prompt: string, ctx: PayloadContextState) => void;
}

const DOMAIN_ORDER: DomainId[] = ['TP', 'MAG', 'EPCR', 'DUST', 'NA', 'PW'];

export const ScientificPayloadPage: React.FC<ScientificPayloadPageProps> = ({
  onNavigate,
  onUpdateContext,
  onAskQuanta,
}) => {
  const [selectedDomain, setSelectedDomain] = useState<DomainId>('TP');
  const dom = SCIENTIFIC_DOMAINS[selectedDomain];

  const payloadContext = useMemo<PayloadContextState>(
    () => ({
      selectedDomainId: dom.id,
      domainCode: dom.code,
      domainName: dom.name,
      assignedProbes: dom.probes,
      scientificPurpose: dom.scientificPurpose,
      candidateInstruments: dom.candidateInstruments,
      massAllocation: dom.preliminaryMassKg,
      powerAllocation: dom.preliminaryPowerW,
    }),
    [dom]
  );

  useEffect(() => {
    onUpdateContext?.(payloadContext);
  }, [payloadContext, onUpdateContext]);

  return (
    <div>
      <PageHeader
        sectionCode="SECTION 04 · SCIENTIFIC PAYLOAD"
        title="Multi-Domain Instrumentation & Mass/Power Baseline"
        subtitle="Six primary in-situ instrument domains complemented by Mothercraft remote-sensing packages and an optional Pickup-Ion (PUI) sensor trade."
        breadcrumbLabel="Scientific Payload"
        onNavigate={onNavigate}
        metadataLine="191.67 kg / 218.82 W Fleet Probe Baseline · 208.17 kg / 230.82 W With PUI · Bus & Power Systems Excluded"
      />

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        {/* Mass & Power Chart + Strict Scope Notice */}
        <PayloadMassPowerChart />

        {/* Interactive Domain Selector Tabs */}
        <section className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-5 sm:p-8">
          <div className="font-mono text-xs uppercase tracking-widest text-[#FF9933]">
            Six Primary Instrument Domains (Click to Inspect 8 Technical Subsections)
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {DOMAIN_ORDER.map((id) => {
              const d = SCIENTIFIC_DOMAINS[id];
              const active = selectedDomain === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSelectedDomain(id)}
                  className={`border p-3 text-left transition-colors ${
                    active
                      ? 'border-[#55C8F2] bg-[#18344F] text-white'
                      : 'border-[#55C8F2]/20 bg-[#071525] text-[#B8C6D5] hover:border-[#55C8F2]/60 hover:text-white'
                  }`}
                >
                  <div className="font-mono text-[11px] text-[#55C8F2]">{d.code}</div>
                  <div className="mt-1 font-display text-sm font-bold">{d.shortName}</div>
                  <div className="mt-1 font-mono text-[10px] text-[#FF9933]">
                    {d.probes.join(' · ')}
                  </div>
                </button>
              );
            })}
          </div>

          {/* 8 Structured Subsections for Active Domain */}
          <div className="mt-8 border-t border-[#55C8F2]/20 pt-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="font-mono text-xs text-[#55C8F2]">{dom.code}</div>
                <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
                  {dom.name}
                </h2>
                <div className="mt-1 font-mono text-xs text-[#FF9933]">
                  Assigned Probes: {dom.probes.join(', ')} (3× Fleet Redundancy)
                </div>
              </div>
              {onAskQuanta && (
                <button
                  type="button"
                  onClick={() =>
                    onAskQuanta(
                      `Explain the ${dom.name} (${dom.code}) scientific payload domain, its candidate instruments (${dom.candidateInstruments.join('; ')}), mass/power budget (${dom.preliminaryMassKg} / ${dom.preliminaryPowerW}), and measurement challenges.`,
                      payloadContext
                    )
                  }
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 border border-[#FF9933]/65 bg-[#071525] px-4 py-2 font-mono text-xs text-[#FF9933] transition-colors hover:bg-[#FF9933] hover:text-[#071525]"
                >
                  <MessageSquare className="h-4 w-4" />
                  <span>Ask QUANTA About {dom.shortName}</span>
                </button>
              )}
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
              {/* 1. Scientific Purpose */}
              <div className="border border-[#55C8F2]/15 bg-[#071525] p-5">
                <h3 className="font-mono text-xs uppercase tracking-wider text-[#55C8F2]">
                  1. Scientific Purpose
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#B8C6D5]">
                  {dom.scientificPurpose}
                </p>
              </div>

              {/* 2. Measurement Objectives */}
              <div className="border border-[#55C8F2]/15 bg-[#071525] p-5">
                <h3 className="font-mono text-xs uppercase tracking-wider text-[#55C8F2]">
                  2. Measurement Objectives
                </h3>
                <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-[#B8C6D5]">
                  {dom.measurementObjectives.map((m) => (
                    <li key={m}>• {m}</li>
                  ))}
                </ul>
              </div>

              {/* 3. Physical Quantities */}
              <div className="border border-[#55C8F2]/15 bg-[#071525] p-5">
                <h3 className="font-mono text-xs uppercase tracking-wider text-[#55C8F2]">
                  3. Target Physical Quantities
                </h3>
                <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-[#B8C6D5]">
                  {dom.physicalQuantities.map((q) => (
                    <li key={q}>• {q}</li>
                  ))}
                </ul>
              </div>

              {/* 4. Candidate Instrument Approaches */}
              <div className="border border-[#55C8F2]/15 bg-[#071525] p-5">
                <h3 className="font-mono text-xs uppercase tracking-wider text-[#55C8F2]">
                  4. Candidate Instrument Approaches
                </h3>
                <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-[#B8C6D5]">
                  {dom.candidateInstruments.map((c) => (
                    <li key={c}>• {c}</li>
                  ))}
                </ul>
              </div>

              {/* 5. Engineering Challenges */}
              <div className="border border-[#55C8F2]/15 bg-[#071525] p-5">
                <h3 className="font-mono text-xs uppercase tracking-wider text-[#FF9933]">
                  5. Engineering Challenges
                </h3>
                <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-[#B8C6D5]">
                  {dom.engineeringChallenges.map((e) => (
                    <li key={e}>• {e}</li>
                  ))}
                </ul>
              </div>

              {/* 6. Calibration Requirements */}
              <div className="border border-[#55C8F2]/15 bg-[#071525] p-5">
                <h3 className="font-mono text-xs uppercase tracking-wider text-[#55C8F2]">
                  6. Calibration Requirements
                </h3>
                <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-[#B8C6D5]">
                  {dom.calibrationRequirements.map((c) => (
                    <li key={c}>• {c}</li>
                  ))}
                </ul>
              </div>

              {/* 7. Technological Heritage */}
              <div className="border border-[#55C8F2]/15 bg-[#071525] p-5">
                <h3 className="font-mono text-xs uppercase tracking-wider text-[#55C8F2]">
                  7. Technological Heritage
                </h3>
                <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-[#B8C6D5]">
                  {dom.technologicalHeritage.map((h) => (
                    <li key={h}>• {h}</li>
                  ))}
                </ul>
              </div>

              {/* 8. Development Considerations & Specification Status */}
              <div className="border border-[#55C8F2]/15 bg-[#071525] p-5">
                <h3 className="font-mono text-xs uppercase tracking-wider text-[#FF9933]">
                  8. Development Considerations & Status
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#B8C6D5]">
                  {dom.developmentConsiderations}
                </p>
                <div className="mt-3 border-t border-[#55C8F2]/15 pt-2.5 font-mono text-[11px] text-[#B8C6D5]">
                  <div>Mass Allocation: {dom.preliminaryMassKg}</div>
                  <div className="mt-1">Power Allocation: {dom.preliminaryPowerW}</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Mothercraft Remote Sensing + Optional PUI Trade */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="border border-[#55C8F2]/25 bg-[#10243C]/60 p-6">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#55C8F2]">
              <Radio className="h-4 w-4" />
              <span>MC-00 Mothercraft Remote-Sensing Suite</span>
            </div>
            <h3 className="mt-2 font-display text-xl font-bold text-white">
              Heavy Optical, UV & ENA Imaging Payloads
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#B8C6D5]">
              Instruments requiring larger apertures, strict stray-light baffling, or higher telemetry bandwidth—such as Lyman-alpha ultraviolet photometers, all-sky Energetic Neutral Atom (ENA) imagers, and long-baseline radio/optical observatories—reside on the Mothercraft rather than duplicating mass across all six probes.
            </p>
            <div className="mt-4 border border-[#55C8F2]/20 bg-[#071525] p-3 font-mono text-xs text-[#FF9933]">
              [SPECIFICATION PENDING ENGINEERING DEFINITION: Exact Mothercraft telescope aperture, mass, and power figures are not frozen in SV-001A.]
            </div>
          </div>

          <div className="border border-[#FF9933]/35 bg-[#10243C]/60 p-6">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#FF9933]">
              <Layers className="h-4 w-4" />
              <span>Optional Pickup-Ion (PUI) Augmentation (U-08)</span>
            </div>
            <h3 className="mt-2 font-display text-xl font-bold text-white">
              Evaluating +16.50 kg / +12.00 W on Probes P-01 to P-03
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#B8C6D5]">
              Pickup ions dominate the internal thermal energy of the outer solar wind and heliosheath. Adding dedicated PUI sensors to P-01, P-02, and P-03 raises fleet instrument mass by{' '}
              <strong className="text-white">{PAYLOAD_BUDGET_SUMMARY.puiMassIncreasePct}%</strong> (to{' '}
              <strong className="text-white">{PAYLOAD_BUDGET_SUMMARY.augmentedProbesMassKg} kg</strong>) and power by{' '}
              <strong className="text-white">{PAYLOAD_BUDGET_SUMMARY.puiPowerIncreasePct}%</strong> (to{' '}
              <strong className="text-white">{PAYLOAD_BUDGET_SUMMARY.augmentedProbesPowerW} W</strong>).
            </p>
            <div className="mt-4 flex items-start gap-2 border border-[#55C8F2]/20 bg-[#071525] p-3 text-xs text-[#B8C6D5]">
              <Cpu className="mt-0.5 h-4 w-4 shrink-0 text-[#55C8F2]" />
              <span>
                Miniaturisation leverages shared EP/CR and plasma electronics boxes with strict electrical fault isolation so a front-end sensor fault cannot cascade across a probe.
              </span>
            </div>
          </div>
        </section>

        {/* Explicit Bus Exclusion Warning */}
        <div className="flex items-start gap-3 border border-[#FF9933]/40 bg-[#10243C]/80 p-5 text-sm text-[#B8C6D5]">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#FF9933]" />
          <div>
            <strong className="text-white">Engineering Boundary Notice:</strong>{' '}
            {PAYLOAD_BUDGET_SUMMARY.disclaimer}
          </div>
        </div>
      </div>
    </div>
  );
};
