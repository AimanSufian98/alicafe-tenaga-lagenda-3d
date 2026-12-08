import React, { useEffect, useRef } from 'react';
import { getZoneById, MalaysiaZoneConfig } from '../data/malaysiaZones';
import { OutfitId } from '../data/catalog';
import { LANE_POSITIONS, runtimeState, spawnShockwave } from '../game/runtimeState';
import { useGameStore } from '../store/gameStore';
import { soundEngine } from '../game/audio/soundEngine';
import { playerActions } from '../game/playerActions';
import { assetUrl } from '../utils/assetUrl';

/**
 * ALICAFÉ: TENAGA LAGENDA 2D — "KOMIK NEO-BATIK STREET-ARCADE EDITION"
 * Distinct graphic-novel / cel-comic 2D art style (bold ink outlines, halftone skies,
 * comic pop-art SFX bubbles, parallax authentic Malaysian landmarks, locked 60 FPS on phones).
 */

interface SpriteBank {
  sachet: HTMLImageElement | null;
  pack18: HTMLImageElement | null;
  can250: HTMLImageElement | null;
  kv: HTMLImageElement | null;
}

const OUTFIT_2D_STYLES: Record<
  OutfitId,
  { jacket: string; shirt: string; pants: string; trim: string; stripe?: boolean }
> = {
  classic_blazer: { jacket: '#f5efe3', shirt: '#6b4735', pants: '#111827', trim: '#f59e0b' },
  denim_santai: { jacket: '#2563eb', shirt: '#ffffff', pants: '#1e3a8a', trim: '#93c5fd' },
  batik_santai: { jacket: '#7c2d12', shirt: '#fbbf24', pants: '#1c1917', trim: '#fde047', stripe: true },
  jersi_harimau: { jacket: '#facc15', shirt: '#111827', pants: '#111827', trim: '#111827', stripe: true },
  alicafe_crew: { jacket: '#141414', shirt: '#dc2626', pants: '#18181b', trim: '#f59e0b' },
  baju_melayu_raya: { jacket: '#047857', shirt: '#fde047', pants: '#065f46', trim: '#fbbf24' },
  pendekar_silat_cyber: { jacket: '#18181b', shirt: '#f59e0b', pants: '#09090b', trim: '#fbbf24' },
};

interface PopFx {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function lerpHex(a: string, b: string, t: number): string {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  const r = Math.round(lerp(ar, br, t));
  const g = Math.round(lerp(ag, bg, t));
  const bl = Math.round(lerp(ab, bb, t));
  return `rgb(${r},${g},${bl})`;
}

export function GameEngine2D() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const sKeyDownRef = useRef(false);

  // Keyboard shortcuts (identical to 3D!)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const st = useGameStore.getState();
      const key = e.key.toLowerCase();

      if (key === 'p') {
        if (st.screen === 'playing') st.pauseRun();
        else if (st.screen === 'paused') st.resumeRun();
        return;
      }
      if (e.key === 'Escape') {
        if (st.screen === 'playing' && st.tutorialStep > 0) st.skipTutorial();
        else if (st.activeModal !== 'none') st.closeModal();
        return;
      }
      if (st.screen !== 'playing') return;

