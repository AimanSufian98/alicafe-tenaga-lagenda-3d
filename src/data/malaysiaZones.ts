export type MalaysiaZoneId = 'klcc_kg_baru' | 'pasar_malam' | 'jambatan_penang' | 'pantai_timur';

export type GameMode = '3d' | '2d';

export interface MalaysiaZoneConfig {
  id: MalaysiaZoneId;
  index: number;
  name: string;
  shortName: string;
  stateLabel: string;
  landmarkName: string;
  tagline: string;
  // Color palette for Kabut Lesu (start) -> Tenaga Emas (awakened)
  skyAwakeTop: string;
  skyAwakeBottom: string;
  fogAwakeHex: string;
  groundHex: string;
  roadHex: string;
  accentHex: string;
  accentSecondaryHex: string;
}

export const MALAYSIA_ZONES: MalaysiaZoneConfig[] = [
  {
    id: 'klcc_kg_baru',
    index: 0,
    name: 'Kampung Baru & KLCC',
    shortName: 'KLCC • Kg Baru',
    stateLabel: 'Kuala Lumpur',
    landmarkName: 'Menara Berkembar Petronas & Menara KL',
    tagline: 'Rumah kampung warisan berlatarbelakangkan Menara Berkembar Petronas!',
    skyAwakeTop: '#1e1b4b',
    skyAwakeBottom: '#f59e0b',
    fogAwakeHex: '#f59e42',
    groundHex: '#1c2e1f',
    roadHex: '#231c2e',
    accentHex: '#fbbf24',
    accentSecondaryHex: '#f97316',
  },
  {
    id: 'pasar_malam',
    index: 1,
    name: 'Pasar Malam Jalan Alor',
    shortName: 'Pasar Malam',
    stateLabel: 'KL & Melaka',
    landmarkName: 'Kanopi Pasar Malam & Tanglung Merah',
    tagline: 'Gerai satay, kopitiam, dan lampu pasar malam Malaysia yang meriah!',
    skyAwakeTop: '#2a0a18',
    skyAwakeBottom: '#ea580c',
    fogAwakeHex: '#e15b38',
    groundHex: '#291512',
    roadHex: '#22181c',
    accentHex: '#ef4444',
    accentSecondaryHex: '#fde047',
  },
  {
    id: 'jambatan_penang',
    index: 2,
    name: 'Jambatan Pulau Pinang',
    shortName: 'Jambatan Penang',
    stateLabel: 'Pulau Pinang',
    landmarkName: 'Jambatan Pulau Pinang & Menara KOMTAR',
    tagline: 'Pecut merentasi kabel Jambatan Pulau Pinang dengan bayu Selat Melaka!',
    skyAwakeTop: '#0c2d48',
    skyAwakeBottom: '#38bdf8',
    fogAwakeHex: '#5ca9d6',
    groundHex: '#0d3b66',
    roadHex: '#1f2937',
    accentHex: '#38bdf8',
    accentSecondaryHex: '#fbbf24',
  },
  {
    id: 'pantai_timur',
    index: 3,
    name: 'Jambatan Angkat & Pantai Timur',
    shortName: 'Pantai Timur',
    stateLabel: 'Terengganu & Kelantan',
    landmarkName: 'Jambatan Angkat Terengganu & Wau Bulan',
    tagline: 'Wau Bulan gergasi berkilau di atas Jambatan Angkat & Laut China Selatan!',
    skyAwakeTop: '#1e1633',
    skyAwakeBottom: '#fbbf24',
    fogAwakeHex: '#f6b352',
    groundHex: '#0e4a5c',
    roadHex: '#27202d',
    accentHex: '#f59e0b',
    accentSecondaryHex: '#34d399',
  },
];

export const ZONE_CYCLE_DISTANCE_M = 180;

export function getZoneById(id: MalaysiaZoneId): MalaysiaZoneConfig {
  return MALAYSIA_ZONES.find((z) => z.id === id) || MALAYSIA_ZONES[0];
}

export function getActiveZoneForDistance(
  startZoneId: MalaysiaZoneId,
  distanceM: number
): MalaysiaZoneConfig {
  const startIdx = Math.max(
    0,
    MALAYSIA_ZONES.findIndex((z) => z.id === startZoneId)
  );
  const steps = Math.floor(Math.max(0, distanceM) / ZONE_CYCLE_DISTANCE_M);
  return MALAYSIA_ZONES[(startIdx + steps) % MALAYSIA_ZONES.length];
}

/** Official Alicafé Malaysia YouTube soundtrack found via YouTube search */
export const OFFICIAL_ALICAFE_YOUTUBE = {
  videoId: '9KvCMaWAVrg',
  title: 'Alicafé — Kuasa Kau, Kaw! (Datuk Remy Ishak)',
  watchUrl: 'https://www.youtube.com/watch?v=9KvCMaWAVrg',
  embedUrl:
    'https://www.youtube-nocookie.com/embed/9KvCMaWAVrg?autoplay=1&loop=1&playlist=9KvCMaWAVrg&playsinline=1&rel=0&modestbranding=1',
} as const;
