import React, { useState } from 'react';
import { AlertTriangle, HelpCircle, ShieldAlert } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { RISK_REGISTER, UNRESOLVED_QUESTIONS } from '../data/missionData';
import type { PageId } from '../types/mission';

interface RiskAssessmentPageProps {
  onNavigate: (page: PageId) => void;
}

export const RiskAssessmentPage: React.FC<RiskAssessmentPageProps> = ({ onNavigate }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const categories = ['ALL', ...RISK_REGISTER.map((r) => r.category)];
  const visibleRisks =
    selectedCategory === 'ALL'
      ? RISK_REGISTER
      : RISK_REGISTER.filter((r) => r.category === selectedCategory);

  return (
    <div>
      <PageHeader
        sectionCode="SECTION 10 · RISK ASSESSMENT & OPEN QUESTIONS"
        title="Preliminary Risk Register & U-01 to U-10 Closure Plan"
        subtitle="Transparent engineering cataloguing across ten risk categories and ten unresolved architectural questions that govern future Phase A convergence."
        breadcrumbLabel="Risk Assessment"
        onNavigate={onNavigate}
        metadataLine="10 Risk Domains (R-01..R-10) · 10 Open Questions (U-01..U-10) · Qualitative Assessments Without Fabricated Probabilities"
      />

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        {/* Qualitative Notice */}
        <div className="flex items-start gap-3 border border-[#FF9933]/40 bg-[#10243C]/75 p-5 text-sm leading-relaxed text-[#B8C6D5]">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#FF9933]" />
          <div>
            <strong className="text-white">Preliminary Assessment Disclosure:</strong>{' '}
            Numerical failure probabilities, Monte Carlo likelihood percentages, and formal severity matrices cannot be validated prior to spacecraft bus CAD sizing and propulsion selection. Entries below document qualitative engineering risks and proposed mitigations honestly.
          </div>
        </div>

        {/* Filterable 10 Risk Categories */}
        <section>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#FF9933]">
                <ShieldAlert className="h-4 w-4" />
                <span>Consolidated Risk Register</span>
              </div>
              <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
                Ten Core Technical & Programme Risk Categories
              </h2>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`border px-3 py-1.5 font-mono text-xs transition-colors ${
                    active
                      ? 'border-[#55C8F2] bg-[#55C8F2]/15 text-white'
                      : 'border-[#55C8F2]/20 bg-[#0A1B2E] text-[#B8C6D5] hover:text-white'
                  }`}
                >
                  {cat === 'ALL' ? 'All 10 Categories' : cat}
                </button>
              );
            })}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
            {visibleRisks.map((risk) => (
              <div key={risk.id} className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                  <span className="font-bold text-[#55C8F2]">
                    {risk.id} · {risk.category}
                  </span>
                  <span className="text-[#FF9933]">{risk.assessmentStatus}</span>
                </div>
                <h3 className="mt-2 font-display text-xl font-bold text-white">{risk.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#B8C6D5]">{risk.description}</p>
                <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#55C8F2]/15 pt-4 text-xs sm:grid-cols-2">
                  <div>
                    <div className="font-mono uppercase text-[#FF9933]">Potential Consequences</div>
                    <p className="mt-1 leading-relaxed text-[#B8C6D5]">{risk.consequences}</p>
                  </div>
                  <div>
                    <div className="font-mono uppercase text-[#55C8F2]">Proposed Mitigation</div>
                    <p className="mt-1 leading-relaxed text-[#B8C6D5]">{risk.mitigation}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* U-01 to U-10 Unresolved Questions Register */}
        <section className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-6">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#55C8F2]">
            <HelpCircle className="h-4 w-4" />
            <span>Critical Engineering Unknowns</span>
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold text-white">
            Ten Unresolved Questions Register (U-01 through U-10)
          </h2>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#55C8F2]/25 bg-[#10243C] font-mono text-xs text-[#55C8F2]">
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Topic</th>
                  <th className="px-4 py-3">Open Engineering Question</th>
                  <th className="px-4 py-3">Blocking Impact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#55C8F2]/12">
                {UNRESOLVED_QUESTIONS.map((uq) => (
                  <tr key={uq.code} className="hover:bg-[#10243C]/45">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-[#FF9933]">{uq.code}</td>
                    <td className="px-4 py-3 font-semibold text-white">{uq.topic}</td>
                    <td className="px-4 py-3 text-xs leading-relaxed text-[#B8C6D5]">{uq.question}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[#55C8F2]">{uq.blockingImpact}</td>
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
