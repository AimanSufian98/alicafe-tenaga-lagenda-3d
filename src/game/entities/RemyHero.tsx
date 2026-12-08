import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { AuraId, OutfitId } from '../../data/catalog';
import { useGameStore } from '../../store/gameStore';
import { runtimeState } from '../runtimeState';

interface OutfitPalette {
  torso: string;
  trim: string;
  pants: string;
  accent: string;
  emissive?: string;
}

const OUTFIT_PALETTES: Record<OutfitId, OutfitPalette> = {
  classic_blazer: { torso: '#f1ece1', trim: '#f59e0b', pants: '#111827', accent: '#6b4735' },
  denim_santai: { torso: '#2563eb', trim: '#93c5fd', pants: '#1e3a8a', accent: '#ffffff' },
  batik_santai: { torso: '#7c2d12', trim: '#fbbf24', pants: '#1c1917', accent: '#f59e0b' },
  jersi_harimau: { torso: '#facc15', trim: '#111827', pants: '#111827', accent: '#111827' },
  alicafe_crew: { torso: '#111111', trim: '#dc2626', pants: '#18181b', accent: '#f59e0b', emissive: '#991b1b' },
  baju_melayu_raya: { torso: '#047857', trim: '#fbbf24', pants: '#065f46', accent: '#fde047' },
  pendekar_silat_cyber: {
    torso: '#18181b',
    trim: '#f59e0b',
    pants: '#09090b',
    accent: '#fbbf24',
    emissive: '#d97706',
  },
};

const AURA_COLORS: Record<AuraId, string> = {
  aura_emas: '#fbbf24',
  aura_merah: '#ef4444',
  aura_biru: '#38bdf8',
};

