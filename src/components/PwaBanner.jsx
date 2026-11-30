import React, { useState, useEffect } from 'react';
import { Download, WifiOff } from 'lucide-react';

export default function PwaBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [showInstall, setShowInstall] = useState(false);

  useEffect(() => {
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstall(true);
    };

    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setShowInstall(false);
    }
    setDeferredPrompt(null);
  };

  return (
    <>
      {isOffline && (
        <div className="bg-amber-600 text-white px-4 py-2 text-sm font-medium flex items-center justify-center gap-2 sticky top-0 z-50 shadow-md">
          <WifiOff size={18} />
          <span>Modo Offline: Estás navegando sin conexión a internet</span>
        </div>
      )}

      {showInstall && (
        <div className="bg-blue-600 text-white px-4 py-2 text-sm font-medium flex items-center justify-between sticky top-0 z-50 shadow-md">
          <div className="flex items-center gap-2">
            <Download size={18} />
            <span>Instala GestoPago en tu dispositivo para acceso rápido</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleInstallClick}
              className="bg-white text-blue-700 px-3 py-1 rounded-md text-xs font-semibold hover:bg-blue-50 transition"
            >
              Instalar
            </button>
            <button
              onClick={() => setShowInstall(false)}
              className="text-white hover:text-blue-200 text-xs px-2"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </>
  );
}
