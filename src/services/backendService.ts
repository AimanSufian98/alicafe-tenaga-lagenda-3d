import {
  ALL_STORE_ITEMS,
  AuraId,
  HatId,
  KuasaId,
  LeaderboardEntry,
  MALAYSIAN_STATES,
  OutfitId,
  PetId,
  PowerUpId,
  SEEDED_LEADERBOARD,
} from '../data/catalog';

/**
 * Clean backend abstraction layer.
 * Currently backed by localStorage for instant zero-config gameplay.
 * Swap each method body with Supabase JS SDK calls against the schema in
 * `supabase/migrations/001_initial_schema.sql` when deploying to production.
 */

const STORAGE_KEY = 'alicafe_tenaga_lagenda_profile_v1';
const STATE_METERS_KEY = 'alicafe_state_meters_v1';
const RUN_HISTORY_KEY = 'alicafe_run_history_v1';

export interface EquippedLoadout {
  outfit: OutfitId;
  hat: HatId | null;
  pet: PetId | null;
  aura: AuraId | null;
  kuasa: KuasaId;
}

import { isMobileDevice } from '../utils/assetUrl';

export interface GameSettings {
  sfxEnabled: boolean;
  musicEnabled: boolean;
  screenShake: boolean;
  highQualityShadows: boolean;
  showFpsCounter: boolean;
}

export interface PlayerProfile {
  deviceId: string;
  isAgeVerified: boolean;
  hasCompletedOnboarding: boolean;
  hasCompletedTutorial: boolean;
  displayName: string;
  stateCode: string;
  sachetBalance: number;
  bestDistanceM: number;
  bestScore: number;
  totalMetersRun: number;
  totalBossesDefeated: number;
  ownedItems: string[];
  consumables: Record<PowerUpId, number>;
  equipped: EquippedLoadout;
  settings: GameSettings;
}

export interface RunSubmission {
  distanceM: number;
  score: number;
  sachetsCollected: number;
  npcsWoken: number;
  bossesDefeated: number;
  durationSec: number;
  zoneReached: string;
}

export interface StateEnergySummary {
  code: string;
  name: string;
  shortName: string;
  color: string;
  totalMeters: number;
  rank: number;
}

const DEFAULT_CONSUMABLES: Record<PowerUpId, number> = {
  nyawa_plus: 0,
  perisai: 1, // Starter gift so players can test Pre-Run Power-ups!
  mula_laju: 0,
  magnet: 1,
  sachet_x2: 0,
  kuasa_penuh: 0,
  bangkit: 0,
};

function generateDeviceId(): string {
  return `dev_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`;
}

export function createDefaultProfile(): PlayerProfile {
  const mobile = isMobileDevice();
  return {
    deviceId: generateDeviceId(),
    isAgeVerified: false,
    hasCompletedOnboarding: false,
    hasCompletedTutorial: false,
    displayName: 'Wira Alicafé',
    stateCode: 'SGR',
    sachetBalance: 350, // Friendly starter balance so players can explore Store immediately
    bestDistanceM: 0,
    bestScore: 0,
    totalMetersRun: 0,
    totalBossesDefeated: 0,
    ownedItems: ['classic_blazer', 'tin_gergasi'],
    consumables: { ...DEFAULT_CONSUMABLES },
    equipped: {
      outfit: 'classic_blazer',
      hat: null,
      pet: null,
      aura: null,
      kuasa: 'tin_gergasi',
    },
    settings: {
      sfxEnabled: true,
      musicEnabled: true,
      screenShake: true,
      highQualityShadows: !mobile, // Off by default on mobile phones for locked 30-60 FPS
      showFpsCounter: true,
    },
  };
}

