import React from 'react';
import {
  Heart,
  Pause,
  Play,
  Home,
  Settings,
  Zap,
  Shield,
  Magnet,
  Flame,
  Swords,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  SkipForward,
  Music2,
  MapPin,
} from 'lucide-react';
import { TUTORIAL_STEPS } from '../data/catalog';
import { getZoneById } from '../data/malaysiaZones';
import { useGameStore } from '../store/gameStore';
import { PACKSHOT_URLS } from '../game/assets/PackshotModels';
import { playerActions } from '../game/playerActions';

export function GameHud() {
  const screen = useGameStore((s) => s.screen);
  const gameMode = useGameStore((s) => s.gameMode);
  const activeZoneId = useGameStore((s) => s.activeZoneId);
  const youtubeSongActive = useGameStore((s) => s.youtubeSongActive);
  const toggleYoutubeSong = useGameStore((s) => s.toggleYoutubeSong);
  const hearts = useGameStore((s) => s.hearts);
  const maxHearts = useGameStore((s) => s.maxHearts);
  const distanceM = useGameStore((s) => s.distanceM);
  const score = useGameStore((s) => s.score);
  const runSachets = useGameStore((s) => s.runSachets);
  const kuasaCharge = useGameStore((s) => s.kuasaCharge);
  const awakeningLevel = useGameStore((s) => s.awakeningLevel);
  const legendModeTimer = useGameStore((s) => s.legendModeTimer);
  const magnetTimer = useGameStore((s) => s.magnetTimer);
  const shieldActive = useGameStore((s) => s.shieldActive);
  const sachetDouble = useGameStore((s) => s.sachetDouble);
  const tutorialStep = useGameStore((s) => s.tutorialStep);
  const boss = useGameStore((s) => s.boss);
  const callout = useGameStore((s) => s.callout);
  const equippedKuasa = useGameStore((s) => s.profile.equipped.kuasa);
  const liveFps = useGameStore((s) => s.liveFps);
  const showFpsCounter = useGameStore((s) => s.profile.settings.showFpsCounter);
  const activeZone = getZoneById(activeZoneId);

  const pauseRun = useGameStore((s) => s.pauseRun);
  const resumeRun = useGameStore((s) => s.resumeRun);
  const returnToTitle = useGameStore((s) => s.returnToTitle);
  const openModal = useGameStore((s) => s.openModal);
  const skipTutorial = useGameStore((s) => s.skipTutorial);

  const activeTutorial = tutorialStep > 0 ? TUTORIAL_STEPS[tutorialStep - 1] : null;
  const kuasaReady = kuasaCharge >= 100;
  const awakePercent = Math.round(awakeningLevel * 100);

  return (
    <div className="fixed inset-0 z-20 pointer-events-none flex flex-col justify-between">
      {/* ================================================================
       * TOP STACK: Compact Single-Row HUD + Strictly Below-HUD Banners
       * Zero overlap guaranteed on 390x844 mobile & 1280x720 desktop!
       * ================================================================ */}
      <div className="w-full px-2.5 sm:px-4 pt-2.5 sm:pt-3 space-y-2">
        {/* ROW 1: Main Top HUD Bar (guaranteed fit inside 390px even at 5-digit 2X scores!) */}
        <div className="pointer-events-auto flex items-center justify-between gap-1 sm:gap-2">
          {/* Left: Brand Badge + Hearts */}
          <div className="glass-hud rounded-2xl px-2 sm:px-2.5 py-1.5 flex items-center gap-1.5 shrink-0">
            <img
              src={PACKSHOT_URLS.logo}
              alt="Alicafé"
              className="h-5 sm:h-7 object-contain"
            />
            <div className="flex items-center gap-0.5" aria-label={`Nyawa ${hearts} dari ${maxHearts}`}>
              {Array.from({ length: maxHearts }).map((_, idx) => (
                <Heart
                  key={idx}
                  className={`w-3.5 h-3.5 sm:w-4.5 sm:h-4.5 transition-transform ${
                    idx < hearts
                      ? 'text-red-500 fill-red-500 scale-100'
                      : 'text-slate-600 scale-90'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Center: Distance & Score */}
          <div className="glass-hud rounded-2xl px-2.5 sm:px-4 py-1 flex items-center gap-2 sm:gap-5 min-w-0">
            <div className="text-center leading-tight shrink-0">
              <p className="text-[8px] sm:text-[9px] uppercase tracking-wider text-slate-400 font-bold">
                JARAK
              </p>
              <p className="font-display text-xs sm:text-base font-bold text-white">{distanceM}m</p>
            </div>
            <div className="h-5 w-px bg-white/15 shrink-0" />
            <div className="text-center leading-tight min-w-0">
              <p className="text-[8px] sm:text-[9px] uppercase tracking-wider text-amber-300 font-bold flex items-center justify-center gap-0.5">
                SKOR
                {legendModeTimer > 0 && (
                  <span className="px-1 rounded bg-amber-400 text-black text-[7px] sm:text-[8px] font-black">
                    2X
                  </span>
                )}
              </p>
              <p className="font-display text-xs sm:text-base font-bold text-amber-300 truncate">
                {score.toLocaleString()}
              </p>
            </div>
          </div>

          {/* Right: Run Sachets + Pause */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <div className="glass-hud rounded-2xl px-2 py-1.5 flex items-center gap-1">
              <img src={PACKSHOT_URLS.sachet} alt="Sachet" className="h-3 w-5 sm:h-3.5 sm:w-6 object-contain" />
              <span className="font-display text-xs sm:text-sm font-bold text-amber-300">
                {runSachets}
              </span>
            </div>
            <button
              id="btn-pause"
              onClick={pauseRun}
              aria-label="Jeda (P)"
              className="glass-hud w-8 h-8 sm:w-10 sm:h-10 rounded-2xl flex items-center justify-center text-white hover:text-amber-300 transition cursor-pointer shrink-0"
            >
              <Pause className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* ROW 2: Malaysian Location + Official Song Toggle + Awakening Meter + Live FPS */}
        <div className="pointer-events-auto flex items-center justify-between gap-1.5 max-w-2xl mx-auto">
          <div className="flex items-center gap-1 shrink-0">
            <div className="glass-hud rounded-full px-2 py-1 flex items-center gap-1">
              <MapPin className="w-3 h-3 text-amber-400 shrink-0" />
              <span className="text-[9px] font-bold text-amber-200 max-w-[78px] sm:max-w-[140px] truncate">
                {activeZone.shortName}
              </span>
              <span className="text-[8px] font-black px-1 rounded bg-white/10 text-slate-300 uppercase">
                {gameMode}
              </span>
            </div>
            <button
              id="btn-hud-song"
              onClick={toggleYoutubeSong}
              aria-label="Lagu Rasmi Alicafé (YouTube)"
              title="Lagu Rasmi Alicafé — Kuasa Kau, Kaw!"
              className={`h-6 px-2 rounded-full flex items-center gap-1 text-[9px] font-bold border transition cursor-pointer ${
                youtubeSongActive
                  ? 'bg-red-600/90 border-amber-300 text-white'
                  : 'glass-hud text-amber-200 hover:text-amber-300'
              }`}
            >
              <Music2 className="w-3 h-3" />
              <span className="hidden sm:inline">{youtubeSongActive ? 'ON' : 'LAGU'}</span>
            </button>
          </div>

          <div className="flex-1 glass-hud rounded-full px-2.5 py-1 flex items-center gap-1.5 min-w-0">
            <span className="text-[9px] font-bold uppercase tracking-wider text-purple-300 shrink-0 hidden sm:inline">
              {awakePercent >= 65 ? 'TENAGA EMAS' : 'KABUT LESU'}
            </span>
            <div className="flex-1 h-1.5 rounded-full bg-purple-950/90 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-200"
                style={{
                  width: `${awakePercent}%`,
                  background:
                    awakePercent >= 55
                      ? 'linear-gradient(90deg, #f59e0b, #fde047)'
                      : 'linear-gradient(90deg, #9333ea, #f59e0b)',
                }}
              />
            </div>
            <span className="text-[9px] font-bold text-amber-300 w-7 text-right">
              {awakePercent}%
            </span>
          </div>

          {/* Active status pills + Live FPS Monitor */}
          <div className="flex items-center gap-1 shrink-0">
            {showFpsCounter && (
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${
                  liveFps >= 45
                    ? 'bg-emerald-950/85 border-emerald-400/50 text-emerald-300'
                    : liveFps >= 30
                    ? 'bg-amber-950/85 border-amber-400/50 text-amber-300'
                    : 'bg-red-950/85 border-red-400/50 text-red-300'
                }`}
              >
                {liveFps} FPS
              </span>
            )}
            {legendModeTimer > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-amber-400 text-black text-[10px] font-black flex items-center gap-1 shadow">
                <Flame className="w-3 h-3" /> {Math.ceil(legendModeTimer)}s
              </span>
            )}
            {magnetTimer > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-yellow-300/90 text-black text-[10px] font-black flex items-center gap-1">
                <Magnet className="w-3 h-3" /> {Math.ceil(magnetTimer)}s
              </span>
            )}
            {shieldActive && (
              <span className="px-2 py-0.5 rounded-full bg-sky-400/90 text-black text-[10px] font-black flex items-center gap-0.5">
                <Shield className="w-3 h-3" />
              </span>
            )}
            {sachetDouble && (
              <span className="px-2 py-0.5 rounded-full bg-orange-500 text-white text-[10px] font-black">
                2xS
              </span>
            )}
          </div>
        </div>

        {/* ROW 3: BOSS HP BAR (Tok Lesu Encounter) — cleanly stacked below HUD */}
        {boss.active && (
          <div className="max-w-lg mx-auto glass-panel rounded-2xl px-3.5 py-2 border-purple-400/40">
            <div className="flex items-center justify-between mb-1">
              <span className="font-display text-xs font-bold text-purple-200 tracking-wider">
                BOSS: TOK LESU (BURNOUT PHANTOM)
              </span>
              <span className="font-display text-xs font-bold text-amber-300">
                {Math.round(boss.hp)}% HP
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-black/70 overflow-hidden border border-purple-500/40">
              <div
                className="h-full rounded-full transition-all duration-200"
                style={{
                  width: `${boss.hp}%`,
                  background: 'linear-gradient(90deg, #a855f7, #ec4899, #f59e0b)',
                }}
              />
            </div>
            {boss.dialog && (
              <p className="text-[11px] text-purple-200/95 italic mt-1 truncate">{boss.dialog}</p>
            )}
          </div>
        )}

        {/* ROW 4: 8-STEP INTERACTIVE TUTORIAL (LANGKAH 1/8) — Anchored cleanly BELOW HUD! */}
        {activeTutorial && !boss.active && (
          <div
            id="tutorial-banner"
            className="pointer-events-auto max-w-md mx-auto glass-panel rounded-2xl px-3.5 py-2.5 border-amber-400/45"
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="font-display text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-400 text-black">
                LANGKAH {activeTutorial.step}/8 • {activeTutorial.title}
              </span>
              <button
                id="btn-skip-tutorial"
                onClick={skipTutorial}
                className="text-[11px] font-semibold text-slate-300 hover:text-amber-300 flex items-center gap-1 cursor-pointer"
              >
                Langkau <SkipForward className="w-3 h-3" />
              </button>
            </div>
            <p className="text-xs font-semibold text-white">
              <span className="sm:hidden">{activeTutorial.mobileHint}</span>
              <span className="hidden sm:inline">{activeTutorial.desktopHint}</span>
            </p>
            <p className="text-[11px] text-amber-200/90 italic mt-0.5">
              {activeTutorial.rojakQuote}
            </p>
          </div>
        )}
      </div>

      {/* FLOATING ACTION CALLOUT (Center-upper, never overlaps top HUD or Remy) */}
      {callout && (
        <div
          key={callout.id}
          className="fixed left-1/2 top-[34%] z-30 pointer-events-none animate-callout text-center w-[90%] max-w-sm"
        >
          <div
            className={`inline-block rounded-2xl px-4 py-2 border shadow-2xl backdrop-blur-md ${
              callout.tone === 'crimson'
                ? 'bg-red-950/85 border-red-400/60 text-red-100'
                : callout.tone === 'purple'
                ? 'bg-purple-950/85 border-purple-400/60 text-purple-100'
                : callout.tone === 'emerald'
                ? 'bg-emerald-950/85 border-emerald-400/60 text-emerald-100'
                : 'bg-amber-950/85 border-amber-400/70 text-amber-100'
            }`}
          >
            <p className="font-display text-base sm:text-xl font-bold tracking-wide leading-tight">
              {callout.text}
            </p>
            {callout.subtext && (
              <p className="text-[11px] sm:text-xs opacity-90 mt-0.5">{callout.subtext}</p>
            )}
          </div>
        </div>
      )}

      {/* ================================================================
       * BOTTOM DOCK: KUASA Ultimate Bar + Mobile Touch Controls + Desktop Legend
       * ================================================================ */}
      <div className="w-full px-3 sm:px-5 pb-3 sm:pb-4 space-y-2">
        {/* Ergonomic Action Controls Row */}
        <div className="pointer-events-auto max-w-2xl mx-auto flex items-end justify-between gap-2">
          {/* Left Compact D-Pad on mobile for effortless thumb play alongside swipe */}
          <div className="flex items-center gap-1.5 sm:hidden">
            <button
              aria-label="Kiri"
              onClick={() => playerActions.moveLeft()}
              className="glass-hud w-11 h-11 rounded-2xl flex items-center justify-center text-white active:scale-90"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <div className="flex flex-col gap-1">
              <button
                aria-label="Lompat"
                onClick={() => playerActions.jump()}
                className="glass-hud w-10 h-9 rounded-xl flex items-center justify-center text-amber-300 active:scale-90"
              >
                <ChevronUp className="w-5 h-5" />
              </button>
              <button
                aria-label="Tunduk"
                onClick={() => playerActions.duck()}
                className="glass-hud w-10 h-9 rounded-xl flex items-center justify-center text-purple-300 active:scale-90"
              >
                <ChevronDown className="w-5 h-5" />
              </button>
            </div>
            <button
              aria-label="Kanan"
              onClick={() => playerActions.moveRight()}
              className="glass-hud w-11 h-11 rounded-2xl flex items-center justify-center text-white active:scale-90"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          {/* Center KUASA Energy Bar + Ultimate Trigger Button */}
          <div className="flex-1 max-w-sm mx-auto">
            <button
              id="btn-kuasa-ultimate"
              onClick={() => playerActions.kuasa()}
              disabled={!kuasaReady}
              className={`w-full rounded-2xl p-2 border transition cursor-pointer ${
                kuasaReady
                  ? 'btn-gold border-amber-200 animate-kuasa-ready'
                  : 'glass-hud border-white/15 cursor-default'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-display font-bold mb-1 px-1">
                <span className={`flex items-center gap-1 ${kuasaReady ? 'text-black' : 'text-amber-300'}`}>
                  <Zap className="w-3.5 h-3.5 fill-current" />
                  {kuasaReady
                    ? equippedKuasa === 'tin_gergasi'
                      ? 'LANCAR TIN GERGASI! (K)'
                      : 'TAMPARAN LAGENDA! (K)'
                    : 'KUASA LAGENDA'}
                </span>
                <span className={kuasaReady ? 'text-black font-black' : 'text-slate-300'}>
                  {Math.round(kuasaCharge)}%
                </span>
              </div>
              <div
                className={`h-2 w-full rounded-full overflow-hidden ${
                  kuasaReady ? 'bg-black/25' : 'bg-black/60'
                }`}
              >
                <div
                  className="h-full rounded-full transition-all duration-150"
                  style={{
                    width: `${kuasaCharge}%`,
                    background: kuasaReady
                      ? '#160c02'
                      : 'linear-gradient(90deg, #f59e0b, #fde047)',
                  }}
                />
              </div>
            </button>
          </div>

          {/* Right Punch Action Button (Mobile + Clickable Desktop) */}
          <button
            id="btn-punch"
            onClick={() => playerActions.punch(false)}
            className="btn-crimson w-14 h-14 sm:w-16 sm:h-14 rounded-2xl flex flex-col items-center justify-center font-display font-bold text-[10px] tracking-wider shrink-0 cursor-pointer"
          >
            <Swords className="w-5 h-5 mb-0.5" />
            <span>TUMBUK</span>
          </button>
        </div>

        {/* Desktop Compact Keybind Hint */}
        <div className="hidden sm:flex items-center justify-center gap-4 text-[11px] text-slate-300/80">
          <span><kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white font-bold">A/D</kbd> Lorong</span>
          <span><kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white font-bold">SPACE</kbd> Lompat</span>
          <span><kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white font-bold">S</kbd> Tunduk</span>
          <span><kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white font-bold">J</kbd> Tumbuk</span>
          <span><kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white font-bold">K</kbd> Kuasa</span>
          <span><kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white font-bold">P</kbd> Jeda</span>
        </div>
      </div>

      {/* PAUSE MODAL */}
      {screen === 'paused' && (
        <div className="fixed inset-0 z-40 pointer-events-auto flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="glass-panel w-full max-w-xs rounded-3xl p-6 text-center space-y-3">
            <img src={PACKSHOT_URLS.logo} alt="Alicafé" className="h-10 mx-auto object-contain" />
            <h2 className="font-display text-2xl font-bold text-white">LARIAN DIJEDA</h2>
            <p className="text-xs text-slate-300">
              Rehat sekejap, hirup kopi — jangan sampai Kabut Lesu menang!
            </p>
            <div className="pt-2 space-y-2.5">
              <button
                id="btn-resume-run"
                onClick={resumeRun}
                className="btn-gold w-full py-3 rounded-2xl font-display font-bold text-base flex items-center justify-center gap-2 cursor-pointer"
              >
                <Play className="w-5 h-5 fill-current" /> SAMBUNG LARI
              </button>
              <button
                onClick={() => openModal('settings')}
                className="w-full py-2.5 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Settings className="w-4 h-4 text-amber-300" /> TETAPAN
              </button>
              <button
                onClick={returnToTitle}
                className="w-full py-2.5 rounded-2xl bg-white/5 hover:bg-red-500/20 text-slate-300 hover:text-red-200 font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Home className="w-4 h-4" /> KELUAR KE MENU
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
