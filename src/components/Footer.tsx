import React from 'react';
import { ArrowUp, ExternalLink } from 'lucide-react';
import { MISSION_META, NAV_ITEMS, RESEARCH_DOCUMENTS } from '../data/missionData';
import type { PageId } from '../types/mission';

interface FooterProps {
  onNavigate: (page: PageId) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-[#55C8F2]/20 bg-[#050F1B] text-[#B8C6D5]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Identity & Status */}
          <div className="lg:col-span-5">
            <div className="font-display text-xl font-bold tracking-wider text-white">
              {MISSION_META.name}
            </div>
            <div className="mt-1 font-mono text-xs tracking-[0.14em] text-[#55C8F2]">
              {MISSION_META.tagline}
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#B8C6D5]">
              {MISSION_META.descriptor} Developed independently by {MISSION_META.author} at{' '}
              {MISSION_META.organisation} under baseline {MISSION_META.baselineCode} ({MISSION_META.proposalDate}).
            </p>
            <div className="mt-5 border border-[#FF9933]/35 bg-[#10243C]/70 p-4">
              <div className="font-mono text-[11px] uppercase tracking-widest text-[#FF9933]">
                Project Status · Independent Research Concept
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#B8C6D5]">
                No official approval, funding, collaboration, or endorsement from ISRO, NASA, or any government space agency is claimed or implied.
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="lg:col-span-4">
            <div className="font-mono text-xs uppercase tracking-widest text-white">
              Mission Sections
            </div>
            <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className="text-left text-[#B8C6D5] transition-colors hover:text-[#55C8F2]"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Documentation Direct Links */}
          <div className="lg:col-span-3">
            <div className="font-mono text-xs uppercase tracking-widest text-white">
              Source PDFs ({RESEARCH_DOCUMENTS.length})
            </div>
            <ul className="mt-4 space-y-2.5 text-xs">
              {RESEARCH_DOCUMENTS.slice(0, 4).map((doc) => (
                <li key={doc.id}>
                  {doc.pdfPath && (
                    <a
                      href={doc.pdfPath}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-start gap-1.5 text-[#B8C6D5] hover:text-[#55C8F2]"
                    >
                      <ExternalLink className="mt-0.5 h-3 w-3 shrink-0 text-[#55C8F2]" />
                      <span>{doc.title}</span>
                    </a>
                  )}
                </li>
              ))}
              <li className="pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('documentation')}
                  className="font-mono text-xs text-[#55C8F2] underline underline-offset-4 hover:text-white"
                >
                  Open Complete Documentation Centre →
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Mandatory Verbatim Disclaimer + Copyright */}
        <div className="mt-10 border-t border-[#55C8F2]/15 pt-6">
          <p className="text-xs leading-relaxed text-[#B8C6D5]">
            {MISSION_META.mandatoryFooterDisclaimer}
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="font-mono text-xs text-[#B8C6D5]/80">
              © 2026 {MISSION_META.author} · {MISSION_META.organisation} · Baseline {MISSION_META.baselineCode}
            </div>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 self-start border border-[#55C8F2]/30 bg-[#10243C] px-3 py-1.5 font-mono text-xs text-[#55C8F2] hover:bg-[#18344F]"
            >
              <ArrowUp className="h-3.5 w-3.5" />
              <span>Return to Top</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
