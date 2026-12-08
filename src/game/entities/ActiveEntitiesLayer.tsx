import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ActiveEntity, LANE_POSITIONS, runtimeState } from '../runtimeState';
import { Can250ml3D, Pack18s3D, Sachet3D } from '../assets/PackshotModels';
import { useGameStore } from '../../store/gameStore';
import { soundEngine } from '../audio/soundEngine';

/** Stylized 3D Hover-Kapchai obstacle (jump over or switch lanes) */
function HoverKapchaiMesh() {
  return (
    <group position={[0, 0.55, 0]}>
      {/* Main bike body */}
      <mesh castShadow>
        <boxGeometry args={[0.92, 0.58, 1.85]} />
        <meshStandardMaterial color="#dc2626" metalness={0.45} roughness={0.32} />
      </mesh>
      {/* Windshield & headlight */}
      <mesh position={[0, 0.42, 0.52]} rotation={[0.35, 0, 0]}>
        <boxGeometry args={[0.72, 0.42, 0.14]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.8} transparent opacity={0.85} />
      </mesh>
      {/* Glowing hover thrusters underneath */}
      <mesh position={[0, -0.32, 0.6]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.28, 0.06, 8, 18]} />
        <meshBasicMaterial color="#c084fc" />
      </mesh>
      <mesh position={[0, -0.32, -0.6]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.28, 0.06, 8, 18]} />
        <meshBasicMaterial color="#c084fc" />
      </mesh>
    </group>
  );
}

/** High Overhead Holographic Barrier (Duck / Slide underneath!) */
function HighBarrierMesh() {
  return (
    <group>
      {/* Left & Right neon support pillars */}
      <mesh position={[-1.08, 1.2, 0]}>
        <boxGeometry args={[0.16, 2.4, 0.18]} />
        <meshStandardMaterial color="#3b0764" metalness={0.5} roughness={0.3} />
      </mesh>
      <mesh position={[1.08, 1.2, 0]}>
        <boxGeometry args={[0.16, 2.4, 0.18]} />
        <meshStandardMaterial color="#3b0764" metalness={0.5} roughness={0.3} />
      </mesh>
      {/* Overhead glowing warning beam at y = 1.65 (clear below y=1.15 when ducking!) */}
      <mesh position={[0, 1.72, 0]} castShadow>
        <boxGeometry args={[2.32, 0.72, 0.34]} />
        <meshStandardMaterial
          color="#a855f7"
          emissive="#c084fc"
          emissiveIntensity={1.1}
          roughness={0.3}
        />
      </mesh>
      {/* Amber chevron accent stripe */}
      <mesh position={[0, 1.42, 0.19]}>
        <boxGeometry args={[2.1, 0.1, 0.04]} />
        <meshBasicMaterial color="#fde047" />
      </mesh>
    </group>
  );
}

/** Cyber-Chicken obstacle (Low Punch or Jump over!) */
function CyberChickenMesh() {
  return (
    <group position={[0, 0.45, 0]}>
      <mesh castShadow>
        <boxGeometry args={[0.68, 0.56, 0.88]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.4} metalness={0.25} />
      </mesh>
      {/* Red glowing cyber comb */}
      <mesh position={[0, 0.42, 0.25]}>
        <boxGeometry args={[0.14, 0.26, 0.32]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.1} />
      </mesh>
      {/* Golden beak */}
      <mesh position={[0, 0.12, 0.56]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.12, 0.28, 4]} />
        <meshStandardMaterial color="#f59e0b" />
      </mesh>
      {/* Visor */}
      <mesh position={[0, 0.22, 0.45]}>
        <boxGeometry args={[0.52, 0.12, 0.05]} />
        <meshBasicMaterial color="#c084fc" />
      </mesh>
    </group>
  );
}

