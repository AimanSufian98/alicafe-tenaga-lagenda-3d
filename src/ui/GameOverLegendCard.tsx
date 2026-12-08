import React, { useEffect, useState } from 'react';
import {
  RotateCcw,
  Download,
  Share2,
  ShoppingBag,
  Home,
  Trophy,
  Sparkles,
} from 'lucide-react';
import { ALL_STORE_ITEMS, MALAYSIAN_STATES } from '../data/catalog';
import { backendService } from '../services/backendService';
import { useGameStore } from '../store/gameStore';
import { PACKSHOT_URLS } from '../game/assets/PackshotModels';
import { HAS_REMY_KV, REMY_KV_URL } from '../utils/optionalKv';

function loadImg(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export function GameOverLegendCard() {
  const profile = useGameStore((s) => s.profile);
  const lastRun = useGameStore((s) => s.lastRun);
  const startRun = useGameStore((s) => s.startRun);
  const openModal = useGameStore((s) => s.openModal);
  const returnToTitle = useGameStore((s) => s.returnToTitle);

  const [cardUrl, setCardUrl] = useState<string | null>(null);

  const stateBoard = backendService.getStateLeaderboard();
  const playerState =
    stateBoard.find((s) => s.code === profile.stateCode) || {
      code: 'SGR',
      name: 'Selangor',
      shortName: 'Selangor',
      rank: 1,
      totalMeters: 0,
      color: '#f59e0b',
    };

  const outfitName =
    ALL_STORE_ITEMS.find((i) => i.id === profile.equipped.outfit)?.name || 'Classic Blazer';
  const hatName = profile.equipped.hat
    ? ALL_STORE_ITEMS.find((i) => i.id === profile.equipped.hat)?.name
    : null;
  const petName = profile.equipped.pet
    ? ALL_STORE_ITEMS.find((i) => i.id === profile.equipped.pet)?.name
    : null;

  // Generate crisp downloadable 3D Legend Card (900x1125 4:5 social portrait)
  useEffect(() => {
    if (!lastRun) return;
    let cancelled = false;

    async function composeLegendCard() {
      if (!lastRun) return;
      const w = 900;
      const h = 1125;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // 1. Rich Neo-Malaysia Cyber-Heritage Gradient Background
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#190b2e');
      bg.addColorStop(0.45, '#2b1510');
      bg.addColorStop(1, '#0e071a');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Golden border frame
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 10;
      ctx.strokeRect(24, 24, w - 48, h - 48);

      // 2. Live 3D WebGL Snapshot Window
      const snapX = 56;
      const snapY = 175;
      const snapW = w - 112;
      const snapH = 440;

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(snapX, snapY, snapW, snapH, 28);
      ctx.clip();

      if (lastRun.snapshotDataUrl) {
        const snapImg = await loadImg(lastRun.snapshotDataUrl);
        if (snapImg) {
          // Cover-crop into card window
          const scale = Math.max(snapW / snapImg.width, snapH / snapImg.height);
          const dw = snapImg.width * scale;
          const dh = snapImg.height * scale;
          ctx.drawImage(snapImg, snapX + (snapW - dw) / 2, snapY + (snapH - dh) / 2, dw, dh);
        }
      } else {
        const fallbackGrad = ctx.createLinearGradient(snapX, snapY, snapX, snapY + snapH);
        fallbackGrad.addColorStop(0, '#4c1d95');
        fallbackGrad.addColorStop(1, '#b45309');
        ctx.fillStyle = fallbackGrad;
        ctx.fillRect(snapX, snapY, snapW, snapH);
      }

      // Vignette overlay at bottom of 3D snapshot
      const vig = ctx.createLinearGradient(0, snapY + snapH - 150, 0, snapY + snapH);
      vig.addColorStop(0, 'rgba(14,7,26,0)');
      vig.addColorStop(1, 'rgba(14,7,26,0.92)');
      ctx.fillStyle = vig;
      ctx.fillRect(snapX, snapY, snapW, snapH);
      ctx.restore();

      ctx.strokeStyle = 'rgba(251,191,36,0.65)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(snapX, snapY, snapW, snapH, 28);
      ctx.stroke();

      // 3. Real Alicafé Logo, 250ml Can Flair & Official Datuk Remy KV Poster Inset
      const [logoImg, canImg, kvImg] = await Promise.all([
        loadImg(PACKSHOT_URLS.logo),
        loadImg(PACKSHOT_URLS.can250),
        HAS_REMY_KV ? loadImg(REMY_KV_URL) : Promise.resolve(null),
      ]);

      if (logoImg) {
        const lh = 94;
        const lw = (logoImg.width / logoImg.height) * lh;
        ctx.drawImage(logoImg, 56, 54, lw, lh);
      }

      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 24px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('KAD LAGENDA 3D', w - 56, 92);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '600 20px sans-serif';
      ctx.fillText('TENAGA LAGENDA • NEO-MALAYSIA', w - 56, 126);

      if (kvImg) {
        const kw = 196;
        const kh = 278;
        const kx = w - kw - 72;
        const ky = snapY + snapH - kh + 24;
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(kx, ky, kw, kh, 18);
        ctx.clip();
        ctx.drawImage(kvImg, kx, ky, kw, kh);
        ctx.restore();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(kx, ky, kw, kh, 18);
        ctx.stroke();
      } else if (canImg) {
        const ch = 185;
        const cw = (canImg.width / canImg.height) * ch;
        ctx.drawImage(canImg, w - cw - 68, snapY + snapH - ch + 26, cw, ch);
      }

      if (canImg && kvImg) {
        const ch = 138;
        const cw = (canImg.width / canImg.height) * ch;
        ctx.drawImage(canImg, w - 196 - cw - 52, snapY + snapH - ch + 26, cw, ch);
      }

      // 4. Player Identity & State Rank
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 48px sans-serif';
      ctx.fillText(profile.displayName.toUpperCase(), 64, 682);

      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText(
        `NEGERI: ${playerState.name.toUpperCase()} (PERANG NEGERI #${playerState.rank})`,
        64,
        724
      );

      // Equipped Loadout Pill Line
      const loadoutText = [outfitName, hatName, petName].filter(Boolean).join(' • ');
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '600 22px sans-serif';
      ctx.fillText(`Gaya Remy: ${loadoutText}`, 64, 764);

      // 5. Big Stats Grid (4 cards)
      const stats = [
        { label: 'SKOR AKHIR', value: lastRun.score.toLocaleString(), color: '#fbbf24' },
        { label: 'JARAK LARIAN', value: `${lastRun.distanceM} m`, color: '#ffffff' },
        { label: 'SACHET DIKUTIP', value: `+${lastRun.sachetsCollected}`, color: '#f59e0b' },
        { label: 'RAKYAT BANGUN', value: `${lastRun.npcsWoken} NPC`, color: '#34d399' },
      ];

      stats.forEach((st, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const bx = 56 + col * 404;
        const by = 800 + row * 116;
        ctx.fillStyle = 'rgba(255,255,255,0.07)';
        ctx.beginPath();
        ctx.roundRect(bx, by, 384, 98, 20);
        ctx.fill();
        ctx.strokeStyle = 'rgba(245,158,11,0.35)';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 18px sans-serif';
        ctx.fillText(st.label, bx + 22, by + 34);

        ctx.fillStyle = st.color;
        ctx.font = '900 38px sans-serif';
        ctx.fillText(st.value, bx + 22, by + 78);
      });

      // Footer Hashtag CTA
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText('#KuasaKauKaw  •  #TenagaLagenda3D  •  ALICAFÉ', w / 2, h - 54);

      if (!cancelled) {
        setCardUrl(canvas.toDataURL('image/png'));
      }
    }

    composeLegendCard();
    return () => {
      cancelled = true;
    };
  }, [lastRun, profile.displayName, playerState.name, playerState.rank, outfitName, hatName, petName]);

  if (!lastRun) return null;

  const handleDownloadCard = () => {
    if (!cardUrl) return;
    const link = document.createElement('a');
    link.href = cardUrl;
    link.download = `Alicafe-Legend-Card-${profile.displayName.replace(/\s+/g, '_')}.png`;
    link.click();
  };

  const handleShareWhatsApp = () => {
    const stateObj = MALAYSIAN_STATES.find((s) => s.code === profile.stateCode);
    const text = `☕⚡ Saya baru lari ${lastRun.distanceM}m & dapat ${lastRun.score.toLocaleString()} skor untuk ${stateObj?.name || 'Malaysia'} dalam Alicafé: Tenaga Lagenda 3D! Boleh kalahkan rekod saya? #KuasaKauKaw #TenagaLagenda3D`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-4 bg-[#0b0516]/85 backdrop-blur-md">
      <div className="glass-panel w-full max-w-lg max-h-[92dvh] flex flex-col rounded-3xl overflow-hidden">
        {/* Top Banner */}
        <div className="px-5 pt-4 pb-3 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img src={PACKSHOT_URLS.logo} alt="Alicafé" className="h-8 object-contain" />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-amber-400">
                TAMAT LARIAN
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-none">
                PENAT JUGAK...
              </h2>
            </div>
          </div>
          {lastRun.isNewBestScore && (
            <span className="px-2.5 py-1 rounded-full bg-amber-400 text-black font-display text-[11px] font-black flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> REKOD BARU!
            </span>
          )}
        </div>

        {/* Scrollable Content: 3D Legend Card Preview + Run Summary */}
        <div className="p-4 overflow-y-auto custom-scroll space-y-4">
          {/* Generated 3D Legend Card Preview */}
          <div className="rounded-2xl overflow-hidden border border-amber-400/40 bg-black/50 max-w-[280px] mx-auto shadow-2xl">
            {cardUrl ? (
              <img
                src={cardUrl}
                alt="3D Legend Card"
                className="w-full h-auto block"
              />
            ) : (
              <div className="aspect-[4/5] flex items-center justify-center text-xs text-amber-200">
                Menjana Kad Lagenda 3D...
              </div>
            )}
          </div>

          {/* Share & Download Row */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              id="btn-download-card"
              onClick={handleDownloadCard}
              disabled={!cardUrl}
              className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/18 border border-amber-400/35 text-xs font-bold text-amber-200 flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-40"
            >
              <Download className="w-4 h-4" /> MUAT TURUN KAD
            </button>
            <button
              id="btn-share-whatsapp"
              onClick={handleShareWhatsApp}
              className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white flex items-center justify-center gap-1.5 transition cursor-pointer shadow-lg"
            >
              <Share2 className="w-4 h-4" /> KONGSI WHATSAPP
            </button>
          </div>

          {/* Compact Run Highlights */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-white/5 border border-white/10 py-2 px-1">
              <p className="text-[10px] text-slate-400 font-semibold">SKOR</p>
              <p className="font-display text-sm font-bold text-amber-300">
                {lastRun.score.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 py-2 px-1">
              <p className="text-[10px] text-slate-400 font-semibold">SACHET</p>
              <p className="font-display text-sm font-bold text-white">
                +{lastRun.sachetsCollected}
              </p>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 py-2 px-1">
              <p className="text-[10px] text-slate-400 font-semibold">BOSS</p>
              <p className="font-display text-sm font-bold text-purple-300">
                {lastRun.bossesDefeated}
              </p>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-white/10 bg-black/35 space-y-2">
          <button
            id="btn-play-again"
            onClick={startRun}
            className="btn-gold w-full py-3.5 rounded-2xl font-display font-bold text-base flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" /> LARI LAGI!
          </button>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => openModal('store')}
              className="py-2 rounded-xl bg-white/8 hover:bg-white/15 text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5 text-amber-400" /> KEDAI
            </button>
            <button
              onClick={() => openModal('leaderboard')}
              className="py-2 rounded-xl bg-white/8 hover:bg-white/15 text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-400" /> CARTA
            </button>
            <button
              onClick={returnToTitle}
              className="py-2 rounded-xl bg-white/8 hover:bg-white/15 text-xs font-bold text-slate-300 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" /> MENU
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
