/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Bot, Compass, FlaskConical, Home, Rocket } from 'lucide-react';
import type { PageId } from '../types/mission';

interface MobileBottomNavProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  onOpenQuanta?: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activePage,
  onNavigate,
  onOpenQuanta,
}) => {
  const tabs = [
    { id: 'home' as PageId, label: 'Home', icon: Home },
    { id: 'explorer' as PageId, label: 'Explore', icon: Compass },
    { id: 'phenomena' as PageId, label: 'Labs', icon: FlaskConical },
    { id: 'journey' as PageId, label: 'Mission', icon: Rocket },
  ];

  return (
    <nav aria-label="Mobile Navigation" className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#040e1a]/95 backdrop-blur-xl border-t border-cyan-500/20 px-4 py-2 shadow-2xl pb-[env(safe-area-inset-bottom,12px)]">
      <div className="flex items-center justify-around">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activePage === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onNavigate(tab.id)}
              className={`flex flex-col items-center justify-center p-2 rounded-xl transition min-h-[44px] min-w-[44px] ${
                isActive
                  ? 'text-cyan-400 bg-cyan-500/15 border border-cyan-500/30'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <Icon className="w-5 h-5 mb-1" />
              <span className="text-[10px] font-semibold tracking-wide">{tab.label}</span>
            </button>
          );
        })}

        {/* Quanta AI Assistant Tab */}
        <button
          onClick={onOpenQuanta}
          className="flex flex-col items-center justify-center p-2 rounded-xl text-cyan-300 bg-gradient-to-tr from-cyan-600/30 to-blue-600/30 border border-cyan-400/40 hover:bg-cyan-500/30 transition min-h-[44px] min-w-[44px]"
          title="Open Quanta AI Assistant"
        >
          <Bot className="w-5 h-5 mb-1 text-cyan-300 animate-pulse" />
          <span className="text-[10px] font-bold tracking-wide text-cyan-300">Quanta</span>
        </button>
      </div>
    </nav>
  );
};
