import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Flag, GitCommit } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { ROADMAP_PHASES } from '../data/missionData';
import type { PageId } from '../types/mission';

interface DevelopmentRoadmapPageProps {
  onNavigate: (page: PageId) => void;
}

const INVESTIGATION_PROGRESSION = [
  { code: 'SV-001A', label: 'Baseline Concept Architecture', state: 'Completed' },
  { code: 'Q2', label: 'Boundary & Latency Motivation', state: 'Completed' },
  { code: 'Q3B-2', label: 'Candidate Instrument Domain Audit', state: 'Completed' },
  { code: 'Q3B-3', label: 'Cyclic Double-Overlap 6-Probe Ring', state: 'Active Controlled Baseline' },
  { code: 'Q3B-4..Q6-B', label: 'Astrodynamics, Bus Sizing & Link Closure', state: 'Next Analytical Priorities 1–5' },
];

export const DevelopmentRoadmapPage: React.FC<DevelopmentRoadmapPageProps> = ({ onNavigate }) => {
  const [selectedPhase, setSelectedPhase] = useState<number>(1);
  const current = ROADMAP_PHASES.find((p) => p.phaseNumber === selectedPhase) || ROADMAP_PHASES[0];

  return (
    <div>
      <PageHeader
        sectionCode="SECTION 09 · DEVELOPMENT ROADMAP"
        title="Ten-Phase Staged Progression & Decision Gates"
        subtitle="A disciplined stage-gate roadmap advancing from the SV-001A conceptual baseline through astrodynamics, bus sizing, hardware breadboarding, and deep-space operations."
        breadcrumbLabel="Development Roadmap"
        onNavigate={onNavigate}
        metadataLine="Phases 1–10 · Staged Engineering Gates · Zero Fabricated Calendar Dates"
      />

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        {/* SV-001A Investigation Progression Strip */}
        <section className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-6">
          <div className="font-mono text-xs uppercase tracking-widest text-[#FF9933]">
            Analytical Heritage & Document Lineage
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold text-white">
            SV-001A Investigation Sequence
          </h2>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {INVESTIGATION_PROGRESSION.map((step) => (
              <div key={step.code} className="border border-[#55C8F2]/20 bg-[#071525] p-4">
                <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-[#55C8F2]">
                  <GitCommit className="h-3.5 w-3.5 text-[#FF9933]" />
                  <span>{step.code}</span>
                </div>
                <div className="mt-1.5 font-display text-sm font-bold text-white">{step.label}</div>
                <div className="mt-2 font-mono text-[11px] text-[#B8C6D5]">{step.state}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Interactive 10-Phase Selector */}
        <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-2">
            <div className="mb-3 font-mono text-xs uppercase tracking-widest text-[#55C8F2]">
              Select Phase (1–10)
            </div>
            {ROADMAP_PHASES.map((phase) => {
              const active = phase.phaseNumber === selectedPhase;
              return (
                <button
                  key={phase.phaseNumber}
                  type="button"
                  onClick={() => setSelectedPhase(phase.phaseNumber)}
                  className={`flex w-full items-center justify-between border px-4 py-3 text-left transition-colors ${
                    active
                      ? 'border-[#55C8F2] bg-[#18344F] text-white'
                      : 'border-[#55C8F2]/20 bg-[#0A1B2E] text-[#B8C6D5] hover:border-[#55C8F2]/60 hover:text-white'
                  }`}
                >
                  <div>
                    <div className="font-mono text-[11px] text-[#FF9933]">
                      PHASE {String(phase.phaseNumber).padStart(2, '0')}
                    </div>
                    <div className="font-display text-sm font-semibold">
                      {phase.title.replace(/^Phase \d+\s*·\s*/, '')}
                    </div>
                  </div>
                  <span className="font-mono text-xs text-[#55C8F2]">
                    {active ? 'ACTIVE' : '→'}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            <div className="border border-[#55C8F2]/30 bg-[#0A1B2E] p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#55C8F2]/15 pb-4">
                <span className="font-mono text-xs uppercase tracking-widest text-[#FF9933]">
                  {current.baselineRef}
                </span>
                <span className="font-mono text-xs text-[#55C8F2]">{current.statusNote}</span>
              </div>

              <h3 className="mt-4 font-display text-2xl font-bold text-white sm:text-3xl">
                {current.title}
              </h3>
              <p className="mt-3 text-base leading-relaxed text-[#B8C6D5]">
                {current.objective}
              </p>

              <div className="mt-6 border border-[#55C8F2]/15 bg-[#071525] p-5">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#55C8F2]">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Key Deliverables & Verification Outputs</span>
                </div>
                <ul className="mt-3 space-y-2 text-sm text-[#B8C6D5]">
                  {current.deliverables.map((d) => (
                    <li key={d}>• {d}</li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 border border-[#FF9933]/35 bg-[#10243C]/65 p-4">
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#FF9933]">
                  <Flag className="h-4 w-4" />
                  <span>Stage Decision Gate</span>
                </div>
                <p className="mt-1.5 text-sm text-white">{current.decisionGate}</p>
              </div>
            </div>

            <div className="mt-5 flex items-start gap-3 border border-[#55C8F2]/20 bg-[#10243C]/45 p-4 text-xs leading-relaxed text-[#B8C6D5]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#55C8F2]" />
              <div>
                <strong className="text-white">Schedule Transparency:</strong>{' '}
                Because SUPER VOYAGER is an unfunded independent student proposal awaiting institutional Phase A sponsorship, calendar launch years and fixed completion dates are intentionally omitted.
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
