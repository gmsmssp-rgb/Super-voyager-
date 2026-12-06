/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  return (
    <>
      {isInstallable ? (
        <button
          onClick={install}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-cyan-500/20 hover:from-cyan-400 hover:to-blue-500 transition min-h-[44px] min-w-[44px]"
          title="Install Super Voyager App"
        >
          <Download className="w-4 h-4" />
          <span className="hidden sm:inline">Install App</span>
        </button>
      ) : (
        <button
          onClick={() => setShowGuide(true)}
          className="flex items-center gap-2 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-2 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/25 transition min-h-[44px] min-w-[44px]"
          title="Install App Instructions"
        >
          <Smartphone className="w-4 h-4" />
          <span>Install App</span>
        </button>
      )}

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-fadeIn">
          <div className="relative w-full max-w-md rounded-2xl border border-cyan-500/30 bg-[#0a1b30] p-6 text-white shadow-2xl">
            <button
              onClick={() => setShowGuide(false)}
              className="absolute top-4 right-4 rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white transition min-h-[44px] min-w-[44px] flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-4 mb-5">
              <img
                src="/apple-icon-180x180.png"
                alt="Super Voyager Mission Logo"
                className="w-16 h-16 rounded-2xl border-2 border-[#55C8F2]/40 shadow-xl shadow-[#55C8F2]/20 object-cover flex-shrink-0 bg-[#071525]"
              />
              <div>
                <h3 className="text-lg font-bold text-white font-display tracking-wide">Super Voyager</h3>
                <p className="text-xs text-[#55C8F2] font-mono">SV-001A · Interstellar Mission App</p>
                <div className="mt-1.5 flex items-center gap-2">
                  <span className="inline-flex items-center rounded bg-[#10243C] px-2 py-0.5 text-[10px] font-mono text-[#55C8F2] border border-[#55C8F2]/30">
                    Standalone PWA
                  </span>
                  <span className="text-[10px] text-gray-400">Offline Ready</span>
                </div>
              </div>
            </div>

            <div className="space-y-3 text-sm text-gray-300 bg-black/30 rounded-xl p-4 border border-white/5">
              {isIOS ? (
                <>
                  <p className="font-medium text-white mb-2">iOS Safari Instructions:</p>
                  <ol className="list-decimal list-inside space-y-2 text-xs text-gray-300">
                    <li className="flex items-center gap-2">
                      <span>1. Tap the</span>
                      <Share className="w-4 h-4 inline text-cyan-400" />
                      <span><strong>Share</strong> button in Safari toolbar.</span>
                    </li>
                    <li>2. Scroll down the sheet and tap <strong>"Add to Home Screen"</strong>.</li>
                    <li>3. Tap <strong>Add</strong> in the top right corner to install.</li>
                  </ol>
                </>
              ) : (
                <>
                  <p className="font-medium text-white mb-2">Android & Desktop Chrome/Edge:</p>
                  <ul className="list-disc list-inside space-y-2 text-xs text-gray-300">
                    <li>Tap your browser menu (three dots in top right).</li>
                    <li>Select <strong>"Install App"</strong> or <strong>"Add to Home Screen"</strong>.</li>
                    <li>Or click the install icon in your browser address bar.</li>
                  </ul>
                </>
              )}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowGuide(false)}
                className="w-full rounded-xl bg-cyan-500 py-3 text-sm font-bold text-slate-950 hover:bg-cyan-400 transition min-h-[44px]"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
