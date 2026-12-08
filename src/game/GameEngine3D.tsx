import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { NeoKampungWorld } from './world/NeoKampungWorld';
import { RemyHero } from './entities/RemyHero';
import { TokLesuBossAndUltimates } from './entities/TokLesuBoss';
import { ActiveEntitiesLayer } from './entities/ActiveEntitiesLayer';
import { Can250ml3D, Pack18s3D, Sachet3D } from './assets/PackshotModels';
import { runtimeState } from './runtimeState';
import { useGameStore } from '../store/gameStore';
import { soundEngine } from './audio/soundEngine';
import { isMobileDevice } from '../utils/assetUrl';

/** Showcase orbiting real 3D Alicafé Packshots visible on Title / Onboarding / Store */
function ShowcasePackshotStage() {
  const { size } = useThree();
  const screen = useGameStore((s) => s.screen);
  const visible = screen === 'title' || screen === 'age_gate' || screen === 'onboarding';
  const groupRef = useRef<THREE.Group>(null);
  const isPortrait = size.width / Math.max(1, size.height) < 0.85;
  const sideX = isPortrait ? 1.38 : 2.15;

  useFrame((state) => {
    if (!groupRef.current || !visible) return;
    groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.45) * 0.14;
  });

  if (!visible) return null;

  return (
    <group ref={groupRef}>
      {/* Left Hero Pedestal: Real 3D Alicafé 250ml Aluminum Can */}
      <group position={[-sideX, 1.25, -0.35]}>
        <Can250ml3D scale={isPortrait ? 0.96 : 1.15} showLightning spinSpeed={1.15} />
      </group>
      {/* Right Hero Pedestal: Real 3D Alicafé 18-Sachet Pack */}
      <group position={[sideX, 1.25, -0.35]}>
        <Pack18s3D scale={isPortrait ? 0.78 : 0.92} />
      </group>
      {/* Floating Real 3D Spinning Sachet cleanly framed above Remy */}
      <group position={[0, 2.55, -0.15]}>
        <Sachet3D scale={isPortrait ? 0.95 : 1.08} spinSpeed={1.8} />
      </group>
    </group>
  );
}

/** Dynamic Camera Rig: Showcase angle on menus, Chase cam in runner, Heroic action cam in Boss Phase */
function DynamicCameraRig() {
  const { camera, size } = useThree();
  const screen = useGameStore((s) => s.screen);
  const bossActive = useGameStore((s) => s.boss.active);
  const lookTarget = useRef(new THREE.Vector3(0, 1.6, -12));

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const isShowcase = screen === 'title' || screen === 'age_gate' || screen === 'onboarding';
    const isPortrait = size.width / Math.max(1, size.height) < 0.85;

    let desiredX = 0;
    let desiredY = 4.35;
    let desiredZ = 7.4;
    let targetX = 0;
    let targetY = 1.6;
    let targetZ = -14;

    if (isShowcase) {
      desiredX = Math.sin(t * 0.35) * 0.5;
      desiredY = isPortrait ? 2.25 : 2.35;
      desiredZ = isPortrait ? 7.35 : 5.75;
      targetX = 0;
      targetY = isPortrait ? 1.35 : 1.45;
      targetZ = -0.35;
    } else if (bossActive) {
      // Dramatic lower & slightly wider action angle framing Remy + Tok Lesu ahead
      desiredX = runtimeState.playerX * 0.42;
      desiredY = 3.55;
      desiredZ = 6.9;
      targetX = runtimeState.bossX * 0.25;
      targetY = 2.35;
      targetZ = -18;
    } else {
      desiredX = runtimeState.playerX * 0.55;
      desiredY = 4.3 + runtimeState.playerY * 0.32;
      desiredZ = 7.25;
      targetX = runtimeState.playerX * 0.35;
      targetY = 1.55;
      targetZ = -14;
    }

    // Screen-shake impulse
    let shakeX = 0;
    let shakeY = 0;
    if (runtimeState.shakeIntensity > 0) {
      const s = runtimeState.shakeIntensity * 0.45;
      shakeX = (Math.random() - 0.5) * s;
      shakeY = (Math.random() - 0.5) * s;
    }

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, desiredX + shakeX, dt * 6);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, desiredY + shakeY, dt * 6);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, desiredZ, dt * 5);

    lookTarget.current.x = THREE.MathUtils.lerp(lookTarget.current.x, targetX, dt * 7);
    lookTarget.current.y = THREE.MathUtils.lerp(lookTarget.current.y, targetY, dt * 7);
    lookTarget.current.z = THREE.MathUtils.lerp(lookTarget.current.z, targetZ, dt * 7);
    camera.lookAt(lookTarget.current);
  });

  return null;
}