      if (key === 's' || e.key === 'ArrowDown') {
        sKeyDownRef.current = true;
        playerActions.duck();
        e.preventDefault();
      } else if (key === 'a' || e.key === 'ArrowLeft') {
        playerActions.moveLeft();
        e.preventDefault();
      } else if (key === 'd' || e.key === 'ArrowRight') {
        playerActions.moveRight();
        e.preventDefault();
      } else if (e.code === 'Space' || key === 'w' || e.key === 'ArrowUp') {
        playerActions.jump();
        e.preventDefault();
      } else if (key === 'j') {
        playerActions.punch(sKeyDownRef.current);
        e.preventDefault();
      } else if (key === 'k') {
        playerActions.kuasa();
        e.preventDefault();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 's' || e.key === 'ArrowDown') sKeyDownRef.current = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Load official Alicafé PNG packshots & KV into 2D SpriteBank
    const sprites: SpriteBank = { sachet: null, pack18: null, can250: null, kv: null };
    const loadSprite = (key: keyof SpriteBank, rel: string) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        sprites[key] = img;
      };
      img.src = assetUrl(rel);
    };
    loadSprite('sachet', 'assets/packshots/alicafe-sachet.png');
    loadSprite('pack18', 'assets/packshots/alicafe-pack-18s.png');
    loadSprite('can250', 'assets/packshots/alicafe-can-250ml.png');
    loadSprite('kv', 'assets/packshots/remy-kv.png');

    // Register on-demand Legend Card snapshot capture directly from 2D canvas
    runtimeState.captureSnapshot = () => {
      try {
        return canvas.toDataURL('image/png');
      } catch {
        return null;
      }
    };

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    let lastTime = performance.now();
    let fpsFrames = 0;
    let fpsLast = performance.now();
    let hudSyncAccum = 0;
    let scrollPx = 0;
    let smoothAwake = 0.45;
    const popFxs: PopFx[] = [];

    const addPop = (x: number, y: number, text: string, color: string) => {
      popFxs.push({ x, y, text, color, life: 0.9, maxLife: 0.9 });
    };

    const tickSimulation = (rawDt: number) => {
      const st = useGameStore.getState();
      if (st.screen !== 'playing') return;

      let dt = Math.min(rawDt, 0.05);
      if (runtimeState.hitStopTimer > 0) {
        runtimeState.hitStopTimer = Math.max(0, runtimeState.hitStopTimer - dt);
        return;
      }
      if (runtimeState.canCrackSlowMoTimer > 0) {
        runtimeState.canCrackSlowMoTimer = Math.max(0, runtimeState.canCrackSlowMoTimer - dt);
        dt *= 0.34;
      }

      runtimeState.runTimeSec += dt;
      if (runtimeState.invulnTimer > 0) runtimeState.invulnTimer = Math.max(0, runtimeState.invulnTimer - dt);
      if (runtimeState.duckTimer > 0) runtimeState.duckTimer = Math.max(0, runtimeState.duckTimer - dt);
      if (runtimeState.punchTimer > 0) runtimeState.punchTimer = Math.max(0, runtimeState.punchTimer - dt);
      if (runtimeState.bossFlashTimer > 0) runtimeState.bossFlashTimer = Math.max(0, runtimeState.bossFlashTimer - dt);
      if (runtimeState.shakeIntensity > 0) runtimeState.shakeIntensity = Math.max(0, runtimeState.shakeIntensity - dt * 1.9);
      if (runtimeState.ultimateTimer > 0) runtimeState.ultimateTimer = Math.max(0, runtimeState.ultimateTimer - dt);
      if (runtimeState.bossDefeatAnimTimer > 0) {
        runtimeState.bossDefeatAnimTimer = Math.max(0, runtimeState.bossDefeatAnimTimer - dt);
      }

      const baseSpeed = Math.min(34, 19.5 + runtimeState.distanceM * 0.011);
      const activeSpeed = st.legendModeTimer > 0 || st.speedStartTimer > 0 ? baseSpeed * 1.38 : baseSpeed;
      runtimeState.speed = lerp(runtimeState.speed, activeSpeed, dt * 4);

      const distDelta = runtimeState.speed * dt;
      runtimeState.distanceM += distDelta;
      runtimeState.scoreFloat += distDelta * (st.legendModeTimer > 0 ? 4 : 2);
      if (st.legendModeTimer <= 0) {
        runtimeState.awakeningLevel = Math.max(0.06, runtimeState.awakeningLevel - dt * 0.014);
      }

      // Smooth lane interpolation
      const targetX = LANE_POSITIONS[runtimeState.targetLane];
      runtimeState.playerX = lerp(runtimeState.playerX, targetX, Math.min(1, dt * 14));

      // Jump physics
      if (runtimeState.isJumping || runtimeState.playerY > 0) {
        runtimeState.playerY += runtimeState.playerVy * dt;
        runtimeState.playerVy -= 34 * dt;
        if (runtimeState.playerY <= 0) {
          runtimeState.playerY = 0;
          runtimeState.playerVy = 0;
          runtimeState.isJumping = false;
        }
      }

      // Trigger Boss Encounter
      if (!st.boss.active && runtimeState.distanceM >= runtimeState.nextBossDistance) {
        st.startBossEncounter();
      }

      // Boss AI or Wave Spawner
      if (st.boss.active) {
        runtimeState.bossX = Math.sin(runtimeState.runTimeSec * 1.6) * 2.6;
        runtimeState.bossAttackTimer -= dt;
        if (runtimeState.bossAttackTimer <= 0) {
          runtimeState.bossAttackTimer = 1.35;
          const lane = Math.floor(Math.random() * 3);
          const isWave = Math.random() < 0.42;
          runtimeState.entities.push({
            id: runtimeState.nextEntityId++,
            kind: isWave ? 'boss_wave' : 'boss_pillow',
            lane,
            x: LANE_POSITIONS[lane],
            y: 0,
            z: -34,
            speedZ: runtimeState.speed + 10,
            phaseOffset: Math.random() * 6,
          });
          const bonusLane = (lane + 1 + Math.floor(Math.random() * 2)) % 3;
          runtimeState.entities.push({
            id: runtimeState.nextEntityId++,
            kind: Math.random() < 0.16 ? 'can250' : 'sachet',
            lane: bonusLane,
            x: LANE_POSITIONS[bonusLane],
            y: 1.05,
            z: -42,
            speedZ: runtimeState.speed,
            phaseOffset: Math.random() * 6,
          });
        }
      } else {
        runtimeState.spawnTimer -= dt;
        if (runtimeState.spawnTimer <= 0) {
          runtimeState.spawnTimer = Math.max(0.6, 1.05 - runtimeState.distanceM * 0.0003);
          const spawnZ = -56;
          const primaryLane = Math.floor(Math.random() * 3);
          const roll = Math.random();

          if (roll < 0.36) {
            for (let s = 0; s < 3; s++) {
              runtimeState.entities.push({
                id: runtimeState.nextEntityId++,
                kind: 'sachet',
                lane: primaryLane,
                x: LANE_POSITIONS[primaryLane],
                y: 1.05,
                z: spawnZ - s * 3.6,
                speedZ: runtimeState.speed,
                phaseOffset: s * 0.6,
              });
            }
            const obsLane = (primaryLane + 1 + Math.floor(Math.random() * 2)) % 3;
            const obsKinds = ['kapchai', 'barrier_high', 'chicken'] as const;
            runtimeState.entities.push({
              id: runtimeState.nextEntityId++,
              kind: obsKinds[Math.floor(Math.random() * obsKinds.length)],
              lane: obsLane,
              x: LANE_POSITIONS[obsLane],
              y: 0,
              z: spawnZ - 1.5,
              speedZ: runtimeState.speed,
              phaseOffset: 0,
            });
          } else if (roll < 0.58) {
            runtimeState.entities.push({
              id: runtimeState.nextEntityId++,
              kind: 'npc_sleeping',
              lane: primaryLane,
              x: LANE_POSITIONS[primaryLane],
              y: 0,
              z: spawnZ,
              speedZ: runtimeState.speed,
              woken: false,
              phaseOffset: 0,
            });
          } else if (roll < 0.74) {
            runtimeState.entities.push({
              id: runtimeState.nextEntityId++,
              kind: Math.random() < 0.55 ? 'can250' : 'pack18',
              lane: primaryLane,
              x: LANE_POSITIONS[primaryLane],
              y: 1.15,
              z: spawnZ,
              speedZ: runtimeState.speed,
              phaseOffset: 0,
            });
          } else {
            const safeLane = Math.floor(Math.random() * 3);
            for (let l = 0; l < 3; l++) {
              if (l === safeLane) {
                runtimeState.entities.push({
                  id: runtimeState.nextEntityId++,
                  kind: 'sachet',
                  lane: l,
                  x: LANE_POSITIONS[l],
                  y: 1.05,
                  z: spawnZ,
                  speedZ: runtimeState.speed,
                  phaseOffset: 0,
                });
              } else {
                const kind = Math.random() < 0.4 ? 'kapchai' : Math.random() < 0.68 ? 'barrier_high' : 'chicken';
                runtimeState.entities.push({
                  id: runtimeState.nextEntityId++,
                  kind,
                  lane: l,
                  x: LANE_POSITIONS[l],
                  y: 0,
                  z: spawnZ,
                  speedZ: runtimeState.speed,
                  phaseOffset: 0,
                });
              }
            }
          }
        }
      }

      // Advance entities & collisions
      const px = runtimeState.playerX;
      const py = runtimeState.playerY;
      const isDucking = runtimeState.duckTimer > 0;
      const isPunching = runtimeState.punchTimer > 0;
      const isLegend = st.legendModeTimer > 0;
      const hasMagnet = st.magnetTimer > 0 || isLegend;

      const remyScreenX = width * 0.22;
      const trackBaseY = height * 0.69;

      for (let i = runtimeState.entities.length - 1; i >= 0; i--) {
        const e = runtimeState.entities[i];
        const moveSpeed =
          e.kind === 'boss_pillow' || e.kind === 'boss_wave' ? runtimeState.speed + 10 : runtimeState.speed;
        e.z += moveSpeed * dt;

        if (e.kind === 'sachet' && !e.collected && hasMagnet && e.z > -18 && e.z < 3) {
          e.magnetized = true;
          e.x = lerp(e.x, px, dt * 11);
          e.y = lerp(e.y, py + 1.05, dt * 11);
          e.z = lerp(e.z, 0, dt * 6);
        }

        const dx = Math.abs(e.x - px);
        const dz = Math.abs(e.z);

        if (!e.collected && (e.kind === 'sachet' || e.kind === 'pack18' || e.kind === 'can250')) {
          if (dx < 1.25 && dz < 1.5 && Math.abs(e.y - (py + 1.0)) < 1.8) {
            e.collected = true;
            if (e.kind === 'sachet') {
              st.collectSachet();
              addPop(remyScreenX + 35, trackBaseY - 70, '+1 SACHET!', '#fde047');
            } else if (e.kind === 'pack18') {
              st.collectPack18();
              addPop(remyScreenX + 40, trackBaseY - 95, 'MAGNET 360°!', '#fbbf24');
            } else {
              st.collectCan250();
              addPop(remyScreenX + 45, trackBaseY - 105, 'PSSSHHH!! 2X!', '#f59e0b');
            }
          }
        }

        if (e.kind === 'npc_sleeping' && !e.woken) {
          const wakeR = isLegend ? 5.5 : isPunching ? 2.4 : 1.7;
          if (dx < wakeR && dz < 2.2) {
            e.woken = true;
            st.wakeNpc();
            addPop(remyScreenX + 60, trackBaseY - 85, 'SEGAR!!', '#34d399');
          }
        }

        if (
          !e.hit &&
          (e.kind === 'kapchai' ||
            e.kind === 'barrier_high' ||
            e.kind === 'chicken' ||
            e.kind === 'boss_pillow' ||
            e.kind === 'boss_wave')
        ) {
          if (isPunching && dx < 1.6 && e.z > -3.5 && e.z < 0.8) {
            if (e.kind === 'chicken' || e.kind === 'boss_pillow' || e.kind === 'kapchai') {
              e.hit = true;
              soundEngine.playBossHit();
              runtimeState.hitStopTimer = 0.045;
              runtimeState.scoreFloat += 150;
              addPop(remyScreenX + 75, trackBaseY - 70, 'BAM!! KAW!', '#fbbf24');
              if (e.kind === 'boss_pillow' && st.boss.active) {
                st.damageBoss(12, 'SILAT PARRY PADU!');
              }
              continue;
            }
          }

          if (dx < 0.95 && dz < 1.1) {
            if (isLegend || st.speedStartTimer > 0) {
              e.hit = true;
              soundEngine.playPunch();
              runtimeState.scoreFloat += 100;
              addPop(remyScreenX + 60, trackBaseY - 60, 'HANCUR!!', '#fde047');
              continue;
            }

            if (e.kind === 'barrier_high') {
              if (!isDucking && py < 2.2) {
                e.hit = true;
                st.takeDamage('PALANG NEON');
              }
            } else if (e.kind === 'kapchai' || e.kind === 'chicken' || e.kind === 'boss_wave') {
              if (py < 0.95) {
                e.hit = true;
                st.takeDamage(e.kind === 'kapchai' ? 'HOVER-KAPCHAI' : e.kind === 'chicken' ? 'AYAM CYBER' : 'GELOMBANG');
              }
            } else if (e.kind === 'boss_pillow') {
              if (!isDucking && py < 1.45) {
                e.hit = true;
                st.takeDamage('DRON BANTAL');
              }
            }
          }
        }

        if (e.z > 10 || e.collected || e.hit) {
          runtimeState.entities.splice(i, 1);
        }
      }

      // Advance shockwaves
      for (let i = runtimeState.shockwaves.length - 1; i >= 0; i--) {
        const sw = runtimeState.shockwaves[i];
        sw.radius += dt * 36;
        sw.opacity = Math.max(0, 1 - sw.radius / sw.maxRadius);
        if (sw.radius >= sw.maxRadius) runtimeState.shockwaves.splice(i, 1);
      }

      hudSyncAccum += dt;
      if (hudSyncAccum >= 0.08) {
        st.syncHudTick(runtimeState.distanceM, runtimeState.scoreFloat, runtimeState.awakeningLevel, hudSyncAccum);
        hudSyncAccum = 0;
      }
    };

    const drawComicText = (
      text: string,
      x: number,
      y: number,
      size: number,
      fill: string,
      stroke = '#120821'
    ) => {
      ctx.save();
      ctx.font = `900 ${size}px "Chakra Petch", "Outfit", sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = Math.max(3, size * 0.16);
      ctx.strokeStyle = stroke;
      ctx.lineJoin = 'round';
      ctx.strokeText(text, x, y);
      ctx.fillStyle = fill;
      ctx.fillText(text, x, y);
      ctx.restore();
    };

    const drawAuthenticMalaysiaSkyline = (zone: MalaysiaZoneConfig, scroll: number, awake: number, horizonY: number) => {
      const accent = lerpHex('#c084fc', zone.accentHex, awake);
      const darkSil = lerpHex('#1c0c33', '#1d1428', awake);

      // Sun / Moon disc with comic halftone ring
      const sunX = width * 0.72;
      const sunY = horizonY - Math.min(130, height * 0.17) - awake * 22;
      const sunR = Math.min(72, width * 0.14);
      ctx.save();
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
      ctx.fillStyle = lerpHex('#9333ea', '#ffd97d', awake);
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#120821';
      ctx.stroke();
      ctx.restore();

      // Halftone comic dots along upper sky
      ctx.save();
      ctx.fillStyle = awake > 0.5 ? 'rgba(255,215,120,0.08)' : 'rgba(192,132,252,0.09)';
      const step = 22;
      for (let y = 26; y < horizonY * 0.72; y += step) {
        const dotR = Math.max(1.2, (1 - y / (horizonY * 0.75)) * 4.2);
        for (let x = ((scroll * 0.04) % step) * -1; x < width + step; x += step) {
          ctx.beginPath();
          ctx.arc(x, y, dotR, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // ZONE-SPECIFIC AUTHENTIC MALAYSIAN LANDMARKS
      if (zone.id === 'klcc_kg_baru') {
        // 1. PETRONAS TWIN TOWERS + MENARA KL (KL Tower)
        const baseOffset = -((scroll * 0.12) % (width + 420));
        for (let rep = 0; rep < 2; rep++) {
          const cx = baseOffset + width * 0.58 + rep * (width + 420);
          ctx.save();
          ctx.fillStyle = darkSil;
          ctx.strokeStyle = accent;
          ctx.lineWidth = 2.5;
          // Left & Right Twin Towers with stepped spires
          for (const dx of [-34, 34]) {
            ctx.beginPath();
            ctx.rect(cx + dx - 18, horizonY - 195, 36, 195);
            ctx.rect(cx + dx - 12, horizonY - 230, 24, 35);
            ctx.moveTo(cx + dx, horizonY - 268);
            ctx.lineTo(cx + dx - 7, horizonY - 230);
            ctx.lineTo(cx + dx + 7, horizonY - 230);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
          // Iconic Skybridge
          ctx.fillStyle = accent;
          ctx.fillRect(cx - 24, horizonY - 118, 48, 10);
          // Menara KL (KL Tower) nearby
          const klx = cx + 125;
          ctx.fillStyle = darkSil;
          ctx.fillRect(klx - 7, horizonY - 175, 14, 175);
          ctx.beginPath();
          ctx.ellipse(klx, horizonY - 178, 22, 13, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(klx, horizonY - 191);
          ctx.lineTo(klx, horizonY - 235);
          ctx.stroke();
          ctx.restore();
        }

        // Foreground Parallax: Kampung Baru Stilt Houses & Coconut Palms
        const houseStep = 190;
        const hOff = -((scroll * 0.35) % houseStep);
        for (let x = hOff - houseStep; x < width + houseStep; x += houseStep) {
          // Timber stilt house
          ctx.save();
          ctx.fillStyle = '#4c2614';
          ctx.strokeStyle = '#120821';
          ctx.lineWidth = 3;
          ctx.fillRect(x + 18, horizonY - 58, 76, 46);
          ctx.strokeRect(x + 18, horizonY - 58, 76, 46);
          // Stilts
          ctx.fillRect(x + 24, horizonY - 12, 8, 14);
          ctx.fillRect(x + 80, horizonY - 12, 8, 14);
          // Pitched Malay roof
          ctx.fillStyle = '#8b2615';
          ctx.beginPath();
          ctx.moveTo(x + 6, horizonY - 55);
          ctx.lineTo(x + 56, horizonY - 94);
          ctx.lineTo(x + 106, horizonY - 55);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Glowing kampung windows
          ctx.fillStyle = accent;
          ctx.fillRect(x + 32, horizonY - 46, 18, 18);
          ctx.fillRect(x + 60, horizonY - 46, 18, 18);
          // Coconut palm beside house
          ctx.strokeStyle = '#3f2310';
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.moveTo(x + 142, horizonY);
          ctx.quadraticCurveTo(x + 132, horizonY - 52, x + 146, horizonY - 96);
          ctx.stroke();
          ctx.fillStyle = awake > 0.45 ? '#166534' : '#2e1065';
          ctx.strokeStyle = '#120821';
          ctx.lineWidth = 2.5;
          for (let f = -2; f <= 2; f++) {
            ctx.beginPath();
            ctx.ellipse(x + 146 + f * 14, horizonY - 96 + Math.abs(f) * 5, 22, 7, f * 0.35, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
          ctx.restore();
        }
      } else if (zone.id === 'pasar_malam') {
        // 2. PASAR MALAM JALAN ALOR / JONKER WALK
        const stallStep = 165;
        const sOff = -((scroll * 0.38) % stallStep);
        const labels = ['SATAY', 'KOPI KAW', 'TEH TARIK', 'APAM BALIK'];
        let idx = 0;
        for (let x = sOff - stallStep; x < width + stallStep; x += stallStep) {
          const label = labels[idx++ % labels.length];
          ctx.save();
          // Peranakan shophouse backdrop
          ctx.fillStyle = '#2d1424';
          ctx.strokeStyle = '#120821';
          ctx.lineWidth = 3;
          ctx.fillRect(x + 6, horizonY - 125, 148, 125);
          ctx.strokeRect(x + 6, horizonY - 125, 148, 125);
          // Red & Gold Striped Pasar Malam Canopy
          for (let s = 0; s < 5; s++) {
            ctx.fillStyle = s % 2 === 0 ? '#dc2626' : '#facc15';
            ctx.fillRect(x + 12 + s * 27, horizonY - 72, 27, 22);
            ctx.strokeRect(x + 12 + s * 27, horizonY - 72, 27, 22);
          }
          // Glowing Stall Signboard
          ctx.fillStyle = '#120821';
          ctx.fillRect(x + 28, horizonY - 98, 104, 22);
          ctx.strokeStyle = accent;
          ctx.strokeRect(x + 28, horizonY - 98, 104, 22);
          ctx.fillStyle = '#fde047';
          ctx.font = '900 12px "Chakra Petch", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(label, x + 80, horizonY - 83);
          // Hanging Red Malaysian Lanterns (Tanglung)
          ctx.fillStyle = '#ef4444';
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 2;
          for (const lx of [x + 32, x + 80, x + 128]) {
            ctx.beginPath();
            ctx.arc(lx, horizonY - 38, 10, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
          ctx.restore();
        }
      } else if (zone.id === 'jambatan_penang') {
        // 3. JAMBATAN PULAU PINANG (PENANG BRIDGE) + KOMTAR
        // Sparkling Straits of Malacca water strip
        ctx.fillStyle = lerpHex('#1e1b4b', '#0369a1', awake);
        ctx.fillRect(0, horizonY - 26, width, 28);
        // KOMTAR cylindrical tower on distant George Town shore
        const komtarX = width * 0.16;
        ctx.save();
        ctx.fillStyle = darkSil;
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2.5;
        ctx.fillRect(komtarX - 24, horizonY - 175, 48, 150);
        ctx.strokeRect(komtarX - 24, horizonY - 175, 48, 150);
        // Cable-stayed Penang Bridge Pylons scrolling smoothly!
        const pylonStep = 280;
        const pOff = -((scroll * 0.34) % pylonStep);
        for (let x = pOff - pylonStep; x < width + pylonStep; x += pylonStep) {
          // Twin concrete H-pylon
          ctx.fillStyle = '#e2e8f0';
          ctx.strokeStyle = '#120821';
          ctx.lineWidth = 3;
          ctx.fillRect(x - 16, horizonY - 170, 12, 170);
          ctx.strokeRect(x - 16, horizonY - 170, 12, 170);
          ctx.fillRect(x + 4, horizonY - 170, 12, 170);
          ctx.strokeRect(x + 4, horizonY - 170, 12, 170);
          ctx.fillRect(x - 16, horizonY - 130, 32, 10);
          // Sweeping golden suspension cables
          ctx.strokeStyle = accent;
          ctx.lineWidth = 2;
          for (let c = 1; c <= 4; c++) {
            ctx.beginPath();
            ctx.moveTo(x, horizonY - 164 + c * 8);
            ctx.lineTo(x - c * 32, horizonY - 8);
            ctx.moveTo(x, horizonY - 164 + c * 8);
            ctx.lineTo(x + c * 32, horizonY - 8);
            ctx.stroke();
          }
        }
        ctx.restore();
      } else {
        // 4. JAMBATAN ANGKAT TERENGGANU & WAU BULAN (PANTAI TIMUR)
        // Golden South China Sea strip
        ctx.fillStyle = lerpHex('#1e1b4b', '#0e7490', awake);
        ctx.fillRect(0, horizonY - 24, width, 26);

        // Iconic Terengganu Drawbridge Twin Towers + Skybridge
        const dbStep = 340;
        const dOff = -((scroll * 0.28) % dbStep);
        for (let x = dOff - dbStep; x < width + dbStep; x += dbStep) {
          ctx.save();
          ctx.fillStyle = '#f8fafc';
          ctx.strokeStyle = '#120821';
          ctx.lineWidth = 3;
          // Left & right octagonal-style towers
          ctx.fillRect(x - 52, horizonY - 155, 28, 155);
          ctx.strokeRect(x - 52, horizonY - 155, 28, 155);
          ctx.fillRect(x + 24, horizonY - 155, 28, 155);
          ctx.strokeRect(x + 24, horizonY - 155, 28, 155);
          // Upper skybridge connecting drawbridge towers
          ctx.fillStyle = accent;
          ctx.fillRect(x - 26, horizonY - 130, 52, 20);
          ctx.strokeRect(x - 26, horizonY - 130, 52, 20);
          // Giant glowing Wau Bulan traditional Malaysian kite soaring above!
          const wx = x + 155;
          const wy = horizonY - 145 + Math.sin(scroll * 0.015 + x) * 14;
          ctx.fillStyle = '#f59e0b';
          ctx.strokeStyle = '#120821';
          ctx.lineWidth = 2.5;
          // Upper wings
          ctx.beginPath();
          ctx.ellipse(wx, wy - 12, 34, 11, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          // Crescent moon tail (Bulan)
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.arc(wx, wy + 12, 20, 0, Math.PI);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }

      // Roadside Official Datuk Remy Ishak KV Comic Billboards!
      if (sprites.kv) {
        const bbStep = 380;
        const bOff = -((scroll * 0.52) % bbStep);
        for (let x = bOff - bbStep; x < width + bbStep; x += bbStep) {
          const bw = 62;
          const bh = 88;
          const bx = x + 110;
          const by = horizonY - bh - 12;
          ctx.save();
          // Support post
          ctx.fillStyle = '#27272a';
          ctx.fillRect(bx + bw / 2 - 4, by + bh, 8, 16);
          // Comic Gold Frame
          ctx.fillStyle = '#f59e0b';
          ctx.strokeStyle = '#120821';
          ctx.lineWidth = 3;
          ctx.fillRect(bx - 4, by - 4, bw + 8, bh + 8);
          ctx.strokeRect(bx - 4, by - 4, bw + 8, bh + 8);
          ctx.drawImage(sprites.kv, bx, by, bw, bh);
          ctx.restore();
        }
      }
    };

    const drawComicRemy = (
      cx: number,
      cy: number,
      t: number,
      isShowcase: boolean,
      isPlaying: boolean
    ) => {
      const st = useGameStore.getState();
      const eq = st.profile.equipped;
      const outfit = OUTFIT_2D_STYLES[eq.outfit] || OUTFIT_2D_STYLES.classic_blazer;
      const isLegend = st.legendModeTimer > 0;
      const isDucking = !isShowcase && runtimeState.duckTimer > 0;
      const isPunching = !isShowcase && runtimeState.punchTimer > 0;

      if (!isShowcase && runtimeState.invulnTimer > 0 && !isLegend && Math.floor(t * 16) % 2 === 0) {
        return;
      }

      const jumpPx = isShowcase ? 0 : runtimeState.playerY * 26;
      const scale = isShowcase ? 1.38 : 1.02;
      const runCycle = isPlaying ? t * (isLegend ? 17 : 13) : t * 2.4;
      const bob = isShowcase ? Math.sin(runCycle) * 4 : Math.abs(Math.sin(runCycle)) * 6;

      ctx.save();
      // Ground shadow ellipse
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 6, Math.max(14, 28 * scale - jumpPx * 0.14), 8 * scale, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(cx, cy - jumpPx - bob);
      ctx.scale(scale, isDucking ? scale * 0.65 : scale);

      // Legend Mode Golden Halftone Aura
      if (isLegend) {
        ctx.save();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 4;
        ctx.setLineDash([10, 6]);
        ctx.beginPath();
        ctx.arc(0, -44, 52 + Math.sin(t * 14) * 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Equipped Aura Glow Ring
      if (eq.aura) {
        const auraHex = eq.aura === 'aura_emas' ? '#fbbf24' : eq.aura === 'aura_merah' ? '#ef4444' : '#38bdf8';
        ctx.save();
        ctx.strokeStyle = auraHex;
        ctx.lineWidth = 3;
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.arc(0, -42, 42 + Math.sin(t * 8) * 3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Shield Bubble
      if (st.shieldActive && !isShowcase) {
        ctx.save();
        ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, -44, 50, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      ctx.strokeStyle = '#120821';
      ctx.lineWidth = 3.2;
      ctx.lineJoin = 'round';

      // Legs (animated running stride)
      const legSwing = isShowcase ? 4 : Math.sin(runCycle) * 16;
      ctx.fillStyle = outfit.pants;
      ctx.beginPath();
      ctx.roundRect(-14 - legSwing * 0.4, -26, 12, 26, 5);
      ctx.roundRect(2 + legSwing * 0.4, -26, 12, 26, 5);
      ctx.fill();
      ctx.stroke();
      // White sneakers
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-15 - legSwing * 0.4, -5, 16, 7);
      ctx.strokeRect(-15 - legSwing * 0.4, -5, 16, 7);
      ctx.fillRect(2 + legSwing * 0.4, -5, 16, 7);
      ctx.strokeRect(2 + legSwing * 0.4, -5, 16, 7);

      // Torso / Blazer / Outfit
      ctx.fillStyle = outfit.jacket;
      ctx.beginPath();
      ctx.roundRect(-19, -62, 38, 38, 8);
      ctx.fill();
      ctx.stroke();

      // Inner Shirt V / Tiger stripes
      ctx.fillStyle = outfit.shirt;
      ctx.fillRect(-6, -60, 12, 32);
      if (outfit.stripe) {
        ctx.fillStyle = outfit.trim;
        ctx.fillRect(-17, -52, 34, 5);
        ctx.fillRect(-17, -38, 34, 5);
      }
      // Golden Belt / Sampin
      ctx.fillStyle = outfit.trim;
      ctx.fillRect(-20, -31, 40, eq.outfit === 'baju_melayu_raya' ? 14 : 6);
      ctx.strokeRect(-20, -31, 40, eq.outfit === 'baju_melayu_raya' ? 14 : 6);

      // Punching Arm + Comic Golden Fist Blast!
      const armX = isPunching ? 28 : 14 + Math.cos(runCycle) * 6;
      const armY = isPunching ? -48 : -46;
      ctx.fillStyle = outfit.jacket;
      ctx.beginPath();
      ctx.roundRect(10, -56, isPunching ? 26 : 12, 13, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isPunching || isLegend ? '#fde047' : '#d49b72';
      ctx.beginPath();
      ctx.arc(armX + 6, armY, isPunching ? 12 : 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (isPunching) {
        // Comic burst star!
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(armX + 18, armY, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Head (Stylized Comic Datuk Remy Ishak)
      ctx.fillStyle = '#d49b72';
      ctx.beginPath();
      ctx.roundRect(-15, -90, 30, 29, 9);
      ctx.fill();
      ctx.stroke();
      // Styled dark hair
      ctx.fillStyle = '#181210';
      ctx.beginPath();
      ctx.roundRect(-17, -96, 34, 12, 6);
      ctx.fill();
      ctx.stroke();
      // Expressive eyes & signature goatee/beard
      ctx.fillStyle = isLegend ? '#fde047' : '#111111';
      ctx.fillRect(-5, -80, 5, 5);
      ctx.fillRect(6, -80, 5, 5);
      ctx.fillStyle = '#1c1512';
      ctx.beginPath();
      ctx.roundRect(-6, -69, 18, 8, 3);
      ctx.fill();

      // Equipped Hats (Topi)
      if (eq.hat === 'songkok') {
        ctx.fillStyle = '#111113';
        ctx.fillRect(-16, -108, 32, 16);
        ctx.strokeRect(-16, -108, 32, 16);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(-16, -96, 32, 4);
      } else if (eq.hat === 'cap_alicafe') {
        ctx.fillStyle = '#111111';
        ctx.beginPath();
        ctx.arc(0, -91, 16, Math.PI, 0);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(2, -94, 22, 5);
        ctx.strokeRect(2, -94, 22, 5);
      } else if (eq.hat === 'ikat_kepala') {
        ctx.fillStyle = '#b45309';
        ctx.fillRect(-17, -96, 34, 8);
        ctx.strokeRect(-17, -96, 34, 8);
        ctx.fillStyle = '#fde68a';
        ctx.fillRect(-26, -95, 10, 5);
      }

      // Orbiting 2D Comic Pet (Peneman)
      if (eq.pet) {
        const px = -36 + Math.cos(t * 3.2) * 8;
        const py = -74 + Math.sin(t * 4.5) * 8;
        ctx.save();
        if (eq.pet === 'si_biji_kopi') {
          ctx.fillStyle = '#6b3410';
          ctx.beginPath();
          ctx.ellipse(px, py, 12, 15, -0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(px - 4, py - 3, 3, 3);
          ctx.fillRect(px + 2, py - 3, 3, 3);
        } else {
          // Kucing Oren Cyber
          ctx.fillStyle = '#f97316';
          ctx.beginPath();
          ctx.roundRect(px - 13, py - 11, 26, 22, 6);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(px - 8, py - 4, 18, 6);
        }
        ctx.restore();
      }

      ctx.restore();
    };

    const renderFrame = (now: number) => {
      const rawDt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      // Measure real FPS every 600ms
      fpsFrames++;
      if (now - fpsLast >= 600) {
        runtimeState.currentFps = Math.round((fpsFrames * 1000) / (now - fpsLast));
        fpsFrames = 0;
        fpsLast = now;
      }

      const st = useGameStore.getState();
      const isPlaying = st.screen === 'playing';
      const isShowcase = st.screen === 'title' || st.screen === 'age_gate' || st.screen === 'onboarding';
      const zone = getZoneById(st.activeZoneId);

      tickSimulation(rawDt);

      const moveSpeed = isPlaying ? runtimeState.speed : st.screen === 'paused' ? 0 : 8.5;
      scrollPx += moveSpeed * rawDt * 24;

      const targetAwake = isPlaying ? runtimeState.awakeningLevel : 0.72 + Math.sin(now * 0.001) * 0.1;
      smoothAwake = lerp(smoothAwake, targetAwake, rawDt * 3);

      ctx.save();
      ctx.scale(dpr, dpr);

      // Screen-shake impulse
      if (runtimeState.shakeIntensity > 0 && st.profile.settings.screenShake) {
        const s = runtimeState.shakeIntensity * 14;
        ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
      }

      const horizonY = height * 0.56;
      const laneYs = [height * 0.65, height * 0.74, height * 0.83];

      // 1. COMIC GRADIENT SKY (Kabut Lesu Purple -> Authentic Malaysian Zone Sunrise!)
      const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
      skyGrad.addColorStop(0, lerpHex('#150826', zone.skyAwakeTop, smoothAwake));
      skyGrad.addColorStop(1, lerpHex('#4c1d95', zone.skyAwakeBottom, smoothAwake));
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, horizonY + 10);

      // 2. AUTHENTIC MALAYSIAN LANDMARKS & ROADSIDE BILLBOARDS
      drawAuthenticMalaysiaSkyline(zone, scrollPx, smoothAwake, horizonY);

      // 3. 3-TRACK NEO-BATIK MALAYSIAN STREET HIGHWAY
      ctx.fillStyle = lerpHex('#1b112c', zone.roadHex, smoothAwake);
      ctx.fillRect(0, horizonY, width, height - horizonY);

      // Bold Ink Kerb + Neo-Batik Chevron Border Trim along horizon
      const accent = lerpHex('#c084fc', zone.accentHex, smoothAwake);
      ctx.fillStyle = accent;
      ctx.fillRect(0, horizonY, width, 7);
      ctx.fillStyle = '#120821';
      ctx.fillRect(0, horizonY + 7, width, 4);

      // Scrolling comic road dashes separating the 3 tracks
      const dashStep = 72;
      const dashOff = -(scrollPx % dashStep);
      ctx.fillStyle = accent;
      for (const divY of [(laneYs[0] + laneYs[1]) * 0.5, (laneYs[1] + laneYs[2]) * 0.5]) {
        for (let x = dashOff - dashStep; x < width + dashStep; x += dashStep) {
          ctx.fillRect(x, divY - 2, 36, 4);
        }
      }

      // Legend Mode Comic Speed-Lines!
      if (st.legendModeTimer > 0 && isPlaying) {
        ctx.save();
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.35)';
        ctx.lineWidth = 3;
        for (let i = 0; i < 10; i++) {
          const ly = ((i * 89 + now * 0.2) % height);
          ctx.beginPath();
          ctx.moveTo(width, ly);
          ctx.lineTo(width - 140 - (i % 3) * 60, ly);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 4. SHOCKWAVE RINGS
      for (const sw of runtimeState.shockwaves) {
        const px = width * 0.24;
        const py = laneYs[1];
        ctx.save();
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = sw.opacity;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.ellipse(px, py, sw.radius * 18, sw.radius * 7, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      const tSec = now * 0.001;

      if (isShowcase) {
        // SHOWCASE STAGE: Comic Datuk Remy centered + Real Alicafé Packshots orbiting cleanly!
        const cx = width * 0.5;
        const cy = height * 0.67;

        // Comic halftone sunburst halo behind hero
        ctx.save();
        ctx.fillStyle = 'rgba(251,191,36,0.16)';
        ctx.beginPath();
        ctx.arc(cx, cy - 55, Math.min(130, width * 0.28), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        drawComicRemy(cx, cy, tSec, true, false);

        const spread = Math.min(132, width * 0.29);
        // Left: Official Alicafé 250ml Can
        if (sprites.can250) {
          const bob = Math.sin(tSec * 3.1) * 7;
          ctx.save();
          ctx.translate(cx - spread, cy - 58 + bob);
          ctx.rotate(-0.08);
          ctx.shadowColor = '#f59e0b';
          ctx.shadowBlur = 18;
          ctx.drawImage(sprites.can250, -34, -48, 68, 96);
          ctx.restore();
        }
        // Right: Official Alicafé 18-Sachet Pack
        if (sprites.pack18) {
          const bob = Math.sin(tSec * 2.7 + 1.2) * 7;
          ctx.save();
          ctx.translate(cx + spread, cy - 56 + bob);
          ctx.rotate(0.08);
          ctx.shadowColor = '#fbbf24';
          ctx.shadowBlur = 18;
          ctx.drawImage(sprites.pack18, -42, -43, 84, 86);
          ctx.restore();
        }
        // Above: Official Spinning Alicafé Stick Sachet
        if (sprites.sachet) {
          const bob = Math.sin(tSec * 3.8) * 6;
          ctx.save();
          ctx.translate(cx, cy - 165 + bob);
          ctx.rotate(Math.sin(tSec * 2) * 0.12);
          ctx.shadowColor = '#fde047';
          ctx.shadowBlur = 14;
          ctx.drawImage(sprites.sachet, -58, -13, 116, 26);
          ctx.restore();
        }
      } else {
        // ACTIVE GAMEPLAY RENDERING (Depth-sorted by track lane!)
        const remyX = width * 0.22;
        const laneIndexFloat = (runtimeState.playerX + 2.6) / 2.6; // 0..2
        const remyY = lerp(laneYs[0], laneYs[2], laneIndexFloat * 0.5);

        // Map world z (-56..+6) to horizontal screen X (right -> left!)
        const zToScreenX = (z: number) => remyX + (-z / 44) * (width * 0.85);
        const xToTrackY = (x: number) => lerp(laneYs[0], laneYs[2], ((x + 2.6) / 5.2));

        // Sort entities + Remy back-to-front by track Y
        type DrawItem = { y: number; draw: () => void };
        const queue: DrawItem[] = [];

        queue.push({
          y: remyY,
          draw: () => drawComicRemy(remyX, remyY, tSec, false, isPlaying),
        });

        for (const e of runtimeState.entities) {
          if (e.collected || e.hit) continue;
          const sx = zToScreenX(e.z);
          if (sx < -120 || sx > width + 140) continue;
          const sy = xToTrackY(e.x);

          queue.push({
            y: sy,
            draw: () => {
              ctx.save();
              ctx.translate(sx, sy);

              if (e.kind === 'sachet') {
                const bob = Math.sin(tSec * 5 + e.phaseOffset) * 6;
                if (e.magnetized) {
                  ctx.strokeStyle = '#fde047';
                  ctx.lineWidth = 3;
                  ctx.beginPath();
                  ctx.moveTo(0, -34 + bob);
                  ctx.lineTo(remyX - sx, remyY - sy - 40);
                  ctx.stroke();
                }
                if (sprites.sachet) {
                  ctx.translate(0, -36 + bob);
                  ctx.rotate(Math.sin(tSec * 4 + e.phaseOffset) * 0.25);
                  ctx.shadowColor = '#f59e0b';
                  ctx.shadowBlur = 12;
                  ctx.drawImage(sprites.sachet, -36, -8, 72, 16);
                }
              } else if (e.kind === 'pack18') {
                const bob = Math.sin(tSec * 3.5) * 6;
                ctx.strokeStyle = '#fbbf24';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(0, -40 + bob, 34, 0, Math.PI * 2);
                ctx.stroke();
                if (sprites.pack18) {
                  ctx.drawImage(sprites.pack18, -26, -66 + bob, 52, 54);
                }
              } else if (e.kind === 'can250') {
                const bob = Math.sin(tSec * 4.2) * 7;
                ctx.strokeStyle = '#fde047';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(0, -42 + bob, 34, 0, Math.PI * 2);
                ctx.stroke();
                if (sprites.can250) {
                  ctx.drawImage(sprites.can250, -22, -74 + bob, 44, 62);
                }
              } else if (e.kind === 'npc_sleeping') {
                const woken = Boolean(e.woken);
                const cheerHop = woken ? Math.abs(Math.sin(tSec * 12)) * 14 : 0;
                ctx.strokeStyle = '#120821';
                ctx.lineWidth = 3;
                ctx.fillStyle = woken ? '#f59e0b' : '#4c1d95';
                ctx.beginPath();
                ctx.roundRect(-15, -52 - cheerHop, 30, 34, 6);
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle = '#d49b72';
                ctx.beginPath();
                ctx.arc(0, -64 - cheerHop, 12, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                if (woken) {
                  drawComicText('SEGAR!', 0, -86 - cheerHop, 14, '#fde047');
                } else {
                  drawComicText('Zzz', 8, -82 + Math.sin(tSec * 4) * 4, 15, '#e879f9');
                }
              } else if (e.kind === 'kapchai') {
                // Stylized Comic Hover-Kapchai
                ctx.strokeStyle = '#120821';
                ctx.lineWidth = 3;
                ctx.fillStyle = '#dc2626';
                ctx.beginPath();
                ctx.roundRect(-34, -36, 68, 26, 8);
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle = '#38bdf8';
                ctx.fillRect(-26, -50, 18, 16);
                ctx.strokeRect(-26, -50, 18, 16);
                ctx.fillStyle = '#c084fc';
                ctx.fillRect(-28, -9, 18, 6);
                ctx.fillRect(10, -9, 18, 6);
              } else if (e.kind === 'barrier_high') {
                // Overhead Neon Malaysian Toll/Road Barrier (Duck underneath!)
                ctx.strokeStyle = '#120821';
                ctx.lineWidth = 3;
                ctx.fillStyle = '#3b0764';
                ctx.fillRect(-24, -84, 8, 84);
                ctx.fillRect(16, -84, 8, 84);
                ctx.fillStyle = '#a855f7';
                ctx.fillRect(-30, -86, 60, 26);
                ctx.strokeRect(-30, -86, 60, 26);
                drawComicText('TUNDUK!', 0, -68, 11, '#fde047');
              } else if (e.kind === 'chicken') {
                // Cyber-Chicken
                ctx.strokeStyle = '#120821';
                ctx.lineWidth = 3;
                ctx.fillStyle = '#f8fafc';
                ctx.beginPath();
                ctx.ellipse(0, -20, 20, 16, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                ctx.fillStyle = '#ef4444';
                ctx.fillRect(-10, -42, 12, 10);
                ctx.strokeRect(-10, -42, 12, 10);
                ctx.fillStyle = '#f59e0b';
                ctx.beginPath();
                ctx.moveTo(-18, -22);
                ctx.lineTo(-30, -17);
                ctx.lineTo(-18, -12);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
              } else if (e.kind === 'boss_pillow') {
                ctx.rotate(tSec * 6);
                ctx.fillStyle = '#c084fc';
                ctx.strokeStyle = '#120821';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.roundRect(-24, -46, 48, 30, 10);
                ctx.fill();
                ctx.stroke();
              } else if (e.kind === 'boss_wave') {
                ctx.fillStyle = 'rgba(168, 85, 247, 0.85)';
                ctx.strokeStyle = '#f0abfc';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.roundRect(-22, -26, 44, 24, 8);
                ctx.fill();
                ctx.stroke();
              }

              ctx.restore();
            },
          });
        }

        queue.sort((a, b) => a.y - b.y);
        for (const item of queue) item.draw();

        // TOK LESU 2D COMIC BOSS (Hovering on Right Side)
        if (st.boss.active || runtimeState.bossDefeatAnimTimer > 0) {
          const bx = width * 0.82;
          const by = xToTrackY(runtimeState.bossX) - 64 + Math.sin(tSec * 3.5) * 14;
          const isFlash = runtimeState.bossFlashTimer > 0;
          ctx.save();
          ctx.translate(bx, by);
          if (runtimeState.bossDefeatAnimTimer > 0) {
            ctx.scale(runtimeState.bossDefeatAnimTimer / 1.6, runtimeState.bossDefeatAnimTimer / 1.6);
            ctx.rotate(tSec * 9);
          }
          // Swirling purple phantom halo
          ctx.strokeStyle = '#c084fc';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(0, 0, 56, 0, Math.PI * 2);
          ctx.stroke();
          // Cloaked phantom body
          ctx.fillStyle = isFlash ? '#fde047' : '#3b0764';
          ctx.strokeStyle = '#120821';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(0, -54);
          ctx.lineTo(-42, 48);
          ctx.lineTo(42, 48);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Glowing purple burnout eyes
          ctx.fillStyle = '#f0abfc';
          ctx.fillRect(-18, -22, 12, 7);
          ctx.fillRect(6, -22, 12, 7);
          // Giant Pillow-Staff
          ctx.fillStyle = '#a855f7';
          ctx.beginPath();
          ctx.roundRect(-56, -42, 34, 24, 8);
          ctx.fill();
          ctx.stroke();
          drawComicText('TOK LESU', 0, -64, 14, '#f0abfc');
          ctx.restore();
        }

        // KUASA LAGENDA 2D ULTIMATE FX (Giant 250ml Alicafé Can Drop OR Golden Silat Palm!)
        if (runtimeState.ultimateTimer > 0) {
          const progress = 1 - runtimeState.ultimateTimer / 1.75;
          if (runtimeState.ultimateType === 'tin_gergasi' && sprites.can250) {
            const dropY = lerp(-120, height * 0.56, Math.min(1, progress / 0.28));
            const alpha = progress > 0.78 ? 1 - (progress - 0.78) / 0.22 : 1;
            ctx.save();
            ctx.globalAlpha = Math.max(0, alpha);
            // Golden energy pillar
            ctx.fillStyle = 'rgba(253, 224, 71, 0.35)';
            ctx.fillRect(width * 0.5 - 95, 0, 190, height);
            ctx.shadowColor = '#f59e0b';
            ctx.shadowBlur = 32;
            ctx.drawImage(sprites.can250, width * 0.5 - 78, dropY - 110, 156, 220);
            drawComicText('PSSSHHH!!', width * 0.5, dropY - 122, 36, '#fde047');
            ctx.restore();
          } else {
            const palmX = lerp(remyX + 40, width + 120, progress);
            ctx.save();
            ctx.fillStyle = '#fbbf24';
            ctx.strokeStyle = '#120821';
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.arc(palmX, height * 0.68, 76, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            drawComicText('TAMPARAN LAGENDA!!', palmX, height * 0.68 + 8, 22, '#ffffff');
            ctx.restore();
          }
        }
      }

      // 5. FLOATING COMIC POP-ART SFX TEXTS
      for (let i = popFxs.length - 1; i >= 0; i--) {
        const fx = popFxs[i];
        fx.life -= rawDt;
        fx.y -= rawDt * 48;
        if (fx.life <= 0) {
          popFxs.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, fx.life / fx.maxLife);
        drawComicText(fx.text, fx.x, fx.y, 20, fx.color);
        ctx.restore();
      }

      ctx.restore();
      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      runtimeState.captureSnapshot = null;
    };
  }, []);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (useGameStore.getState().screen !== 'playing') return;
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (useGameStore.getState().screen !== 'playing' || !touchStartRef.current) return;
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);

    if (Math.max(absX, absY) < 26) {
      if (t.clientX > window.innerWidth * 0.45) playerActions.punch(false);
      return;
    }
    if (absX > absY) {
      if (dx < 0) playerActions.moveLeft();
      else playerActions.moveRight();
    } else {
      if (dy < 0) playerActions.jump();
      else playerActions.duck();
    }
  };

  return (
    <div
      className="fixed inset-0 w-full h-full z-0"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}
