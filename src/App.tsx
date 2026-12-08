import React from 'react';
import { GameEngine3D } from './game/GameEngine3D';
import { GameEngine2D } from './game2d/GameEngine2D';
import { useGameStore } from './store/gameStore';
import { AgeGateModal, OnboardingModal } from './ui/AgeGateAndOnboarding';
import { TitleScreen } from './ui/TitleScreen';
import { GameHud } from './ui/GameHud';
import { StoreModal } from './ui/StoreModal';
import { LeaderboardModal } from './ui/LeaderboardModal';
import { SettingsModal } from './ui/SettingsModal';
import { GameOverLegendCard } from './ui/GameOverLegendCard';
import { AlicafeMusicPlayer } from './ui/AlicafeMusicPlayer';

export function App() {
  const screen = useGameStore((s) => s.screen);
  const activeModal = useGameStore((s) => s.activeModal);
  const gameMode = useGameStore((s) => s.gameMode);

  return (
    <main className="relative w-full h-full overflow-hidden bg-[#0e071a]">
      {/* Switchable 3D Neo-Malaysia Engine OR 2D Komik Neo-Batik 60 FPS Arcade Engine */}
      {gameMode === '3d' ? <GameEngine3D /> : <GameEngine2D />}

      {/* Primary Screen Layer */}
      {screen === 'age_gate' && <AgeGateModal />}
      {screen === 'onboarding' && <OnboardingModal />}
      {screen === 'title' && <TitleScreen />}
      {(screen === 'playing' || screen === 'paused') && <GameHud />}
      {screen === 'gameover' && <GameOverLegendCard />}

      {/* Shared Official Alicafé YouTube Soundtrack Player (Works in BOTH 2D & 3D) */}
      <AlicafeMusicPlayer />

      {/* Overlay Modals */}
      {activeModal === 'store' && <StoreModal />}
      {activeModal === 'leaderboard' && <LeaderboardModal />}
      {activeModal === 'settings' && <SettingsModal />}
    </main>
  );
}

export default App;
