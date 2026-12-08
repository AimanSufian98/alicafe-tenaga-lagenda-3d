export type StoreCategory = 'OUTFIT' | 'TOPI' | 'PENEMAN' | 'AURA' | 'KUASA' | 'POWERUP';

export type OutfitId =
  | 'classic_blazer'
  | 'denim_santai'
  | 'batik_santai'
  | 'jersi_harimau'
  | 'alicafe_crew'
  | 'baju_melayu_raya'
  | 'pendekar_silat_cyber';

export type HatId = 'songkok' | 'cap_alicafe' | 'ikat_kepala';
export type PetId = 'si_biji_kopi' | 'kucing_oren_cyber';
export type AuraId = 'aura_emas' | 'aura_merah' | 'aura_biru';
export type KuasaId = 'tin_gergasi' | 'tamparan_lagenda';
export type PowerUpId =
  | 'nyawa_plus'
  | 'perisai'
  | 'mula_laju'
  | 'magnet'
  | 'sachet_x2'
  | 'kuasa_penuh'
  | 'bangkit';

export interface StoreItem {
  id: string;
  category: StoreCategory;
  name: string;
  subtitle: string;
  price: number;
  isConsumable?: boolean;
  maxStack?: number;
  accentColor: string;
  secondaryColor?: string;
  badge?: string;
}

export interface MalaysianState {
  code: string;
  name: string;
  shortName: string;
  color: string;
  baseMeters: number;
}

export const MALAYSIAN_STATES: MalaysianState[] = [
  { code: 'SGR', name: 'Selangor', shortName: 'Selangor', color: '#ef4444', baseMeters: 184250 },
  { code: 'KUL', name: 'WP Kuala Lumpur', shortName: 'KL', color: '#3b82f6', baseMeters: 171890 },
  { code: 'JHR', name: 'Johor', shortName: 'Johor', color: '#1d4ed8', baseMeters: 158420 },
  { code: 'PNG', name: 'Pulau Pinang', shortName: 'Penang', color: '#38bdf8', baseMeters: 142300 },
  { code: 'PRK', name: 'Perak', shortName: 'Perak', color: '#facc15', baseMeters: 129800 },
  { code: 'SBH', name: 'Sabah', shortName: 'Sabah', color: '#0ea5e9', baseMeters: 124650 },
  { code: 'SWK', name: 'Sarawak', shortName: 'Sarawak', color: '#f59e0b', baseMeters: 121940 },
  { code: 'KDH', name: 'Kedah', shortName: 'Kedah', color: '#22c55e', baseMeters: 108410 },
  { code: 'PHG', name: 'Pahang', shortName: 'Pahang', color: '#e2e8f0', baseMeters: 99320 },
  { code: 'KTN', name: 'Kelantan', shortName: 'Kelantan', color: '#dc2626', baseMeters: 96870 },
  { code: 'TRG', name: 'Terengganu', shortName: 'T\'ganu', color: '#94a3b8', baseMeters: 92450 },
  { code: 'NSN', name: 'Negeri Sembilan', shortName: 'N9', color: '#eab308', baseMeters: 88760 },
  { code: 'MLK', name: 'Melaka', shortName: 'Melaka', color: '#f97316', baseMeters: 84210 },
  { code: 'PLS', name: 'Perlis', shortName: 'Perlis', color: '#fde047', baseMeters: 64120 },
];

