import React, { useState } from 'react';
import { ShieldCheck, MapPin, Sparkles, ChevronRight } from 'lucide-react';
import { MALAYSIAN_STATES, STORY_BEATS } from '../data/catalog';
import { useGameStore } from '../store/gameStore';
import { PACKSHOT_URLS } from '../game/assets/PackshotModels';

import { HAS_REMY_KV, REMY_KV_URL } from '../utils/optionalKv';

export function AgeGateModal() {
  const confirmAge18 = useGameStore((s) => s.confirmAge18);
  const [underAgeMsg, setUnderAgeMsg] = useState(false);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#0b0516]/85 backdrop-blur-md">
      <div className="glass-panel w-full max-w-md max-h-[94dvh] overflow-y-auto custom-scroll rounded-3xl p-5 sm:p-6 text-center">
        {HAS_REMY_KV ? (
          <div className="relative mb-3.5 rounded-2xl overflow-hidden border border-amber-400/40 shadow-[0_10px_28px_rgba(245,158,11,0.28)] h-44 sm:h-52">
            <img
              src={REMY_KV_URL}
              alt="Alicafé Kuasa Kau Kaw — Datuk Remy Ishak"
              className="w-full h-full object-cover object-[50%_22%]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#120821] via-transparent to-transparent" />
            <img
              src={PACKSHOT_URLS.logo}
              alt="Alicafé"
              className="absolute top-2.5 left-2.5 h-8 sm:h-9 object-contain drop-shadow-lg"
            />
            <span className="absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap px-3 py-0.5 rounded-full bg-amber-400 text-black font-display text-[10px] font-black tracking-wider shadow">
              DATUK REMY ISHAK • DUTA ALICAFÉ
            </span>
          </div>
        ) : (
          <img
            src={PACKSHOT_URLS.logo}
            alt="Alicafé"
            className="h-14 sm:h-16 mx-auto mb-3 object-contain drop-shadow-[0_6px_18px_rgba(245,158,11,0.35)]"
          />
        )}
        <p className="font-display text-xs uppercase tracking-[0.22em] text-amber-400 font-bold mb-0.5">
          NEO-MALAYSIA EDITION
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight mb-3">
          TENAGA LAGENDA 3D
        </h1>

        <div className="rounded-2xl bg-white/5 border border-amber-400/20 p-4 mb-5 text-left">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h2 className="font-bold text-sm text-amber-200 mb-1">
                Pengesahan Umur (18+ Sahaja)
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Permainan rasmi Alicafé Tongkat Ali &amp; Ginseng ini direka khas untuk pemain dewasa
                Malaysia berumur <strong className="text-white">18 tahun ke atas</strong>.
              </p>
            </div>
          </div>
        </div>

        {underAgeMsg && (
          <div className="mb-4 rounded-xl bg-red-950/70 border border-red-500/40 px-3.5 py-2.5 text-xs text-red-200">
            Maaf! Anda perlu berumur 18 tahun ke atas untuk menyertai kempen Alicafé Tenaga Lagenda.
          </div>
        )}

        <div className="flex flex-col gap-2.5">
          <button
            id="btn-confirm-18"
            onClick={confirmAge18}
            className="btn-gold w-full py-3.5 rounded-2xl font-display font-bold text-base tracking-wide cursor-pointer"
          >
            YA, SAYA BERUMUR 18+ TAHUN
          </button>
          <button
            id="btn-under-18"
            onClick={() => setUnderAgeMsg(true)}
            className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 text-xs font-medium transition cursor-pointer"
          >
            Saya bawah 18 tahun
          </button>
        </div>

        <p className="mt-4 text-[11px] text-slate-400">
          Power Root Marketing Sdn Bhd • #KuasaKauKaw
        </p>
      </div>
    </div>
  );
}