/** Sleeping Malaysian Citizen NPC (Wakes up into golden cheering celebration!) */
function CitizenNpcMesh({ woken }: { woken: boolean }) {
  return (
    <group position={[0, 0, 0]}>
      {/* Torso */}
      <mesh position={[0, woken ? 1.1 : 0.92, 0]} rotation={[woken ? 0 : 0.35, 0, 0]} castShadow>
        <boxGeometry args={[0.64, 0.85, 0.38]} />
        <meshStandardMaterial
          color={woken ? '#f59e0b' : '#4c1d95'}
          emissive={woken ? '#fbbf24' : '#3b0764'}
          emissiveIntensity={woken ? 0.75 : 0.2}
          roughness={0.5}
        />
      </mesh>
      {/* Head */}
      <mesh position={[0, woken ? 1.78 : 1.48, woken ? 0 : 0.22]}>
        <boxGeometry args={[0.42, 0.42, 0.42]} />
        <meshStandardMaterial color="#d49b72" />
      </mesh>
      {/* Legs */}
      <mesh position={[0, 0.36, 0]}>
        <boxGeometry args={[0.54, 0.72, 0.32]} />
        <meshStandardMaterial color={woken ? '#1e293b' : '#1f1633'} />
      </mesh>
      {/* Arms raised cheering when woken! */}
      {woken ? (
        <>
          <mesh position={[-0.44, 1.65, 0]} rotation={[0, 0, 0.45]}>
            <boxGeometry args={[0.18, 0.6, 0.18]} />
            <meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={0.6} />
          </mesh>
          <mesh position={[0.44, 1.65, 0]} rotation={[0, 0, -0.45]}>
            <boxGeometry args={[0.18, 0.6, 0.18]} />
            <meshStandardMaterial color="#fde047" emissive="#f59e0b" emissiveIntensity={0.6} />
          </mesh>
          <mesh position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.65, 0.88, 24]} />
            <meshBasicMaterial color="#fde047" side={THREE.DoubleSide} />
          </mesh>
        </>
      ) : (
        /* Floating purple Zzz sleep diamond above sleepy NPC */
        <group position={[0, 2.25, 0]}>
          <mesh>
            <octahedronGeometry args={[0.22, 0]} />
            <meshBasicMaterial color="#c084fc" />
          </mesh>
          <mesh position={[0.25, 0.32, 0]}>
            <octahedronGeometry args={[0.14, 0]} />
            <meshBasicMaterial color="#e879f9" />
          </mesh>
        </group>
      )}
    </group>
  );
}

/** Tok Lesu Boss Projectile: Glowing Pillow-Drone */
function BossPillowMesh() {
  return (
    <group position={[0, 1.05, 0]}>
      <mesh castShadow scale={[1.25, 0.72, 0.65]}>
        <boxGeometry args={[1.1, 1.0, 0.9]} />
        <meshStandardMaterial
          color="#a855f7"
          emissive="#d946ef"
          emissiveIntensity={1.2}
          roughness={0.35}
        />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.85, 0.05, 8, 20]} />
        <meshBasicMaterial color="#f0abfc" />
      </mesh>
    </group>
  );
}

/** Tok Lesu Boss Projectile: Low Purple Yawn-Wave (Jump over!) */
function BossWaveMesh() {
  return (
    <group position={[0, 0.42, 0]}>
      <mesh>
        <boxGeometry args={[2.1, 0.68, 0.55]} />
        <meshStandardMaterial
          color="#7e22ce"
          emissive="#c084fc"
          emissiveIntensity={1.6}
          transparent
          opacity={0.86}
        />
      </mesh>
    </group>
  );
}

/** Individual Entity Node synced smoothly to runtimeState without triggering React re-renders every frame */
function EntityNode({ entity }: { entity: ActiveEntity }) {
  const ref = useRef<THREE.Group>(null);
  const [isWoken, setIsWoken] = useState(Boolean(entity.woken));

  useFrame((state) => {
    if (!ref.current) return;
    ref.current.position.set(entity.x, entity.y, entity.z);
    if (entity.kind === 'boss_pillow') {
      ref.current.rotation.z = state.clock.elapsedTime * 5;
    }
    if (entity.kind === 'npc_sleeping' && entity.woken && !isWoken) {
      setIsWoken(true);
    }
    if (entity.woken) {
      ref.current.position.y = Math.abs(Math.sin(state.clock.elapsedTime * 9)) * 0.45;
    }
    ref.current.visible = !entity.collected && !entity.hit;
  });

  return (
    <group ref={ref} position={[entity.x, entity.y, entity.z]}>
      {entity.kind === 'sachet' && <Sachet3D scale={1.15} magnetized={entity.magnetized} />}
      {entity.kind === 'pack18' && <Pack18s3D scale={1.08} />}
      {entity.kind === 'can250' && <Can250ml3D scale={1.25} showLightning />}
      {entity.kind === 'npc_sleeping' && <CitizenNpcMesh woken={isWoken} />}
      {entity.kind === 'kapchai' && <HoverKapchaiMesh />}
      {entity.kind === 'barrier_high' && <HighBarrierMesh />}
      {entity.kind === 'chicken' && <CyberChickenMesh />}
      {entity.kind === 'boss_pillow' && <BossPillowMesh />}
      {entity.kind === 'boss_wave' && <BossWaveMesh />}
    </group>
  );
}

