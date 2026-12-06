import React from 'react';
import { AlertTriangle, CheckCircle2, IndianRupee, Scale } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import {
  COST_CATEGORIES,
  ENGINEERING_CHALLENGES,
  FEASIBILITY_MATRIX,
  SCIENTIFIC_OBJECTIONS,
} from '../data/missionData';
import type { PageId } from '../types/mission';

interface CostFeasibilityPageProps {
  onNavigate: (page: PageId) => void;
}

export const CostFeasibilityPage: React.FC<CostFeasibilityPageProps> = ({ onNavigate }) => {
  return (
    <div>
      <PageHeader
        sectionCode="SECTION 08 · COST & ENGINEERING FEASIBILITY"
        title="Financial Boundaries, 14 Cost Categories & Feasibility Matrix"
        subtitle="Separating the ₹1,000 crore Scientific Payload Programme planning target from unresolved full-mission life-cycle costs, alongside an 11-dimension feasibility review."
        breadcrumbLabel="Cost & Feasibility"
        onNavigate={onNavigate}
        metadataLine="Payload Programme Target: ₹1,000 Crore · Total Mission Cost: Unestimated · 11-Dimension Feasibility Matrix"
      />

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        {/* Financial Status Boundary Highlight */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-6 border border-[#55C8F2]/30 bg-[#10243C]/70 p-6">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#55C8F2]">
              <IndianRupee className="h-4 w-4" />
              <span>Planning Target Included (SV-001A Synopsis)</span>
            </div>
            <div className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
              ₹1,000 Crore · Scientific Payload Programme
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#B8C6D5]">
              Covers the dedicated scientific instrument suite across all six domains (plus PUI trade evaluation), laboratory calibration facilities, environmental qualification & testing, and flight spares.
            </p>
          </div>

          <div className="lg:col-span-6 border border-[#FF9933]/40 bg-[#0A1B2E] p-6">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#FF9933]">
              <AlertTriangle className="h-4 w-4" />
              <span>Unresolved Scope Boundary (U-10)</span>
            </div>
            <div className="mt-3 font-display text-2xl font-bold text-white sm:text-3xl">
              Total End-to-End Mission Cost: Unknown
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#B8C6D5]">
              ₹1,000 crore is strictly <strong>not</strong> the total mission budget. Mothercraft and six probe buses, radioisotope power units (RTGs/Pu-238), heavy-lift launch vehicles, Solar Oberth/NEP propulsion, DSN arrays, and 25–40 years of flight operations remain unestimated.
            </p>
          </div>
        </section>

        {/* 14 Cost Categories Table */}
        <section className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-6">
          <div className="font-mono text-xs uppercase tracking-widest text-[#FF9933]">
            Complete Financial Structure
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold text-white">
            Fourteen Programme Cost Categories
          </h2>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#55C8F2]/25 bg-[#10243C] font-mono text-xs text-[#55C8F2]">
                  <th className="px-4 py-3">Cost Category</th>
                  <th className="px-4 py-3">Technical Scope</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Estimate / Driver</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#55C8F2]/12">
                {COST_CATEGORIES.map((c) => {
                  const included = c.status === 'Planning Target Included';
                  return (
                    <tr key={c.id} className="hover:bg-[#10243C]/45">
                      <td className="px-4 py-3 font-semibold text-white">{c.category}</td>
                      <td className="px-4 py-3 text-xs leading-relaxed text-[#B8C6D5]">{c.scope}</td>
                      <td className="px-4 py-3 font-mono text-xs">
                        <span className={included ? 'text-[#55C8F2]' : 'text-[#FF9933]'}>
                          {included ? '✓ ' : '△ '}
                          {c.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-white">
                        <div>{c.estimateLabel}</div>
                        <div className="mt-0.5 font-sans text-[11px] text-[#B8C6D5]">{c.notes}</div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* 11-Dimension Feasibility Matrix */}
        <section className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-6">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#55C8F2]">
            <Scale className="h-4 w-4" />
            <span>Multi-Dimensional Assessment</span>
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold text-white">
            Eleven-Dimension Engineering Feasibility Matrix
          </h2>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[740px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#55C8F2]/25 bg-[#10243C] font-mono text-xs text-[#55C8F2]">
                  <th className="px-4 py-3">Feasibility Dimension</th>
                  <th className="px-4 py-3">Preliminary Assessment</th>
                  <th className="px-4 py-3">Key Technical Driver</th>
                  <th className="px-4 py-3">Primary Blocker</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#55C8F2]/12">
                {FEASIBILITY_MATRIX.map((row) => (
                  <tr key={row.dimension} className="hover:bg-[#10243C]/45">
                    <td className="px-4 py-3 font-semibold text-white">{row.dimension}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[#FF9933]">{row.rating}</td>
                    <td className="px-4 py-3 text-xs text-[#B8C6D5]">{row.keyDriver}</td>
                    <td className="px-4 py-3 text-xs text-white/90">{row.primaryBlocker}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 5 Largest Engineering Challenges + 2 Scientific Objections */}
        <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 border border-[#55C8F2]/25 bg-[#0A1B2E] p-6">
            <div className="font-mono text-xs uppercase tracking-widest text-[#FF9933]">
              Critical Bottlenecks
            </div>
            <h2 className="mt-1 font-display text-2xl font-bold text-white">
              Five Largest Engineering Challenges
            </h2>
            <div className="mt-5 space-y-4">
              {ENGINEERING_CHALLENGES.map((ch) => (
                <div key={ch.rank} className="border border-[#55C8F2]/15 bg-[#071525] p-4">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-xs font-bold text-[#FF9933]">{ch.rank}</span>
                    <h3 className="font-display text-base font-bold text-white">{ch.title}</h3>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#B8C6D5]">{ch.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 border border-[#55C8F2]/25 bg-[#10243C]/55 p-6">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#55C8F2]">
              <CheckCircle2 className="h-4 w-4" />
              <span>Peer-Review Preparedness</span>
            </div>
            <h2 className="mt-1 font-display text-2xl font-bold text-white">
              Two Major Scientific Objections
            </h2>
            <div className="mt-5 space-y-5">
              {SCIENTIFIC_OBJECTIONS.map((obj) => (
                <div key={obj.title} className="border border-[#55C8F2]/15 bg-[#071525] p-4">
                  <h3 className="font-display text-base font-bold text-[#FF9933]">{obj.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#B8C6D5]">
                    <strong className="text-white">Objection:</strong> {obj.critique}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#B8C6D5]">
                    <strong className="text-[#55C8F2]">Proposal Stance:</strong> {obj.response}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
