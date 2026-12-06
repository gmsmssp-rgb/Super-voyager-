import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Compass, Menu, X } from 'lucide-react';
import { NAV_ITEMS } from '../data/missionData';
import type { PageId } from '../types/mission';
import { PWAInstallButton } from './PWAInstallButton';

interface NavbarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
}

const DROPDOWN_GROUPS: Array<{
  id: 'mission' | 'systems' | 'programme' | 'reference';
  label: string;
}> = [
  { id: 'mission', label: 'Mission' },
  { id: 'systems', label: 'Systems & Science' },
  { id: 'programme', label: 'Programme & Risk' },
  { id: 'reference', label: 'Archives' },
];

export const Navbar: React.FC<NavbarProps> = ({ activePage, onNavigate }) => {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSelect = (pageId: PageId) => {
    onNavigate(pageId);
    setOpenDropdown(null);
    setMobileOpen(false);
  };

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-50 border-b border-[#55C8F2]/18 bg-[#071525]/92 backdrop-blur-md"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Identity */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="group flex items-center gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#55C8F2]"
        >
          <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded border border-[#55C8F2]/40 bg-[#071525] shadow-sm flex-shrink-0">
            <img
              src="/apple-icon-180x180.png"
              alt="Super Voyager Logo"
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <div className="font-display text-base font-bold tracking-wider text-white group-hover:text-[#55C8F2] transition-colors">
              SUPER VOYAGER
            </div>
            <div className="font-mono text-[10px] tracking-[0.14em] text-[#B8C6D5]">
              SV-001A · CONCEPT PORTAL
            </div>
          </div>
        </button>

        {/* Zone 2: Desktop Structured Dropdown Navigation */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
          {DROPDOWN_GROUPS.map((group) => {
            const items = NAV_ITEMS.filter((item) => item.group === group.id);
            const isGroupActive = items.some((item) => item.id === activePage);
            const isOpen = openDropdown === group.id;

            return (
              <div key={group.id} className="relative">
                <button
                  type="button"
                  onClick={() => setOpenDropdown(isOpen ? null : group.id)}
                  aria-expanded={isOpen}
                  className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium transition-colors ${
                    isGroupActive
                      ? 'text-[#55C8F2]'
                      : 'text-[#B8C6D5] hover:text-white'
                  }`}
                >
                  <span>{group.label}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-180 text-[#55C8F2]' : ''}`}
                  />
                </button>

                {isOpen && (
                  <div className="absolute left-0 top-full mt-1 max-h-[75vh] w-80 overflow-y-auto border border-[#55C8F2]/25 bg-[#071525] shadow-2xl">
                    <div className="border-b border-[#55C8F2]/15 bg-[#10243C] px-4 py-2 font-mono text-[11px] uppercase tracking-widest text-[#55C8F2]">
                      {group.label}
                    </div>
                    <div className="divide-y divide-[#55C8F2]/10">
                      {items.map((item) => {
                        const active = activePage === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleSelect(item.id)}
                            className={`w-full px-4 py-3 text-left transition-colors ${
                              active
                                ? 'bg-[#18344F] text-white'
                                : 'hover:bg-[#10243C] text-[#B8C6D5]'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className={`text-sm font-semibold ${active ? 'text-[#55C8F2]' : 'text-white'}`}>
                                {item.label}
                              </span>
                              {active && (
                                <span className="font-mono text-[10px] uppercase tracking-wider text-[#FF9933]">
                                  Active
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 text-xs leading-relaxed text-[#B8C6D5]">
                              {item.summary}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Zone 3: Prominent Primary Action + 3D Explorer + Mobile Trigger */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleSelect('explorer')}
            className={`hidden sm:inline-flex items-center gap-1.5 border px-3 py-2 font-display text-xs font-semibold uppercase tracking-wider transition-colors ${
              activePage === 'explorer'
                ? 'border-[#FF9933] bg-[#FF9933] text-[#071525]'
                : 'border-[#FF9933]/60 bg-[#FF9933]/12 text-[#FF9933] hover:bg-[#FF9933] hover:text-[#071525]'
            }`}
          >
            <span>3D Explorer</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelect(activePage === 'architecture' ? 'documentation' : 'architecture')}
            className="hidden sm:inline-flex items-center gap-2 border border-[#55C8F2] bg-[#55C8F2]/12 px-4 py-2 font-display text-xs font-semibold uppercase tracking-wider text-[#55C8F2] transition-colors hover:bg-[#55C8F2] hover:text-[#071525]"
          >
            <Compass className="h-3.5 w-3.5" />
            <span>Explore Mission</span>
          </button>

          <PWAInstallButton />

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex lg:hidden items-center justify-center border border-[#55C8F2]/30 bg-[#10243C] p-2 text-[#B8C6D5] hover:text-white"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Accessible Collapsible Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden max-h-[82vh] overflow-y-auto border-t border-[#55C8F2]/20 bg-[#071525] px-4 py-4">
          <div className="mb-4 flex items-center justify-between border-b border-[#55C8F2]/15 pb-3">
            <span className="font-mono text-xs uppercase tracking-widest text-[#B8C6D5]">
              {NAV_ITEMS.length} Mission Sections
            </span>
            <button
              type="button"
              onClick={() => handleSelect('explorer')}
              className="border border-[#FF9933] bg-[#FF9933]/15 px-3 py-1.5 font-display text-xs font-semibold uppercase tracking-wider text-[#FF9933]"
            >
              3D Explorer
            </button>
          </div>
          <div className="space-y-4">
            {DROPDOWN_GROUPS.map((group) => (
              <div key={group.id}>
                <div className="mb-1.5 font-mono text-[11px] uppercase tracking-widest text-[#FF9933]">
                  {group.label}
                </div>
                <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                  {NAV_ITEMS.filter((item) => item.group === group.id).map((item) => {
                    const active = activePage === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelect(item.id)}
                        className={`border px-3 py-2 text-left text-sm transition-colors ${
                          active
                            ? 'border-[#55C8F2] bg-[#18344F] font-semibold text-white'
                            : 'border-[#55C8F2]/15 bg-[#10243C]/60 text-[#B8C6D5] hover:text-white'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};
