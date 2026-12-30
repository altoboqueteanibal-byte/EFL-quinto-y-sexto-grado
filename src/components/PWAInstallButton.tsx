import React, { useState } from 'react';
import { Download, Smartphone, Share2, PlusSquare, X, CheckCircle2 } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [showDesktopGuide, setShowDesktopGuide] = useState(false);

  // If already running as an installed PWA, hide the button
  if (isInstalled) {
    return (
      <span
        className="hidden sm:inline-flex items-center gap-1 px-2 2xl:px-3 py-1.5 rounded-xl bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 text-xs font-semibold shrink-0 whitespace-nowrap"
        title="App instalada (modo offline disponible)"
      >
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        <span className="hidden 2xl:inline">Installed App</span>
      </span>
    );
  }

  // Chromium / Android / Desktop standard install flow
  if (isInstallable) {
    return (
      <button
        id="pwa-install-btn"
        onClick={install}
        className="flex items-center gap-1.5 px-2.5 xl:px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white text-xs font-bold shadow-md shadow-cyan-900/30 transition-all border border-cyan-400/30 hover:scale-[1.02] active:scale-[0.98] shrink-0 whitespace-nowrap"
        title="Install MEDUCA Lesson Planner on your home screen or desktop for offline access"
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span className="hidden xl:inline">Install App</span>
      </button>
    );
  }

  // iOS Safari flow (WebKit does not support beforeinstallprompt)
  if (isIOS) {
    return (
      <>
        <button
          id="pwa-install-ios-btn"
          onClick={() => setShowIOSGuide(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all"
          title="Install on iPhone or iPad"
        >
          <Smartphone className="w-3.5 h-3.5 text-cyan-400" />
          <span>Install on iOS</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="w-full max-w-sm rounded-2xl bg-slate-900 border border-slate-700 p-6 shadow-2xl text-slate-100 space-y-4 font-sans">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-cyan-950 border border-cyan-500/30 text-cyan-400">
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-100">Install on iPhone / iPad</h3>
                    <p className="text-[11px] text-slate-400">Add to Home Screen for offline use</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs text-slate-300">
                <div className="flex items-start gap-3 p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
                  <div className="p-1.5 rounded-lg bg-blue-900/40 text-blue-400 font-bold text-xs mt-0.5">
                    1
                  </div>
                  <div className="space-y-0.5">
                    <p className="font-semibold text-slate-200">Tap the Share icon</p>
                    <p className="text-[11px] text-slate-400 flex items-center gap-1">
                      Located at the bottom of Safari (<Share2 className="w-3 h-3 text-blue-400 inline" />)
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
                  <div className="p-1.5 rounded-lg bg-indigo-900/40 text-indigo-400 font-bold text-xs mt-0.5">
                    2
                  </div>
                  <div className="space-y-0.5">
                    <p className="font-semibold text-slate-200">Select "Add to Home Screen"</p>
                    <p className="text-[11px] text-slate-400 flex items-center gap-1">
                      Scroll down in the share sheet (<PlusSquare className="w-3 h-3 text-indigo-400 inline" />)
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
                  <div className="p-1.5 rounded-lg bg-emerald-900/40 text-emerald-400 font-bold text-xs mt-0.5">
                    3
                  </div>
                  <div className="space-y-0.5">
                    <p className="font-semibold text-slate-200">Tap "Add"</p>
                    <p className="text-[11px] text-slate-400">Launch directly from your home screen anytime without wifi!</p>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  // Fallback when browser is desktop Chrome/Edge or before the event has triggered
  return (
    <>
      <button
        id="pwa-install-guide-btn"
        onClick={() => setShowDesktopGuide(true)}
        className="flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-300 hover:text-slate-100 text-xs font-semibold border border-slate-700/60 transition-all shrink-0 whitespace-nowrap"
        title="PWA Install Guide"
      >
        <Download className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
        <span className="hidden xl:inline">Install App</span>
      </button>

      {showDesktopGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="w-full max-w-sm rounded-2xl bg-slate-900 border border-slate-700 p-6 shadow-2xl text-slate-100 space-y-4 font-sans">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-cyan-950 border border-cyan-500/30 text-cyan-400">
                  <Download className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-100">Install Progressive Web App</h3>
                  <p className="text-[11px] text-slate-400">Full offline lesson planning on any device</p>
                </div>
              </div>
              <button
                onClick={() => setShowDesktopGuide(false)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs text-slate-300">
              <p className="text-slate-300 leading-relaxed">
                This application is PWA-enabled with automated offline caching for all curriculum, lesson plans, templates, and interactive tools.
              </p>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5">
                <p className="font-semibold text-cyan-300">How to install:</p>
                <ul className="list-disc pl-4 space-y-1 text-slate-400 text-[11px]">
                  <li><strong>Chrome / Edge (Desktop):</strong> Click the install icon (<Download className="w-3 h-3 inline text-cyan-400" />) in the browser address bar, or menu → <em>Install MEDUCA Lesson Planner</em>.</li>
                  <li><strong>Android:</strong> Tap the browser menu (⋮) → <em>Install app</em> or <em>Add to Home screen</em>.</li>
                  <li><strong>iPhone / iPad:</strong> Tap Safari Share (<Share2 className="w-3 h-3 inline text-blue-400" />) → <em>Add to Home Screen</em>.</li>
                </ul>
              </div>
            </div>

            <button
              onClick={() => setShowDesktopGuide(false)}
              className="w-full py-2 px-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-all shadow-md shadow-cyan-900/30"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
};
