import React, { useState } from 'react';
import {
  Play,
  ShoppingBag,
  Trophy,
  Settings,
  BookOpen,
  Zap,
  Shield,
  Magnet,
  Heart,
  Flame,
  RotateCcw,
  Sparkles,
  X,
  Music2,
  MapPin,
  Box,
  Layers,
} from 'lucide-react';
import { MALAYSIAN_STATES, POWERUP_ITEMS, PowerUpId, STORY_BEATS } from '../data/catalog';
import { getZoneById, MALAYSIA_ZONES } from '../data/malaysiaZones';
import { useGameStore } from '../store/gameStore';
import { PACKSHOT_URLS } from '../game/assets/PackshotModels';
import { HAS_REMY_KV, REMY_KV_URL } from '../utils/optionalKv';
import { PwaInstallButton } from './PwaInstallButton';

const POWERUP_ICONS: Record<PowerUpId, React.ReactNode> = {
  nyawa_plus: <Heart className="w-3.5 h-3.5" />,
  perisai: <Shield className="w-3.5 h-3.5" />,
  mula_laju: <Flame className="w-3.5 h-3.5" />,
  magnet: <Magnet className="w-3.5 h-3.5" />,
  sachet_x2: <Sparkles className="w-3.5 h-3.5" />,
  kuasa_penuh: <Zap className="w-3.5 h-3.5" />,
  bangkit: <RotateCcw className="w-3.5 h-3.5" />,
};

