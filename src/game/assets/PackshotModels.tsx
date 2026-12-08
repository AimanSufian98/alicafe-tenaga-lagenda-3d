import React, { Component, ReactNode, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { assetUrl, isMobileDevice } from '../../utils/assetUrl';

export const PACKSHOT_URLS = {
  sachet: assetUrl('assets/packshots/alicafe-sachet.png'),
  pack18: assetUrl('assets/packshots/alicafe-pack-18s.png'),
  can250: assetUrl('assets/packshots/alicafe-can-250ml.png'),
  logo: assetUrl('assets/packshots/alicafe-logo.png'),
} as const;

// Preload all real Alicafé packshots immediately
useTexture.preload(PACKSHOT_URLS.sachet);
useTexture.preload(PACKSHOT_URLS.pack18);
useTexture.preload(PACKSHOT_URLS.can250);

/** Graceful ErrorBoundary so missing texture files never crash the WebGL scene */
export class TextureErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: ReactNode; children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

/** Builds a pillowed/curved 3D foil-pouch surface (bulges smoothly in Z, tapered at crimp edges) */
function createPillowedPlaneGeometry(
  width: number,
  height: number,
  bulgeZ: number,
  segX = 12,
  segY = 5
): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(width, height, segX, segY);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const nx = x / (width * 0.5); // -1..1
    const ny = y / (height * 0.5); // -1..1
    // Taper to 0 at left/right foil crimp seals and soft curve vertically
    const crimpFactor = Math.max(0, 1 - Math.pow(Math.abs(nx), 2.4));
    const vertFactor = Math.cos(ny * Math.PI * 0.46);
    const z = bulgeZ * crimpFactor * vertFactor;
    pos.setZ(i, z);
  }
  geo.computeVertexNormals();
  return geo;
}

function configureSrgbTexture(tex: THREE.Texture, repeatX = 1, repeatY = 1, offsetX = 0, offsetY = 0) {
  const cloned = tex.clone();
  cloned.colorSpace = THREE.SRGBColorSpace;
  cloned.anisotropy = isMobileDevice() ? 2 : 4;
  if (repeatX !== 1 || repeatY !== 1 || offsetX !== 0 || offsetY !== 0) {
    cloned.wrapS = THREE.RepeatWrapping;
    cloned.wrapT = THREE.ClampToEdgeWrapping;
    cloned.repeat.set(repeatX, repeatY);
    cloned.offset.set(offsetX, offsetY);
  }
  cloned.needsUpdate = true;
  return cloned;
}

/* ============================================================================
 * 1. 3D SPINNING ALICAFÉ SACHET (alicafe-sachet.png — 1009x211 stick foil pouch)
 * ============================================================================ */
