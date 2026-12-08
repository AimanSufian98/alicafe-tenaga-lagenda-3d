import React, { useState } from 'react';
import {
  X,
  Volume2,
  Music,
  Vibrate,
  Sparkles,
  BookOpen,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { MALAYSIAN_STATES } from '../data/catalog';
import { useGameStore } from '../store/gameStore';

export function SettingsModal() {
  const profile = useGameStore((s) => s.profile);
  const youtubeSongActive = useGameStore((s) => s.youtubeSongActive);
  const toggleYoutubeSong = useGameStore((s) => s.toggleYoutubeSong);
  const closeModal = useGameStore((s) => s.closeModal);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const updateProfileIdentity = useGameStore((s) => s.updateProfileIdentity);
  const replayTutorial = useGameStore((s) => s.replayTutorial);
  const resetAllData = useGameStore((s) => s.resetAllData);

  const [name, setName] = useState(profile.displayName);
  const [stateCode, setStateCode] = useState(profile.stateCode);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileIdentity(name, stateCode);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-md">
      <div className="glass-panel w-full max-w-md max-h-[88dvh] flex flex-col rounded-3xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <h2 className="font-display text-lg font-bold text-white">TETAPAN</h2>
          <button
            id="btn-close-settings"
            onClick={closeModal}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto custom-scroll space-y-5">
          {/* Audio & Graphics Toggles */}
          <div className="space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
              Audio &amp; Prestasi
            </p>

            {[
              {
                label: 'Lagu Rasmi Alicafé (YouTube — Kuasa Kau, Kaw!)',
                icon: <Music className="w-4 h-4 text-red-400" />,
                value: youtubeSongActive,
                onToggle: toggleYoutubeSong,
              },
              {
                label: 'Kesan Bunyi (SFX & PSSSHHH!)',
                icon: <Volume2 className="w-4 h-4 text-amber-400" />,
                value: profile.settings.sfxEnabled,
                onToggle: () => updateSettings({ sfxEnabled: !profile.settings.sfxEnabled }),
              },
              {
                label: 'Muzik Synth-Gamelan (Mod Luar Talian)',
                icon: <Music className="w-4 h-4 text-amber-400" />,
                value: profile.settings.musicEnabled,
                onToggle: () => updateSettings({ musicEnabled: !profile.settings.musicEnabled }),
              },
              {
                label: 'Gegaran Skrin (Screen Shake)',
                icon: <Vibrate className="w-4 h-4 text-amber-400" />,
                value: profile.settings.screenShake,
                onToggle: () => updateSettings({ screenShake: !profile.settings.screenShake }),
              },
              {
                label: 'Bayang 3D Tinggi (Matikan untuk Android Bajet)',
                icon: <Sparkles className="w-4 h-4 text-amber-400" />,
                value: profile.settings.highQualityShadows,
                onToggle: () =>
                  updateSettings({ highQualityShadows: !profile.settings.highQualityShadows }),
              },
              {
                label: 'Papar Meter FPS Langsung (Target ≥ 30–60 FPS)',
                icon: <Sparkles className="w-4 h-4 text-emerald-400" />,
                value: profile.settings.showFpsCounter,
                onToggle: () =>
                  updateSettings({ showFpsCounter: !profile.settings.showFpsCounter }),
              },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-3 rounded-2xl bg-white/5 border border-white/10 px-3.5 py-2.5"
              >
                <div className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-200">
                  {row.icon}
                  <span>{row.label}</span>
                </div>
                <button
                  type="button"
                  onClick={row.onToggle}
                  className={`w-12 h-6 rounded-full transition relative shrink-0 cursor-pointer ${
                    row.value ? 'bg-amber-400' : 'bg-slate-700'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${
                      row.value ? 'left-6.5' : 'left-0.5'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>

          {/* Profile & State Update */}
          <form onSubmit={handleSaveProfile} className="space-y-3 pt-2 border-t border-white/10">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
              Profil &amp; Perang Negeri
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                maxLength={20}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-xl bg-black/50 border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                placeholder="Nama pemain"
              />
              <select
                value={stateCode}
                onChange={(e) => setStateCode(e.target.value)}
                className="rounded-xl bg-black/70 border border-white/15 px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              >
                {MALAYSIAN_STATES.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="w-full py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-amber-200 flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <UserCheck className="w-4 h-4" />
              {savedNotice ? 'PROFIL DISIMPAN!' : 'SIMPAN PROFIL'}
            </button>
          </form>

          {/* Tutorial & Reset */}
          <div className="space-y-2.5 pt-2 border-t border-white/10">
            <button
              onClick={replayTutorial}
              className="w-full py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/35 text-xs font-bold text-amber-200 flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <BookOpen className="w-4 h-4" /> MAIN SEMULA TUTORIAL (8 LANGKAH)
            </button>

            {!confirmReset ? (
              <button
                onClick={() => setConfirmReset(true)}
                className="w-full py-2.5 rounded-xl bg-red-950/50 hover:bg-red-900/60 border border-red-500/30 text-xs font-bold text-red-300 flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Trash2 className="w-4 h-4" /> TETAP SEMULA DATA SIMPANAN
              </button>
            ) : (
              <div className="rounded-2xl bg-red-950/75 border border-red-500/50 p-3 space-y-2 text-center">
                <p className="text-xs text-red-200 font-semibold">
                  Pasti mahu padam semua Sachet, Outfit &amp; Rekod?
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setConfirmReset(false)}
                    className="py-1.5 rounded-lg bg-white/10 text-xs font-bold text-white cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    onClick={resetAllData}
                    className="py-1.5 rounded-lg bg-red-600 text-xs font-bold text-white cursor-pointer"
                  >
                    Ya, Padam
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
