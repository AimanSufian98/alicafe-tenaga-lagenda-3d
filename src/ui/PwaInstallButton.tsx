import React, { useEffect, useState } from 'react';
import { Download, Smartphone, Share, PlusSquare, X } from 'lucide-react';
import { isIosSafari } from '../utils/assetUrl';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function PwaInstallButton() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      Boolean((navigator as unknown as { standalone?: boolean }).standalone);
    setIsStandalone(standalone);
    setIos(isIosSafari());

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Hide once already launched as an installed phone app!
  if (isStandalone) return null;

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setDeferredPrompt(null);
      }
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        id="btn-install-pwa"
        onClick={handleInstallClick}
        className="glass-hud rounded-full px-3 py-1.5 flex items-center gap-1.5 text-[11px] font-bold text-amber-300 border-amber-400/40 hover:border-amber-300 transition cursor-pointer mx-auto"
      >
        <Smartphone className="w-3.5 h-3.5" />
        <span>PASANG APP DI TELEFON</span>
        <Download className="w-3 h-3" />
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 pointer-events-auto flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-sm rounded-3xl p-5 space-y-3.5 text-left">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-amber-300 flex items-center gap-2">
                <Smartphone className="w-4 h-4" /> PASANG SEBAGAI APP
              </h3>
              <button
                onClick={() => setShowGuide(false)}
                className="p-1.5 rounded-xl bg-white/10 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {ios ? (
              <div className="space-y-2.5 text-xs text-slate-200 leading-relaxed">
                <p>Untuk iPhone / iPad (Safari):</p>
                <div className="rounded-xl bg-white/5 border border-white/10 p-3 flex items-center gap-2.5">
                  <Share className="w-5 h-5 text-sky-400 shrink-0" />
                  <span>
                    1. Ketik ikon <strong className="text-white">Share (Kongsi)</strong> di bahagian bawah Safari.
                  </span>
                </div>
                <div className="rounded-xl bg-white/5 border border-white/10 p-3 flex items-center gap-2.5">
                  <PlusSquare className="w-5 h-5 text-amber-400 shrink-0" />
                  <span>
                    2. Pilih <strong className="text-white">Add to Home Screen</strong> &amp; ketik <strong className="text-amber-300">Add</strong>.
                  </span>
                </div>
              </div>
            ) : (
              <div className="space-y-2.5 text-xs text-slate-200 leading-relaxed">
                <p>Untuk Android (Chrome) / Pelayar Telefon:</p>
                <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                  1. Ketik menu <strong className="text-white">⋮ (Tiga Titik)</strong> di sudut kanan atas Chrome.
                </div>
                <div className="rounded-xl bg-white/5 border border-white/10 p-3">
                  2. Pilih <strong className="text-amber-300">Install App / Add to Home Screen</strong> — siap sebagai app penuh tanpa muat turun Play Store!
                </div>
              </div>
            )}

            <button
              onClick={() => setShowGuide(false)}
              className="btn-gold w-full py-2.5 rounded-xl font-display font-bold text-sm cursor-pointer"
            >
              FAHAM!
            </button>
          </div>
        </div>
      )}
    </>
  );
}
