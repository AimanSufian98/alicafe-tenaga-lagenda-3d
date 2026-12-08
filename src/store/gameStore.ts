import { create } from 'zustand';
import {
  ALL_STORE_ITEMS,
  AuraId,
  HatId,
  KuasaId,
  OutfitId,
  PetId,
  PowerUpId,
} from '../data/catalog';
import {
  backendService,
  GameSettings,
  PlayerProfile,
} from '../services/backendService';
import { soundEngine } from '../game/audio/soundEngine';
import { resetRuntimeState, runtimeState, spawnShockwave } from '../game/runtimeState';
import {
  GameMode,
  getActiveZoneForDistance,
  getZoneById,
  MalaysiaZoneId,
} from '../data/malaysiaZones';

export type ScreenMode = 'age_gate' | 'onboarding' | 'title' | 'playing' | 'paused' | 'gameover';
export type ModalType = 'none' | 'store' | 'leaderboard' | 'settings';

export interface CalloutBanner {
  id: number;
  text: string;
  subtext?: string;
  tone: 'gold' | 'crimson' | 'purple' | 'emerald';
}

export interface BossHudState {
  active: boolean;
  hp: number;
  maxHp: number;
  dialog: string;
}

export interface LastRunSummary {
  distanceM: number;
  score: number;
  sachetsCollected: number;
  npcsWoken: number;
  bossesDefeated: number;
  isNewBestScore: boolean;
  isNewBestDistance: boolean;
  snapshotDataUrl: string | null;
}

interface GameStoreState {
  profile: PlayerProfile;
  screen: ScreenMode;
  activeModal: ModalType;
  selectedPowerUps: PowerUpId[];

  // Shared 2D/3D Edition, Authentic Malaysian Locations & Official Alicafé YouTube Soundtrack
  gameMode: GameMode;
  selectedZoneId: MalaysiaZoneId;
  activeZoneId: MalaysiaZoneId;
  youtubeSongActive: boolean;

  // Live Run HUD state
  hearts: number;
  maxHearts: number;
  distanceM: number;
  score: number;
  runSachets: number;
  npcsWoken: number;
  bossesDefeated: number;
  kuasaCharge: number; // 0..100
  awakeningLevel: number; // 0..1
  legendModeTimer: number; // seconds remaining
  magnetTimer: number; // seconds remaining
  speedStartTimer: number; // seconds remaining
  shieldActive: boolean;
  sachetDouble: boolean;
  bangkitAvailable: boolean;
  tutorialStep: number; // 0 = inactive/done, 1..8 = active step
  boss: BossHudState;
  callout: CalloutBanner | null;
  lastRun: LastRunSummary | null;
  liveFps: number;

  // Actions — Mode, Location & Audio
  setGameMode: (mode: GameMode) => void;
  setSelectedZone: (zoneId: MalaysiaZoneId) => void;
  toggleYoutubeSong: () => void;

  // Actions — Onboarding & Navigation
  confirmAge18: () => void;
  completeOnboarding: (displayName: string, stateCode: string) => void;
  updateProfileIdentity: (displayName: string, stateCode: string) => void;
  openModal: (modal: ModalType) => void;
  closeModal: () => void;
  togglePreRunPowerUp: (id: PowerUpId) => void;

  // Actions — Store & Settings
  buyStoreItem: (itemId: string) => { ok: boolean; message: string };
  equipStoreItem: (itemId: string) => void;
  unequipAccessory: (slot: 'hat' | 'pet' | 'aura') => void;
  updateSettings: (patch: Partial<GameSettings>) => void;
  resetAllData: () => void;
  replayTutorial: () => void;

  // Actions — Gameplay Flow
  startRun: () => void;
  pauseRun: () => void;
  resumeRun: () => void;
  returnToTitle: () => void;
  skipTutorial: () => void;
  advanceTutorialIfStep: (expectedStep: number) => void;
  pushCallout: (text: string, subtext?: string, tone?: CalloutBanner['tone']) => void;