export const backendService = {
  loadProfile(): PlayerProfile {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultProfile();
      const parsed = JSON.parse(raw) as Partial<PlayerProfile>;
      const def = createDefaultProfile();
      return {
        ...def,
        ...parsed,
        consumables: { ...def.consumables, ...(parsed.consumables || {}) },
        equipped: { ...def.equipped, ...(parsed.equipped || {}) },
        settings: { ...def.settings, ...(parsed.settings || {}) },
        ownedItems: Array.from(
          new Set(['classic_blazer', 'tin_gergasi', ...(parsed.ownedItems || [])])
        ),
      };
    } catch {
      return createDefaultProfile();
    }
  },

  saveProfile(profile: PlayerProfile): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore quota errors in private browsing
    }
  },

  resetProfile(): PlayerProfile {
    const fresh = createDefaultProfile();
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(RUN_HISTORY_KEY);
    } catch {
      // ignore
    }
    this.saveProfile(fresh);
    return fresh;
  },

  getStateBonusMeters(): Record<string, number> {
    try {
      const raw = localStorage.getItem(STATE_METERS_KEY);
      return raw ? (JSON.parse(raw) as Record<string, number>) : {};
    } catch {
      return {};
    }
  },

  submitRun(profile: PlayerProfile, run: RunSubmission): PlayerProfile {
    // Plausibility guard mirroring backend anti-cheat
    const maxPlausibleSpeed = 65; // m/s upper bound including Legend Mode
    const validDistance = Math.min(
      Math.max(0, Math.round(run.distanceM)),
      Math.max(300, Math.round((run.durationSec + 3) * maxPlausibleSpeed))
    );

    const updated: PlayerProfile = {
      ...profile,
      sachetBalance: profile.sachetBalance + Math.max(0, Math.round(run.sachetsCollected)),
      bestDistanceM: Math.max(profile.bestDistanceM, validDistance),
      bestScore: Math.max(profile.bestScore, Math.round(run.score)),
      totalMetersRun: profile.totalMetersRun + validDistance,
      totalBossesDefeated: profile.totalBossesDefeated + run.bossesDefeated,
    };

    this.saveProfile(updated);

    // Contribute meters to player's Malaysian state (Perang Negeri)
    try {
      const bonus = this.getStateBonusMeters();
      bonus[updated.stateCode] = (bonus[updated.stateCode] || 0) + validDistance;
      localStorage.setItem(STATE_METERS_KEY, JSON.stringify(bonus));

      const historyRaw = localStorage.getItem(RUN_HISTORY_KEY);
      const history = historyRaw ? (JSON.parse(historyRaw) as RunSubmission[]) : [];
      history.unshift({ ...run, distanceM: validDistance });
      localStorage.setItem(RUN_HISTORY_KEY, JSON.stringify(history.slice(0, 20)));
    } catch {
      // ignore
    }

    return updated;
  },

  purchaseItem(profile: PlayerProfile, itemId: string): { profile: PlayerProfile; ok: boolean; message: string } {
    const item = ALL_STORE_ITEMS.find((i) => i.id === itemId);
    if (!item) return { profile, ok: false, message: 'Item tidak ditemui.' };
    if (profile.sachetBalance < item.price) {
      return { profile, ok: false, message: 'Sachet tak cukup lagi! Lari lagi untuk kumpul!' };
    }

    if (item.isConsumable) {
      const pid = item.id as PowerUpId;
      const currentQty = profile.consumables[pid] || 0;
      const maxStack = item.maxStack ?? 9;
      if (currentQty >= maxStack) {
        return { profile, ok: false, message: `Stok maksimum (${maxStack}) telah penuh!` };
      }
      const next: PlayerProfile = {
        ...profile,
        sachetBalance: profile.sachetBalance - item.price,
        consumables: {
          ...profile.consumables,
          [pid]: currentQty + 1,
        },
      };
      this.saveProfile(next);
      return { profile: next, ok: true, message: `${item.name} dibeli! (Stok: ${currentQty + 1})` };
    }

    if (profile.ownedItems.includes(item.id)) {
      return { profile, ok: false, message: 'Anda sudah memiliki item ini.' };
    }

    const next: PlayerProfile = {
      ...profile,
      sachetBalance: profile.sachetBalance - item.price,
      ownedItems: [...profile.ownedItems, item.id],
    };
    this.saveProfile(next);
    return { profile: next, ok: true, message: `${item.name} berjaya dibuka!` };
  },

  getGlobalLeaderboard(profile: PlayerProfile): {
    entries: LeaderboardEntry[];
    playerRank: number;
    totalPlayers: number;
  } {
    const all: LeaderboardEntry[] = [
      ...SEEDED_LEADERBOARD,
      {
        id: profile.deviceId,
        displayName: profile.displayName || 'Wira Alicafé',
        stateCode: profile.stateCode,
        bestScore: profile.bestScore,
        bestDistanceM: profile.bestDistanceM,
        bossesDefeated: profile.totalBossesDefeated,
        isCurrentUser: true,
      },
    ].sort((a, b) => b.bestScore - a.bestScore);

    const playerIndex = all.findIndex((e) => e.isCurrentUser);
    return {
      entries: all,
      playerRank: playerIndex >= 0 ? playerIndex + 1 : all.length,
      totalPlayers: 1240 + all.length,
    };
  },

  getStateLeaderboard(): StateEnergySummary[] {
    const bonus = this.getStateBonusMeters();
    return MALAYSIAN_STATES.map((s) => ({
      code: s.code,
      name: s.name,
      shortName: s.shortName,
      color: s.color,
      totalMeters: s.baseMeters + (bonus[s.code] || 0),
      rank: 0,
    }))
      .sort((a, b) => b.totalMeters - a.totalMeters)
      .map((s, idx) => ({ ...s, rank: idx + 1 }));
  },
};
