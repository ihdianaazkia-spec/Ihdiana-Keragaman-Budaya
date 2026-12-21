import React, { useState } from 'react';
import { HelpCircle, X } from 'lucide-react';
import { ASSETS, CATEGORY_LABELS, CATEGORY_ORDER, getItemsByCategory } from '../data/cultureData';
import { CultureCategory, CultureItem } from '../types/game';
import { sound } from '../utils/audio';

interface CollectionBookModalProps {
  discoveredIds: string[];
  onClose: () => void;
  onSelectItem: (item: CultureItem) => void;
}

export const CollectionBookModal: React.FC<CollectionBookModalProps> = ({
  discoveredIds,
  onClose,
  onSelectItem,
}) => {
  const [activeTab, setActiveTab] = useState<CultureCategory>('rumah');
  const items = getItemsByCategory(activeTab);
  const totalDiscovered = discoveredIds.length;
  const pct = Math.round((totalDiscovered / 24) * 100);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-5 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="animate-pop-in flex max-h-[92vh] w-full max-w-[880px] flex-col overflow-hidden rounded-3xl border-4 border-[#8B5A2B] bg-[#FFFDF7] shadow-[0_10px_0_rgba(89,52,22,0.55),0_20px_40px_rgba(0,0,0,0.4)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#EED9BD] bg-gradient-to-r from-[#FEF3C7] via-[#FFFBEB] to-[#FEF3C7] px-5 py-3.5">
          <div className="flex items-center gap-3">
            <img src={ASSETS.rewardBook} alt="Buku Koleksi" className="h-11 w-11 object-contain" />
            <div>
              <h2 className="font-display text-[clamp(18px,2.2vw,24px)] font-bold leading-tight text-[#5C3415]">
                Buku Koleksi Budaya
              </h2>
              <p className="text-xs sm:text-sm font-bold text-[#92400E] tabular-nums">
                {totalDiscovered}/24 objek telah ditemukan · {pct}% lengkap
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden h-3 w-28 overflow-hidden rounded-full border border-[#D99B52] bg-[#F4E7D3] sm:block">
              <div
                style={{ width: `${pct}%` }}
                className="h-full rounded-full bg-gradient-to-r from-[#22C55E] to-[#16A34A] transition-all duration-300"
              />
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Buku Koleksi"
              className="btn-game flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#B45309] bg-white text-[#8B4513] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex gap-2 overflow-x-auto border-b-2 border-[#EED9BD] bg-[#FFF8EB] px-4 py-2.5">
          {CATEGORY_ORDER.map((cat) => {
            const catItems = getItemsByCategory(cat);
            const found = catItems.filter((i) => discoveredIds.includes(i.id)).length;
            const active = activeTab === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  sound.playClick();
                  setActiveTab(cat);
                }}
                className={`btn-game flex shrink-0 items-center gap-2 rounded-xl border-2 px-4 py-2 font-display text-sm font-bold whitespace-nowrap cursor-pointer ${
                  active
                    ? 'border-[#B45309] bg-[#F59E0B] text-white shadow-[0_3px_0_#B45309]'
                    : 'border-[#E5CCA8] bg-white text-[#6B4423] hover:bg-[#FEF3C7]'
                }`}
              >
                <span>{CATEGORY_LABELS[cat]}</span>
                <span
                  className={`text-xs tabular-nums ${
                    active ? 'text-[#FFFBEB]' : 'text-[#A16207]'
                  }`}
                >
                  {found}/{catItems.length}
                </span>
              </button>
            );
          })}
        </div>

        {/* Grid of 6 items */}
        <div className="scroll-warm grid flex-1 grid-cols-2 gap-3.5 overflow-y-auto p-5 sm:grid-cols-3">
          {items.map((item) => {
            const unlocked = discoveredIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                disabled={!unlocked}
                onClick={() => {
                  if (!unlocked) return;
                  sound.playClick();
                  onSelectItem(item);
                }}
                className={`flex flex-col items-center justify-between rounded-2xl border-[2.5px] p-3.5 text-center transition-transform ${
                  unlocked
                    ? 'btn-game border-[#D99B52] bg-gradient-to-b from-[#FFFDF7] to-[#FEF6E0] shadow-[0_4px_0_#D99B52] cursor-pointer'
                    : 'border-dashed border-[#D6C3A8] bg-[#F5EFE6] cursor-default opacity-80'
                }`}
              >
                <div className="relative flex h-28 w-full items-center justify-center sm:h-32">
                  <img
                    src={item.image}
                    alt={unlocked ? item.name : 'Objek belum ditemukan'}
                    className={`max-h-full max-w-full object-contain transition-all ${
                      unlocked
                        ? 'drop-shadow-[0_6px_8px_rgba(59,36,20,0.2)]'
                        : 'brightness-0 opacity-20'
                    }`}
                  />
                  {!unlocked && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <HelpCircle className="h-9 w-9 text-[#8B6B4E]/75" />
                    </div>
                  )}
                </div>

                <div className="mt-2.5 w-full">
                  <h3 className="font-display truncate text-sm sm:text-[15px] font-bold text-[#3B2414]">
                    {unlocked ? item.name : 'Belum Ditemukan'}
                  </h3>
                  <p className="mt-0.5 text-xs font-bold text-[#9A632A]">
                    {unlocked ? item.origin : `Jelajahi ${item.origin}`}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
