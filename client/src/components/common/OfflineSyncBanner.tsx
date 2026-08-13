import React, { useState, useEffect } from 'react';
import { getOfflineQueue, clearAllOfflineQueue } from '../../services/offlineStorage';
import { Wifi, WifiOff, RefreshCw, CheckCircle2 } from 'lucide-react';

export const OfflineSyncBanner: React.FC = () => {
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [pendingCount, setPendingCount] = useState<number>(0);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncedSuccess, setSyncedSuccess] = useState<boolean>(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      triggerSync();
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial check for offline queued items
    setPendingCount(getOfflineQueue().length);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const triggerSync = async () => {
    const queue = getOfflineQueue();
    if (queue.length === 0) return;

    setIsSyncing(true);
    // Simulate background sync flush
    setTimeout(() => {
      clearAllOfflineQueue();
      setPendingCount(0);
      setIsSyncing(false);
      setSyncedSuccess(true);
      setTimeout(() => setSyncedSuccess(false), 4000);
    }, 1500);
  };

  if (isOnline && pendingCount === 0 && !syncedSuccess) return null;

  return (
    <div
      className={`w-full py-2 px-4 text-xs font-medium flex items-center justify-between transition-all ${
        !isOnline
          ? 'bg-amber-950/90 text-amber-200 border-b border-amber-800'
          : syncedSuccess
          ? 'bg-emerald-950/90 text-emerald-200 border-b border-emerald-800'
          : 'bg-teal-950/90 text-teal-200 border-b border-teal-800'
      }`}
    >
      <div className="flex items-center gap-2 max-w-5xl mx-auto w-full justify-between">
        <div className="flex items-center gap-2">
          {!isOnline ? (
            <>
              <WifiOff className="w-4 h-4 text-amber-400 animate-pulse" />
              <span>
                <strong>Offline Mode Active:</strong> Rural low-connectivity mode enabled. Symptoms & appointments saved locally.
              </span>
            </>
          ) : syncedSuccess ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span><strong>Connectivity Restored:</strong> All offline records successfully synced with central server!</span>
            </>
          ) : (
            <>
              <Wifi className="w-4 h-4 text-teal-400" />
              <span><strong>{pendingCount} item(s) pending sync</strong></span>
            </>
          )}
        </div>

        {isOnline && pendingCount > 0 && (
          <button
            onClick={triggerSync}
            disabled={isSyncing}
            className="flex items-center gap-1 px-3 py-1 bg-teal-800 hover:bg-teal-700 text-teal-100 rounded-lg text-xs font-semibold transition"
          >
            <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Sync Now'}</span>
          </button>
        )}
      </div>
    </div>
  );
};