/** Core Gameplay Simulation & Entity Renderer */
export function ActiveEntitiesLayer() {
  const screen = useGameStore((s) => s.screen);
  const [renderList, setRenderList] = useState<ActiveEntity[]>([]);
  const hudSyncAccum = useRef(0);
  const listDirty = useRef(false);

  useFrame((_, rawDelta) => {
    if (screen !== 'playing') {
      if (renderList.length > 0 && screen !== 'paused') {
        setRenderList([]);
      }
      return;
    }

    const st = useGameStore.getState();
    let dt = Math.min(rawDelta, 0.05);

    // Hit-stop micro-freeze for juicy silat impact!
    if (runtimeState.hitStopTimer > 0) {
      runtimeState.hitStopTimer = Math.max(0, runtimeState.hitStopTimer - dt);
      return;
    }

    // 0.4s dramatic slow-mo when cracking open a 250ml Alicafé Can!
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

    // Speed calculation (ramps smoothly with distance, boosted during Legend Mode / Mula Laju)
    const baseSpeed = Math.min(34, 19.5 + runtimeState.distanceM * 0.011);
    const activeSpeed =
      st.legendModeTimer > 0 || st.speedStartTimer > 0 ? baseSpeed * 1.38 : baseSpeed;
    runtimeState.speed = THREE.MathUtils.lerp(runtimeState.speed, activeSpeed, dt * 4);

    // Advance distance & passive score
    const distDelta = runtimeState.speed * dt;
    runtimeState.distanceM += distDelta;
    runtimeState.scoreFloat += distDelta * (st.legendModeTimer > 0 ? 4 : 2);

    // Gentle Kabut Lesu fog creep when not in Legend Mode (encourages waking NPCs & grabbing Alicafé!)
    if (st.legendModeTimer <= 0) {
      runtimeState.awakeningLevel = Math.max(0.06, runtimeState.awakeningLevel - dt * 0.014);
    }

    // Player horizontal lane smooth lerp
    const targetX = LANE_POSITIONS[runtimeState.targetLane];
    runtimeState.playerX = THREE.MathUtils.lerp(runtimeState.playerX, targetX, Math.min(1, dt * 14));

    // Player vertical jump physics
    if (runtimeState.isJumping || runtimeState.playerY > 0) {
      runtimeState.playerY += runtimeState.playerVy * dt;
      runtimeState.playerVy -= 34 * dt; // snappy arcade gravity
      if (runtimeState.playerY <= 0) {
        runtimeState.playerY = 0;
        runtimeState.playerVy = 0;
        runtimeState.isJumping = false;
      }
    }

    // Trigger 3D Boss Encounter against Tok Lesu when reaching milestone!
    if (!st.boss.active && runtimeState.distanceM >= runtimeState.nextBossDistance) {
      st.startBossEncounter();
    }

    // Boss AI: Hover across lanes and launch Pillow-Drones / Yawn-Waves
    if (st.boss.active) {
      runtimeState.bossX = Math.sin(runtimeState.runTimeSec * 1.6) * 2.7;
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
          z: runtimeState.bossZ + 2,
          speedZ: runtimeState.speed + 10,
          phaseOffset: Math.random() * 6,
        });
        // Also toss helpful sachets / 250ml cans during Boss fight so player charges KUASA!
        const bonusLane = (lane + 1 + Math.floor(Math.random() * 2)) % 3;
        const isCan = Math.random() < 0.16;
        runtimeState.entities.push({
          id: runtimeState.nextEntityId++,
          kind: isCan ? 'can250' : 'sachet',
          lane: bonusLane,
          x: LANE_POSITIONS[bonusLane],
          y: 1.05,
          z: -48,
          speedZ: runtimeState.speed,
          phaseOffset: Math.random() * 6,
        });
        listDirty.current = true;
      }
    } else {
      // Standard Neo-Kampung Wave Spawner
      runtimeState.spawnTimer -= dt;
      if (runtimeState.spawnTimer <= 0) {
        runtimeState.spawnTimer = Math.max(0.58, 1.05 - runtimeState.distanceM * 0.0003);
        const spawnZ = -74;
        const primaryLane = Math.floor(Math.random() * 3);
        const roll = Math.random();

        if (roll < 0.34) {
          // Row of 3 spinning 3D Alicafé Sachets
          for (let s = 0; s < 3; s++) {
            runtimeState.entities.push({
              id: runtimeState.nextEntityId++,
              kind: 'sachet',
              lane: primaryLane,
              x: LANE_POSITIONS[primaryLane],
              y: 1.05,
              z: spawnZ - s * 3.8,
              speedZ: runtimeState.speed,
              phaseOffset: s * 0.6,
            });
          }
          // Accompanying obstacle in another lane
          const obsLane = (primaryLane + 1 + Math.floor(Math.random() * 2)) % 3;
          const obsKinds = ['kapchai', 'barrier_high', 'chicken'] as const;
          const obsKind = obsKinds[Math.floor(Math.random() * obsKinds.length)];
          runtimeState.entities.push({
            id: runtimeState.nextEntityId++,
            kind: obsKind,
            lane: obsLane,
            x: LANE_POSITIONS[obsLane],
            y: 0,
            z: spawnZ - 2,
            speedZ: runtimeState.speed,
            phaseOffset: 0,
          });
        } else if (roll < 0.56) {
          // Sleeping Citizen NPC waiting to be woken + sachet lead-in!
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
          runtimeState.entities.push({
            id: runtimeState.nextEntityId++,
            kind: 'sachet',
            lane: primaryLane,
            x: LANE_POSITIONS[primaryLane],
            y: 1.05,
            z: spawnZ + 4,
            speedZ: runtimeState.speed,
            phaseOffset: 0,
          });
        } else if (roll < 0.72) {
          // Special Real-Packshot Hero Pickup: 18-Sachet Pack or 250ml Can!
          const isCan = Math.random() < 0.55;
          runtimeState.entities.push({
            id: runtimeState.nextEntityId++,
            kind: isCan ? 'can250' : 'pack18',
            lane: primaryLane,
            x: LANE_POSITIONS[primaryLane],
            y: 1.2,
            z: spawnZ,
            speedZ: runtimeState.speed,
            phaseOffset: 0,
          });
        } else {
          // Two-lane obstacle pattern (always leaves at least 1 safe lane!)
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
              const kind =
                Math.random() < 0.4
                  ? 'kapchai'
                  : Math.random() < 0.65
                  ? 'barrier_high'
                  : 'chicken';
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
        listDirty.current = true;
      }
    }

    // Advance all entities & evaluate collisions
    const px = runtimeState.playerX;
    const py = runtimeState.playerY;
    const isDucking = runtimeState.duckTimer > 0;
    const isPunching = runtimeState.punchTimer > 0;
    const isLegend = st.legendModeTimer > 0;
    const hasMagnet = st.magnetTimer > 0 || isLegend;

    for (let i = runtimeState.entities.length - 1; i >= 0; i--) {
      const e = runtimeState.entities[i];
      const moveSpeed =
        e.kind === 'boss_pillow' || e.kind === 'boss_wave' ? runtimeState.speed + 10 : runtimeState.speed;
      e.z += moveSpeed * dt;

      // 360° Sachet Magnet Vortex pull toward Remy!
      if (e.kind === 'sachet' && !e.collected && hasMagnet && e.z > -18 && e.z < 3) {
        e.magnetized = true;
        e.x = THREE.MathUtils.lerp(e.x, px, dt * 11);
        e.y = THREE.MathUtils.lerp(e.y, py + 1.1, dt * 11);
        e.z = THREE.MathUtils.lerp(e.z, 0, dt * 6);
      }

      const dx = Math.abs(e.x - px);
      const dz = Math.abs(e.z);

      // Collectibles
      if (!e.collected && (e.kind === 'sachet' || e.kind === 'pack18' || e.kind === 'can250')) {
        if (dx < 1.25 && dz < 1.45 && Math.abs(e.y - (py + 1.0)) < 1.8) {
          e.collected = true;
          if (e.kind === 'sachet') st.collectSachet();
          else if (e.kind === 'pack18') st.collectPack18();
          else if (e.kind === 'can250') st.collectCan250();
        }
      }

      // Sleeping Citizen NPC — wake on nearby aura, Legend Mode, or Punch!
      if (e.kind === 'npc_sleeping' && !e.woken) {
        const wakeRadiusX = isLegend ? 5.5 : isPunching ? 2.4 : 1.7;
        const wakeRadiusZ = isLegend ? 4.5 : isPunching ? 3.0 : 2.1;
        if (dx < wakeRadiusX && dz < wakeRadiusZ) {
          e.woken = true;
          st.wakeNpc();
        }
      }

      // Obstacles & Boss Projectiles
      if (
        !e.hit &&
        (e.kind === 'kapchai' ||
          e.kind === 'barrier_high' ||
          e.kind === 'chicken' ||
          e.kind === 'boss_pillow' ||
          e.kind === 'boss_wave')
      ) {
        // Silat Punch / Parry Window!
        if (isPunching && dx < 1.55 && e.z > -3.4 && e.z < 0.8) {
          if (e.kind === 'chicken' || e.kind === 'boss_pillow' || e.kind === 'kapchai') {
            e.hit = true;
            soundEngine.playBossHit();
            runtimeState.hitStopTimer = 0.045;
            runtimeState.scoreFloat += 150;
            if (e.kind === 'boss_pillow' && st.boss.active) {
              // Silat-Parry counter-damage to Tok Lesu!
              st.damageBoss(12, 'SILAT PARRY PADU!');
            } else {
              st.pushCallout('TUMBUKAN KAW!!', '+150 Skor', 'gold');
            }
            continue;
          }
        }

        // Standard hitbox check
        if (dx < 0.95 && dz < 1.05) {
          if (isLegend || st.speedStartTimer > 0) {
            // Unstoppable golden aura smashes straight through!
            e.hit = true;
            soundEngine.playPunch();
            runtimeState.scoreFloat += 100;
            continue;
          }

          if (e.kind === 'barrier_high') {
            // Safe if ducking!
            if (!isDucking && py < 2.2) {
              e.hit = true;
              st.takeDamage('PALANG NEON');
            }
          } else if (e.kind === 'kapchai' || e.kind === 'chicken' || e.kind === 'boss_wave') {
            // Safe if jumping high enough!
            if (py < 0.95) {
              e.hit = true;
              const label =
                e.kind === 'kapchai'
                  ? 'HOVER-KAPCHAI'
                  : e.kind === 'chicken'
                  ? 'AYAM CYBER'
                  : 'GELOMBANG MENGUAP';
              st.takeDamage(label);
            }
          } else if (e.kind === 'boss_pillow') {
            if (!isDucking && py < 1.45) {
              e.hit = true;
              st.takeDamage('DRON BANTAL');
            }
          }
        }
      }

      // Remove passed / collected / smashed entities
      if (e.z > 10 || e.collected || e.hit) {
        runtimeState.entities.splice(i, 1);
        listDirty.current = true;
      }
    }

    if (listDirty.current) {
      listDirty.current = false;
      setRenderList([...runtimeState.entities]);
    }

    // Sync throttled HUD metrics (~12 Hz)
    hudSyncAccum.current += dt;
    if (hudSyncAccum.current >= 0.08) {
      st.syncHudTick(
        runtimeState.distanceM,
        runtimeState.scoreFloat,
        runtimeState.awakeningLevel,
        hudSyncAccum.current
      );
      hudSyncAccum.current = 0;
    }
  });

  return (
    <group>
      {renderList.map((entity) => (
        <EntityNode key={entity.id} entity={entity} />
      ))}
    </group>
  );
}