export const OUTFIT_ITEMS: StoreItem[] = [
  {
    id: 'classic_blazer',
    category: 'OUTFIT',
    name: 'Classic Blazer',
    subtitle: 'Blazer krim ikonik Datuk Remy dari KV rasmi Alicafé.',
    price: 0,
    accentColor: '#f1ece1',
    secondaryColor: '#6b4735',
    badge: 'ASAL',
  },
  {
    id: 'denim_santai',
    category: 'OUTFIT',
    name: 'Denim Santai',
    subtitle: 'Jaket denim Neo-KL untuk larian hujung minggu.',
    price: 300,
    accentColor: '#2563eb',
    secondaryColor: '#93c5fd',
  },
  {
    id: 'batik_santai',
    category: 'OUTFIT',
    name: 'Batik Santai',
    subtitle: 'Motif batik warisan dengan jalur neon emas.',
    price: 600,
    accentColor: '#7c2d12',
    secondaryColor: '#fbbf24',
  },
  {
    id: 'jersi_harimau',
    category: 'OUTFIT',
    name: 'Jersi Harimau',
    subtitle: 'Belang hitam-kuning kebanggaan Malaysia!',
    price: 800,
    accentColor: '#facc15',
    secondaryColor: '#111827',
    badge: 'POPULAR',
  },
  {
    id: 'alicafe_crew',
    category: 'OUTFIT',
    name: 'Alicafé Crew',
    subtitle: 'Seragam rasmi skuad #KuasaKauKaw hitam-merah-emas.',
    price: 1000,
    accentColor: '#111111',
    secondaryColor: '#dc2626',
    badge: 'RASMI',
  },
  {
    id: 'baju_melayu_raya',
    category: 'OUTFIT',
    name: 'Baju Melayu Raya',
    subtitle: 'Sampin emas berkilau — segak pagi raya cyber!',
    price: 1500,
    accentColor: '#047857',
    secondaryColor: '#fbbf24',
  },
  {
    id: 'pendekar_silat_cyber',
    category: 'OUTFIT',
    name: 'Pendekar Silat Cyber',
    subtitle: 'Busana silat futuristik bertenaga Tongkat Ali.',
    price: 2000,
    accentColor: '#18181b',
    secondaryColor: '#f59e0b',
    badge: 'LAGENDA',
  },
];

export const ACCESSORY_ITEMS: StoreItem[] = [
  // TOPI
  {
    id: 'songkok',
    category: 'TOPI',
    name: 'Songkok Warisan',
    subtitle: 'Baldu hitam klasik dengan lilitan garis emas.',
    price: 250,
    accentColor: '#18181b',
    secondaryColor: '#fbbf24',
  },
  {
    id: 'cap_alicafe',
    category: 'TOPI',
    name: 'Cap Alicafé',
    subtitle: 'Topi streetwear dengan visor merah & emblem emas.',
    price: 400,
    accentColor: '#111111',
    secondaryColor: '#dc2626',
  },
  {
    id: 'ikat_kepala',
    category: 'TOPI',
    name: 'Ikat Kepala Silat',
    subtitle: 'Tanjak / ikat kepala pahlawan dengan ekor berkibar.',
    price: 550,
    accentColor: '#b45309',
    secondaryColor: '#fde68a',
  },
  // PENEMAN (3D Orbiting Pets)
  {
    id: 'si_biji_kopi',
    category: 'PENEMAN',
    name: 'Si Biji Kopi',
    subtitle: 'Biji kopi 3D comel yang mengorbit Remy penuh semangat.',
    price: 650,
    accentColor: '#78350f',
    secondaryColor: '#fbbf24',
    badge: '3D PET',
  },
  {
    id: 'kucing_oren_cyber',
    category: 'PENEMAN',
    name: 'Kucing Oren Cyber',
    subtitle: 'Oyen Neo-Malaysia dengan visor neon — auto berani!',
    price: 950,
    accentColor: '#f97316',
    secondaryColor: '#38bdf8',
    badge: 'OYEN 3D',
  },
  // AURA (3D Particle Trails)
  {
    id: 'aura_emas',
    category: 'AURA',
    name: 'Aura Emas Lagenda',
    subtitle: 'Jejak partikel emas hangat setiap langkah larian.',
    price: 500,
    accentColor: '#f59e0b',
    secondaryColor: '#fef08a',
  },
  {
    id: 'aura_merah',
    category: 'AURA',
    name: 'Aura Merah Kaw',
    subtitle: 'Percikan tenaga merah membara sepanjang jalan.',
    price: 600,
    accentColor: '#ef4444',
    secondaryColor: '#fb923c',
  },
  {
    id: 'aura_biru',
    category: 'AURA',
    name: 'Aura Biru Cyber',
    subtitle: 'Aliran arus elektrik biru Neo-KL berkuasa tinggi.',
    price: 700,
    accentColor: '#38bdf8',
    secondaryColor: '#818cf8',
  },
];

export const KUASA_ITEMS: StoreItem[] = [
  {
    id: 'tin_gergasi',
    category: 'KUASA',
    name: 'Tin Gergasi Alicafé',
    subtitle:
      'Tin 250ml gergasi jatuh dari langit ("PSSSHHH!!"), kejut semua NPC & -35% HP Tok Lesu.',
    price: 0,
    accentColor: '#f59e0b',
    secondaryColor: '#dc2626',
    badge: '-35% BOSS HP',
  },
  {
    id: 'tamparan_lagenda',
    category: 'KUASA',
    name: 'Tamparan Lagenda',
    subtitle:
      'Tapak tenaga silat emas raksasa melibas jalan — kesan gegaran padu & -30% HP Tok Lesu.',
    price: 1200,
    accentColor: '#fbbf24',
    secondaryColor: '#ea580c',
    badge: '-30% BOSS HP',
  },
];

