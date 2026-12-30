import React from 'react';
import { WifiOff, Database } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      id="offline-status-pill"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-500/90 hover:bg-amber-500 backdrop-blur-md px-3.5 py-2 text-xs font-semibold text-slate-950 shadow-2xl border border-amber-300 transition-all animate-bounce"
    >
      <WifiOff className="w-4 h-4 text-slate-950 shrink-0" />
      <div className="flex items-center gap-1.5">
        <span>Offline Mode</span>
        <span className="text-[10px] bg-slate-950/10 px-1.5 py-0.5 rounded font-mono flex items-center gap-1">
          <Database className="w-3 h-3" /> Cached Data Active
        </span>
      </div>
    </div>
  );
};