  // Actions — Gameplay Events
  syncHudTick: (distanceM: number, score: number, awakeningLevel: number, dt: number) => void;
  collectSachet: () => void;
  collectPack18: () => void;
  collectCan250: () => void;
  wakeNpc: () => void;
  takeDamage: (sourceLabel?: string) => void;
  startBossEncounter: () => void;
  damageBoss: (percentDamage: number, reasonText: string) => void;
  triggerKuasaUltimate: () => boolean;
  finishRun: (snapshotDataUrl?: string | null) => void;
  setSnapshotDataUrl: (url: string) => void;
}

function getInitialGameMode(): GameMode {
  if (typeof window !== 'undefined') {
    const param = new URLSearchParams(window.location.search).get('mode');
    if (param === '2d' || param === '3d') return param;
    try {
      const saved = localStorage.getItem('alicafe_game_mode_v1');
      if (saved === '2d' || saved === '3d') return saved;
    } catch {
      // ignore
    }
  }
  return '3d';
}

const initialProfile = backendService.loadProfile();
soundEngine.configure(initialProfile.settings.sfxEnabled, initialProfile.settings.musicEnabled);

function determineInitialScreen(p: PlayerProfile): ScreenMode {
  if (!p.isAgeVerified) return 'age_gate';
  if (!p.hasCompletedOnboarding) return 'onboarding';
  return 'title';
}

let calloutCounter = 1;