export const POWERUP_ITEMS: StoreItem[] = [
  {
    id: 'nyawa_plus',
    category: 'POWERUP',
    name: 'Nyawa +1',
    subtitle: 'Mula larian dengan 4 Hati (maksimum nyawa ekstra).',
    price: 100,
    isConsumable: true,
    maxStack: 9,
    accentColor: '#ef4444',
  },
  {
    id: 'perisai',
    category: 'POWERUP',
    name: 'Perisai Tenaga',
    subtitle: 'Tahan 1 pelanggaran halangan tanpa hilang nyawa.',
    price: 80,
    isConsumable: true,
    maxStack: 9,
    accentColor: '#38bdf8',
  },
  {
    id: 'mula_laju',
    category: 'POWERUP',
    name: 'Mula Laju',
    subtitle: 'Pecutan emas 150m pertama kebal halangan.',
    price: 120,
    isConsumable: true,
    maxStack: 9,
    accentColor: '#f59e0b',
  },
  {
    id: 'magnet',
    category: 'POWERUP',
    name: 'Magnet Sachet',
    subtitle: 'Tarik semua Sachet Alicafé berdekatan selama 20 saat.',
    price: 60,
    isConsumable: true,
    maxStack: 9,
    accentColor: '#eab308',
  },
  {
    id: 'sachet_x2',
    category: 'POWERUP',
    name: 'Sachet x2',
    subtitle: 'Gandakan semua Sachet dikutip sepanjang larian ini.',
    price: 150,
    isConsumable: true,
    maxStack: 9,
    accentColor: '#f97316',
  },
  {
    id: 'kuasa_penuh',
    category: 'POWERUP',
    name: 'Kuasa Penuh',
    subtitle: 'Mula larian dengan bar KUASA 100% sedia dilancar!',
    price: 100,
    isConsumable: true,
    maxStack: 9,
    accentColor: '#fbbf24',
  },
  {
    id: 'bangkit',
    category: 'POWERUP',
    name: 'Bangkit Semula',
    subtitle: 'Auto hidup semula sekali dengan 2 Hati jika tumbang.',
    price: 200,
    isConsumable: true,
    maxStack: 9,
    accentColor: '#22c55e',
  },
];

export const ALL_STORE_ITEMS: StoreItem[] = [
  ...OUTFIT_ITEMS,
  ...ACCESSORY_ITEMS,
  ...KUASA_ITEMS,
  ...POWERUP_ITEMS,
];

export interface TutorialStep {
  step: number;
  title: string;
  mobileHint: string;
  desktopHint: string;
  rojakQuote: string;
}

export const TUTORIAL_STEPS: TutorialStep[] = [
  {
    step: 1,
    title: 'TUKAR LORONG',
    mobileHint: 'Leret KIRI / KANAN untuk elak halangan',
    desktopHint: 'Tekan A / D atau ← / → untuk tukar lorong',
    rojakQuote: 'Tok Wan: "Cepat Remy! Elak lorong Kabut Lesu tu!"',
  },
  {
    step: 2,
    title: 'LOMPAT HALANGAN',
    mobileHint: 'Leret ATAS untuk lompat Hover-Kapchai',
    desktopHint: 'Tekan SPACE atau W untuk melompat',
    rojakQuote: 'Remy: "Hup! Senang je lompat kapchai cyber ni!"',
  },
  {
    step: 3,
    title: 'TUNDUK & GELUNGSUR',
    mobileHint: 'Leret BAWAH untuk gelungsur bawah palang neon',
    desktopHint: 'Tekan S atau ↓ untuk tunduk',
    rojakQuote: 'Remy: "Rendah sikit, gaya silat moden!"',
  },
  {
    step: 4,
    title: 'TUMBUKAN TENAGA',
    mobileHint: 'Ketik butang TUMBUK untuk hempas dron / ayam cyber',
    desktopHint: 'Tekan J (atau S+J rendah) untuk menumbuk',
    rojakQuote: 'Remy: "Nah! Rasa tumbukan #KuasaKauKaw!"',
  },
  {
    step: 5,
    title: 'KUTIP SACHET ALICAFÉ',
    mobileHint: 'Kumpul Sachet 3D berputar untuk beli item di Kedai',
    desktopHint: 'Kumpul Sachet Alicafé 3D & isi bar KUASA',
    rojakQuote: 'Tok Wan: "Setiap sachet bangkitkan cahaya kampung!"',
  },
  {
    step: 6,
    title: 'KEJUTKAN RAKYAT LESU',
    mobileHint: 'Lari dekat atau tumbuk NPC mengantuk (Zzz) untuk kejutkan!',
    desktopHint: 'Dekati atau tumbuk NPC Zzz — tengok dunia bertukar emas!',
    rojakQuote: 'Remy: "BANGUN! BANGUN! BANGUN! Jangan layu!"',
  },
  {
    step: 7,
    title: 'PEK 18s & TIN 250ML',
    mobileHint: 'Pek 18s = 3 Hati + Magnet | Tin 250ml = 10s Legend Mode 2x!',
    desktopHint: 'Ambil Pek 18s (Magnet) & Tin 250ml (Legend Mode 2x Skor)',
    rojakQuote: 'Tok Wan: "Minum Alicafé sejuk ni — aura emas penuh!"',
  },
  {
    step: 8,
    title: 'LANCARKAN KUASA LAGENDA',
    mobileHint: 'Ketik butang KUASA bila penuh — hapuskan Tok Lesu!',
    desktopHint: 'Tekan K bila bar KUASA penuh untuk Tin Gergasi / Tamparan!',
    rojakQuote: 'Remy: "Masa untuk #KuasaKauKaw — PSSSHHH!!"',
  },
];

