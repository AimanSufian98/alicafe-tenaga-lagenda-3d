import React, { Suspense, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { runtimeState } from '../runtimeState';
import { useGameStore } from '../../store/gameStore';
import { HAS_REMY_KV, REMY_KV_URL } from '../../utils/optionalKv';
import { TextureErrorBoundary } from '../assets/PackshotModels';
import { getZoneById } from '../../data/malaysiaZones';

const ROAD_TILE_COUNT = 26;
const ROAD_TILE_LEN = 6;
const ROAD_SPAN = ROAD_TILE_COUNT * ROAD_TILE_LEN; // 156 units seamless loop

const HOUSE_PAIRS = 14;
const HOUSE_SPACING = 11;
const HOUSE_SPAN = HOUSE_PAIRS * HOUSE_SPACING;

const PALM_PAIRS = 18;
const PALM_SPACING = 8.5;
const PALM_SPAN = PALM_PAIRS * PALM_SPACING;

const ARCH_COUNT = 7;
const ARCH_SPACING = 22;
const ARCH_SPAN = ARCH_COUNT * ARCH_SPACING;

// Reusable scratch objects (zero GC allocations inside useFrame!)
const _dummy = new THREE.Object3D();
const _purpleBg = new THREE.Color('#190b2e');
const _goldBg = new THREE.Color('#2c1810');
const _purpleFog = new THREE.Color('#2a124a');
const _goldFog = new THREE.Color('#f59e42');
const _purpleNeon = new THREE.Color('#a855f7');
const _goldNeon = new THREE.Color('#fbbf24');
const _purpleSun = new THREE.Color('#9333ea');
const _goldSun = new THREE.Color('#ffd37a');
const _purpleHemi = new THREE.Color('#581c87');
const _goldHemi = new THREE.Color('#fde68a');
const _curBg = new THREE.Color();
const _curFog = new THREE.Color();
const _curNeon = new THREE.Color();
const _curSun = new THREE.Color();
const _curHemi = new THREE.Color();

export function NeoKampungWorld() {
  const { scene } = useThree();
  const screen = useGameStore((s) => s.screen);
  const activeZoneId = useGameStore((s) => s.activeZoneId);
  const highQualityShadows = useGameStore((s) => s.profile.settings.highQualityShadows);
  const zoneCfg = getZoneById(activeZoneId);

  // Dynamic lights
  const dirLightRef = useRef<THREE.DirectionalLight>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);
  const fogRef = useRef<THREE.Fog>(null);
  const sunMeshRef = useRef<THREE.Mesh>(null);
  const sunMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const groundMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const houseBaseMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const houseRoofMatRef = useRef<THREE.MeshStandardMaterial>(null);

  // InstancedMesh refs — zero tiling seams!
  const roadRef = useRef<THREE.InstancedMesh>(null);
  const railRef = useRef<THREE.InstancedMesh>(null);
  const railMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const houseBaseRef = useRef<THREE.InstancedMesh>(null);
  const houseRoofRef = useRef<THREE.InstancedMesh>(null);
  const houseWinRef = useRef<THREE.InstancedMesh>(null);
  const houseWinMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const palmTrunkRef = useRef<THREE.InstancedMesh>(null);
  const palmCrownRef = useRef<THREE.InstancedMesh>(null);

  const wauArchRef = useRef<THREE.InstancedMesh>(null);
  const wauMatRef = useRef<THREE.MeshStandardMaterial>(null);

  // Shockwave rings pool
  const shockGroupRef = useRef<THREE.Group>(null);

  const scrollOffset = useRef(0);
  const smoothAwake = useRef(0.15);

  // Precomputed deterministic layout offsets for stilt houses & palms
  const houseMeta = useMemo(() => {
    const arr: { side: number; zBase: number; scaleY: number; xOffset: number }[] = [];
    for (let i = 0; i < HOUSE_PAIRS; i++) {
      for (const side of [-1, 1]) {
        const seed = (i * 17 + (side > 0 ? 5 : 1)) % 10;
        arr.push({
          side,
          zBase: -i * HOUSE_SPACING + (side > 0 ? 3.5 : 0),
          scaleY: 0.9 + (seed / 10) * 0.45,
          xOffset: side * (9.2 + (seed % 3) * 1.4),
        });
      }
    }
    return arr;
  }, []);

  const palmMeta = useMemo(() => {
    const arr: { side: number; zBase: number; xOffset: number; tilt: number; height: number }[] = [];
    for (let i = 0; i < PALM_PAIRS; i++) {
      for (const side of [-1, 1]) {
        const seed = (i * 13 + (side > 0 ? 7 : 2)) % 9;
        arr.push({
          side,
          zBase: -i * PALM_SPACING + (side > 0 ? 2.1 : 0),
          xOffset: side * (6.1 + (seed % 3) * 0.8),
          tilt: side * (-0.18 - (seed % 4) * 0.05),
          height: 3.6 + (seed % 4) * 0.65,
        });
      }
    }
    return arr;
  }, []);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const isPlaying = screen === 'playing';
    const targetSpeed = isPlaying
      ? runtimeState.canCrackSlowMoTimer > 0
        ? runtimeState.speed * 0.32
        : runtimeState.speed
      : screen === 'paused'
      ? 0
      : 7.5; // Gentle showcase cruise on Title / Onboarding / Store

    scrollOffset.current += targetSpeed * dt;

    // WOW #1: Dynamic Kabut Lesu (Purple) -> Golden Neo-Kampung Awakening interpolation
    const targetAwake = isPlaying
      ? runtimeState.awakeningLevel
      : 0.68 + Math.sin(state.clock.elapsedTime * 0.6) * 0.12;
    smoothAwake.current = THREE.MathUtils.lerp(smoothAwake.current, targetAwake, dt * 2.8);
    const a = smoothAwake.current;

    _goldBg.set(zoneCfg.skyAwakeTop);
    _goldFog.set(zoneCfg.fogAwakeHex);
    _goldNeon.set(zoneCfg.accentHex);

    _curBg.copy(_purpleBg).lerp(_goldBg, a);
    _curFog.copy(_purpleFog).lerp(_goldFog, a);
    _curNeon.copy(_purpleNeon).lerp(_goldNeon, a);
    _curSun.copy(_purpleSun).lerp(_goldSun, a);
    _curHemi.copy(_purpleHemi).lerp(_goldHemi, a);

    if (groundMatRef.current) {
      groundMatRef.current.color.set(zoneCfg.groundHex);
    }
    if (houseBaseMatRef.current && houseRoofMatRef.current) {
      if (activeZoneId === 'pasar_malam') {
        houseBaseMatRef.current.color.set('#3b1822');
        houseRoofMatRef.current.color.set('#dc2626');
      } else if (activeZoneId === 'jambatan_penang') {
        houseBaseMatRef.current.color.set('#cbd5e1');
        houseRoofMatRef.current.color.set('#0284c7');
      } else if (activeZoneId === 'pantai_timur') {
        houseBaseMatRef.current.color.set('#4a3423');
        houseRoofMatRef.current.color.set('#b45309');
      } else {
        houseBaseMatRef.current.color.set('#42291c');
        houseRoofMatRef.current.color.set('#7c2d12');
      }
    }

    scene.background = _curBg;
    if (fogRef.current) {
      fogRef.current.color.copy(_curFog);
      fogRef.current.near = THREE.MathUtils.lerp(18, 36, a);
      fogRef.current.far = THREE.MathUtils.lerp(82, 148, a);
    }
    if (dirLightRef.current) {
      dirLightRef.current.color.copy(_curSun);
      dirLightRef.current.intensity = THREE.MathUtils.lerp(1.1, 2.85, a);
    }
    if (hemiLightRef.current) {
      hemiLightRef.current.color.copy(_curHemi);
      hemiLightRef.current.intensity = THREE.MathUtils.lerp(0.65, 1.35, a);
    }
    if (railMatRef.current) {
      railMatRef.current.color.copy(_curNeon);
      railMatRef.current.emissive.copy(_curNeon);
      railMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(1.1, 2.2, a);
    }
    if (houseWinMatRef.current) {
      houseWinMatRef.current.color.copy(_curNeon);
      houseWinMatRef.current.emissive.copy(_curNeon);
      houseWinMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(0.5, 2.1, a);
    }
    if (wauMatRef.current) {
      wauMatRef.current.color.copy(_curNeon);
      wauMatRef.current.emissive.copy(_curNeon);
      wauMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(0.8, 1.9, a);
    }
    if (sunMatRef.current) {
      sunMatRef.current.color.copy(_curSun);
    }
    if (sunMeshRef.current) {
      sunMeshRef.current.position.y = THREE.MathUtils.lerp(12, 22, a);
    }

    // 1. Update Instanced Road Slabs & Glowing Lane Rails (Zero seams!)
    const roadScroll = scrollOffset.current % ROAD_TILE_LEN;
    if (roadRef.current && railRef.current) {
      let railIdx = 0;
      for (let i = 0; i < ROAD_TILE_COUNT; i++) {
        const z = 14 - i * ROAD_TILE_LEN + roadScroll;
        _dummy.position.set(0, -0.35, z);
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        roadRef.current.setMatrixAt(i, _dummy.matrix);

        // 4 glowing lane strips per tile (outer curbs + 2 lane dividers)
        const railXs = [-4.2, -1.3, 1.3, 4.2];
        for (let r = 0; r < 4; r++) {
          _dummy.position.set(railXs[r], 0.02, z);
          _dummy.scale.set(r === 0 || r === 3 ? 1.8 : 0.75, 1, 1);
          _dummy.updateMatrix();
          railRef.current.setMatrixAt(railIdx++, _dummy.matrix);
        }
      }
      roadRef.current.instanceMatrix.needsUpdate = true;
      railRef.current.instanceMatrix.needsUpdate = true;
    }

    // 2. Update Instanced Neo-Kampung Stilt Houses
    if (houseBaseRef.current && houseRoofRef.current && houseWinRef.current) {
      for (let i = 0; i < houseMeta.length; i++) {
        const h = houseMeta[i];
        let z = ((h.zBase + scrollOffset.current) % HOUSE_SPAN);
        if (z > 16) z -= HOUSE_SPAN;
        if (z < -HOUSE_SPAN + 16) z += HOUSE_SPAN;

        // House stilt body
        _dummy.position.set(h.xOffset, 1.8 * h.scaleY, z);
        _dummy.rotation.set(0, h.side > 0 ? -Math.PI * 0.5 : Math.PI * 0.5, 0);
        _dummy.scale.set(1, h.scaleY, 1);
        _dummy.updateMatrix();
        houseBaseRef.current.setMatrixAt(i, _dummy.matrix);

        // Traditional pitched Kampung Roof
        _dummy.position.set(h.xOffset, 3.6 * h.scaleY + 0.55, z);
        _dummy.rotation.set(0, Math.PI * 0.25, 0);
        _dummy.scale.set(1.15, 1, 1.15);
        _dummy.updateMatrix();
        houseRoofRef.current.setMatrixAt(i, _dummy.matrix);

        // Glowing neo-traditional windows facing highway
        _dummy.position.set(h.xOffset - h.side * 1.95, 2.2 * h.scaleY, z);
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        houseWinRef.current.setMatrixAt(i, _dummy.matrix);
      }
      houseBaseRef.current.instanceMatrix.needsUpdate = true;
      houseRoofRef.current.instanceMatrix.needsUpdate = true;
      houseWinRef.current.instanceMatrix.needsUpdate = true;
    }

    // 3. Update Instanced Coconut Palms (Pokok Kelapa)
    if (palmTrunkRef.current && palmCrownRef.current) {
      const sway = Math.sin(state.clock.elapsedTime * 2.1) * 0.05;
      for (let i = 0; i < palmMeta.length; i++) {
        const p = palmMeta[i];
        let z = ((p.zBase + scrollOffset.current) % PALM_SPAN);
        if (z > 16) z -= PALM_SPAN;
        if (z < -PALM_SPAN + 16) z += PALM_SPAN;

        _dummy.position.set(p.xOffset, p.height * 0.5, z);
        _dummy.rotation.set(0, 0, p.tilt + sway);
        _dummy.scale.set(1, p.height / 4, 1);
        _dummy.updateMatrix();
        palmTrunkRef.current.setMatrixAt(i, _dummy.matrix);

        const topX = p.xOffset - Math.sin(p.tilt + sway) * p.height * 0.95;
        const topY = Math.cos(p.tilt + sway) * p.height;
        _dummy.position.set(topX, topY, z);
        _dummy.rotation.set(0, i * 0.8 + state.clock.elapsedTime * 0.2, p.tilt * 0.5);
        _dummy.scale.set(1.25, 0.52, 1.25);
        _dummy.updateMatrix();
        palmCrownRef.current.setMatrixAt(i, _dummy.matrix);
      }
      palmTrunkRef.current.instanceMatrix.needsUpdate = true;
      palmCrownRef.current.instanceMatrix.needsUpdate = true;
    }

    // 4. Update Overhead Holographic Wau Bulan Sky-Arches
    if (wauArchRef.current) {
      for (let i = 0; i < ARCH_COUNT; i++) {
        let z = ((-i * ARCH_SPACING + scrollOffset.current) % ARCH_SPAN);
        if (z > 14) z -= ARCH_SPAN;
        if (z < -ARCH_SPAN + 14) z += ARCH_SPAN;

        _dummy.position.set(0, 4.9, z);
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.set(1, 1, 1);
        _dummy.updateMatrix();
        wauArchRef.current.setMatrixAt(i, _dummy.matrix);
      }
      wauArchRef.current.instanceMatrix.needsUpdate = true;
    }

    // 5. Update Expanding 3D Shockwave Rings
    if (shockGroupRef.current) {
      for (let i = runtimeState.shockwaves.length - 1; i >= 0; i--) {
        const sw = runtimeState.shockwaves[i];
        sw.radius += dt * 36;
        sw.opacity = Math.max(0, 1 - sw.radius / sw.maxRadius);
        if (sw.radius >= sw.maxRadius) {
          runtimeState.shockwaves.splice(i, 1);
        }
      }
      const children = shockGroupRef.current.children;
      for (let i = 0; i < children.length; i++) {
        const mesh = children[i] as THREE.Mesh;
        const sw = runtimeState.shockwaves[i];
        if (sw) {
          mesh.visible = true;
          mesh.position.set(sw.x, 0.22, sw.z);
          mesh.scale.set(sw.radius, sw.radius, 1);
          const mat = mesh.material as THREE.MeshBasicMaterial;
          mat.color.set(sw.color);
          mat.opacity = sw.opacity * 0.85;
        } else {
          mesh.visible = false;
        }
      }
    }
  });

  return (
    <group>
      <fog ref={fogRef} attach="fog" args={['#2a124a', 18, 86]} />

      {/* Dynamic Neo-Kampung Lighting */}
      <hemisphereLight ref={hemiLightRef} args={['#fde68a', '#1e1035', 0.9]} />
      <directionalLight
        ref={dirLightRef}
        position={[14, 24, 12]}
        intensity={2.0}
        castShadow={highQualityShadows}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={2}
        shadow-camera-far={75}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
      />

      {/* Distant Authentic Malaysian Skyline Landmarks (Dynamic per Active Malaysian Zone!) */}
      <group position={[0, 0, -108]}>
        <mesh ref={sunMeshRef} position={[0, 18, -8]}>
          <circleGeometry args={[18, 36]} />
          <meshBasicMaterial ref={sunMatRef} color="#ffd37a" fog={false} />
        </mesh>

        {/* ZON 1: Petronas Twin Towers + Menara KL (Kuala Lumpur) */}
        {activeZoneId === 'klcc_kg_baru' && (
          <group position={[0, 11, 0]}>
            <mesh position={[-5.2, 0, 0]}>
              <cylinderGeometry args={[1.1, 1.9, 26, 8]} />
              <meshBasicMaterial color="#1f1135" />
            </mesh>
            <mesh position={[-5.2, 16, 0]}>
              <coneGeometry args={[1.1, 7, 8]} />
              <meshBasicMaterial color="#fbbf24" />
            </mesh>
            <mesh position={[5.2, 0, 0]}>
              <cylinderGeometry args={[1.1, 1.9, 26, 8]} />
              <meshBasicMaterial color="#1f1135" />
            </mesh>
            <mesh position={[5.2, 16, 0]}>
              <coneGeometry args={[1.1, 7, 8]} />
              <meshBasicMaterial color="#fbbf24" />
            </mesh>
            <mesh position={[0, 2, 0]}>
              <boxGeometry args={[9.8, 1.2, 1.2]} />
              <meshBasicMaterial color="#fbbf24" />
            </mesh>
            {/* Menara KL (KL Tower) */}
            <mesh position={[16.5, -1, 0]}>
              <cylinderGeometry args={[0.6, 0.9, 22, 8]} />
              <meshBasicMaterial color="#1f1135" />
            </mesh>
            <mesh position={[16.5, 10.5, 0]}>
              <cylinderGeometry args={[2.3, 1.8, 2.8, 12]} />
              <meshBasicMaterial color="#f59e0b" />
            </mesh>
          </group>
        )}

        {/* ZON 2: Pasar Malam Jalan Alor / Jonker Walk Red Lantern Skyline */}
        {activeZoneId === 'pasar_malam' && (
          <group position={[0, 8, 0]}>
            {[-12, -6, 0, 6, 12].map((lx, idx) => (
              <mesh key={idx} position={[lx, 6 + (idx % 2) * 2.5, 0]}>
                <sphereGeometry args={[1.8, 12, 10]} />
                <meshBasicMaterial color={idx % 2 === 0 ? '#ef4444' : '#fde047'} />
              </mesh>
            ))}
            <mesh position={[0, -3, 2]}>
              <boxGeometry args={[32, 10, 2]} />
              <meshBasicMaterial color="#2a0c16" />
            </mesh>
          </group>
        )}

        {/* ZON 3: Jambatan Pulau Pinang (Penang Bridge) Pylons + KOMTAR */}
        {activeZoneId === 'jambatan_penang' && (
          <group position={[0, 10, 0]}>
            {/* Iconic Twin Concrete Bridge Pylons */}
            <mesh position={[-7, 1, 0]}>
              <boxGeometry args={[2.2, 28, 2]} />
              <meshBasicMaterial color="#e2e8f0" />
            </mesh>
            <mesh position={[7, 1, 0]}>
              <boxGeometry args={[2.2, 28, 2]} />
              <meshBasicMaterial color="#e2e8f0" />
            </mesh>
            <mesh position={[0, 9, 0]}>
              <boxGeometry args={[16, 1.6, 1.6]} />
              <meshBasicMaterial color="#38bdf8" />
            </mesh>
            {/* KOMTAR Tower on Penang Shore */}
            <mesh position={[-19, 0, 2]}>
              <cylinderGeometry args={[2.6, 2.6, 24, 12]} />
              <meshBasicMaterial color="#1e293b" />
            </mesh>
          </group>
        )}

        {/* ZON 4: Jambatan Angkat Terengganu (Drawbridge) + Giant Wau Bulan */}
        {activeZoneId === 'pantai_timur' && (
          <group position={[0, 10, 0]}>
            {/* Terengganu Drawbridge Twin Towers & Skybridge */}
            <mesh position={[-8.5, 0, 0]}>
              <boxGeometry args={[3.4, 24, 3]} />
              <meshBasicMaterial color="#f8fafc" />
            </mesh>
            <mesh position={[8.5, 0, 0]}>
              <boxGeometry args={[3.4, 24, 3]} />
              <meshBasicMaterial color="#f8fafc" />
            </mesh>
            <mesh position={[0, 6.5, 0]}>
              <boxGeometry args={[17, 2.8, 2.2]} />
              <meshBasicMaterial color="#fbbf24" />
            </mesh>
            {/* Giant Glowing Wau Bulan Silhouette */}
            <mesh position={[0, 15.5, 1]}>
              <torusGeometry args={[4.5, 0.7, 8, 20, Math.PI]} />
              <meshBasicMaterial color="#f59e0b" />
            </mesh>
          </group>
        )}
      </group>

      {/* Terraced Cyber-Paddy / Straits / Coastal Ground Plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.78, -50]} receiveShadow>
        <planeGeometry args={[220, 220]} />
        <meshStandardMaterial ref={groundMatRef} color="#1c2a1d" roughness={0.85} metalness={0.08} />
      </mesh>

      {/* Instanced Road Boardwalk Slabs (Zero tiling seams) */}
      <instancedMesh ref={roadRef} args={[undefined, undefined, ROAD_TILE_COUNT]} receiveShadow>
        <boxGeometry args={[9.0, 0.7, ROAD_TILE_LEN + 0.08]} />
        <meshStandardMaterial color="#231c2e" roughness={0.62} metalness={0.22} />
      </instancedMesh>

      {/* Instanced Glowing Energy Lane Dividers */}
      <instancedMesh ref={railRef} args={[undefined, undefined, ROAD_TILE_COUNT * 4]}>
        <boxGeometry args={[0.14, 0.06, ROAD_TILE_LEN - 0.1]} />
        <meshStandardMaterial
          ref={railMatRef}
          color="#fbbf24"
          emissive="#fbbf24"
          emissiveIntensity={1.6}
          roughness={0.25}
        />
      </instancedMesh>

      {/* Instanced Malaysian Roadside Architecture (Stilt Houses / Pasar Malam Stalls / Heritage Shophouses) */}
      <instancedMesh ref={houseBaseRef} args={[undefined, undefined, houseMeta.length]} castShadow>
        <boxGeometry args={[3.8, 3.6, 4.4]} />
        <meshStandardMaterial ref={houseBaseMatRef} color="#42291c" roughness={0.78} metalness={0.1} />
      </instancedMesh>
      <instancedMesh ref={houseRoofRef} args={[undefined, undefined, houseMeta.length]} castShadow>
        <coneGeometry args={[3.4, 2.3, 4]} />
        <meshStandardMaterial ref={houseRoofMatRef} color="#7c2d12" roughness={0.65} metalness={0.18} />
      </instancedMesh>
      <instancedMesh ref={houseWinRef} args={[undefined, undefined, houseMeta.length]}>
        <boxGeometry args={[0.2, 1.15, 2.4]} />
        <meshStandardMaterial
          ref={houseWinMatRef}
          color="#fbbf24"
          emissive="#fbbf24"
          emissiveIntensity={1.5}
        />
      </instancedMesh>

      {/* Instanced Coconut Palms */}
      <instancedMesh ref={palmTrunkRef} args={[undefined, undefined, palmMeta.length]}>
        <cylinderGeometry args={[0.14, 0.28, 4.2, 7]} />
        <meshStandardMaterial color="#5c3a21" roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={palmCrownRef} args={[undefined, undefined, palmMeta.length]}>
        <dodecahedronGeometry args={[1.45, 0]} />
        <meshStandardMaterial color="#1e5631" roughness={0.75} />
      </instancedMesh>

      {/* Instanced Overhead Holographic Wau Bulan Sky-Arches */}
      <instancedMesh ref={wauArchRef} args={[undefined, undefined, ARCH_COUNT]}>
        <torusGeometry args={[5.4, 0.12, 8, 28, Math.PI]} />
        <meshStandardMaterial
          ref={wauMatRef}
          color="#fbbf24"
          emissive="#f59e0b"
          emissiveIntensity={1.4}
          metalness={0.6}
          roughness={0.25}
        />
      </instancedMesh>

      {/* Glowing Neo-Malaysia Holographic Datuk Remy KV Roadside Billboards */}
      {HAS_REMY_KV && (
        <TextureErrorBoundary fallback={null}>
          <Suspense fallback={null}>
            <RemyKvBillboards scrollOffsetRef={scrollOffset} />
          </Suspense>
        </TextureErrorBoundary>
      )}

      {/* Expanding 3D Golden Awakening Shockwaves Pool */}
      <group ref={shockGroupRef}>
        {[0, 1, 2, 3, 4].map((idx) => (
          <mesh key={idx} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
            <ringGeometry args={[0.84, 1.0, 40]} />
            <meshBasicMaterial
              color="#fbbf24"
              transparent
              opacity={0.8}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

const BILLBOARD_SPAN = 132;
const BILLBOARD_SLOTS = [
  { side: -1, zBase: -26 },
  { side: 1, zBase: -58 },
  { side: -1, zBase: -92 },
  { side: 1, zBase: -124 },
];

function RemyKvBillboards({ scrollOffsetRef }: { scrollOffsetRef: React.MutableRefObject<number> }) {
  const rawTex = useTexture(REMY_KV_URL);
  const kvTex = useMemo(() => {
    const t = rawTex.clone();
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    t.needsUpdate = true;
    return t;
  }, [rawTex]);

  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!groupRef.current) return;
    const children = groupRef.current.children;
    for (let i = 0; i < BILLBOARD_SLOTS.length; i++) {
      const slot = BILLBOARD_SLOTS[i];
      const node = children[i];
      if (!node) continue;
      let z = (slot.zBase + scrollOffsetRef.current) % BILLBOARD_SPAN;
      if (z > 14) z -= BILLBOARD_SPAN;
      if (z < -BILLBOARD_SPAN + 14) z += BILLBOARD_SPAN;
      node.position.z = z;
    }
  });

  return (
    <group ref={groupRef}>
      {BILLBOARD_SLOTS.map((slot, idx) => (
        <group
          key={idx}
          position={[slot.side * 6.45, 3.05, slot.zBase]}
          rotation={[0, slot.side > 0 ? -0.34 : 0.34, 0]}
        >
          {/* Metallic Support Pillar */}
          <mesh position={[0, -2.5, -0.15]}>
            <cylinderGeometry args={[0.14, 0.18, 3.4, 8]} />
            <meshStandardMaterial color="#27272a" metalness={0.7} roughness={0.3} />
          </mesh>
          {/* Glowing Golden Billboard Frame */}
          <mesh position={[0, 0, -0.06]}>
            <boxGeometry args={[2.52, 3.52, 0.14]} />
            <meshStandardMaterial
              color="#f59e0b"
              emissive="#f59e0b"
              emissiveIntensity={0.65}
              metalness={0.6}
              roughness={0.25}
            />
          </mesh>
          {/* Crisp Official Datuk Remy Ishak KV Panel (720x1024 vertical aspect) */}
          <mesh position={[0, 0, 0.03]}>
            <planeGeometry args={[2.32, 3.3]} />
            <meshBasicMaterial map={kvTex} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