function Sachet3DInner({
  scale = 1,
  magnetized = false,
  spinSpeed = 2.6,
}: {
  scale?: number;
  magnetized?: boolean;
  spinSpeed?: number;
}) {
  const rawTex = useTexture(PACKSHOT_URLS.sachet);
  const texture = useMemo(() => configureSrgbTexture(rawTex), [rawTex]);
  const groupRef = useRef<THREE.Group>(null);
  const frontGeo = useMemo(() => createPillowedPlaneGeometry(1.18, 0.3, 0.055, 16, 6), []);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += delta * (magnetized ? spinSpeed * 2.4 : spinSpeed);
    groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 4.2) * 0.09;
  });

  return (
    <group ref={groupRef} scale={scale}>
      {/* Tilted slightly for dynamic hero silhouette */}
      <group rotation={[0.12, 0, 0.32]}>
        {/* Front curved foil face */}
        <mesh geometry={frontGeo} position={[0, 0, 0.008]}>
          <meshStandardMaterial
            map={texture}
            metalness={0.35}
            roughness={0.3}
            transparent
            alphaTest={0.1}
            emissive="#f59e0b"
            emissiveIntensity={magnetized ? 0.38 : 0.14}
          />
        </mesh>
        {/* Back curved foil face (flipped) */}
        <mesh geometry={frontGeo} position={[0, 0, -0.008]} rotation={[0, Math.PI, 0]}>
          <meshStandardMaterial
            map={texture}
            metalness={0.35}
            roughness={0.3}
            transparent
            alphaTest={0.1}
            emissive="#f59e0b"
            emissiveIntensity={magnetized ? 0.38 : 0.14}
          />
        </mesh>
        {/* Subtle gold foil spine inside the pillowed edges */}
        <mesh scale={[0.92, 0.78, 0.04]}>
          <boxGeometry args={[1.18, 0.3, 1]} />
          <meshStandardMaterial
            color="#d97706"
            metalness={0.75}
            roughness={0.25}
            emissive="#f59e0b"
            emissiveIntensity={0.3}
          />
        </mesh>
      </group>

      {/* Warm amber rim glow ring */}
      <mesh rotation={[Math.PI * 0.5, 0, 0]}>
        <torusGeometry args={[0.66, 0.022, 8, 28]} />
        <meshBasicMaterial
          color={magnetized ? '#fde047' : '#f59e0b'}
          transparent
          opacity={magnetized ? 0.85 : 0.45}
        />
      </mesh>

      {/* Magnetic energy pull trail toward Remy when magnetized */}
      {magnetized && (
        <mesh position={[0, 0, 0.55]} rotation={[Math.PI * 0.5, 0, 0]}>
          <coneGeometry args={[0.24, 1.1, 10, 1, true]} />
          <meshBasicMaterial
            color="#fde047"
            transparent
            opacity={0.45}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
}

export function Sachet3D(props: { scale?: number; magnetized?: boolean; spinSpeed?: number }) {
  return (
    <TextureErrorBoundary
      fallback={
        <mesh scale={props.scale ?? 1} rotation={[0, 0, 0.3]}>
          <boxGeometry args={[1.1, 0.28, 0.08]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.4} roughness={0.3} />
        </mesh>
      }
    >
      <Sachet3DInner {...props} />
    </TextureErrorBoundary>
  );
}

/* ============================================================================
 * 2. 3D 18-SACHET PACK (alicafe-pack-18s.png — 1004x1022 stand-up pouch)
 * ============================================================================ */
function Pack18s3DInner({ scale = 1 }: { scale?: number }) {
  const rawTex = useTexture(PACKSHOT_URLS.pack18);
  const texture = useMemo(() => configureSrgbTexture(rawTex), [rawTex]);
  const pouchRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const faceGeo = useMemo(() => createPillowedPlaneGeometry(1.06, 1.08, 0.11, 14, 14), []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (pouchRef.current) {
      pouchRef.current.rotation.y += delta * 1.65;
      pouchRef.current.position.y = Math.sin(t * 3.1) * 0.12;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * 1.9;
      ring1Ref.current.rotation.x = Math.PI * 0.35 + Math.sin(t * 2) * 0.25;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= delta * 2.4;
      ring2Ref.current.rotation.y += delta * 1.2;
    }
  });

  return (
    <group scale={scale}>
      <group ref={pouchRef}>
        {/* Front & back plump pouch faces */}
        <mesh geometry={faceGeo} position={[0, 0, 0.095]}>
          <meshStandardMaterial
            map={texture}
            metalness={0.28}
            roughness={0.32}
            transparent
            alphaTest={0.08}
            emissive="#f59e0b"
            emissiveIntensity={0.12}
          />
        </mesh>
        <mesh geometry={faceGeo} position={[0, 0, -0.095]} rotation={[0, Math.PI, 0]}>
          <meshStandardMaterial
            map={texture}
            metalness={0.28}
            roughness={0.32}
            transparent
            alphaTest={0.08}
            emissive="#f59e0b"
            emissiveIntensity={0.12}
          />
        </mesh>
        {/* Metallic dark-gold pouch gusset body */}
        <mesh>
          <boxGeometry args={[0.98, 1.0, 0.21]} />
          <meshStandardMaterial color="#2a1b0c" metalness={0.6} roughness={0.35} />
        </mesh>
      </group>

      {/* Rotating Holographic Golden Shield Rings */}
      <mesh ref={ring1Ref}>
        <torusGeometry args={[0.94, 0.04, 12, 42]} />
        <meshStandardMaterial
          color="#fbbf24"
          emissive="#f59e0b"
          emissiveIntensity={1.6}
          metalness={0.7}
          roughness={0.2}
          transparent
          opacity={0.9}
        />
      </mesh>
      <mesh ref={ring2Ref} rotation={[Math.PI * 0.5, 0.4, 0]}>
        <torusGeometry args={[1.1, 0.024, 10, 36]} />
        <meshBasicMaterial color="#fef08a" transparent opacity={0.68} />
      </mesh>
    </group>
  );
}

export function Pack18s3D(props: { scale?: number }) {
  return (
    <TextureErrorBoundary
      fallback={
        <mesh scale={props.scale ?? 1}>
          <boxGeometry args={[1, 1, 0.25]} />
          <meshStandardMaterial color="#b45309" metalness={0.5} roughness={0.3} />
        </mesh>
      }
    >
      <Pack18s3DInner {...props} />
    </TextureErrorBoundary>
  );
}

/* ============================================================================
 * 3. 3D 250ML ALICAFÉ CAN (alicafe-can-250ml.png — brushed aluminum cylinder)
 *    Used for BOTH Legend Mode Pickup AND Giant Kuasa Lagenda (Tin Gergasi)!
 * ============================================================================ */
function Can250ml3DInner({
  scale = 1,
  showLightning = true,
  spinSpeed = 1.9,
  bob = true,
}: {
  scale?: number;
  showLightning?: boolean;
  spinSpeed?: number;
  bob?: boolean;
}) {
  const rawTex = useTexture(PACKSHOT_URLS.can250);
  // Crop out top/bottom aluminum photo bevels and wrap cleanly twice around cylinder (zero distortion!)
  const labelTex = useMemo(
    () => configureSrgbTexture(rawTex, 2, 0.81, 0.25, 0.14),
    [rawTex]
  );

  const canRef = useRef<THREE.Group>(null);
  const arcsRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (canRef.current) {
      canRef.current.rotation.y += delta * spinSpeed;
      if (bob) {
        canRef.current.position.y = Math.sin(t * 3.6) * 0.11;
      }
    }
    if (arcsRef.current) {
      arcsRef.current.rotation.y -= delta * 4.5;
      arcsRef.current.rotation.z = Math.sin(t * 9) * 0.18;
    }
  });

  return (
    <group scale={scale}>
      <group ref={canRef} rotation={[0.08, 0, -0.08]}>
        {/* Main 3D Can Cylindrical Label Body */}
        <mesh castShadow>
          <cylinderGeometry args={[0.36, 0.36, 0.82, 36, 1, true]} />
          <meshStandardMaterial
            map={labelTex}
            metalness={0.38}
            roughness={0.26}
            emissive="#f59e0b"
            emissiveIntensity={0.14}
          />
        </mesh>

        {/* Brushed-Aluminum Top Tapered Shoulder */}
        <mesh position={[0, 0.465, 0]}>
          <cylinderGeometry args={[0.305, 0.36, 0.11, 36]} />
          <meshStandardMaterial color="#e5e7eb" metalness={0.85} roughness={0.18} />
        </mesh>
        {/* Top Rim Lip */}
        <mesh position={[0, 0.52, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.3, 0.018, 12, 36]} />
          <meshStandardMaterial color="#f8fafc" metalness={0.9} roughness={0.15} />
        </mesh>
        {/* Recessed Top Lid Cap */}
        <mesh position={[0, 0.512, 0]}>
          <cylinderGeometry args={[0.295, 0.295, 0.015, 32]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.22} />
        </mesh>
        {/* 3D Aluminum Pull-Tab */}
        <mesh position={[0.04, 0.532, 0]} rotation={[0, 0, 0.06]}>
          <boxGeometry args={[0.16, 0.014, 0.09]} />
          <meshStandardMaterial color="#f1f5f9" metalness={0.9} roughness={0.16} />
        </mesh>

        {/* Brushed-Aluminum Tapered Bottom Base */}
        <mesh position={[0, -0.465, 0]}>
          <cylinderGeometry args={[0.36, 0.27, 0.11, 36]} />
          <meshStandardMaterial color="#d1d5db" metalness={0.84} roughness={0.2} />
        </mesh>
        <mesh position={[0, -0.52, 0]}>
          <cylinderGeometry args={[0.265, 0.265, 0.015, 32]} />
          <meshStandardMaterial color="#9ca3af" metalness={0.85} roughness={0.22} />
        </mesh>
      </group>

      {/* Golden Lightning Arcs & Energy Halo */}
      {showLightning && (
        <group ref={arcsRef}>
          <mesh rotation={[0.45, 0, 0.3]}>
            <torusGeometry args={[0.62, 0.025, 8, 28]} />
            <meshBasicMaterial color="#fde047" transparent opacity={0.85} />
          </mesh>
          <mesh rotation={[-0.55, 0.7, -0.35]}>
            <torusGeometry args={[0.72, 0.018, 8, 28]} />
            <meshBasicMaterial color="#f59e0b" transparent opacity={0.75} />
          </mesh>
          {/* Jagged golden lightning bolts */}
          {[0, 1, 2].map((i) => {
            const angle = (i * Math.PI * 2) / 3;
            return (
              <mesh
                key={i}
                position={[Math.cos(angle) * 0.55, 0, Math.sin(angle) * 0.55]}
                rotation={[0, -angle, 0.22]}
              >
                <octahedronGeometry args={[0.09, 0]} />
                <meshBasicMaterial color="#fef08a" />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
}

export function Can250ml3D(props: {
  scale?: number;
  showLightning?: boolean;
  spinSpeed?: number;
  bob?: boolean;
}) {
  return (
    <TextureErrorBoundary
      fallback={
        <mesh scale={props.scale ?? 1}>
          <cylinderGeometry args={[0.35, 0.35, 1.0, 24]} />
          <meshStandardMaterial color="#111111" metalness={0.7} roughness={0.25} />
        </mesh>
      }
    >
      <Can250ml3DInner {...props} />
    </TextureErrorBoundary>
  );
}