export const STORY_BEATS = [
  {
    speaker: 'Tok Lesu',
    role: 'Burnout Phantom',
    color: '#c084fc',
    line: '“Hahaha! Tidurlah semua... kerja tak habis, hidup ni penat, kan?”',
  },
  {
    speaker: 'Tok Wan',
    role: 'Penjaga Tenaga Warisan',
    color: '#fbbf24',
    line: '“Remy, Malaysia makin layu! Minum Alicafé ni — bangkitkan Tenaga Lagenda!”',
  },
  {
    speaker: 'Datuk Remy Ishak',
    role: 'Wira Neo-Malaysia',
    color: '#f97316',
    line: '“Mengantuk? Bukan hari ni, Tok. Masa untuk #KuasaKauKaw — BANGUN! BANGUN! BANGUN!”',
  },
];

export interface LeaderboardEntry {
  id: string;
  displayName: string;
  stateCode: string;
  bestScore: number;
  bestDistanceM: number;
  bossesDefeated: number;
  isCurrentUser?: boolean;
}

export const SEEDED_LEADERBOARD: LeaderboardEntry[] = [
  { id: 'seed-1', displayName: 'AbangKopiKaw', stateCode: 'SGR', bestScore: 28450, bestDistanceM: 1620, bossesDefeated: 4 },
  { id: 'seed-2', displayName: 'SitiSilat99', stateCode: 'KUL', bestScore: 24900, bestDistanceM: 1410, bossesDefeated: 3 },
  { id: 'seed-3', displayName: 'MatKapchaiJB', stateCode: 'JHR', bestScore: 21350, bestDistanceM: 1240, bossesDefeated: 3 },
  { id: 'seed-4', displayName: 'PenangLaksaPro', stateCode: 'PNG', bestScore: 18720, bestDistanceM: 1090, bossesDefeated: 2 },
  { id: 'seed-5', displayName: 'KinabaluRunner', stateCode: 'SBH', bestScore: 16480, bestDistanceM: 980, bossesDefeated: 2 },
  { id: 'seed-6', displayName: 'KuchingOyen', stateCode: 'SWK', bestScore: 14950, bestDistanceM: 890, bossesDefeated: 2 },
  { id: 'seed-7', displayName: 'IpohWhiteGold', stateCode: 'PRK', bestScore: 13200, bestDistanceM: 785, bossesDefeated: 1 },
  { id: 'seed-8', displayName: 'WauBulanTRG', stateCode: 'TRG', bestScore: 11840, bestDistanceM: 710, bossesDefeated: 1 },
  { id: 'seed-9', displayName: 'CikguTenaga', stateCode: 'KDH', bestScore: 10250, bestDistanceM: 640, bossesDefeated: 1 },
  { id: 'seed-10', displayName: 'MelakaLagenda', stateCode: 'MLK', bestScore: 8900, bestDistanceM: 560, bossesDefeated: 1 },
];
