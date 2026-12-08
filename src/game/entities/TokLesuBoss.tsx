import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { runtimeState } from '../runtimeState';
import { useGameStore } from '../../store/gameStore';
import { Can250ml3D } from '../assets/PackshotModels';

export function TokLesuBossAndUltimates() {
  const bossActive = useGameStore((s) => s.boss.active);

  const bossGroupRef = useRef<THREE.Group>(null);
  const staffRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const tinDropRef = useRef<THREE.Group>(null);
  const palmRef = useRef<THREE.Group>(null);
  const beamRef = useRef<THREE.Mesh>(null);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;

    // 1. TOK LESU (Burnout Phantom) Hover & Telegraph Animation
    if (bossGroupRef.current) {
      const showBoss = bossActive || runtimeState.bossDefeatAnimTimer > 0;
      bossGroupRef.current.visible = showBoss;
      if (showBoss) {
        if (runtimeState.bossDefeatAnimTimer > 0) {
          runtimeState.bossDefeatAnimTimer = Math.max(0, runtimeState.bossDefeatAnimTimer - dt);
          bossGroupRef.current.position.y += dt * 7;
          bossGroupRef.current.rotation.y += dt * 11;
          bossGroupRef.current.scale.setScalar(
            Math.max(0.01, runtimeState.bossDefeatAnimTimer / 1.6)
          );
        } else {
          // Hover smoothly in front of Remy at z ~ -18
          runtimeState.bossZ = THREE.MathUtils.lerp(runtimeState.bossZ, -17.5, dt * 3.2);
          bossGroupRef.current.position.set(
            runtimeState.bossX,
            2.3 + Math.sin(t * 2.8) * 0.42,
            runtimeState.bossZ
          );
          bossGroupRef.current.rotation.y = Math.sin(t * 1.4) * 0.18;
          const flashScale = runtimeState.bossFlashTimer > 0 ? 1.16 : 1;
          bossGroupRef.current.scale.setScalar(flashScale);
        }
      }
    }

    if (staffRef.current) {
      staffRef.current.rotation.z = -0.35 + Math.sin(t * 3.5) * 0.25;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z += dt * 2.1;
    }

    // 2. KUASA LAGENDA ULTIMATE ANIMATION (Tin Gergasi / Tamparan Lagenda)
    if (runtimeState.ultimateTimer > 0) {
      runtimeState.ultimateTimer = Math.max(0, runtimeState.ultimateTimer - dt);
      const progress = 1 - runtimeState.ultimateTimer / 1.75; // 0 -> 1

      if (runtimeState.ultimateType === 'tin_gergasi' && tinDropRef.current) {
        tinDropRef.current.visible = true;
        if (palmRef.current) palmRef.current.visible = false;

        // Slam down from sky (y=26 -> y=2.6) in first 25%, then pop & hover with golden beam!
        const dropT = Math.min(1, progress / 0.26);
        const eased = 1 - Math.pow(1 - dropT, 3);
        const yPos = THREE.MathUtils.lerp(24, 2.5, eased);
        const fadeOut = progress > 0.78 ? 1 - (progress - 0.78) / 0.22 : 1;
        tinDropRef.current.position.set(0, yPos, -10.5);
        tinDropRef.current.scale.setScalar(Math.max(0.01, fadeOut));

        if (beamRef.current) {
          beamRef.current.visible = progress >= 0.22;
          beamRef.current.scale.set(1 + progress * 4.2, 1, 1 + progress * 4.2);
          (beamRef.current.material as THREE.MeshBasicMaterial).opacity = Math.max(
            0,
            (1 - progress) * 0.55
          );
        }
      } else if (runtimeState.ultimateType === 'tamparan_lagenda' && palmRef.current) {
        palmRef.current.visible = true;
        if (tinDropRef.current) tinDropRef.current.visible = false;
        // Giant golden silat energy palm sweeps down the 3-lane highway!
        const zSweep = THREE.MathUtils.lerp(-1.5, -34, progress);
        palmRef.current.position.set(0, 2.2, zSweep);
        const sc = 1 + Math.sin(progress * Math.PI) * 1.1;
        palmRef.current.scale.setScalar(sc);
      }
    } else {
      if (tinDropRef.current) tinDropRef.current.visible = false;
      if (palmRef.current) palmRef.current.visible = false;
    }
  });

  const isHitFlash = runtimeState.bossFlashTimer > 0;

  return (
    <group>
      {/* TOK LESU — BURNOUT PHANTOM 3D BOSS */}
      <group ref={bossGroupRef} visible={false}>
        {/* Holographic Purple Cloak Body */}
        <mesh castShadow>
          <coneGeometry args={[1.65, 3.6, 8]} />
          <meshStandardMaterial
            color={isHitFlash ? '#fde047' : '#3b0764'}
            emissive={isHitFlash ? '#f59e0b' : '#7e22ce'}
            emissiveIntensity={isHitFlash ? 2.4 : 0.75}
            roughness={0.35}
            metalness={0.4}
          />
        </mesh>

        {/* Phantom Hood & Glowing Eyes */}
        <group position={[0, 1.85, 0.15]}>
          <mesh>
            <dodecahedronGeometry args={[0.92, 0]} />
            <meshStandardMaterial
              color="#2e1065"
              emissive="#6b21a8"
              emissiveIntensity={0.6}
              roughness={0.3}
            />
          </mesh>
          {/* Glowing Burnout Eyes facing +Z (toward Remy) */}
          <mesh position={[-0.28, 0.05, 0.76]}>
            <boxGeometry args={[0.26, 0.12, 0.08]} />
            <meshBasicMaterial color="#e879f9" />
          </mesh>
          <mesh position={[0.28, 0.05, 0.76]}>
            <boxGeometry args={[0.26, 0.12, 0.08]} />
            <meshBasicMaterial color="#e879f9" />
          </mesh>
        </group>

        {/* Swirling Holographic Halo behind Tok Lesu */}
        <mesh ref={ringRef} position={[0, 0.9, -0.7]}>
          <torusGeometry args={[2.5, 0.11, 10, 32]} />
          <meshBasicMaterial color="#c084fc" transparent opacity={0.85} />
        </mesh>

        {/* Giant Pillow-Staff */}
        <group ref={staffRef} position={[1.75, 0.6, 0.4]}>
          <mesh>
            <cylinderGeometry args={[0.09, 0.11, 4.6, 10]} />
            <meshStandardMaterial color="#581c87" metalness={0.6} roughness={0.3} />
          </mesh>
          {/* Giant Glowing Purple Pillow Head */}
          <mesh position={[0, 2.2, 0]} scale={[1.2, 0.85, 0.55]}>
            <boxGeometry args={[1.4, 1.3, 0.9]} />
            <meshStandardMaterial
              color="#a855f7"
              emissive="#d946ef"
              emissiveIntensity={0.95}
              roughness={0.4}
            />
          </mesh>
        </group>
      </group>

      {/* KUASA ULTIMATE #1: TIN GERGASI (Real 3D Alicafé 250ml Can scaled massive!) */}
      <group ref={tinDropRef} visible={false}>
        <Can250ml3D scale={4.1} showLightning spinSpeed={3.2} bob={false} />
        {/* Blinding Golden "PSSSHHH!!" Energy Pillar */}
        <mesh ref={beamRef} position={[0, 2, 0]}>
          <cylinderGeometry args={[1.6, 2.6, 18, 24, 1, true]} />
          <meshBasicMaterial
            color="#fde047"
            transparent
            opacity={0.48}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* KUASA ULTIMATE #2: TAMPARAN LAGENDA (Giant Golden Silat Energy Palm) */}
      <group ref={palmRef} visible={false}>
        {/* Palm center */}
        <mesh>
          <boxGeometry args={[3.6, 2.8, 0.55]} />
          <meshStandardMaterial
            color="#fbbf24"
            emissive="#f59e0b"
            emissiveIntensity={2.1}
            transparent
            opacity={0.92}
          />
        </mesh>
        {/* 4 glowing fingers + thumb */}
        {[-1.3, -0.45, 0.45, 1.3].map((fx, i) => (
          <mesh key={i} position={[fx, 2.15, 0]}>
            <boxGeometry args={[0.62, 1.8, 0.48]} />
            <meshStandardMaterial
              color="#fef08a"
              emissive="#f59e0b"
              emissiveIntensity={2.2}
            />
          </mesh>
        ))}
        <mesh position={[-2.25, 0.25, 0]} rotation={[0, 0, 0.55]}>
          <boxGeometry args={[0.65, 1.5, 0.48]} />
          <meshStandardMaterial color="#fef08a" emissive="#f59e0b" emissiveIntensity={2.2} />
        </mesh>
      </group>
    </group>
  );
}
