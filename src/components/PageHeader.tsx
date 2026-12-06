import React from 'react';
import { ChevronRight } from 'lucide-react';
import type { PageId } from '../types/mission';

interface PageHeaderProps {
  sectionCode: string;
  title: string;
  subtitle: string;
  breadcrumbLabel: string;
  onNavigate: (page: PageId) => void;
  metadataLine?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  sectionCode,
  title,
  subtitle,
  breadcrumbLabel,
  onNavigate,
  metadataLine,
}) => {
  return (
    <section className="border-b border-[#55C8F2]/20 bg-[#10243C]/65 blueprint-grid">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-2 font-mono text-xs text-[#B8C6D5]">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="hover:text-[#55C8F2] transition-colors"
          >
            SUPER VOYAGER
          </button>
          <ChevronRight className="h-3.5 w-3.5 text-[#55C8F2]/60" />
          <span className="text-[#55C8F2]">{breadcrumbLabel}</span>
        </nav>

        <div className="flex flex-col gap-3">
          <div className="font-mono text-xs uppercase tracking-[0.18em] text-[#FF9933]">
            {sectionCode}
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            {title}
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-[#B8C6D5] sm:text-lg">
            {subtitle}
          </p>
          {metadataLine && (
            <div className="mt-2 font-mono text-xs text-[#55C8F2]/90">
              {metadataLine}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
