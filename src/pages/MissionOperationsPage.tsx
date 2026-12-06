import React from 'react';
import { Cpu, ShieldCheck, Workflow } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { ThreeTierCommsDiagram } from '../components/ConceptualVisuals';
import { AUTHORITY_HIERARCHY, SV_DIVISIONS } from '../data/missionData';
import type { PageId } from '../types/mission';

interface MissionOperationsPageProps {
  onNavigate: (page: PageId) => void;
}

export const MissionOperationsPage: React.FC<MissionOperationsPageProps> = ({ onNavigate }) => {
  return (
    <div>
      <PageHeader
        sectionCode="SECTION 06 · MISSION OPERATIONS"
        title="Three-Level Authority & Verifiable Autonomy"
        subtitle="Operating seven coordinated spacecraft across 48-hour Earth round-trip light delays using deterministic rule-based fault containment and graceful degradation."
        breadcrumbLabel="Mission Operations"
        onNavigate={onNavigate}
        metadataLine="Group 1 Earth · Group 2 Mothercraft · Group 3 Probes · SV-01 to SV-11 Research Divisions"
      />

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        {/* Latency Motivation + Comms/Control Visual */}
        <ThreeTierCommsDiagram />

        {/* Three-Level Authority Matrix */}
        <section>
          <div className="font-mono text-xs uppercase tracking-widest text-[#FF9933]">
            Operational Command Hierarchy
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            Distributed Control Authority Across Three Latency Regimes
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
            {AUTHORITY_HIERARCHY.map((tier) => (
              <div key={tier.level} className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-6">
                <div className="font-mono text-xs text-[#55C8F2]">{tier.latencyRegime}</div>
                <h3 className="mt-2 font-display text-xl font-bold text-white">{tier.level}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[#B8C6D5]">{tier.scope}</p>
                <div className="mt-4 border-t border-[#55C8F2]/15 pt-3 text-xs text-[#FF9933]">
                  <strong>Operational Boundary:</strong> {tier.constraints}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Verifiable Rule-Based Autonomy vs. General-Purpose AI */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="border border-[#55C8F2]/25 bg-[#10243C]/60 p-6">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#55C8F2]">
              <ShieldCheck className="h-4 w-4" />
              <span>Deterministic Fault Containment (FDIR)</span>
            </div>
            <h3 className="mt-2 font-display text-xl font-bold text-white">
              Why Rule-Based Flight Logic Outperforms Unverified AI
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#B8C6D5]">
              At 173 AU, a single runaway autonomous action cannot be reversed from Earth for at least 48 hours. SUPER VOYAGER therefore rejects opaque, non-deterministic general-purpose AI in flight loops—relying instead on formally verifiable state machines, bounded thresholds, hardware watchdogs, and predictable safing rules.
            </p>
          </div>

          <div className="border border-[#55C8F2]/25 bg-[#10243C]/60 p-6">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#FF9933]">
              <Cpu className="h-4 w-4" />
              <span>Graceful Degradation Over Multi-Decade Decay</span>
            </div>
            <h3 className="mt-2 font-display text-xl font-bold text-white">
              Scheduled Power Stepping & Cyclic Redundancy
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#B8C6D5]">
              As radioisotope thermoelectric generators lose ~0.8–1.5% output per year, flight software executes deterministic power-shedding matrices: prioritising thermal survival heaters and carrier beacons first, rotating duty cycles across high-power sensors, and preserving fleet coverage through the 3× cyclic probe overlap.
            </p>
          </div>
        </section>

        {/* SV-01 to SV-11 Research Divisions */}
        <section className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-6">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#FF9933]">
            <Workflow className="h-4 w-4" />
            <span>Programme Organisation (Missing Features Inventory Baseline)</span>
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold text-white">
            Eleven Research Divisions (SV-01 through SV-11)
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SV_DIVISIONS.map((div) => (
              <div key={div.code} className="border border-[#55C8F2]/15 bg-[#071525] p-4">
                <div className="font-mono text-xs font-bold text-[#55C8F2]">{div.code}</div>
                <div className="mt-1 font-display text-base font-bold text-white">{div.name}</div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#B8C6D5]">{div.focus}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