export function OnboardingModal() {
  const profile = useGameStore((s) => s.profile);
  const completeOnboarding = useGameStore((s) => s.completeOnboarding);

  const [name, setName] = useState(
    profile.displayName === 'Wira Alicafé' ? '' : profile.displayName
  );
  const [selectedState, setSelectedState] = useState(profile.stateCode || 'SGR');
  const [step, setStep] = useState<'profile' | 'story'>('profile');

  const handleSubmitProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('story');
  };

  const handleFinish = () => {
    completeOnboarding(name || 'Wira Alicafé', selectedState);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#0b0516]/82 backdrop-blur-md">
      <div className="glass-panel w-full max-w-lg max-h-[92dvh] flex flex-col rounded-3xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-white/10">
          <div className="flex items-center gap-3">
            <img src={PACKSHOT_URLS.logo} alt="Alicafé" className="h-9 object-contain" />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-amber-400">
                PERANG NEGERI • 13 NEGERI
              </p>
              <h2 className="font-display text-lg font-bold text-white leading-tight">
                {step === 'profile' ? 'Daftar Wira Malaysia' : 'Sumpahan Lesu 2.0'}
              </h2>
            </div>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/30">
            {step === 'profile' ? '1 / 2' : '2 / 2'}
          </span>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 overflow-y-auto custom-scroll flex-1">
          {step === 'profile' ? (
            <form id="onboarding-form" onSubmit={handleSubmitProfile} className="space-y-4">
              <div>
                <label
                  htmlFor="player-name-input"
                  className="block text-xs font-bold uppercase tracking-wider text-amber-300 mb-1.5"
                >
                  Nama Gelaran (Leaderboard)
                </label>
                <input
                  id="player-name-input"
                  type="text"
                  maxLength={20}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="cth: AbangKopiKL, SitiLagenda..."
                  className="w-full rounded-xl bg-black/50 border border-amber-400/30 px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" /> Pilih Negeri Anda
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Setiap meter masuk Tenaga Meter!
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {MALAYSIAN_STATES.map((st) => {
                    const active = selectedState === st.code;
                    return (
                      <button
                        type="button"
                        key={st.code}
                        onClick={() => setSelectedState(st.code)}
                        className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-left transition cursor-pointer ${
                          active
                            ? 'bg-amber-500/25 border-amber-400 text-white shadow-[0_0_16px_rgba(245,158,11,0.25)]'
                            : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: st.color }}
                        />
                        <span className="text-xs font-semibold truncate">{st.shortName}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </form>
          ) : (
            <div className="space-y-3">
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Malaysia dilanda <strong className="text-purple-300">Kabut Lesu</strong>! Tok Lesu
                menidurkan seluruh rakyat di 13 negeri. Hanya{' '}
                <strong className="text-amber-300">Datuk Remy Ishak</strong> dan kuasa Alicafé boleh
                mengejutkan Malaysia!
              </p>

              <div className="space-y-2.5 pt-1">
                {STORY_BEATS.map((beat) => (
                  <div
                    key={beat.speaker}
                    className="rounded-2xl bg-black/45 border border-white/10 p-3.5"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className="font-display font-bold text-sm"
                        style={{ color: beat.color }}
                      >
                        {beat.speaker}
                      </span>
                      <span className="text-[10px] uppercase tracking-wider text-slate-400">
                        {beat.role}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-100 italic leading-snug">
                      {beat.line}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer CTA */}
        <div className="p-4 border-t border-white/10 bg-black/30">
          {step === 'profile' ? (
            <button
              id="btn-onboarding-next"
              type="submit"
              form="onboarding-form"
              className="btn-gold w-full py-3.5 rounded-2xl font-display font-bold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer"
            >
              TERUSKAN KE MISI <ChevronRight className="w-5 h-5" />
            </button>
          ) : (
            <button
              id="btn-onboarding-finish"
              onClick={handleFinish}
              className="btn-gold w-full py-3.5 rounded-2xl font-display font-bold text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-5 h-5" /> BANGKITKAN TENAGA LAGENDA!
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
