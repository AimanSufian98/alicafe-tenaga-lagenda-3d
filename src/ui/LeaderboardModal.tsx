import React, { useMemo, useState } from 'react';
import { X, Trophy, MapPin, Flame, Crown } from 'lucide-react';
import { MALAYSIAN_STATES } from '../data/catalog';
import { backendService } from '../services/backendService';
import { useGameStore } from '../store/gameStore';
import { PACKSHOT_URLS } from '../game/assets/PackshotModels';

export function LeaderboardModal() {
  const profile = useGameStore((s) => s.profile);
  const closeModal = useGameStore((s) => s.closeModal);
  const [tab, setTab] = useState<'negeri' | 'global'>('negeri');

  const stateBoard = useMemo(() => backendService.getStateLeaderboard(), [profile.totalMetersRun]);
  const globalBoard = useMemo(
    () => backendService.getGlobalLeaderboard(profile),
    [profile]
  );

  const topStateMeters = stateBoard[0]?.totalMeters || 1;
  const playerStateRow = stateBoard.find((s) => s.code === profile.stateCode);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-md">
      <div className="glass-panel w-full max-w-xl max-h-[88dvh] flex flex-col rounded-3xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <img src={PACKSHOT_URLS.logo} alt="Alicafé" className="h-8 object-contain" />
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-white flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-400" /> CARTA &amp; PERANG NEGERI
              </h2>
              <p className="text-[11px] text-slate-400">
                Tenaga Meter Kebangsaan Malaysia (13 Negeri)
              </p>
            </div>
          </div>
          <button
            id="btn-close-leaderboard"
            onClick={closeModal}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Switcher Tabs */}
        <div className="grid grid-cols-2 gap-2 px-4 py-3 bg-black/30 border-b border-white/10">
          <button
            onClick={() => setTab('negeri')}
            className={`py-2 rounded-xl font-display text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              tab === 'negeri'
                ? 'bg-amber-400 text-black'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" /> PERANG NEGERI
          </button>
          <button
            onClick={() => setTab('global')}
            className={`py-2 rounded-xl font-display text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              tab === 'global'
                ? 'bg-amber-400 text-black'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <Crown className="w-3.5 h-3.5" /> CARTA GLOBAL
          </button>
        </div>

        {/* Player Highlight Summary Strip */}
        <div className="px-4 py-2.5 bg-amber-500/12 border-b border-amber-400/20 flex items-center justify-between text-xs">
          {tab === 'negeri' ? (
            <>
              <span className="text-amber-100">
                Negeri Anda:{' '}
                <strong className="text-amber-300">
                  {playerStateRow?.name} (#{playerStateRow?.rank})
                </strong>
              </span>
              <span className="font-bold text-amber-300">
                Sumbangan: +{profile.totalMetersRun.toLocaleString()}m
              </span>
            </>
          ) : (
            <>
              <span className="text-amber-100 font-bold">
                KEDUDUKAN ANDA: #{globalBoard.playerRank} DARI{' '}
                {globalBoard.totalPlayers.toLocaleString()} PEMAIN
              </span>
              <span className="font-display font-bold text-amber-300">
                {profile.bestScore.toLocaleString()} pts
              </span>
            </>
          )}
        </div>

        {/* Content List */}
        <div className="p-4 overflow-y-auto custom-scroll flex-1 space-y-2">
          {tab === 'negeri'
            ? stateBoard.map((st) => {
                const isMine = st.code === profile.stateCode;
                const pct = Math.max(12, Math.round((st.totalMeters / topStateMeters) * 100));
                return (
                  <div
                    key={st.code}
                    className={`rounded-2xl p-3 border ${
                      isMine
                        ? 'bg-amber-500/18 border-amber-400/60'
                        : 'bg-white/5 border-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-display font-bold w-6 text-center ${
                            st.rank <= 3 ? 'text-amber-300' : 'text-slate-400'
                          }`}
                        >
                          #{st.rank}
                        </span>
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: st.color }}
                        />
                        <span className="font-bold text-white">{st.name}</span>
                        {isMine && (
                          <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-amber-400 text-black">
                            NEGERI ANDA
                          </span>
                        )}
                      </div>
                      <span className="font-display font-bold text-amber-300 flex items-center gap-1">
                        <Flame className="w-3.5 h-3.5 text-orange-400" />
                        {(st.totalMeters / 1000).toFixed(1)} km
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-black/50 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${pct}%`,
                          background: isMine
                            ? 'linear-gradient(90deg, #f59e0b, #fde047)'
                            : 'linear-gradient(90deg, #9333ea, #f59e0b)',
                        }}
                      />
                    </div>
                  </div>
                );
              })
            : globalBoard.entries.map((entry, idx) => {
                const stObj = MALAYSIAN_STATES.find((s) => s.code === entry.stateCode);
                return (
                  <div
                    key={entry.id}
                    className={`rounded-2xl px-3.5 py-2.5 border flex items-center justify-between gap-2 ${
                      entry.isCurrentUser
                        ? 'bg-amber-500/18 border-amber-400/70'
                        : 'bg-white/5 border-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`font-display text-sm font-bold w-7 text-center shrink-0 ${
                          idx === 0
                            ? 'text-yellow-300'
                            : idx === 1
                            ? 'text-slate-200'
                            : idx === 2
                            ? 'text-amber-500'
                            : 'text-slate-400'
                        }`}
                      >
                        #{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-white truncate flex items-center gap-1.5">
                          {entry.displayName}
                          {entry.isCurrentUser && (
                            <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-amber-400 text-black">
                              ANDA
                            </span>
                          )}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {stObj?.shortName || entry.stateCode} • {entry.bestDistanceM}m •{' '}
                          {entry.bossesDefeated} Boss
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-display text-sm font-bold text-amber-300">
                        {entry.bestScore.toLocaleString()}
                      </p>
                      <p className="text-[10px] text-slate-400">SKOR</p>
                    </div>
                  </div>
                );
              })}
        </div>
      </div>
    </div>
  );
}
