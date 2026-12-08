import React, { useEffect, useState } from 'react';
import { Music2, ExternalLink, VolumeX, Youtube } from 'lucide-react';
import { OFFICIAL_ALICAFE_YOUTUBE } from '../data/malaysiaZones';
import { useGameStore } from '../store/gameStore';
import { soundEngine } from '../game/audio/soundEngine';

/**
 * Shared Alicafé Soundtrack Player for BOTH 2D & 3D editions.
 * Plays the energetic built-in Malaysian "Kuasa Kau, Kaw!" Synth-Gamelan Anthem immediately
 * (works 100% reliably on iPhone/Android & offline PWA) + offers 1-tap Official YouTube TVC launch
 * or optional inline YouTube embed for `Alicafe // Kuasa Kau, Kaw! (Starring Remy Ishak)`.
 */
export function AlicafeMusicPlayer() {
  const youtubeSongActive = useGameStore((s) => s.youtubeSongActive);
  const toggleYoutubeSong = useGameStore((s) => s.toggleYoutubeSong);
  const screen = useGameStore((s) => s.screen);
  const [showEmbed, setShowEmbed] = useState(false);

  useEffect(() => {
    if (youtubeSongActive && !showEmbed) {
      soundEngine.unlock();
      soundEngine.setAwakeningLevel(0.95);
      soundEngine.startMusic();
    } else if (showEmbed) {
      soundEngine.stopMusic();
    } else if (!youtubeSongActive && screen !== 'playing') {
      soundEngine.stopMusic();
    }
  }, [youtubeSongActive, showEmbed, screen]);

  if (!youtubeSongActive) return null;

  return (
    <div
      className={`fixed z-40 transition-all duration-200 ${
        screen === 'playing'
          ? 'right-2.5 bottom-24 sm:bottom-20 w-56 sm:w-64'
          : 'right-3 top-16 sm:right-5 sm:top-20 w-60 sm:w-68'
      }`}
    >
      <div className="glass-panel rounded-2xl overflow-hidden border-amber-400/50 shadow-2xl">
        {/* Compact Header Bar */}
        <div className="flex items-center justify-between gap-1.5 px-2.5 py-2 bg-black/60">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse shrink-0" />
            <Music2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <div className="min-w-0 leading-tight">
              <p className="text-[10px] font-bold text-amber-200 truncate">
                Kuasa Kau, Kaw!
              </p>
              <p className="text-[9px] text-slate-400 truncate">
                {showEmbed ? 'YouTube Embed' : 'Remix Gamelan • Aktif'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setShowEmbed((v) => !v)}
              title="Tukar Pemain YouTube"
              className={`p-1 rounded-lg text-[9px] font-bold cursor-pointer ${
                showEmbed ? 'bg-red-600 text-white' : 'bg-white/10 hover:bg-white/20 text-slate-200'
              }`}
            >
              <Youtube className="w-3.5 h-3.5" />
            </button>
            <a
              href={OFFICIAL_ALICAFE_YOUTUBE.watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Tonton Video Rasmi Alicafé di YouTube"
              className="p-1 rounded-lg bg-red-600/85 hover:bg-red-500 text-white"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={() => {
                setShowEmbed(false);
                toggleYoutubeSong();
              }}
              aria-label="Tutup Lagu Alicafé"
              className="p-1 rounded-lg bg-white/10 hover:bg-red-500/40 text-slate-200 cursor-pointer"
            >
              <VolumeX className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Optional YouTube Embed (toggled on demand) OR clean direct YouTube CTA */}
        {showEmbed ? (
          <div className="aspect-video w-full bg-black">
            <iframe
              title={OFFICIAL_ALICAFE_YOUTUBE.title}
              src={OFFICIAL_ALICAFE_YOUTUBE.embedUrl}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : (
          <div className="px-2.5 py-1.5 bg-gradient-to-r from-amber-500/15 to-red-600/15 flex items-center justify-between gap-2">
            <span className="text-[9px] text-amber-100/90 font-medium truncate">
              TVC Rasmi Datuk Remy Ishak
            </span>
            <a
              href={OFFICIAL_ALICAFE_YOUTUBE.watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[9px] font-bold text-amber-300 hover:underline shrink-0"
            >
              Buka YouTube →
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
