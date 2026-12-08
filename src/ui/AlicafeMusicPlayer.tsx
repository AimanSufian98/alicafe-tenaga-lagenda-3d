import React, { useEffect, useState } from 'react';
import { Music2, ExternalLink, VolumeX, ChevronDown, ChevronUp } from 'lucide-react';
import { OFFICIAL_ALICAFE_YOUTUBE } from '../data/malaysiaZones';
import { useGameStore } from '../store/gameStore';
import { soundEngine } from '../game/audio/soundEngine';

/**
 * Shared Official Alicafé YouTube Soundtrack Player for BOTH 2D and 3D editions.
 * Uses youtube-nocookie.com with playsinline=1 for iPhone & Android mobile support.
 * When active, automatically silences the offline Synth-Gamelan loop so tracks never clash.
 */
export function AlicafeMusicPlayer() {
  const youtubeSongActive = useGameStore((s) => s.youtubeSongActive);
  const toggleYoutubeSong = useGameStore((s) => s.toggleYoutubeSong);
  const screen = useGameStore((s) => s.screen);
  const musicEnabled = useGameStore((s) => s.profile.settings.musicEnabled);

  const [expanded, setExpanded] = useState(false);

  // Prevent Synth-Gamelan from clashing while official YouTube song is playing
  useEffect(() => {
    if (youtubeSongActive) {
      soundEngine.stopMusic();
    } else if (screen === 'playing' && musicEnabled) {
      soundEngine.startMusic();
    }
  }, [youtubeSongActive, screen, musicEnabled]);

  if (!youtubeSongActive) return null;

  return (
    <div
      className={`fixed z-40 transition-all duration-200 ${
        screen === 'playing'
          ? 'right-2.5 bottom-24 sm:bottom-20 w-52 sm:w-64'
          : 'left-3 bottom-24 sm:left-5 sm:bottom-5 w-56 sm:w-68'
      }`}
    >
      <div className="glass-panel rounded-2xl overflow-hidden border-amber-400/50 shadow-2xl">
        {/* Compact Header Bar */}
        <div className="flex items-center justify-between gap-1.5 px-2.5 py-1.5 bg-black/55">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse shrink-0" />
            <Music2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="text-[10px] font-bold text-amber-200 truncate">
              Kuasa Kau, Kaw!
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setExpanded((e) => !e)}
              aria-label={expanded ? 'Kecilkan video' : 'Besarkan video'}
              className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 cursor-pointer"
            >
              {expanded ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
            </button>
            <a
              href={OFFICIAL_ALICAFE_YOUTUBE.watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Buka di YouTube"
              className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200"
            >
              <ExternalLink className="w-3 h-3" />
            </a>
            <button
              type="button"
              onClick={toggleYoutubeSong}
              aria-label="Tutup Lagu Alicafé"
              className="p-1 rounded-lg bg-red-500/25 hover:bg-red-500/40 text-red-200 cursor-pointer"
            >
              <VolumeX className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Keep iframe mounted continuously (compact 1px strip when collapsed so audio keeps playing on mobile!) */}
        <div className={expanded ? 'aspect-video w-full bg-black' : 'h-[42px] w-full bg-black overflow-hidden'}>
          <iframe
            title={OFFICIAL_ALICAFE_YOUTUBE.title}
            src={OFFICIAL_ALICAFE_YOUTUBE.embedUrl}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
}