/** Shared player movement & combat actions callable by both Keyboard and Mobile Touch/Buttons */
export const playerActions = {
  moveLeft() {
    if (useGameStore.getState().screen !== 'playing') return;
    if (runtimeState.targetLane > 0) {
      runtimeState.targetLane -= 1;
      soundEngine.playLane();
      useGameStore.getState().advanceTutorialIfStep(1);
    }
  },
  moveRight() {
    if (useGameStore.getState().screen !== 'playing') return;
    if (runtimeState.targetLane < 2) {
      runtimeState.targetLane += 1;
      soundEngine.playLane();
      useGameStore.getState().advanceTutorialIfStep(1);
    }
  },
  jump() {
    if (useGameStore.getState().screen !== 'playing') return;
    if (!runtimeState.isJumping && runtimeState.playerY <= 0.05) {
      runtimeState.isJumping = true;
      runtimeState.duckTimer = 0;
      runtimeState.playerVy = 14.2;
      soundEngine.playJump();
      useGameStore.getState().advanceTutorialIfStep(2);
    }
  },
  duck() {
    if (useGameStore.getState().screen !== 'playing') return;
    runtimeState.duckTimer = 0.65;
    if (runtimeState.isJumping) {
      runtimeState.playerVy = -18; // Fast-fall slam!
    }
    soundEngine.playSlide();
    useGameStore.getState().advanceTutorialIfStep(3);
  },
  punch(low = false) {
    if (useGameStore.getState().screen !== 'playing') return;
    if (runtimeState.punchTimer > 0.05) return;
    runtimeState.punchTimer = 0.28;
    runtimeState.isLowPunch = low || runtimeState.duckTimer > 0;
    soundEngine.playPunch();
    useGameStore.getState().advanceTutorialIfStep(4);
  },
  kuasa() {
    useGameStore.getState().triggerKuasaUltimate();
  },
};

/** Keeps mobile phones >= 30-60 FPS via adaptive DPR scaling + registers zero-overhead on-demand snapshot capture */
function MobileFpsGuardian({
  dpr,
  setDpr,
  maxDpr,
}: {
  dpr: number;
  setDpr: React.Dispatch<React.SetStateAction<number>>;
  maxDpr: number;
}) {
  const { gl, scene, camera } = useThree();
  const frames = useRef(0);
  const lastCheck = useRef(performance.now());

  useEffect(() => {
    runtimeState.currentDpr = dpr;
  }, [dpr]);

  // Register on-demand WebGL render-and-capture so preserveDrawingBuffer can stay false for higher mobile FPS!
  useEffect(() => {
    runtimeState.captureSnapshot = () => {
      try {
        gl.render(scene, camera);
        return gl.domElement.toDataURL('image/png');
      } catch {
        return null;
      }
    };
    return () => {
      runtimeState.captureSnapshot = null;
    };
  }, [gl, scene, camera]);

  useFrame(() => {
    frames.current += 1;
    const now = performance.now();
    const elapsed = now - lastCheck.current;
    if (elapsed >= 650) {
      const fps = Math.round((frames.current * 1000) / elapsed);
      runtimeState.currentFps = fps;
      frames.current = 0;
      lastCheck.current = now;

      // Dynamic resolution guard: automatically lower DPR if FPS dips below 36 so phone stays >= 30 FPS!
      if (fps < 36 && dpr > 0.72) {
        setDpr((cur) => Math.max(0.72, Number((cur - 0.14).toFixed(2))));
      } else if (fps >= 55 && dpr < maxDpr) {
        setDpr((cur) => Math.min(maxDpr, Number((cur + 0.08).toFixed(2))));
      }
    }
  });

  return null;
}

export function GameEngine3D() {
  const highQualityShadows = useGameStore((s) => s.profile.settings.highQualityShadows);
  const mobile = isMobileDevice();
  const maxDpr = mobile ? 1.25 : 1.5;
  const [dpr, setDpr] = useState<number>(mobile ? 1.05 : 1.35);

  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const sKeyDownRef = useRef(false);

  // Desktop Keyboard Controls (A/D, Arrows, Space/W, S, J, S+J, K, P, ESC)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Ignore shortcuts while typing in onboarding/settings text input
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
        if (st.screen === 'playing' && st.tutorialStep > 0) {
          st.skipTutorial();
        } else if (st.activeModal !== 'none') {
          st.closeModal();
        }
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
      const key = e.key.toLowerCase();
      if (key === 's' || e.key === 'ArrowDown') {
        sKeyDownRef.current = false;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Mobile Swipe / Tap gesture handlers directly on canvas wrapper
  const handleTouchStart = (e: React.TouchEvent) => {
    if (useGameStore.getState().screen !== 'playing') return;
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY, time: performance.now() };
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
      // Quick tap on right half of screen triggers Punch!
      if (t.clientX > window.innerWidth * 0.45) {
        playerActions.punch(false);
      }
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
      <Canvas
        shadows={highQualityShadows}
        dpr={dpr}
        camera={{ fov: 56, near: 0.1, far: 175, position: [0, 3.2, 6.5] }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          preserveDrawingBuffer: false, // On-demand snapshot capture avoids per-frame mobile GPU copy!
        }}
      >
        <Suspense fallback={null}>
          <MobileFpsGuardian dpr={dpr} setDpr={setDpr} maxDpr={maxDpr} />
          <DynamicCameraRig />
          <NeoKampungWorld />
          <RemyHero />
          <ShowcasePackshotStage />
          <ActiveEntitiesLayer />
          <TokLesuBossAndUltimates />
        </Suspense>
      </Canvas>
    </div>
  );
}
