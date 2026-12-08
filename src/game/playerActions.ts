import { runtimeState } from './runtimeState';
import { useGameStore } from '../store/gameStore';
import { soundEngine } from './audio/soundEngine';

/** Shared player movement & combat actions used identically by BOTH 3D and 2D game engines */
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
      runtimeState.playerVy = -18;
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
