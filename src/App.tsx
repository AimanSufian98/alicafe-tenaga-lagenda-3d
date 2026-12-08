import React from 'react';
import { GameEngine3D } from './game/GameEngine3D';
import { useGameStore } from './store/gameStore';
import { AgeGateModal, OnboardingModal } from './ui/AgeGateAndOnboarding';
import { TitleScreen } from './ui/TitleScreen';
import { GameHud } from './ui/GameHud';
import { StoreModal } from './ui/StoreModal';
import { LeaderboardModal } from './ui/LeaderboardModal';
import { SettingsModal } from './ui/SettingsModal';
import { GameOverLegendCard } from './ui/GameOverLegendCard';

export function App() {
  const screen = useGameStore((s) => s.screen);
  const activeModal = useGameStore((s) => s.activeModal);

  return (
    <main className="relative w-full h-full overflow-hidden bg-[#0e071a]">
      {/* Persistent 60 FPS 3D Neo-Malaysia World & Real Alicafé Packshot Engine */}
      <GameEngine3D />

      {/* Primary Screen Layer */}
      {screen === 'age_gate' && <AgeGateModal />}
      {screen === 'onboarding' && <OnboardingModal />}
      {screen === 'title' && <TitleScreen />}
      {(screen === 'playing' || screen === 'paused') && <GameHud />}
      {screen === 'gameover' && <GameOverLegendCard />}

      {/* Overlay Modals */}
      {activeModal === 'store' && <StoreModal />}
      {activeModal === 'leaderboard' && <LeaderboardModal />}
      {activeModal === 'settings' && <SettingsModal />}
    </main>
  );
}

export default App;
