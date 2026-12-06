import React from 'react';
import { AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { HeliosphereBoundaryDiagram } from '../components/ConceptualVisuals';
import { SCIENTIFIC_DOMAINS } from '../data/missionData';
import type { DomainId, PageId } from '../types/mission';

interface ScientificMotivationPageProps {
  onNavigate: (page: PageId) => void;
}

const DOMAIN_ORDER: DomainId[] = ['TP', 'MAG', 'EPCR', 'DUST', 'NA', 'PW'];

export const ScientificMotivationPage: React.FC<ScientificMotivationPageProps> = ({ onNavigate }) => {
  return (
    <div>
      <PageHeader
        sectionCode="SECTION 02 · SCIENTIFIC MOTIVATION"
        title="Outer Heliosphere & Very Local Interstellar Medium"
        subtitle="Investigating the boundary where the Sun’s magnetised plasma bubble yields to interstellar gas, dust, magnetic fields, and galactic cosmic rays."
        breadcrumbLabel="Scientific Motivation"
        onNavigate={onNavigate}
        metadataLine="Six Core Science Domains · Distinction Between Established Discoveries & Mission Hypotheses"
      />

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        <HeliosphereBoundaryDiagram />

        {/* Established Discoveries vs. Proposed Research Objectives */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-6">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#55C8F2]">
              <CheckCircle2 className="h-4 w-4" />
              <span>Established Discoveries (Voyager, IBEX, New Horizons)</span>
            </div>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#B8C6D5]">
              <li>
                <strong className="text-white">Termination Shock (~84–94 AU):</strong>{' '}
                Voyager 1 (2004) and Voyager 2 (2007) proved the supersonic solar wind decelerates abruptly into a heated subsonic heliosheath.
              </li>
              <li>
                <strong className="text-white">Heliopause (~119–122 AU):</strong>{' '}
                Voyager 1 (2012) and Voyager 2 (2018) observed a sharp drop in solar particles and a dramatic rise in galactic cosmic rays and interstellar plasma density.
              </li>
              <li>
                <strong className="text-white">IBEX Ribbon & Asymmetric Heliosheath:</strong>{' '}
                Remote ENA imaging revealed unexpected pressure structures and magnetic draping signatures along the solar-interstellar interface.
              </li>
              <li>
                <strong className="text-white">One-Light-Day Milestone (18 Nov 2026):</strong>{' '}
                Voyager 1 reached ~173.14 AU, proving long-term instrumentation remains viable deep into the VLISM even under ~160 bps telemetry constraints.
              </li>
            </ul>
          </div>

          <div className="border border-[#FF9933]/35 bg-[#10243C]/60 p-6">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#FF9933]">
              <AlertCircle className="h-4 w-4" />
              <span>SUPER VOYAGER Hypotheses & Unresolved Science Gaps</span>
            </div>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#B8C6D5]">
              <li>
                <strong className="text-white">Spatial vs. Temporal Ambiguity:</strong>{' '}
                Single-point Voyager crossings cannot definitively separate moving solar transient shocks from static boundary thickness. Multi-probe correlation aims to resolve true 3-D gradients.
              </li>
              <li>
                <strong className="text-white">Global Heliosphere Geometry:</strong>{' '}
                Debate persists over whether the heliosphere exhibits a comet-like tail or a more rounded “croissant” bubble driven by interstellar magnetic tension.
              </li>
              <li>
                <strong className="text-white">Pristine VLISM vs. Perturbed Outer Heliosheath:</strong>{' '}
                Even at 173 AU, Voyager 1 remains inside solar-perturbed interstellar plasma; further radial travel and multi-domain plasma/wave cross-checks are needed to reach pristine interstellar gas.
              </li>
              <li>
                <strong className="text-white">Pickup-Ion Mediation:</strong>{' '}
                Charge-exchanged pickup ions carry most of the outer solar wind’s thermal pressure yet remain sparsely sampled directly.
              </li>
            </ul>
          </div>
        </section>

        {/* Six Primary Physical Regimes */}
        <section>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="font-mono text-xs uppercase tracking-widest text-[#FF9933]">
                Core Physical Regimes
              </div>
              <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
                Six Interconnected Scientific Domains
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('payload')}
              className="inline-flex items-center gap-1.5 font-mono text-xs text-[#55C8F2] hover:text-white"
            >
              <span>Inspect Payload Instruments</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {DOMAIN_ORDER.map((domId) => {
              const dom = SCIENTIFIC_DOMAINS[domId];
              return (
                <div
                  key={dom.id}
                  className="flex flex-col justify-between border border-[#55C8F2]/20 bg-[#0A1B2E] p-5"
                >
                  <div>
                    <div className="flex items-center justify-between font-mono text-xs">
                      <span className="text-[#55C8F2]">{dom.code}</span>
                      <span className="text-[#FF9933]">{dom.probes.join(' · ')}</span>
                    </div>
                    <h3 className="mt-2 font-display text-xl font-bold text-white">
                      {dom.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#B8C6D5]">
                      {dom.scientificPurpose}
                    </p>
                    <div className="mt-4 border-t border-[#55C8F2]/15 pt-3">
                      <div className="font-mono text-[11px] uppercase text-white">
                        Primary Physical Quantities
                      </div>
                      <ul className="mt-1.5 space-y-1 text-xs text-[#B8C6D5]">
                        {dom.physicalQuantities.map((q) => (
                          <li key={q}>• {q}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
