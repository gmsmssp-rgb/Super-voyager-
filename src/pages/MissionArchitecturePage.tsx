import React from 'react';
import { AlertTriangle, ArrowRight, Radio } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { InteractiveArchitectureDiagram } from '../components/InteractiveArchitectureDiagram';
import { MOTHERCRAFT_SPEC, PROBE_FLEET, SCIENTIFIC_DOMAINS } from '../data/missionData';
import type { DomainId, PageId } from '../types/mission';

interface MissionArchitecturePageProps {
  onNavigate: (page: PageId) => void;
}

const DOMAIN_HEADERS: DomainId[] = ['TP', 'MAG', 'EPCR', 'DUST', 'NA', 'PW'];

export const MissionArchitecturePage: React.FC<MissionArchitecturePageProps> = ({ onNavigate }) => {
  return (
    <div>
      <PageHeader
        sectionCode="SECTION 03 · MISSION ARCHITECTURE (CENTRAL FEATURE)"
        title="Mothercraft & Six-Probe Distributed Configuration"
        subtitle="Controlled SV-001A-Q3B-3 baseline separating central remote-sensing and Earth-link functions from six overlapping in-situ scientific probes."
        breadcrumbLabel="Mission Architecture"
        onNavigate={onNavigate}
        metadataLine="1 Mothercraft (MC-00) + 6 Probes (P-01..P-06) · 3 Domains / Probe · Cyclic Double-Overlap Ring"
      />

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        {/* Central Interactive Explorer */}
        <InteractiveArchitectureDiagram />

        {/* Mothercraft vs. Probe Role Comparison */}
        <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6 border border-[#55C8F2]/25 bg-[#0A1B2E] p-6">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#55C8F2]">
              <Radio className="h-4 w-4" />
              <span>Central Node · {MOTHERCRAFT_SPEC.designation}</span>
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold text-white">
              Mothercraft Observatory & Relay Responsibilities
            </h2>
            <p className="mt-2 text-sm text-[#B8C6D5]">{MOTHERCRAFT_SPEC.role}.</p>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#B8C6D5]">
              {MOTHERCRAFT_SPEC.coreResponsibilities.map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
            <div className="mt-5 border-t border-[#55C8F2]/15 pt-4">
              <div className="font-mono text-xs uppercase text-[#FF9933]">
                Unresolved Mothercraft Specifications
              </div>
              <ul className="mt-2 space-y-1.5 text-xs text-[#B8C6D5]">
                {MOTHERCRAFT_SPEC.openEngineeringItems.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-6 border border-[#55C8F2]/25 bg-[#0A1B2E] p-6">
            <div className="font-mono text-xs uppercase tracking-widest text-[#FF9933]">
              Architectural Rationale
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold text-white">
              Why a Cyclic Double-Overlap Ring?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#B8C6D5]">
              Equipping all six probes with all six scientific domains would multiply mass, power, boom complexity, and magnetic interference past credible escape budgets. Conversely, assigning only one domain per probe makes the mission vulnerable to single-probe failures and destroys local cross-correlation.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#B8C6D5]">
              The <strong className="text-white">SV-001A-Q3B-3</strong> allocation solves this by placing three domains on every probe so each domain flies on three distinct spacecraft—and every adjacent probe pair shares two overlapping instruments for in-flight intercalibration.
            </p>
            <div className="mt-5 border border-[#FF9933]/35 bg-[#10243C]/70 p-4 text-xs leading-relaxed text-[#B8C6D5]">
              <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF9933]" />
                <div>
                  <strong className="text-white">Important Clarification:</strong> The cyclic ring depicts{' '}
                  <em>logical payload-domain assignment</em>. Physical separation distances, deployment ΔV vectors, release mechanisms, and 3-D formation geometry remain open engineering work packages (U-01 and U-02).
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Complete Allocation Matrix Table */}
        <section className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="font-mono text-xs uppercase tracking-widest text-[#FF9933]">
                Controlled Allocation Matrix (SV-001A-Q3B-3)
              </div>
              <h2 className="mt-1 font-display text-2xl font-bold text-white">
                Complete Six-Probe × Six-Domain Assignment Table
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('payload')}
              className="inline-flex items-center gap-1.5 font-mono text-xs text-[#55C8F2] hover:text-white"
            >
              <span>View Detailed Payload Specifications</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#55C8F2]/25 bg-[#10243C] font-mono text-xs text-[#55C8F2]">
                  <th className="px-4 py-3">Probe</th>
                  {DOMAIN_HEADERS.map((d) => (
                    <th key={d} className="px-3 py-3 text-center">
                      {SCIENTIFIC_DOMAINS[d].shortName}
                    </th>
                  ))}
                  <th className="px-4 py-3 text-center text-[#FF9933]">Optional PUI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#55C8F2]/12">
                {PROBE_FLEET.map((probe) => (
                  <tr key={probe.id} className="hover:bg-[#10243C]/50">
                    <td className="px-4 py-3 font-mono font-bold text-white">{probe.id}</td>
                    {DOMAIN_HEADERS.map((d) => {
                      const assigned = probe.domains.includes(d);
                      return (
                        <td key={d} className="px-3 py-3 text-center font-mono text-xs">
                          {assigned ? (
                            <span className="font-bold text-[#55C8F2]">PRIMARY</span>
                          ) : (
                            <span className="text-[#B8C6D5]/30">—</span>
                          )}
                        </td>
                      );
                    })}
                    <td className="px-4 py-3 text-center font-mono text-xs">
                      {probe.puiCandidate ? (
                        <span className="text-[#FF9933]">Candidate</span>
                      ) : (
                        <span className="text-[#B8C6D5]/40">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
