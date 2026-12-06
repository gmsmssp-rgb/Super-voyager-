import React from 'react';
import { ArrowRight, CheckSquare, Compass, Layers, Target } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { DesignTradeTriangle } from '../components/ConceptualVisuals';
import { MISSION_META } from '../data/missionData';
import type { PageId } from '../types/mission';

interface MissionOverviewPageProps {
  onNavigate: (page: PageId) => void;
}

export const MissionOverviewPage: React.FC<MissionOverviewPageProps> = ({ onNavigate }) => {
  return (
    <div>
      <PageHeader
        sectionCode="SECTION 01 · MISSION OVERVIEW"
        title="Vision, Objectives & Concept Architecture"
        subtitle="Extending human-instrumented observations across the heliopause through a fault-tolerant, distributed seven-spacecraft observatory."
        breadcrumbLabel="Mission Overview"
        onNavigate={onNavigate}
        metadataLine={`Baseline ${MISSION_META.baselineCode} · Prepared ${MISSION_META.proposalDate} · ${MISSION_META.organisation}`}
      />

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        {/* Strategic Vision */}
        <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5 border border-[#55C8F2]/25 bg-[#10243C]/60 p-6">
            <div className="font-mono text-xs uppercase tracking-widest text-[#FF9933]">
              Mission Vision
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold text-white">
              From Single-Line Reconnaissance to Multi-Point Interstellar Physics
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#B8C6D5]">
              Voyager 1 and Voyager 2 proved that spacecraft can survive nearly 50 years to cross the heliopause and reach one light-day from Earth. Yet a single spacecraft provides only one spatial track—making it exceptionally difficult to separate passing solar disturbances from stationary interstellar gradients.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#B8C6D5]">
              SUPER VOYAGER explores whether a coordinated fleet—one central Mothercraft paired with six smaller overlapping probes—can transform outer heliospheric exploration into genuine multi-point space physics.
            </p>
          </div>

          {/* Primary vs Secondary Objectives */}
          <div className="lg:col-span-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-6">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#55C8F2]">
                <Target className="h-4 w-4" />
                <span>Primary Objectives</span>
              </div>
              <ul className="mt-4 space-y-3 text-sm text-[#B8C6D5]">
                <li>
                  <strong className="text-white">1. Multi-Point Boundary Mapping:</strong>{' '}
                  Measure termination shock, heliosheath, and heliopause transitions simultaneously across separated probe nodes.
                </li>
                <li>
                  <strong className="text-white">2. Six-Domain VLISM Characterisation:</strong>{' '}
                  Quantify thermal plasma, magnetic fields, energetic particles/cosmic rays, interstellar dust, neutral atoms, and plasma waves.
                </li>
                <li>
                  <strong className="text-white">3. Three-Fold Fault Resilience:</strong>{' '}
                  Guarantee via the SV-001A-Q3B-3 topology that every primary science domain survives up to two single-probe failures.
                </li>
              </ul>
            </div>

            <div className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-6">
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#FF9933]">
                <CheckSquare className="h-4 w-4" />
                <span>Secondary Objectives</span>
              </div>
              <ul className="mt-4 space-y-3 text-sm text-[#B8C6D5]">
                <li>
                  <strong className="text-white">1. Deep-Space Autonomy Validation:</strong>{' '}
                  Demonstrate deterministic three-tier fault containment under 48-hour Earth round-trip latency.
                </li>
                <li>
                  <strong className="text-white">2. Hybrid RF / Optical Relay Benchmarking:</strong>{' '}
                  Assess high-rate optical downlink strategies paired with fault-tolerant RF baseline telemetry.
                </li>
                <li>
                  <strong className="text-white">3. Outer Solar System Cruise Science:</strong>{' '}
                  Opportunistically record giant-planet magnetosphere wakes, Kuiper Belt dust flux, and heliospheric UV background during transit.
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Three-Tier Concept Breakdown */}
        <section className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-6 sm:p-8">
          <div className="font-mono text-xs uppercase tracking-widest text-[#FF9933]">
            Three-Tier System Concept
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            How the Architecture Integrates Across Four Functional Layers
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="border border-[#55C8F2]/20 bg-[#071525] p-5">
              <div className="font-mono text-xs text-[#55C8F2]">TIER 1 · CENTRAL OBSERVATORY</div>
              <h3 className="mt-2 font-display text-lg font-bold text-white">Mothercraft (MC-00)</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#B8C6D5]">
                Carries larger remote-sensing instruments (UV Lyman-alpha / ENA imagers), high-gain RF and candidate optical terminals, bulk data storage, and fleet coordination logic.
              </p>
            </div>
            <div className="border border-[#55C8F2]/20 bg-[#071525] p-5">
              <div className="font-mono text-xs text-[#55C8F2]">TIER 2 · DISTRIBUTED SENSORS</div>
              <h3 className="mt-2 font-display text-lg font-bold text-white">Six Probes (P-01 to P-06)</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#B8C6D5]">
                Compact independent platforms arranged logically in a cyclic double-overlap ring. Each probe carries exactly 3 of the 6 science domains for distributed simultaneous sampling.
              </p>
            </div>
            <div className="border border-[#55C8F2]/20 bg-[#071525] p-5">
              <div className="font-mono text-xs text-[#FF9933]">TIER 3 · AUTONOMY & RELAY</div>
              <h3 className="mt-2 font-display text-lg font-bold text-white">Bounded Control Loop</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#B8C6D5]">
                Earth sets strategic science priorities; the Mothercraft coordinates fleet timing and buffers; individual probes execute deterministic millisecond safety and load shedding.
              </p>
            </div>
          </div>
        </section>

        {/* Design Trade-Off Triangle */}
        <DesignTradeTriangle />

        {/* Scientific Significance & Next Links */}
        <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="border border-[#55C8F2]/20 bg-[#10243C]/45 p-6">
            <div className="flex items-center gap-2 font-mono text-xs text-[#55C8F2]">
              <Compass className="h-4 w-4" />
              <span>SCIENTIFIC SIGNIFICANCE</span>
            </div>
            <h3 className="mt-2 font-display text-xl font-bold text-white">
              Simultaneous Gradients Across Interstellar Boundaries
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#B8C6D5]">
              By overlapping every pair of adjacent probes on two scientific domains, SUPER VOYAGER enables cross-calibrated gradient vectors for magnetic field draping, cosmic-ray step transitions, and plasma-wave density oscillations—eliminating single-sensor instrumental bias.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('motivation')}
              className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs text-[#55C8F2] hover:text-white"
            >
              <span>Inspect Scientific Motivation</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="border border-[#55C8F2]/20 bg-[#10243C]/45 p-6">
            <div className="flex items-center gap-2 font-mono text-xs text-[#FF9933]">
              <Layers className="h-4 w-4" />
              <span>SCOPE DISCIPLINE</span>
            </div>
            <h3 className="mt-2 font-display text-xl font-bold text-white">
              What Is Intentionally Excluded from Baseline SV-001A
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#B8C6D5]">
              To preserve physical realism, SUPER VOYAGER separates speculative concepts—planetary landers/rovers, sample-return capsules, relativistic starships to Proxima Centauri, and self-replicating probes—into strictly out-of-scope future studies.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs text-[#55C8F2] hover:text-white"
            >
              <span>Review Scope Boundaries & Extensions</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
