import React from 'react';
import { AlertTriangle, BookMarked, Info, ShieldCheck } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { MISSION_META } from '../data/missionData';
import type { PageId } from '../types/mission';

interface AboutProjectPageProps {
  onNavigate: (page: PageId) => void;
}

export const AboutProjectPage: React.FC<AboutProjectPageProps> = ({ onNavigate }) => {
  return (
    <div>
      <PageHeader
        sectionCode="SECTION 12 · ABOUT THE PROJECT"
        title="Authorship, Research Scope & Transparency Disclosures"
        subtitle="Origin and institutional status of the SUPER VOYAGER deep-space concept, clearly separating the SV-001A core baseline from out-of-scope future extensions."
        breadcrumbLabel="About the Project"
        onNavigate={onNavigate}
        metadataLine={`Author: ${MISSION_META.author} · ${MISSION_META.organisation} · Baseline ${MISSION_META.baselineCode}`}
      />

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        {/* Independent Authorship & Non-Endorsement */}
        <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 border border-[#55C8F2]/25 bg-[#0A1B2E] p-6 sm:p-8">
            <div className="font-mono text-xs uppercase tracking-widest text-[#55C8F2]">
              Project Origin & Authorship
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
              An Independent Student Deep-Space Research Initiative
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#B8C6D5]">
              SUPER VOYAGER was initiated and authored independently by <strong className="text-white">{MISSION_META.author}</strong> under <strong className="text-white">{MISSION_META.organisation}</strong>. Motivated by Voyager 1 reaching one light-day from Earth on 18 November 2026, the study investigates whether a coordinated multi-probe architecture can overcome single-spacecraft sampling limits in the outer heliosphere and Very Local Interstellar Medium.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#B8C6D5]">
              A concise four-page synopsis (<span className="font-mono text-white">SV-001A</span>) was prepared for submission through ISRO’s student research idea channel solely to invite preliminary engineering feedback. The remaining documents—including the 28-page Comprehensive Research Proposal, 68-page Concept Report, Missing Features Inventory, and Modular Architecture Deck—form the broader open conceptual archive.
            </p>
          </div>

          <div className="lg:col-span-5 border border-[#FF9933]/40 bg-[#10243C]/70 p-6">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#FF9933]">
              <AlertTriangle className="h-4 w-4" />
              <span>Official Non-Endorsement Notice</span>
            </div>
            <h3 className="mt-2 font-display text-xl font-bold text-white">
              No Institutional Approval or Endorsement
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#B8C6D5]">
              {MISSION_META.nonEndorsementStatement}
            </p>
            <div className="mt-5 border-t border-[#FF9933]/25 pt-4 font-mono text-xs text-white">
              Author: {MISSION_META.author}
              <br />
              Entity: {MISSION_META.organisation}
              <br />
              Dates: {MISSION_META.conceptReportDate} – {MISSION_META.proposalDate}
            </div>
          </div>
        </section>

        {/* Strict Separation: Core Baseline vs. Optional Future Extensions */}
        <section className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-6 sm:p-8">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#55C8F2]">
            <BookMarked className="h-4 w-4" />
            <span>Scope Firewall (Missing Features Inventory Audit)</span>
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold text-white">
            Core Baseline vs. Deferred Optional Extensions
          </h2>
          <p className="mt-2 max-w-3xl text-sm text-[#B8C6D5]">
            During technical consolidation, several ambitious concepts from early brainstorming were explicitly removed from the SV-001A seven-spacecraft baseline so the core heliospheric mission could remain physically defensible:
          </p>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="border border-[#55C8F2]/15 bg-[#071525] p-5">
              <div className="font-mono text-xs text-[#FF9933]">DEFERRED EXTENSION 01</div>
              <h3 className="mt-1.5 font-display text-lg font-bold text-white">
                Planetary Lander & Rover Modules
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#B8C6D5]">
                Surface landing requires orbital capture ΔV, thermal entry/descent systems, and planetary protection—contradicting high-speed interstellar escape trajectories. Deferred strictly outside baseline.
              </p>
            </div>
            <div className="border border-[#55C8F2]/15 bg-[#071525] p-5">
              <div className="font-mono text-xs text-[#FF9933]">DEFERRED EXTENSION 02</div>
              <h3 className="mt-1.5 font-display text-lg font-bold text-white">
                Detachable Sample-Return Capsule
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#B8C6D5]">
                Returning physical samples from ≥100 AU is incompatible with hyperbolic escape propulsion. Retained only as a separate future study note.
              </p>
            </div>
            <div className="border border-[#55C8F2]/15 bg-[#071525] p-5">
              <div className="font-mono text-xs text-[#FF9933]">DEFERRED EXTENSION 03</div>
              <h3 className="mt-1.5 font-display text-lg font-bold text-white">
                Later Specialised Probe Generations
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#B8C6D5]">
                Modular architecture allows follow-on mission generations to adapt the carrier bus, explicitly rejecting speculative self-replicating probe concepts.
              </p>
            </div>
          </div>
        </section>

        {/* Transparency & AI Assistance Disclosure */}
        <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="border border-[#55C8F2]/20 bg-[#10243C]/55 p-6">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#55C8F2]">
              <Info className="h-4 w-4" />
              <span>AI Assistance & Editorial Disclosure</span>
            </div>
            <h3 className="mt-2 font-display text-xl font-bold text-white">
              Transparent Documentation Workflow
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#B8C6D5]">
              As disclosed in the source research proposal, AI-assisted drafting and formatting tools were used to structure documentation, organise tables, and synthesize cross-document inventories under the author’s direct technical control. All physical benchmarks, open questions, and scientific claims remain the sole responsibility of the human author.
            </p>
          </div>

          <div className="border border-[#55C8F2]/20 bg-[#10243C]/55 p-6">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#FF9933]">
              <ShieldCheck className="h-4 w-4" />
              <span>Acknowledgements & Heritage Credits</span>
            </div>
            <h3 className="mt-2 font-display text-xl font-bold text-white">
              Standing on Decades of Heliophysics Heritage
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#B8C6D5]">
              This concept draws inspiration and public technical benchmarks from NASA’s Voyager Interstellar Mission, New Horizons (SWAP), IBEX, Deep Space Optical Communications (DSOC), ACS3, the Johns Hopkins APL Interstellar Probe team, and ISRO’s institutional planetary exploration ethos.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};