export function TitleScreen() {
  const profile = useGameStore((s) => s.profile);
  const gameMode = useGameStore((s) => s.gameMode);
  const selectedZoneId = useGameStore((s) => s.selectedZoneId);
  const youtubeSongActive = useGameStore((s) => s.youtubeSongActive);
  const selectedPowerUps = useGameStore((s) => s.selectedPowerUps);

  const setGameMode = useGameStore((s) => s.setGameMode);
  const setSelectedZone = useGameStore((s) => s.setSelectedZone);
  const toggleYoutubeSong = useGameStore((s) => s.toggleYoutubeSong);
  const startRun = useGameStore((s) => s.startRun);
  const openModal = useGameStore((s) => s.openModal);
  const togglePreRunPowerUp = useGameStore((s) => s.togglePreRunPowerUp);
  const [showStory, setShowStory] = useState(false);

  const playerState = MALAYSIAN_STATES.find((s) => s.code === profile.stateCode) || MALAYSIAN_STATES[0];
  const currentZone = getZoneById(selectedZoneId);
  const ownedPowerUps = POWERUP_ITEMS.filter(
    (item) => (profile.consumables[item.id as PowerUpId] || 0) > 0
  );

  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between p-3 sm:p-5">
      {/* TOP STACK: Bar + Hero Title + 3D/2D Mode Switcher */}
      <div className="space-y-2">
        <header className="pointer-events-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="glass-hud rounded-2xl px-2.5 py-1.5 flex items-center gap-2">
              <img
                src={PACKSHOT_URLS.logo}
                alt="Alicafé"
                className="h-7 sm:h-9 object-contain shrink-0"
              />
              <div className="hidden sm:block leading-tight pr-1">
                <p className="font-display text-xs font-bold text-amber-300 tracking-wider">
                  TENAGA LAGENDA {gameMode.toUpperCase()}
                </p>
                <p className="text-[10px] text-slate-300">
                  {gameMode === '3d' ? 'Neo-Malaysia 3D' : 'Komik Neo-Batik 2D'}
                </p>
              </div>
            </div>

            <button
              onClick={() => openModal('leaderboard')}
              className="glass-hud rounded-2xl px-2.5 py-1.5 flex items-center gap-1.5 hover:border-amber-400/50 transition cursor-pointer min-w-0"
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: playerState.color }}
              />
              <div className="text-left min-w-0">
                <p className="text-xs font-bold text-white truncate max-w-[85px] sm:max-w-[150px]">
                  {profile.displayName}
                </p>
                <p className="text-[10px] text-amber-300/90 font-semibold leading-none">
                  {playerState.shortName}
                </p>
              </div>
            </button>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Official Alicafé YouTube Song Toggle */}
            <button
              id="btn-youtube-song"
              onClick={toggleYoutubeSong}
              aria-label="Mainkan Lagu Rasmi Alicafé (YouTube)"
              title="Lagu Rasmi Alicafé — Kuasa Kau, Kaw! (YouTube)"
              className={`rounded-2xl px-2.5 h-10 flex items-center gap-1.5 text-[11px] font-bold border transition cursor-pointer ${
                youtubeSongActive
                  ? 'bg-red-600/90 border-amber-300 text-white shadow-[0_0_14px_rgba(239,68,68,0.45)]'
                  : 'glass-hud text-amber-200 hover:border-amber-400/50'
              }`}
            >
              <Music2 className="w-4 h-4 shrink-0" />
              <span className="hidden md:inline">
                {youtubeSongActive ? 'LAGU ON' : 'LAGU ALICAFÉ'}
              </span>
            </button>

            {/* Sachet Wallet */}
            <button
              onClick={() => openModal('store')}
              className="glass-hud rounded-2xl px-2.5 h-10 flex items-center gap-1.5 hover:border-amber-400/50 transition cursor-pointer"
            >
              <img
                src={PACKSHOT_URLS.sachet}
                alt="Sachet"
                className="h-3.5 w-7 object-contain"
              />
              <span className="font-display font-bold text-xs sm:text-sm text-amber-300">
                {profile.sachetBalance.toLocaleString()}
              </span>
            </button>

            <button
              id="btn-open-settings"
              onClick={() => openModal('settings')}
              aria-label="Tetapan"
              className="glass-hud w-10 h-10 rounded-2xl flex items-center justify-center text-slate-200 hover:text-amber-300 hover:border-amber-400/50 transition cursor-pointer"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* HERO TITLE LOCKUP + 3D / 2D KOMIK EDITION SWITCHER */}
        <div className="text-center pointer-events-none">
          <div className="pointer-events-auto inline-flex items-center p-1 rounded-full glass-hud border-amber-400/35 mb-1.5 gap-1">
            <button
              id="btn-mode-3d"
              onClick={() => setGameMode('3d')}
              className={`px-3 py-1 rounded-full font-display text-[11px] font-bold flex items-center gap-1 transition cursor-pointer ${
                gameMode === '3d'
                  ? 'bg-amber-400 text-black shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Box className="w-3.5 h-3.5" /> MOD 3D
            </button>
            <button
              id="btn-mode-2d"
              onClick={() => setGameMode('2d')}
              className={`px-3 py-1 rounded-full font-display text-[11px] font-bold flex items-center gap-1 transition cursor-pointer ${
                gameMode === '2d'
                  ? 'bg-amber-400 text-black shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" /> MOD 2D KOMIK (60 FPS)
            </button>
          </div>

          <h1 className="font-display text-2xl sm:text-4xl font-bold text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.9)] tracking-wide leading-tight">
            TENAGA <span className="text-amber-400">LAGENDA</span>{' '}
            <span className="text-amber-200">{gameMode === '3d' ? '3D' : '2D'}</span>
          </h1>
          <p className="text-[11px] sm:text-xs text-amber-100/90 drop-shadow mt-0.5 inline-flex items-center justify-center gap-1 max-w-[92vw] truncate">
            <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="truncate">
              {currentZone.name} • <strong className="text-amber-300">#KuasaKauKaw</strong>
            </span>
          </p>
          <div className="pointer-events-auto mt-1.5">
            <PwaInstallButton />
          </div>

          {/* Official Datuk Remy Ishak KV campaign poster card (Desktop right side — zero overlap with center stage) */}
          {HAS_REMY_KV && (
            <div className="hidden lg:block fixed right-5 top-1/2 -translate-y-1/2 w-48 xl:w-56 pointer-events-none">
              <div className="rounded-2xl overflow-hidden border-2 border-amber-400/55 shadow-[0_18px_42px_rgba(0,0,0,0.65)] bg-black/70">
                <img
                  src={REMY_KV_URL}
                  alt="Datuk Remy Ishak — Alicafé Kuasa Kau Kaw"
                  className="w-full h-auto block object-cover"
                />
                <div className="px-2.5 py-1.5 bg-gradient-to-r from-[#190b2e] via-[#2b1510] to-[#190b2e] text-center border-t border-amber-400/35">
                  <p className="font-display text-[10px] font-bold tracking-wider text-amber-300">
                    DUTA ALICAFÉ • #KUASAKAUKAW
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* BOTTOM DOCK: Authentic Malaysian Location Selector + Pre-Run Power-Ups + Main CTA */}
      <div className="pointer-events-auto w-full max-w-xl mx-auto space-y-2">
        {/* Authentic Malaysian Locations Picker (Applies to BOTH 2D & 3D!) */}
        <div className="glass-hud rounded-2xl px-2.5 py-1.5">
          <div className="flex items-center justify-between mb-1 px-0.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1">
              <MapPin className="w-3 h-3" /> Lokasi Malaysia (4 Zon)
            </span>
            <span className="text-[10px] text-slate-400 truncate max-w-[160px]">
              {currentZone.landmarkName}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1">
            {MALAYSIA_ZONES.map((z) => {
              const active = selectedZoneId === z.id;
              return (
                <button
                  key={z.id}
                  onClick={() => setSelectedZone(z.id)}
                  className={`py-1.5 px-1 rounded-xl text-[10px] font-bold truncate border transition cursor-pointer ${
                    active
                      ? 'bg-amber-400 text-black border-amber-200 shadow'
                      : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                  }`}
                >
                  {z.shortName}
                </button>
              );
            })}
          </div>
        </div>
        {/* Best Record Strip */}
        {profile.bestScore > 0 && (
          <div className="flex items-center justify-center gap-3 text-[11px] font-semibold text-amber-200/95 bg-black/45 backdrop-blur-sm rounded-full py-1 px-3 w-fit mx-auto border border-white/10">
            <span>REKOD SKOR: {profile.bestScore.toLocaleString()}</span>
            <span className="opacity-40">•</span>
            <span>JARAK TERBAIK: {profile.bestDistanceM}m</span>
          </div>
        )}

        {/* Pre-Run Single-Run Power-Up Selector */}
        {ownedPowerUps.length > 0 && (
          <div className="glass-hud rounded-2xl px-3 py-2">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                Aktifkan Power-Up Larian Ini
              </span>
              <span className="text-[10px] text-slate-400">
                {selectedPowerUps.length} dipilih
              </span>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 custom-scroll">
              {ownedPowerUps.map((item) => {
                const pid = item.id as PowerUpId;
                const qty = profile.consumables[pid] || 0;
                const active = selectedPowerUps.includes(pid);
                return (
                  <button
                    key={item.id}
                    onClick={() => togglePreRunPowerUp(pid)}
                    className={`shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      active
                        ? 'bg-amber-500 text-black border-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.45)]'
                        : 'bg-white/5 text-slate-200 border-white/15 hover:bg-white/10'
                    }`}
                  >
                    {POWERUP_ICONS[pid]}
                    <span>{item.name}</span>
                    <span className={`text-[10px] ${active ? 'text-black/80' : 'text-amber-300'}`}>
                      x{qty}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Primary Play Button */}
        <button
          id="btn-start-run"
          onClick={startRun}
          className="btn-gold w-full py-3.5 sm:py-4 rounded-2xl font-display font-bold text-lg sm:text-xl tracking-wider flex items-center justify-center gap-2.5 cursor-pointer"
        >
          <Play className="w-6 h-6 fill-current" />
          MULA LARI!
        </button>

        {/* Bottom Nav Pills */}
        <div className="grid grid-cols-3 gap-2">
          <button
            id="btn-open-store"
            onClick={() => openModal('store')}
            className="glass-hud py-2.5 px-2.5 rounded-2xl flex items-center justify-center gap-1.5 text-xs sm:text-sm font-bold text-white hover:border-amber-400/60 transition cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 text-amber-400 shrink-0" />
            <span>KEDAI</span>
          </button>

          <button
            id="btn-open-leaderboard"
            onClick={() => openModal('leaderboard')}
            className="glass-hud py-2.5 px-2.5 rounded-2xl flex items-center justify-center gap-1.5 text-xs sm:text-sm font-bold text-white hover:border-amber-400/60 transition cursor-pointer"
          >
            <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="sm:hidden">NEGERI</span>
            <span className="hidden sm:inline">PERANG NEGERI</span>
          </button>

          <button
            id="btn-open-story"
            onClick={() => setShowStory(true)}
            className="glass-hud py-2.5 px-2.5 rounded-2xl flex items-center justify-center gap-1.5 text-xs sm:text-sm font-bold text-white hover:border-amber-400/60 transition cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-purple-300 shrink-0" />
            <span>CERITA</span>
          </button>
        </div>
      </div>

      {/* Story Modal Overlay (includes Official Remy KV Poster for Mobile & Desktop!) */}
      {showStory && (
        <div className="fixed inset-0 z-50 pointer-events-auto flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-md max-h-[88dvh] overflow-y-auto custom-scroll rounded-3xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-amber-300">
                SUMPAHAN LESU 2.0
              </h2>
              <button
                onClick={() => setShowStory(false)}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {HAS_REMY_KV && (
              <div className="rounded-2xl overflow-hidden border border-amber-400/40 max-h-56">
                <img
                  src={REMY_KV_URL}
                  alt="Alicafé Kuasa Kau Kaw Key Visual"
                  className="w-full h-56 object-cover object-[50%_20%]"
                />
              </div>
            )}
            {STORY_BEATS.map((beat) => (
              <div key={beat.speaker} className="rounded-2xl bg-black/45 border border-white/10 p-3">
                <p className="font-display text-xs font-bold mb-0.5" style={{ color: beat.color }}>
                  {beat.speaker} • <span className="text-slate-400 font-normal">{beat.role}</span>
                </p>
                <p className="text-xs text-slate-200 italic">{beat.line}</p>
              </div>
            ))}
            <button
              onClick={() => setShowStory(false)}
              className="btn-gold w-full py-2.5 rounded-xl font-display font-bold text-sm cursor-pointer"
            >
              FAHAM! JOM BANGKIT!
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
