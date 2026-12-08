// High-frequency mutable runtime state read directly in Three.js useFrame()
// Keeps gameplay at a locked 60 FPS with zero React reconciliation jitter.

export const LANE_POSITIONS = [-2.6, 0, 2.6] as const;
export const PLAYER_Z = 0;

export type EntityKind =
  | 'sachet'
  | 'pack18'
  | 'can250'
  | 'npc_sleeping'
  | 'kapchai'
  | 'barrier_high'
  | 'chicken'
  | 'boss_pillow'
  | 'boss_wave';

export interface ActiveEntity {
  id: number;
  kind: EntityKind;
  lane: number; // 0 | 1 | 2
  x: number;
  y: number;
  z: number;
  speedZ: number;
  collected?: boolean;
  woken?: boolean;
  hit?: boolean;
  magnetized?: boolean;
  phaseOffset: number;
}

export interface ShockwavePulse {
  id: number;
  x: number;
  z: number;
  radius: number;
  maxRadius: number;
  color: string;
  opacity: number;
}

export interface RuntimeWorldState {
  // Player kinematics
  targetLane: number;
  playerX: number;
  playerY: number;
  playerVy: number;
  isJumping: boolean;
  duckTimer: number;
  punchTimer: number;
  isLowPunch: boolean;
  invulnTimer: number;
  hitStopTimer: number;
  shakeIntensity: number;

  // World progression
  speed: number;
  distanceM: number;
  scoreFloat: number;
  awakeningLevel: number; // 0 (Kabut Lesu purple) -> 1 (Golden Neo-Kampung)
  runTimeSec: number;
  spawnTimer: number;
  nextEntityId: number;
  nextBossDistance: number;

  // Boss kinematics
  bossActive: boolean;
  bossZ: number;
  bossX: number;
  bossAttackTimer: number;
  bossFlashTimer: number;
  bossDefeatAnimTimer: number;

  // Ultimate animation state
  ultimateType: 'tin_gergasi' | 'tamparan_lagenda' | null;
  ultimateTimer: number; // counts down from 1.6s
  canCrackSlowMoTimer: number; // 0.4s dramatic slow-mo when picking up 250ml can

  // Performance telemetry & on-demand snapshot capture (avoids preserveDrawingBuffer mobile penalty)
  currentFps: number;
  currentDpr: number;
  captureSnapshot: (() => string | null) | null;

  // Active pooled entities & radial shockwaves
  entities: ActiveEntity[];
  shockwaves: ShockwavePulse[];
}

export function createInitialRuntime(): RuntimeWorldState {
  return {
    targetLane: 1,
    playerX: 0,
    playerY: 0,
    playerVy: 0,
    isJumping: false,
    duckTimer: 0,
    punchTimer: 0,
    isLowPunch: false,
    invulnTimer: 0,
    hitStopTimer: 0,
    shakeIntensity: 0,

    speed: 20,
    distanceM: 0,
    scoreFloat: 0,
    awakeningLevel: 0.06,
    runTimeSec: 0,
    spawnTimer: 0.4,
    nextEntityId: 1,
    nextBossDistance: 240, // Reachable within ~12-15s of running so players experience Tok Lesu quickly!

    bossActive: false,
    bossZ: -38,
    bossX: 0,
    bossAttackTimer: 1.6,
    bossFlashTimer: 0,
    bossDefeatAnimTimer: 0,

    ultimateType: null,
    ultimateTimer: 0,
    canCrackSlowMoTimer: 0,

    currentFps: 60,
    currentDpr: 1,
    captureSnapshot: null,

    entities: [],
    shockwaves: [],
  };
}

export const runtimeState: RuntimeWorldState = createInitialRuntime();

export function resetRuntimeState(fastStart = false) {
  const prevCapture = runtimeState.captureSnapshot;
  const prevFps = runtimeState.currentFps;
  const prevDpr = runtimeState.currentDpr;
  const fresh = createInitialRuntime();
  Object.assign(runtimeState, fresh);
  runtimeState.captureSnapshot = prevCapture;
  runtimeState.currentFps = prevFps;
  runtimeState.currentDpr = prevDpr;
  if (fastStart) {
    runtimeState.speed = 32;
    runtimeState.awakeningLevel = 0.45;
  }
}

export function spawnShockwave(x: number, z: number, maxRadius = 26, color = '#fbbf24') {
  runtimeState.shockwaves.push({
    id: runtimeState.nextEntityId++,
    x,
    z,
    radius: 0.6,
    maxRadius,
    color,
    opacity: 0.95,
  });
}
