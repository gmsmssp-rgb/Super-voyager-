import React from 'react';
import {
  ArrowRight,
  Compass,
  Cpu,
  FileText,
  Layers,
  Orbit,
  Radio,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  HeroSpacecraftArtwork,
  PayloadMassPowerChart,
  TrajectoryComparisonChart,
} from '../components/ConceptualVisuals';
import { InteractiveArchitectureDiagram } from '../components/InteractiveArchitectureDiagram';
import { MISSION_META, PROBE_FLEET, RESEARCH_DOCUMENTS } from '../data/missionData';
import type { PageId } from '../types/mission';

interface HomePageProps {
  onNavigate: (page: PageId) => void;
}

const HIGHLIGHT_CARDS = [
  {
    code: '01 · MC-00',
    title: 'One Independent Mothercraft',
    desc: 'Serves as remote-sensing observatory, deep-space RF/optical communications hub, and tactical fleet coordinator.',
    icon: Radio,
    target: 'architecture' as PageId,
  },
  {
    code: '02 · FLEET',
    title: 'Six Independent Scientific Probes',
    desc: 'Probes P-01 through P-06 separate to collect simultaneous multi-point in-situ measurements across space.',
    icon: Compass,
    target: 'architecture' as PageId,
  },
  {
    code: '03 · TOPOLOGY',
    title: 'Three Domains Per Probe',
    desc: 'Cyclic double-overlap ring assigns 3 of 6 physical domains to each probe, yielding 3× redundancy everywhere.',
    icon: Layers,
    target: 'payload' as PageId,
  },
  {
    code: '04 · SCIENCE',
    title: 'Distributed Observations',
    desc: 'Breaks the single-spacecraft ambiguity between temporal solar-wind surges and true spatial boundary geometry.',
    icon: Sparkles,
    target: 'motivation' as PageId,
  },
  {
    code: '05 · BENCHMARK',
    title: 'One-Light-Day Horizon',
    desc: 'Anchored to 173.14 AU (25.902 × 10⁹ km) across 25-year (~32.85 km/s), 30-year, and 40-year trade regimes.',
    icon: Orbit,
    target: 'trajectory' as PageId,
  },
  {
    code: '06 · AUTONOMY',
    title: 'Verifiable 48h-Latency Control',
    desc: 'Three-level authority hierarchy pairs Earth strategy with deterministic local fault containment on each craft.',
    icon: Cpu,
    target: 'operations' as PageId,
  },
];

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  return (
    <div>
      {/* Hero Section */}
      <section className="relative border-b border-[#55C8F2]/20 bg-[#071525] blueprint-grid">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Hero Copy */}
            <div className="lg:col-span-6">
              <div className="font-mono text-xs uppercase tracking-[0.2em] text-[#FF9933]">
                {MISSION_META.baselineCode} · {MISSION_META.tagline}
              </div>
              <h1 className="mt-4 font-display text-4xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[3.35rem]">
                BEYOND THE BOUNDARIES OF OUR SOLAR SYSTEM.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#B8C6D5] sm:text-lg">
                SUPER VOYAGER is an ambitious distributed multi-probe deep-space exploration concept designed to extend scientific observations into the distant interstellar environment.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#B8C6D5]/90">
                An independent student research proposal by {MISSION_META.author} ({MISSION_META.organisation}) — structured around one central Mothercraft and six overlapping scientific probes targeting the one-light-day frontier.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('architecture')}
                  className="inline-flex items-center gap-2 border border-[#55C8F2] bg-[#55C8F2] px-6 py-3.5 font-display text-sm font-bold uppercase tracking-wider text-[#071525] transition-colors hover:bg-white"
                >
                  <span>EXPLORE THE MISSION</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('documentation')}
                  className="inline-flex items-center gap-2 border border-[#55C8F2]/50 bg-[#10243C] px-6 py-3.5 font-display text-sm font-semibold uppercase tracking-wider text-white transition-colors hover:border-[#55C8F2] hover:bg-[#18344F]"
                >
                  <FileText className="h-4 w-4 text-[#55C8F2]" />
                  <span>VIEW TECHNICAL DOCUMENTATION</span>
                </button>
              </div>

              {/* Clean Typographic Metadata Strip (zero pill slop) */}
              <div className="mt-8 border-t border-[#55C8F2]/15 pt-4 font-mono text-xs text-[#B8C6D5]">
                Baseline {MISSION_META.proposalDate} · 7-Spacecraft Concept · 6 Scientific Domains · Independent Non-Endorsed Proposal
              </div>
            </div>

            {/* Hero Conceptual Artwork */}
            <div className="lg:col-span-6">
              <HeroSpacecraftArtwork />
            </div>
          </div>
        </div>
      </section>

      {/* Mission Introduction */}
      <section className="border-b border-[#55C8F2]/15 bg-[#0A1B2E] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <div className="font-mono text-xs uppercase tracking-[0.18em] text-[#FF9933]">
                01 · Mission Rationale
              </div>
              <h2 className="mt-2 font-display text-3xl font-bold text-white">
                Why Distributed Interstellar Exploration Matters
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#B8C6D5]">
                On 18 November 2026, NASA confirmed Voyager 1 reached one light-day from Earth (~173.14 AU) after nearly five decades in flight. Single spacecraft can sample only one narrow line through space at a time.
              </p>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="border border-[#55C8F2]/20 bg-[#071525] p-5">
                <h3 className="font-display text-lg font-semibold text-[#55C8F2]">
                  Breaking Spatial–Temporal Ambiguity
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#B8C6D5]">
                  When a single spacecraft detects a shift in magnetic field or plasma density near the heliopause, it is difficult to separate a passing solar shock wave from a permanent boundary structure. Multiple separated probes measure gradients simultaneously.
                </p>
              </div>
              <div className="border border-[#55C8F2]/20 bg-[#071525] p-5">
                <h3 className="font-display text-lg font-semibold text-[#55C8F2]">
                  Mothercraft + Six-Probe Architecture
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#B8C6D5]">
                  Concentrating heavy remote-sensing telescopes and long-haul communications on one Mothercraft allows six compact probes (P-01 to P-06) to carry dedicated three-domain in-situ suites with cyclic double-overlap fault tolerance.
                </p>
              </div>
              <div className="border border-[#55C8F2]/20 bg-[#071525] p-5">
                <h3 className="font-display text-lg font-semibold text-[#55C8F2]">
                  Core Scientific Questions
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#B8C6D5]">
                  How does the solar wind couple to the Very Local Interstellar Medium? What is the true unmodulated Galactic Cosmic Ray spectrum, neutral gas temperature, and interstellar dust grain population outside the heliosphere?
                </p>
              </div>
              <div className="border border-[#FF9933]/35 bg-[#10243C]/65 p-5">
                <h3 className="font-display text-lg font-semibold text-[#FF9933]">
                  Scientific Honesty & Open Questions
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#B8C6D5]">
                  SUPER VOYAGER explicitly flags unresolved engineering gaps (U-01 to U-10)—including bus wet mass, propulsion convergence for 25-year vs. 30–40 year transits, Pu-238 availability, and total lifecycle cost beyond the ₹1,000 crore payload planning target.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Six Mission Highlight Cards */}
      <section className="border-b border-[#55C8F2]/15 bg-[#071525] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="font-mono text-xs uppercase tracking-[0.18em] text-[#FF9933]">
                02 · Architectural Pillars
              </div>
              <h2 className="mt-1 font-display text-3xl font-bold text-white">
                Core Concept Highlights
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('overview')}
              className="font-mono text-xs text-[#55C8F2] hover:text-white"
            >
              Read Full Mission Overview →
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {HIGHLIGHT_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.title}
                  type="button"
                  onClick={() => onNavigate(card.target)}
                  className="group flex flex-col justify-between border border-[#55C8F2]/20 bg-[#10243C]/55 p-6 text-left transition-colors hover:border-[#55C8F2] hover:bg-[#10243C]"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-[#55C8F2]">{card.code}</span>
                      <Icon className="h-5 w-5 text-[#FF9933]" />
                    </div>
                    <h3 className="mt-3 font-display text-xl font-bold text-white group-hover:text-[#55C8F2] transition-colors">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#B8C6D5]">
                      {card.desc}
                    </p>
                  </div>
                  <div className="mt-5 font-mono text-xs text-[#55C8F2]">
                    Inspect Section →
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Architecture Preview */}
      <section className="border-b border-[#55C8F2]/15 bg-[#071525] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="font-mono text-xs uppercase tracking-[0.18em] text-[#FF9933]">
                03 · Interactive Fleet Topology
              </div>
              <h2 className="mt-1 font-display text-3xl font-bold text-white">
                Explore the Seven-Spacecraft Baseline
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('architecture')}
              className="font-mono text-xs text-[#55C8F2] hover:text-white"
            >
              Open Full Architecture Page →
            </button>
          </div>
          <InteractiveArchitectureDiagram />
        </div>
      </section>

      {/* Quantitative Previews: Payload & Trajectory */}
      <section className="border-b border-[#55C8F2]/15 bg-[#0A1B2E] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5 flex flex-col justify-between border border-[#55C8F2]/20 bg-[#071525] p-6">
              <div>
                <div className="font-mono text-xs uppercase tracking-widest text-[#FF9933]">
                  04 · Key Programme Figures
                </div>
                <h2 className="mt-2 font-display text-2xl font-bold text-white">
                  Verified Baseline Quantities
                </h2>
                <div className="mt-6 space-y-4 divide-y divide-[#55C8F2]/15 font-mono text-sm">
                  <div className="flex justify-between pt-2">
                    <span className="text-[#B8C6D5]">One Light-Day Benchmark</span>
                    <span className="font-bold text-white tabular-nums">173.14 AU</span>
                  </div>
                  <div className="flex justify-between pt-3">
                    <span className="text-[#B8C6D5]">25-Yr Avg Speed Ratio</span>
                    <span className="font-bold text-[#55C8F2] tabular-nums">32.85 km/s</span>
                  </div>
                  <div className="flex justify-between pt-3">
                    <span className="text-[#B8C6D5]">48h Round-Trip Light Time</span>
                    <span className="font-bold text-white tabular-nums">at 1 Light-Day</span>
                  </div>
                  <div className="flex justify-between pt-3">
                    <span className="text-[#B8C6D5]">Baseline Probe Instruments</span>
                    <span className="font-bold text-[#55C8F2] tabular-nums">191.67 kg / 218.82 W</span>
                  </div>
                  <div className="flex justify-between pt-3">
                    <span className="text-[#B8C6D5]">With Optional PUI (P-01..03)</span>
                    <span className="font-bold text-[#FF9933] tabular-nums">208.17 kg / 230.82 W</span>
                  </div>
                  <div className="flex justify-between pt-3">
                    <span className="text-[#B8C6D5]">Payload Programme Target</span>
                    <span className="font-bold text-white tabular-nums">₹1,000 Crore</span>
                  </div>
                </div>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('cost')}
                  className="border border-[#55C8F2]/40 bg-[#10243C] px-4 py-2 font-mono text-xs text-[#55C8F2] hover:bg-[#18344F]"
                >
                  Cost & Feasibility →
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('risk')}
                  className="border border-[#FF9933]/40 bg-[#10243C] px-4 py-2 font-mono text-xs text-[#FF9933] hover:bg-[#18344F]"
                >
                  Risk Register & U-01..U-10 →
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <PayloadMassPowerChart />
            </div>
          </div>

          <TrajectoryComparisonChart />
        </div>
      </section>

      {/* Portal Navigation Directory */}
      <section className="bg-[#071525] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="border border-[#55C8F2]/20 bg-[#10243C]/60 p-6">
              <div className="font-mono text-xs text-[#55C8F2]">SOURCE ARCHIVE</div>
              <h3 className="mt-2 font-display text-xl font-bold text-white">
                {RESEARCH_DOCUMENTS.length} Attached Research PDFs
              </h3>
              <p className="mt-2 text-sm text-[#B8C6D5]">
                Access the Comprehensive Proposal, Four-Page Synopsis, 68-page Concept Report, Missing Features Inventory, and Architecture Deck directly.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('documentation')}
                className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs text-[#55C8F2] hover:text-white"
              >
                <span>Open Documentation Centre</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="border border-[#55C8F2]/20 bg-[#10243C]/60 p-6">
              <div className="font-mono text-xs text-[#FF9933]">STAGE-GATE ROADMAP</div>
              <h3 className="mt-2 font-display text-xl font-bold text-white">
                Ten-Phase Development Plan
              </h3>
              <p className="mt-2 text-sm text-[#B8C6D5]">
                Follow the proposed progression from Phase 1 (SV-001A) concept definition through astrodynamics, breadboarding, and VLISM operations—with zero fabricated calendar dates.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('roadmap')}
                className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs text-[#55C8F2] hover:text-white"
              >
                <span>Inspect Roadmap</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="border border-[#55C8F2]/20 bg-[#10243C]/60 p-6">
              <div className="font-mono text-xs text-[#55C8F2]">PROPOSAL ORIGIN</div>
              <h3 className="mt-2 font-display text-xl font-bold text-white">
                About & Transparency
              </h3>
              <p className="mt-2 text-sm text-[#B8C6D5]">
                Developed independently by {MISSION_META.author} ({MISSION_META.organisation}). Review full non-endorsement terms and scope boundaries separating baseline from speculative extensions.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="mt-4 inline-flex items-center gap-1.5 font-mono text-xs text-[#55C8F2] hover:text-white"
              >
                <span>About the Project</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Quick probe manifest footer strip */}
          <div className="mt-8 border border-[#55C8F2]/15 bg-[#0A1B2E] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[#B8C6D5]">
              <span className="flex items-center gap-2 text-white">
                <ShieldAlert className="h-4 w-4 text-[#FF9933]" />
                <span>SV-001A-Q3B-3 Fleet Quick Reference:</span>
              </span>
              <span>
                {PROBE_FLEET.map((p) => `${p.id}[${p.domains.join('/')}]`).join(' · ')}
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
