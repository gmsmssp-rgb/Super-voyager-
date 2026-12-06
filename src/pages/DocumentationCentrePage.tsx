import React, { useMemo, useState } from 'react';
import { BookOpen, Download, ExternalLink, FileText, Search } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { RESEARCH_DOCUMENTS, VERIFIED_REFERENCES } from '../data/missionData';
import type { PageId } from '../types/mission';

interface DocumentationCentrePageProps {
  onNavigate: (page: PageId) => void;
}

type CategoryFilter = 'ALL' | 'Mission Documents' | 'Engineering Documents' | 'Programme Documents';

export const DocumentationCentrePage: React.FC<DocumentationCentrePageProps> = ({ onNavigate }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('ALL');

  const filteredDocs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return RESEARCH_DOCUMENTS.filter((doc) => {
      const matchesCat = categoryFilter === 'ALL' || doc.category === categoryFilter;
      const matchesText =
        !q ||
        doc.title.toLowerCase().includes(q) ||
        doc.summary.toLowerCase().includes(q) ||
        doc.docCode.toLowerCase().includes(q);
      return matchesCat && matchesText;
    });
  }, [searchQuery, categoryFilter]);

  const filteredRefs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return VERIFIED_REFERENCES;
    return VERIFIED_REFERENCES.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.citationKey.toLowerCase().includes(q) ||
        r.source.toLowerCase().includes(q) ||
        r.relevance.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  return (
    <div>
      <PageHeader
        sectionCode="SECTION 11 · DOCUMENTATION CENTRE"
        title="Source Proposal Archive & Scientific References"
        subtitle="Direct access to the six verified research PDFs forming the SUPER VOYAGER corpus, paired with primary external heliophysics and deep-space references."
        breadcrumbLabel="Documentation Centre"
        onNavigate={onNavigate}
        metadataLine="6 Verified PDF Files Available for View / Download · Categorised Mission, Engineering & Programme Library"
      />

      <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        {/* Search & Category Controls */}
        <section className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 max-w-lg">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#55C8F2]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search documents, codes (SV-001A), or literature references..."
                className="w-full border border-[#55C8F2]/30 bg-[#071525] py-2.5 pl-10 pr-4 text-sm text-white placeholder-[#B8C6D5]/50 focus:border-[#55C8F2] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                ['ALL', 'Mission Documents', 'Engineering Documents', 'Programme Documents'] as CategoryFilter[]
              ).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`border px-3 py-2 font-mono text-xs transition-colors ${
                    categoryFilter === cat
                      ? 'border-[#55C8F2] bg-[#55C8F2]/15 text-white'
                      : 'border-[#55C8F2]/20 bg-[#071525] text-[#B8C6D5] hover:text-white'
                  }`}
                >
                  {cat === 'ALL' ? 'All Documents (6)' : cat}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Downloadable Source Documents */}
        <section>
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#FF9933]">
            <FileText className="h-4 w-4" />
            <span>Primary Research Documents</span>
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            Verified Source PDFs ({filteredDocs.length})
          </h2>

          {filteredDocs.length === 0 ? (
            <div className="mt-6 border border-[#55C8F2]/20 bg-[#0A1B2E] p-8 text-center text-sm text-[#B8C6D5]">
              No documents match your current search filter. Clear the search bar to view all six source PDFs.
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
              {filteredDocs.map((doc) => (
                <article
                  key={doc.id}
                  className="flex flex-col justify-between border border-[#55C8F2]/25 bg-[#0A1B2E] p-6"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                      <span className="text-[#55C8F2]">{doc.docCode}</span>
                      <span className="text-[#FF9933]">{doc.category}</span>
                    </div>
                    <h3 className="mt-2 font-display text-xl font-bold text-white">{doc.title}</h3>
                    <div className="mt-1 font-mono text-[11px] text-[#B8C6D5]">
                      Date: {doc.date} · Length: {doc.pageCount}
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#B8C6D5]">{doc.summary}</p>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#55C8F2]/15 pt-4">
                    {doc.pdfPath ? (
                      <>
                        <a
                          href={doc.pdfPath}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 border border-[#55C8F2] bg-[#55C8F2]/15 px-4 py-2 font-mono text-xs font-semibold text-[#55C8F2] transition-colors hover:bg-[#55C8F2] hover:text-[#071525]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>Open PDF</span>
                        </a>
                        <a
                          href={doc.pdfPath}
                          download={doc.fileName || undefined}
                          className="inline-flex items-center gap-2 border border-[#55C8F2]/30 bg-[#10243C] px-4 py-2 font-mono text-xs text-white transition-colors hover:border-[#55C8F2]"
                        >
                          <Download className="h-3.5 w-3.5 text-[#55C8F2]" />
                          <span>Download</span>
                        </a>
                      </>
                    ) : (
                      <span className="font-mono text-xs text-[#FF9933]">
                        Consolidated inside primary proposal PDF (no separate file)
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Verified External & Internal References */}
        <section className="border border-[#55C8F2]/25 bg-[#0A1B2E] p-6">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#55C8F2]">
            <BookOpen className="h-4 w-4" />
            <span>Literature & Programme Citations</span>
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold text-white">
            Verified Technical & Scientific References ({filteredRefs.length})
          </h2>

          <div className="mt-5 divide-y divide-[#55C8F2]/15">
            {filteredRefs.map((ref) => (
              <div key={ref.id} className="py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#FF9933]">{ref.citationKey}</span>
                  <span className="font-mono text-xs text-[#55C8F2]">{ref.year}</span>
                </div>
                <div className="mt-1 font-display text-base font-bold text-white">{ref.title}</div>
                <div className="mt-0.5 font-mono text-xs text-[#B8C6D5]">{ref.source}</div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#B8C6D5]">
                  <strong className="text-white">Role in Proposal:</strong> {ref.relevance}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