export function RemyHero() {
  const screen = useGameStore((s) => s.screen);
  const equipped = useGameStore((s) => s.profile.equipped);
  const legendModeTimer = useGameStore((s) => s.legendModeTimer);
  const magnetTimer = useGameStore((s) => s.magnetTimer);
  const shieldActive = useGameStore((s) => s.shieldActive);

  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const punchBurstRef = useRef<THREE.Mesh>(null);
  const petRef = useRef<THREE.Group>(null);
  const auraRef = useRef<THREE.Group>(null);
  const legendRingRef = useRef<THREE.Group>(null);

  const palette = OUTFIT_PALETTES[equipped.outfit] || OUTFIT_PALETTES.classic_blazer;
  const auraColor = equipped.aura ? AURA_COLORS[equipped.aura] : null;
  const isLegend = legendModeTimer > 0;

  const auraNodes = useMemo(() => [0, 1, 2, 3, 4, 5], []);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const isPlaying = screen === 'playing';
    const isShowcase = screen === 'title' || screen === 'age_gate' || screen === 'onboarding';

    if (!rootRef.current || !bodyRef.current) return;

    if (isShowcase) {
      // Hero showcase pose facing camera slightly
      rootRef.current.position.set(0, 0, 0);
      rootRef.current.rotation.y = Math.sin(t * 0.65) * 0.28 + Math.PI;
      bodyRef.current.position.y = Math.sin(t * 2.4) * 0.04;
      bodyRef.current.scale.set(1, 1, 1);
      bodyRef.current.rotation.set(0, 0, 0);
      if (leftLegRef.current) leftLegRef.current.rotation.x = 0.08;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -0.08;
      if (leftArmRef.current) leftArmRef.current.rotation.set(0.15, 0, 0.16);
      if (rightArmRef.current) rightArmRef.current.rotation.set(-0.35, 0, -0.22);
      if (punchBurstRef.current) punchBurstRef.current.visible = false;
    } else {
      // Running / Playing pose (facing -Z down the highway)
      rootRef.current.position.set(runtimeState.playerX, runtimeState.playerY, 0);
      const laneLean = (runtimeState.playerX - (runtimeState.targetLane - 1) * 2.6) * 0.14;
      rootRef.current.rotation.y = 0;
      rootRef.current.rotation.z = THREE.MathUtils.clamp(laneLean, -0.25, 0.25);

      // Flicker during brief invulnerability
      if (runtimeState.invulnTimer > 0 && !isLegend) {
        rootRef.current.visible = Math.floor(t * 18) % 2 === 0;
      } else {
        rootRef.current.visible = true;
      }

      const isDucking = runtimeState.duckTimer > 0;
      const isPunching = runtimeState.punchTimer > 0;
      const runCycle = isPlaying ? t * (isLegend ? 16 : 12.5) : 0;

      // Duck / slide squash vs running stride
      const targetScaleY = isDucking ? 0.56 : 1;
      const targetBodyY = isDucking ? -0.34 : Math.abs(Math.sin(runCycle)) * 0.1;
      bodyRef.current.scale.y = THREE.MathUtils.lerp(bodyRef.current.scale.y, targetScaleY, dt * 16);
      bodyRef.current.position.y = THREE.MathUtils.lerp(bodyRef.current.position.y, targetBodyY, dt * 16);
      bodyRef.current.rotation.x = isDucking ? 0.52 : runtimeState.isJumping ? -0.22 : 0.12;

      if (leftLegRef.current && rightLegRef.current) {
        if (runtimeState.isJumping) {
          leftLegRef.current.rotation.x = 0.7;
          rightLegRef.current.rotation.x = -0.5;
        } else if (isDucking) {
          leftLegRef.current.rotation.x = -1.1;
          rightLegRef.current.rotation.x = 0.85;
        } else {
          leftLegRef.current.rotation.x = Math.sin(runCycle) * 0.95;
          rightLegRef.current.rotation.x = -Math.sin(runCycle) * 0.95;
        }
      }

      if (leftArmRef.current && rightArmRef.current) {
        if (isPunching) {
          rightArmRef.current.rotation.x = runtimeState.isLowPunch ? -0.95 : -1.55;
          rightArmRef.current.rotation.z = -0.1;
          leftArmRef.current.rotation.x = 0.7;
        } else {
          leftArmRef.current.rotation.x = -Math.sin(runCycle) * 0.85;
          rightArmRef.current.rotation.x = Math.sin(runCycle) * 0.85;
          leftArmRef.current.rotation.z = 0.12;
          rightArmRef.current.rotation.z = -0.12;
        }
      }

      if (punchBurstRef.current) {
        punchBurstRef.current.visible = isPunching;
        if (isPunching) {
          const s = 0.9 + (0.28 - runtimeState.punchTimer) * 4.5;
          punchBurstRef.current.scale.setScalar(Math.max(0.5, s));
          punchBurstRef.current.position.y = runtimeState.isLowPunch ? 0.55 : 1.18;
        }
      }
    }

    // Orbiting 3D Peneman (Pet)
    if (petRef.current) {
      petRef.current.position.set(
        Math.cos(t * 2.5) * 1.15,
        1.55 + Math.sin(t * 4.2) * 0.16,
        Math.sin(t * 2.5) * 0.65
      );
      petRef.current.rotation.y = -t * 2.5;
    }

    // Equipped Aura particle spin
    if (auraRef.current) {
      auraRef.current.rotation.y += dt * 3.4;
    }

    // Legend Mode golden rings
    if (legendRingRef.current) {
      legendRingRef.current.rotation.y -= dt * 5.2;
      legendRingRef.current.rotation.z = Math.sin(t * 8) * 0.2;
    }
  });

  return (
    <group ref={rootRef}>
      <group ref={bodyRef}>
        {/* TORSO / OUTFIT */}
        <mesh position={[0, 1.18, 0]} castShadow>
          <boxGeometry args={[0.72, 0.82, 0.42]} />
          <meshStandardMaterial
            color={palette.torso}
            roughness={0.48}
            metalness={equipped.outfit === 'pendekar_silat_cyber' ? 0.55 : 0.15}
            emissive={isLegend ? '#f59e0b' : palette.emissive || '#000000'}
            emissiveIntensity={isLegend ? 0.45 : palette.emissive ? 0.25 : 0}
          />
        </mesh>

        {/* Inner shirt / chest emblem stripe */}
        <mesh position={[0, 1.2, -0.215]}>
          <boxGeometry args={[0.24, 0.64, 0.03]} />
          <meshStandardMaterial color={palette.accent} roughness={0.5} />
        </mesh>

        {/* Golden Trim / Sampin / Belt */}
        <mesh position={[0, 0.82, 0]}>
          <boxGeometry args={[0.76, equipped.outfit === 'baju_melayu_raya' ? 0.32 : 0.12, 0.46]} />
          <meshStandardMaterial
            color={palette.trim}
            metalness={0.55}
            roughness={0.28}
            emissive={palette.trim}
            emissiveIntensity={0.22}
          />
        </mesh>

        {/* Jersi Harimau iconic tiger stripes */}
        {equipped.outfit === 'jersi_harimau' && (
          <>
            <mesh position={[-0.24, 1.32, 0]}>
              <boxGeometry args={[0.26, 0.09, 0.44]} />
              <meshStandardMaterial color="#111827" />
            </mesh>
            <mesh position={[0.24, 1.08, 0]}>
              <boxGeometry args={[0.26, 0.09, 0.44]} />
              <meshStandardMaterial color="#111827" />
            </mesh>
          </>
        )}

        {/* HEAD (Stylized Datuk Remy Ishak — clean hair, warm skin, iconic neat goatee/stubble) */}
        <group position={[0, 1.84, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.48, 0.5, 0.48]} />
            <meshStandardMaterial color="#d49b72" roughness={0.58} />
          </mesh>
          {/* Styled dark hair */}
          <mesh position={[0, 0.22, 0.03]} castShadow>
            <boxGeometry args={[0.52, 0.16, 0.52]} />
            <meshStandardMaterial color="#181210" roughness={0.7} />
          </mesh>
          {/* Hair back fade */}
          <mesh position={[0, 0.06, 0.22]}>
            <boxGeometry args={[0.5, 0.34, 0.09]} />
            <meshStandardMaterial color="#181210" roughness={0.75} />
          </mesh>
          {/* Eyes & eyebrows facing -Z (front of Remy) */}
          <mesh position={[-0.11, 0.04, -0.245]}>
            <boxGeometry args={[0.08, 0.06, 0.02]} />
            <meshBasicMaterial color={isLegend ? '#fde047' : '#111111'} />
          </mesh>
          <mesh position={[0.11, 0.04, -0.245]}>
            <boxGeometry args={[0.08, 0.06, 0.02]} />
            <meshBasicMaterial color={isLegend ? '#fde047' : '#111111'} />
          </mesh>
          {/* Signature neat beard/goatee */}
          <mesh position={[0, -0.17, -0.24]}>
            <boxGeometry args={[0.28, 0.13, 0.04]} />
            <meshStandardMaterial color="#1c1512" roughness={0.85} />
          </mesh>

          {/* EQUIPPED TOPI (HATS) */}
          {equipped.hat === 'songkok' && (
            <group position={[0, 0.35, 0]}>
              <mesh castShadow>
                <boxGeometry args={[0.48, 0.26, 0.52]} />
                <meshStandardMaterial color="#111113" roughness={0.85} />
              </mesh>
              <mesh position={[0, -0.09, 0]}>
                <boxGeometry args={[0.5, 0.04, 0.54]} />
                <meshStandardMaterial color="#fbbf24" metalness={0.7} roughness={0.25} />
              </mesh>
            </group>
          )}

          {equipped.hat === 'cap_alicafe' && (
            <group position={[0, 0.31, 0]}>
              <mesh castShadow>
                <sphereGeometry args={[0.29, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
                <meshStandardMaterial color="#111111" roughness={0.5} />
              </mesh>
              {/* Red Alicafé visor brim */}
              <mesh position={[0, 0.01, -0.26]} rotation={[0.1, 0, 0]}>
                <boxGeometry args={[0.46, 0.04, 0.28]} />
                <meshStandardMaterial color="#dc2626" roughness={0.4} />
              </mesh>
              {/* Gold emblem dot */}
              <mesh position={[0, 0.12, -0.26]}>
                <boxGeometry args={[0.14, 0.08, 0.04]} />
                <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={0.4} />
              </mesh>
            </group>
          )}

          {equipped.hat === 'ikat_kepala' && (
            <group position={[0, 0.19, 0]}>
              <mesh>
                <boxGeometry args={[0.54, 0.12, 0.54]} />
                <meshStandardMaterial color="#b45309" roughness={0.45} />
              </mesh>
              <mesh position={[0, 0.12, -0.14]} rotation={[0.25, 0, 0.18]}>
                <coneGeometry args={[0.16, 0.28, 4]} />
                <meshStandardMaterial color="#f59e0b" metalness={0.45} roughness={0.35} />
              </mesh>
              {/* Flowing cloth tail */}
              <mesh position={[0.18, -0.06, 0.36]} rotation={[-0.4, 0, -0.2]}>
                <boxGeometry args={[0.09, 0.38, 0.03]} />
                <meshStandardMaterial color="#fde68a" />
              </mesh>
            </group>
          )}
        </group>

        {/* LEFT ARM */}
        <group ref={leftArmRef} position={[-0.48, 1.48, 0]}>
          <mesh position={[0, -0.28, 0]} castShadow>
            <boxGeometry args={[0.2, 0.64, 0.22]} />
            <meshStandardMaterial color={palette.torso} roughness={0.5} />
          </mesh>
          <mesh position={[0, -0.62, 0]}>
            <boxGeometry args={[0.18, 0.16, 0.18]} />
            <meshStandardMaterial color="#d49b72" />
          </mesh>
        </group>

        {/* RIGHT ARM (Punching arm) */}
        <group ref={rightArmRef} position={[0.48, 1.48, 0]}>
          <mesh position={[0, -0.28, 0]} castShadow>
            <boxGeometry args={[0.2, 0.64, 0.22]} />
            <meshStandardMaterial color={palette.torso} roughness={0.5} />
          </mesh>
          <mesh position={[0, -0.62, 0]}>
            <boxGeometry args={[0.19, 0.18, 0.19]} />
            <meshStandardMaterial
              color={isLegend ? '#fde047' : '#d49b72'}
              emissive={isLegend ? '#f59e0b' : '#000000'}
              emissiveIntensity={isLegend ? 1.2 : 0}
            />
          </mesh>
        </group>

        {/* LEFT LEG */}
        <group ref={leftLegRef} position={[-0.19, 0.76, 0]}>
          <mesh position={[0, -0.34, 0]} castShadow>
            <boxGeometry args={[0.24, 0.68, 0.26]} />
            <meshStandardMaterial color={palette.pants} roughness={0.65} />
          </mesh>
          <mesh position={[0, -0.7, -0.05]}>
            <boxGeometry args={[0.25, 0.14, 0.36]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.4} />
          </mesh>
        </group>

        {/* RIGHT LEG */}
        <group ref={rightLegRef} position={[0.19, 0.76, 0]}>
          <mesh position={[0, -0.34, 0]} castShadow>
            <boxGeometry args={[0.24, 0.68, 0.26]} />
            <meshStandardMaterial color={palette.pants} roughness={0.65} />
          </mesh>
          <mesh position={[0, -0.7, -0.05]}>
            <boxGeometry args={[0.25, 0.14, 0.36]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.4} />
          </mesh>
        </group>

        {/* SILAT PUNCH ENERGY BURST */}
        <mesh ref={punchBurstRef} position={[0.32, 1.15, -1.05]} visible={false}>
          <icosahedronGeometry args={[0.45, 1]} />
          <meshBasicMaterial color="#fde047" transparent opacity={0.82} wireframe />
        </mesh>
      </group>

      {/* EQUIPPED 3D ORBITING PET (PENEMAN) */}
      {equipped.pet && (
        <group ref={petRef}>
          {equipped.pet === 'si_biji_kopi' ? (
            <group>
              <mesh castShadow scale={[0.85, 1.15, 0.72]}>
                <sphereGeometry args={[0.28, 14, 14]} />
                <meshStandardMaterial
                  color="#6b3410"
                  roughness={0.35}
                  emissive="#b45309"
                  emissiveIntensity={0.25}
                />
              </mesh>
              {/* Coffee bean center crease */}
              <mesh position={[0, 0, -0.19]}>
                <boxGeometry args={[0.04, 0.42, 0.05]} />
                <meshBasicMaterial color="#1f0d03" />
              </mesh>
              {/* Cute glowing eyes */}
              <mesh position={[-0.09, 0.06, -0.21]}>
                <sphereGeometry args={[0.04, 8, 8]} />
                <meshBasicMaterial color="#fef08a" />
              </mesh>
              <mesh position={[0.09, 0.06, -0.21]}>
                <sphereGeometry args={[0.04, 8, 8]} />
                <meshBasicMaterial color="#fef08a" />
              </mesh>
            </group>
          ) : (
            /* Kucing Oren Cyber */
            <group>
              <mesh castShadow>
                <boxGeometry args={[0.38, 0.34, 0.42]} />
                <meshStandardMaterial color="#f97316" roughness={0.45} />
              </mesh>
              {/* Ears */}
              <mesh position={[-0.13, 0.24, -0.04]}>
                <coneGeometry args={[0.08, 0.16, 4]} />
                <meshStandardMaterial color="#ea580c" />
              </mesh>
              <mesh position={[0.13, 0.24, -0.04]}>
                <coneGeometry args={[0.08, 0.16, 4]} />
                <meshStandardMaterial color="#ea580c" />
              </mesh>
              {/* Cyber Neon Visor */}
              <mesh position={[0, 0.04, -0.22]}>
                <boxGeometry args={[0.32, 0.1, 0.04]} />
                <meshBasicMaterial color="#38bdf8" />
              </mesh>
            </group>
          )}
        </group>
      )}

      {/* EQUIPPED 3D AURA TRAIL */}
      {auraColor && (
        <group ref={auraRef} position={[0, 0.85, 0]}>
          {auraNodes.map((n) => {
            const ang = (n / auraNodes.length) * Math.PI * 2;
            return (
              <mesh
                key={n}
                position={[Math.cos(ang) * 0.88, ((n % 3) - 1) * 0.38, Math.sin(ang) * 0.88]}
              >
                <octahedronGeometry args={[0.09, 0]} />
                <meshBasicMaterial color={auraColor} transparent opacity={0.85} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* ACTIVE PERISAI (SHIELD) BUBBLE */}
      {shieldActive && screen === 'playing' && (
        <mesh position={[0, 1.1, 0]}>
          <sphereGeometry args={[1.18, 20, 16]} />
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.22} wireframe />
        </mesh>
      )}

      {/* ACTIVE MAGNET RING */}
      {magnetTimer > 0 && screen === 'playing' && (
        <mesh position={[0, 0.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.45, 0.045, 8, 32]} />
          <meshBasicMaterial color="#fde047" transparent opacity={0.7} />
        </mesh>
      )}

      {/* LEGEND MODE (250ML CAN) GOLDEN LIGHTNING AURA */}
      {isLegend && screen === 'playing' && (
        <group ref={legendRingRef} position={[0, 1.15, 0]}>
          <mesh rotation={[0.5, 0, 0.25]}>
            <torusGeometry args={[1.25, 0.06, 10, 32]} />
            <meshBasicMaterial color="#fde047" />
          </mesh>
          <mesh rotation={[-0.6, 0.4, -0.3]}>
            <torusGeometry args={[1.42, 0.04, 10, 32]} />
            <meshBasicMaterial color="#f59e0b" />
          </mesh>
        </group>
      )}
    </group>
  );
}
