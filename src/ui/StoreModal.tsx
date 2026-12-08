import React, { useState } from 'react';
import { X, Check, ShoppingBag, Sparkles, Zap, Flame } from 'lucide-react';
import {
  ACCESSORY_ITEMS,
  KUASA_ITEMS,
  OUTFIT_ITEMS,
  POWERUP_ITEMS,
  PowerUpId,
  StoreItem,
} from '../data/catalog';
import { useGameStore } from '../store/gameStore';
import { PACKSHOT_URLS } from '../game/assets/PackshotModels';

type StoreTab = 'OUTFIT' | 'AKSESORI' | 'KUASA' | 'POWER UP';

export function StoreModal() {
  const profile = useGameStore((s) => s.profile);
  const closeModal = useGameStore((s) => s.closeModal);
  const buyStoreItem = useGameStore((s) => s.buyStoreItem);
  const equipStoreItem = useGameStore((s) => s.equipStoreItem);
  const unequipAccessory = useGameStore((s) => s.unequipAccessory);

  const [tab, setTab] = useState<StoreTab>('OUTFIT');
  const [toast, setToast] = useState<{ text: string; ok: boolean } | null>(null);

  const showToast = (text: string, ok: boolean) => {
    setToast({ text, ok });
    setTimeout(() => setToast(null), 2200);
  };

  const handleAction = (item: StoreItem) => {
    if (item.isConsumable) {
      const res = buyStoreItem(item.id);
      showToast(res.message, res.ok);
      return;
    }

    const owned = profile.ownedItems.includes(item.id);
    if (!owned) {
      const res = buyStoreItem(item.id);
      showToast(res.message, res.ok);
      if (res.ok) equipStoreItem(item.id);
      return;
    }

    // Already owned — toggle equip / unequip for accessories
    if (item.category === 'TOPI' && profile.equipped.hat === item.id) {
      unequipAccessory('hat');
      showToast(`${item.name} ditanggalkan.`, true);
      return;
    }
    if (item.category === 'PENEMAN' && profile.equipped.pet === item.id) {
      unequipAccessory('pet');
      showToast(`${item.name} direhatkan.`, true);
      return;
    }
    if (item.category === 'AURA' && profile.equipped.aura === item.id) {
      unequipAccessory('aura');
      showToast(`${item.name} dimatikan.`, true);
      return;
    }

    equipStoreItem(item.id);
    showToast(`${item.name} dipakai pada Remy 3D!`, true);
  };

  const isEquipped = (item: StoreItem): boolean => {
    const eq = profile.equipped;
    return (
      eq.outfit === item.id ||
      eq.hat === item.id ||
      eq.pet === item.id ||
      eq.aura === item.id ||
      eq.kuasa === item.id
    );
  };

  const items: StoreItem[] =
    tab === 'OUTFIT'
      ? OUTFIT_ITEMS
      : tab === 'AKSESORI'
      ? ACCESSORY_ITEMS
      : tab === 'KUASA'
      ? KUASA_ITEMS
      : POWERUP_ITEMS;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-2 sm:p-4 bg-black/65 backdrop-blur-sm">
      <div className="glass-panel w-full max-w-2xl max-h-[86dvh] flex flex-col rounded-3xl overflow-hidden">
        {/* Header with Alicafé Logo & Live Sachet Wallet */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <img src={PACKSHOT_URLS.logo} alt="Alicafé" className="h-8 object-contain" />
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-white leading-tight flex items-center gap-1.5">
                <ShoppingBag className="w-4 h-4 text-amber-400" /> KEDAI LAGENDA
              </h2>
              <p className="text-[11px] text-slate-400">
                Ubah gaya Datuk Remy 3D secara langsung!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="rounded-xl bg-black/50 border border-amber-400/35 px-3 py-1.5 flex items-center gap-1.5">
              <img src={PACKSHOT_URLS.sachet} alt="Sachet" className="h-3.5 w-7 object-contain" />
              <span className="font-display text-sm font-bold text-amber-300">
                {profile.sachetBalance.toLocaleString()}
              </span>
            </div>
            <button
              id="btn-close-store"
              onClick={closeModal}
              aria-label="Tutup Kedai"
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 4 Store Tabs */}
        <div className="grid grid-cols-4 gap-1.5 px-4 py-2.5 bg-black/30 border-b border-white/10">
          {(['OUTFIT', 'AKSESORI', 'KUASA', 'POWER UP'] as StoreTab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`py-2 rounded-xl font-display text-[11px] sm:text-xs font-bold tracking-wide transition cursor-pointer ${
                tab === t
                  ? 'bg-amber-400 text-black shadow-[0_0_14px_rgba(245,158,11,0.35)]'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Toast Feedback */}
        {toast && (
          <div
            className={`mx-4 mt-2.5 rounded-xl px-3.5 py-2 text-xs font-bold text-center border ${
              toast.ok
                ? 'bg-emerald-950/80 border-emerald-400/50 text-emerald-200'
                : 'bg-red-950/80 border-red-400/50 text-red-200'
            }`}
          >
            {toast.text}
          </div>
        )}

        {/* Item Grid */}
        <div className="p-4 overflow-y-auto custom-scroll flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {items.map((item) => {
              const owned = item.isConsumable
                ? false
                : profile.ownedItems.includes(item.id);
              const equipped = !item.isConsumable && isEquipped(item);
              const qty = item.isConsumable
                ? profile.consumables[item.id as PowerUpId] || 0
                : 0;
              const maxStack = item.maxStack ?? 9;
              const canAfford = profile.sachetBalance >= item.price;

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl p-3.5 border flex flex-col justify-between gap-3 transition ${
                    equipped
                      ? 'bg-amber-500/15 border-amber-400/70'
                      : 'bg-white/5 border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {/* Swatch / Category Emblem */}
                    <div
                      className="w-12 h-12 rounded-2xl shrink-0 flex items-center justify-center border border-white/20 shadow-inner"
                      style={{
                        background: `linear-gradient(135deg, ${item.accentColor}, ${
                          item.secondaryColor || '#18181b'
                        })`,
                      }}
                    >
                      {item.category === 'KUASA' ? (
                        <Zap className="w-6 h-6 text-white drop-shadow" />
                      ) : item.category === 'POWERUP' ? (
                        <Flame className="w-5 h-5 text-white drop-shadow" />
                      ) : (
                        <Sparkles className="w-5 h-5 text-white drop-shadow" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h3 className="font-display text-sm font-bold text-white leading-tight">
                          {item.name}
                        </h3>
                        {item.badge && (
                          <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300 border border-amber-400/30">
                            {item.badge}
                          </span>
                        )}
                        {tab === 'AKSESORI' && (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-white/10 text-slate-300">
                            {item.category}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-300 mt-1 leading-snug">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>

                  {/* Price & Action Button */}
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
                    {item.isConsumable ? (
                      <span className="text-xs font-bold text-amber-200">
                        Stok: {qty} / {maxStack}
                      </span>
                    ) : owned ? (
                      <span className="text-xs font-bold text-emerald-300 flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Dimiliki
                      </span>
                    ) : (
                      <span className="font-display text-sm font-bold text-amber-300 flex items-center gap-1">
                        {item.price.toLocaleString()}
                        <span className="text-[10px] text-slate-400 font-sans">Sachet</span>
                      </span>
                    )}

                    <button
                      onClick={() => handleAction(item)}
                      disabled={
                        (item.isConsumable && (qty >= maxStack || !canAfford)) ||
                        (!item.isConsumable && !owned && !canAfford)
                      }
                      className={`px-3.5 py-1.5 rounded-xl font-display text-xs font-bold transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                        equipped
                          ? 'bg-emerald-500/25 border border-emerald-400 text-emerald-200 hover:bg-emerald-500/35'
                          : owned
                          ? 'bg-white/15 hover:bg-white/25 text-white'
                          : 'btn-gold'
                      }`}
                    >
                      {item.isConsumable
                        ? qty >= maxStack
                          ? 'PENUH'
                          : `BELI • ${item.price}`
                        : equipped
                        ? 'DIPAKAI'
                        : owned
                        ? 'PAKAI'
                        : 'BELI'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