export const useGameStore = create<GameStoreState>((set, get) => ({
  profile: initialProfile,
  screen: determineInitialScreen(initialProfile),
  activeModal: 'none',
  selectedPowerUps: [],

  gameMode: getInitialGameMode(),
  selectedZoneId: 'klcc_kg_baru',
  activeZoneId: 'klcc_kg_baru',
  youtubeSongActive: false,

  hearts: 3,
  maxHearts: 3,
  distanceM: 0,
  score: 0,
  runSachets: 0,
  npcsWoken: 0,
  bossesDefeated: 0,
  kuasaCharge: 0,
  awakeningLevel: 0.06,
  legendModeTimer: 0,
  magnetTimer: 0,
  speedStartTimer: 0,
  shieldActive: false,
  sachetDouble: false,
  bangkitAvailable: false,
  tutorialStep: 0,
  boss: { active: false, hp: 100, maxHp: 100, dialog: '' },
  callout: null,
  lastRun: null,
  liveFps: 60,

  setGameMode: (mode) => {
    soundEngine.unlock();
    soundEngine.playUiClick();
    try {
      localStorage.setItem('alicafe_game_mode_v1', mode);
    } catch {
      // ignore
    }
    set({ gameMode: mode });
  },

  setSelectedZone: (zoneId) => {
    soundEngine.unlock();
    soundEngine.playUiClick();
    set({ selectedZoneId: zoneId, activeZoneId: zoneId });
  },

  toggleYoutubeSong: () => {
    soundEngine.unlock();
    soundEngine.playUiClick();
    const next = !get().youtubeSongActive;
    if (next) {
      soundEngine.stopMusic();
    }
    set({ youtubeSongActive: next });
  },

  confirmAge18: () => {
    soundEngine.unlock();
    soundEngine.playUiClick();
    const next: PlayerProfile = { ...get().profile, isAgeVerified: true };
    backendService.saveProfile(next);
    set({
      profile: next,
      screen: next.hasCompletedOnboarding ? 'title' : 'onboarding',
    });
  },

  completeOnboarding: (displayName, stateCode) => {
    soundEngine.unlock();
    soundEngine.playUiClick();
    const cleaned = displayName.trim().slice(0, 20) || 'Wira Alicafé';
    const next: PlayerProfile = {
      ...get().profile,
      displayName: cleaned,
      stateCode,
      hasCompletedOnboarding: true,
    };
    backendService.saveProfile(next);
    set({ profile: next, screen: 'title' });
  },

  updateProfileIdentity: (displayName, stateCode) => {
    const cleaned = displayName.trim().slice(0, 20) || 'Wira Alicafé';
    const next: PlayerProfile = {
      ...get().profile,
      displayName: cleaned,
      stateCode,
    };
    backendService.saveProfile(next);
    set({ profile: next });
  },

  openModal: (modal) => {
    soundEngine.unlock();
    soundEngine.playUiClick();
    set({ activeModal: modal });
  },

  closeModal: () => {
    soundEngine.playUiClick();
    set({ activeModal: 'none' });
  },

  togglePreRunPowerUp: (id) => {
    soundEngine.playUiClick();
    const { profile, selectedPowerUps } = get();
    if ((profile.consumables[id] || 0) <= 0) return;
    if (selectedPowerUps.includes(id)) {
      set({ selectedPowerUps: selectedPowerUps.filter((p) => p !== id) });
    } else {
      set({ selectedPowerUps: [...selectedPowerUps, id] });
    }
  },

  buyStoreItem: (itemId) => {
    soundEngine.playUiClick();
    const result = backendService.purchaseItem(get().profile, itemId);
    if (result.ok) {
      soundEngine.playPack18();
      set({ profile: result.profile });
    }
    return { ok: result.ok, message: result.message };
  },

  equipStoreItem: (itemId) => {
    soundEngine.playUiClick();
    const item = ALL_STORE_ITEMS.find((i) => i.id === itemId);
    const { profile } = get();
    if (!item || !profile.ownedItems.includes(itemId)) return;

    const equipped = { ...profile.equipped };
    if (item.category === 'OUTFIT') equipped.outfit = itemId as OutfitId;
    else if (item.category === 'TOPI') equipped.hat = itemId as HatId;
    else if (item.category === 'PENEMAN') equipped.pet = itemId as PetId;
    else if (item.category === 'AURA') equipped.aura = itemId as AuraId;
    else if (item.category === 'KUASA') equipped.kuasa = itemId as KuasaId;

    const next: PlayerProfile = { ...profile, equipped };
    backendService.saveProfile(next);
    set({ profile: next });
  },

  unequipAccessory: (slot) => {
    soundEngine.playUiClick();
    const { profile } = get();
    const next: PlayerProfile = {
      ...profile,
      equipped: { ...profile.equipped, [slot]: null },
    };
    backendService.saveProfile(next);
    set({ profile: next });
  },

  updateSettings: (patch) => {
    const { profile } = get();
    const nextSettings = { ...profile.settings, ...patch };
    const next: PlayerProfile = { ...profile, settings: nextSettings };
    backendService.saveProfile(next);
    soundEngine.configure(nextSettings.sfxEnabled, nextSettings.musicEnabled);
    if (get().screen === 'playing' && nextSettings.musicEnabled) {
      soundEngine.startMusic();
    }
    set({ profile: next });
  },

  resetAllData: () => {
    soundEngine.stopMusic();
    const fresh = backendService.resetProfile();
    soundEngine.configure(fresh.settings.sfxEnabled, fresh.settings.musicEnabled);
    set({
      profile: fresh,
      screen: 'age_gate',
      activeModal: 'none',
      selectedPowerUps: [],
      lastRun: null,
    });
  },

  replayTutorial: () => {
    const next: PlayerProfile = { ...get().profile, hasCompletedTutorial: false };
    backendService.saveProfile(next);
    set({ profile: next, activeModal: 'none' });
    get().startRun();
  },

  startRun: () => {
    soundEngine.unlock();
    soundEngine.playUiClick();

    const { profile, selectedPowerUps } = get();
    const nextConsumables = { ...profile.consumables };
    const activeSet = new Set<PowerUpId>();

    selectedPowerUps.forEach((pid) => {
      if ((nextConsumables[pid] || 0) > 0) {
        nextConsumables[pid] -= 1;
        activeSet.add(pid);
      }
    });

    const nextProfile: PlayerProfile = { ...profile, consumables: nextConsumables };
    backendService.saveProfile(nextProfile);

    const hasNyawaPlus = activeSet.has('nyawa_plus');
    const hasPerisai = activeSet.has('perisai');
    const hasMulaLaju = activeSet.has('mula_laju');
    const hasMagnet = activeSet.has('magnet');
    const hasSachetX2 = activeSet.has('sachet_x2');
    const hasKuasaPenuh = activeSet.has('kuasa_penuh');
    const hasBangkit = activeSet.has('bangkit');

    resetRuntimeState(hasMulaLaju);
    soundEngine.setAwakeningLevel(hasMulaLaju ? 0.45 : 0.06);
    if (nextProfile.settings.musicEnabled && !get().youtubeSongActive) {
      soundEngine.startMusic();
    }

    const startZone = getZoneById(get().selectedZoneId);

    set({
      profile: nextProfile,
      selectedPowerUps: [],
      screen: 'playing',
      activeModal: 'none',
      activeZoneId: startZone.id,
      hearts: hasNyawaPlus ? 4 : 3,
      maxHearts: hasNyawaPlus ? 4 : 3,
      distanceM: 0,
      score: 0,
      runSachets: 0,
      npcsWoken: 0,
      bossesDefeated: 0,
      kuasaCharge: hasKuasaPenuh ? 100 : 18,
      awakeningLevel: hasMulaLaju ? 0.45 : 0.06,
      legendModeTimer: 0,
      magnetTimer: hasMagnet ? 20 : 0,
      speedStartTimer: hasMulaLaju ? 5.5 : 0,
      shieldActive: hasPerisai,
      sachetDouble: hasSachetX2,
      bangkitAvailable: hasBangkit,
      tutorialStep: nextProfile.hasCompletedTutorial ? 0 : 1,
      boss: { active: false, hp: 100, maxHp: 100, dialog: '' },
      lastRun: null,
    });

    get().pushCallout(
      'BANGUN! BANGUN! BANGUN!',
      `${startZone.name} (${startZone.stateLabel}) — #KuasaKauKaw`,
      'gold'
    );
  },

  pauseRun: () => {
    if (get().screen !== 'playing') return;
    soundEngine.stopMusic();
    set({ screen: 'paused' });
  },

  resumeRun: () => {
    if (get().screen !== 'paused') return;
    if (get().profile.settings.musicEnabled && !get().youtubeSongActive) soundEngine.startMusic();
    set({ screen: 'playing' });
  },

  returnToTitle: () => {
    soundEngine.stopMusic();
    resetRuntimeState(false);
    set({
      screen: 'title',
      activeModal: 'none',
      activeZoneId: get().selectedZoneId,
      boss: { active: false, hp: 100, maxHp: 100, dialog: '' },
    });
  },

  skipTutorial: () => {
    const next: PlayerProfile = { ...get().profile, hasCompletedTutorial: true };
    backendService.saveProfile(next);
    set({ profile: next, tutorialStep: 0 });
  },

  advanceTutorialIfStep: (expectedStep) => {
    const { tutorialStep, profile } = get();
    if (tutorialStep !== expectedStep) return;
    if (tutorialStep >= 8) {
      const next: PlayerProfile = { ...profile, hasCompletedTutorial: true };
      backendService.saveProfile(next);
      set({ profile: next, tutorialStep: 0 });
      get().pushCallout('TUTORIAL SELESAI!', 'Anda sedia lawan Tok Lesu!', 'emerald');
    } else {
      const nextStep = tutorialStep + 1;
      // Grant full KUASA charge on Step 8 so the player can immediately test Kuasa Lagenda!
      set({
        tutorialStep: nextStep,
        kuasaCharge: nextStep === 8 ? 100 : get().kuasaCharge,
      });
    }
  },

  pushCallout: (text, subtext, tone = 'gold') => {
    set({ callout: { id: calloutCounter++, text, subtext, tone } });
  },

  syncHudTick: (distanceM, score, awakeningLevel, dt) => {
    const st = get();
    const nextLegend = Math.max(0, st.legendModeTimer - dt);
    const nextMagnet = Math.max(0, st.magnetTimer - dt);
    const nextSpeedStart = Math.max(0, st.speedStartTimer - dt);
    soundEngine.setAwakeningLevel(awakeningLevel);

    const nextZone = getActiveZoneForDistance(st.selectedZoneId, distanceM);
    const zoneChanged = nextZone.id !== st.activeZoneId;

    set({
      distanceM: Math.floor(distanceM),
      score: Math.floor(score),
      awakeningLevel,
      legendModeTimer: nextLegend,
      magnetTimer: nextMagnet,
      speedStartTimer: nextSpeedStart,
      liveFps: runtimeState.currentFps,
      activeZoneId: nextZone.id,
    });

    if (zoneChanged) {
      spawnShockwave(runtimeState.playerX, 0, 28, nextZone.accentHex);
      st.pushCallout(
        `LOKASI MALAYSIA: ${nextZone.name.toUpperCase()}`,
        `${nextZone.stateLabel} • ${nextZone.landmarkName}`,
        'gold'
      );
    }
  },

  collectSachet: () => {
    soundEngine.playSachet();
    const st = get();
    const mult = (st.sachetDouble ? 2 : 1) * (st.legendModeTimer > 0 ? 2 : 1);
    const gained = 1 * (st.sachetDouble ? 2 : 1);
    const scoreGain = 25 * mult;
    runtimeState.scoreFloat += scoreGain;
    runtimeState.awakeningLevel = Math.min(1, runtimeState.awakeningLevel + 0.025);

    set({
      runSachets: st.runSachets + gained,
      score: Math.floor(runtimeState.scoreFloat),
      kuasaCharge: Math.min(100, st.kuasaCharge + 6),
    });
    st.advanceTutorialIfStep(5);
  },

  collectPack18: () => {
    soundEngine.playPack18();
    const st = get();
    runtimeState.scoreFloat += 250 * (st.legendModeTimer > 0 ? 2 : 1);
    runtimeState.awakeningLevel = Math.min(1, runtimeState.awakeningLevel + 0.22);
    spawnShockwave(runtimeState.playerX, 0, 22, '#fbbf24');

    set({
      hearts: st.maxHearts,
      magnetTimer: Math.max(st.magnetTimer, 12),
      kuasaCharge: Math.min(100, st.kuasaCharge + 24),
      score: Math.floor(runtimeState.scoreFloat),
    });
    st.pushCallout('PEK 18s ALICAFÉ!', 'Nyawa Penuh + Magnet Vortex 360°!', 'gold');
    st.advanceTutorialIfStep(7);
  },

  collectCan250: () => {
    soundEngine.playCanCrack(false);
    const st = get();
    runtimeState.canCrackSlowMoTimer = 0.42;
    runtimeState.scoreFloat += 400;
    runtimeState.awakeningLevel = 1;
    if (st.profile.settings.screenShake) {
      runtimeState.shakeIntensity = Math.max(runtimeState.shakeIntensity, 0.32);
    }
    spawnShockwave(runtimeState.playerX, 0, 32, '#f59e0b');

    set({
      legendModeTimer: 10,
      kuasaCharge: Math.min(100, st.kuasaCharge + 35),
      score: Math.floor(runtimeState.scoreFloat),
      awakeningLevel: 1,
    });
    st.pushCallout('PSSSHHH!! LEGEND MODE!', '10 Saat Aura Emas Kebal + Skor 2x!', 'gold');
    st.advanceTutorialIfStep(7);
  },

  wakeNpc: () => {
    soundEngine.playWakeNpc();
    const st = get();
    const mult = st.legendModeTimer > 0 ? 2 : 1;
    runtimeState.scoreFloat += 120 * mult;
    runtimeState.awakeningLevel = Math.min(1, runtimeState.awakeningLevel + 0.14);
    spawnShockwave(runtimeState.playerX, -2, 18, '#fcd34d');

    set({
      npcsWoken: st.npcsWoken + 1,
      kuasaCharge: Math.min(100, st.kuasaCharge + 14),
      score: Math.floor(runtimeState.scoreFloat),
    });
    st.advanceTutorialIfStep(6);
  },

  takeDamage: (sourceLabel) => {
    const st = get();
    if (
      st.screen !== 'playing' ||
      runtimeState.invulnTimer > 0 ||
      st.legendModeTimer > 0 ||
      st.speedStartTimer > 0
    ) {
      return;
    }

    if (st.shieldActive) {
      soundEngine.playWakeNpc();
      runtimeState.invulnTimer = 1.3;
      spawnShockwave(runtimeState.playerX, 0, 12, '#38bdf8');
      set({ shieldActive: false });
      st.pushCallout('PERISAI MENAHAN!', 'Teruskan larian, Remy!', 'emerald');
      return;
    }

    soundEngine.playHit();
    runtimeState.invulnTimer = 1.45;
    runtimeState.awakeningLevel = Math.max(0.05, runtimeState.awakeningLevel - 0.18);
    if (st.profile.settings.screenShake) {
      runtimeState.shakeIntensity = Math.max(runtimeState.shakeIntensity, 0.45);
    }

    const nextHearts = st.hearts - 1;
    if (nextHearts <= 0) {
      if (st.bangkitAvailable) {
        soundEngine.playPack18();
        spawnShockwave(runtimeState.playerX, 0, 28, '#22c55e');
        set({ hearts: 2, bangkitAvailable: false });
        st.pushCallout('BANGKIT SEMULA!', 'Tenaga Lagenda hidupkan 2 Hati!', 'emerald');
        return;
      }
      set({ hearts: 0 });
      // Capture WebGL canvas snapshot on-demand for Game Over 3D Legend Card
      let snap: string | null = runtimeState.captureSnapshot?.() ?? null;
      if (!snap) {
        try {
          const canvas = document.querySelector('canvas');
          if (canvas) snap = canvas.toDataURL('image/png');
        } catch {
          snap = null;
        }
      }
      st.finishRun(snap);
    } else {
      set({ hearts: nextHearts });
      st.pushCallout(
        sourceLabel ? `KENA ${sourceLabel}!` : 'ADUH! TERLANGGAR!',
        `Baki ${nextHearts} Hati`,
        'crimson'
      );
    }
  },

  startBossEncounter: () => {
    const st = get();
    if (st.boss.active) return;
    runtimeState.bossActive = true;
    runtimeState.bossZ = -38;
    runtimeState.bossX = 0;
    runtimeState.bossAttackTimer = 1.6;
    runtimeState.awakeningLevel = Math.min(runtimeState.awakeningLevel, 0.35);

    set({
      boss: {
        active: true,
        hp: 100,
        maxHp: 100,
        dialog: 'Tok Lesu: "Hahaha! Tidurlah semua... kerja tak habis, kan?"',
      },
      kuasaCharge: Math.max(st.kuasaCharge, 65), // Give player a fighting head-start!
    });
    st.pushCallout('AMARAN BOSS: TOK LESU!', 'Elak Dron Bantal & Lancar KUASA!', 'purple');
  },

  damageBoss: (percentDamage, reasonText) => {
    const st = get();
    if (!st.boss.active) return;
    soundEngine.playBossHit();
    runtimeState.bossFlashTimer = 0.35;
    runtimeState.hitStopTimer = 0.09;
    if (st.profile.settings.screenShake) {
      runtimeState.shakeIntensity = Math.max(runtimeState.shakeIntensity, 0.55);
    }

    const nextHp = Math.max(0, st.boss.hp - percentDamage);
    if (nextHp <= 0) {
      soundEngine.playBossDefeat();
      runtimeState.bossActive = false;
      runtimeState.bossDefeatAnimTimer = 1.6;
      runtimeState.nextBossDistance = runtimeState.distanceM + 360;
      runtimeState.awakeningLevel = 1;
      runtimeState.scoreFloat += 1500;
      spawnShockwave(0, -14, 42, '#fbbf24');

      // Clear remaining boss projectiles
      runtimeState.entities = runtimeState.entities.filter(
        (e) => e.kind !== 'boss_pillow' && e.kind !== 'boss_wave'
      );

      set({
        boss: { active: false, hp: 0, maxHp: 100, dialog: '' },
        bossesDefeated: st.bossesDefeated + 1,
        runSachets: st.runSachets + 40,
        score: Math.floor(runtimeState.scoreFloat),
        awakeningLevel: 1,
      });
      st.pushCallout('TOK LESU TUMBANG!!', '+1,500 Skor & +40 Bonus Sachet!', 'gold');
    } else {
      set({
        boss: {
          ...st.boss,
          hp: nextHp,
          dialog:
            nextHp <= 40
              ? 'Tok Lesu: "Arghh!! Terlalu cerah... kopi ni terlalu kaw!"'
              : 'Tok Lesu: "Jangan harap kau dapat kejutkan Malaysia!"',
        },
      });
      st.pushCallout(reasonText, `Tok Lesu -${percentDamage}% HP!`, 'gold');
    }
  },

  triggerKuasaUltimate: () => {
    const st = get();
    if (st.screen !== 'playing' || st.kuasaCharge < 100 || runtimeState.ultimateTimer > 0) {
      return false;
    }

    const kuasa = st.profile.equipped.kuasa;
    soundEngine.playUltimate(kuasa);
    runtimeState.ultimateType = kuasa;
    runtimeState.ultimateTimer = 1.75;
    runtimeState.awakeningLevel = 1;
    runtimeState.invulnTimer = Math.max(runtimeState.invulnTimer, 2.0);
    if (st.profile.settings.screenShake) {
      runtimeState.shakeIntensity = Math.max(runtimeState.shakeIntensity, 0.72);
    }
    spawnShockwave(0, -4, 48, '#fbbf24');

    // Wake every sleeping NPC & shatter obstacles/projectiles on screen!
    let wokenCount = 0;
    runtimeState.entities.forEach((ent) => {
      if (ent.kind === 'npc_sleeping' && !ent.woken && ent.z > -55 && ent.z < 6) {
        ent.woken = true;
        wokenCount++;
      } else if (
        (ent.kind === 'kapchai' ||
          ent.kind === 'barrier_high' ||
          ent.kind === 'chicken' ||
          ent.kind === 'boss_pillow' ||
          ent.kind === 'boss_wave') &&
        ent.z > -55 &&
        ent.z < 5
      ) {
        ent.hit = true;
      }
    });

    runtimeState.scoreFloat += 500 + wokenCount * 120;
    set({
      kuasaCharge: 0,
      npcsWoken: st.npcsWoken + wokenCount,
      score: Math.floor(runtimeState.scoreFloat),
      awakeningLevel: 1,
    });

    if (st.boss.active) {
      const dmg = kuasa === 'tin_gergasi' ? 35 : 30;
      const label = kuasa === 'tin_gergasi' ? 'PSSSHHH!! TIN GERGASI!' : 'TAMPARAN LAGENDA!!';
      st.damageBoss(dmg, label);
    } else {
      st.pushCallout(
        kuasa === 'tin_gergasi' ? 'PSSSHHH!! TIN GERGASI!' : 'TAMPARAN LAGENDA!!',
        wokenCount > 0
          ? `${wokenCount} Rakyat Dikejutkan + Semua Halangan Hancur!`
          : 'Gelombang Tenaga Lagenda Menggegar Jalan!',
        'gold'
      );
    }

    st.advanceTutorialIfStep(8);
    return true;
  },

  finishRun: (snapshotDataUrl = null) => {
    soundEngine.stopMusic();
    const st = get();
    const prevBestScore = st.profile.bestScore;
    const prevBestDist = st.profile.bestDistanceM;
    const finalDist = Math.floor(runtimeState.distanceM);
    const finalScore = Math.floor(runtimeState.scoreFloat);

    const updatedProfile = backendService.submitRun(st.profile, {
      distanceM: finalDist,
      score: finalScore,
      sachetsCollected: st.runSachets,
      npcsWoken: st.npcsWoken,
      bossesDefeated: st.bossesDefeated,
      durationSec: Math.max(1, Math.round(runtimeState.runTimeSec)),
      zoneReached: getZoneById(st.activeZoneId).name,
    });

    set({
      profile: updatedProfile,
      screen: 'gameover',
      boss: { active: false, hp: 0, maxHp: 100, dialog: '' },
      lastRun: {
        distanceM: finalDist,
        score: finalScore,
        sachetsCollected: st.runSachets,
        npcsWoken: st.npcsWoken,
        bossesDefeated: st.bossesDefeated,
        isNewBestScore: finalScore > prevBestScore && finalScore > 0,
        isNewBestDistance: finalDist > prevBestDist && finalDist > 0,
        snapshotDataUrl,
      },
    });
  },

  setSnapshotDataUrl: (url) => {
    const lr = get().lastRun;
    if (!lr) return;
    set({ lastRun: { ...lr, snapshotDataUrl: url } });
  },
}));
