import React, { useMemo, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Sparkles } from 'lucide-react';
import {
  ASSETS,
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  getItemsByCategory,
  REGIONS,
} from '../data/cultureData';
import { CultureItem, RegionId } from '../types/game';
import { sound } from '../utils/audio';

interface MissionMatchScreenProps {
  initialRound: number;
  onRoundComplete: (roundCompleted: number) => void;
  onComplete: () => void;
  onEarnPoints: (coins: number, stars: number) => void;
  onBack: () => void;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const MissionMatchScreen: React.FC<MissionMatchScreenProps> = ({
  initialRound,
  onRoundComplete,
  onComplete,
  onEarnPoints,
  onBack,
}) => {
  const [roundIdx, setRoundIdx] = useState(
    Math.min(initialRound, CATEGORY_ORDER.length - 1)
  );
  const category = CATEGORY_ORDER[roundIdx];

  const items = useMemo(() => shuffle(getItemsByCategory(category)), [category]);
  const [matched, setMatched] = useState<Record<string, boolean>>({});
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'hint'; text: string } | null>(null);
  const [starBurstRegion, setStarBurstRegion] = useState<RegionId | null>(null);
  const [dragging, setDragging] = useState<{
    item: CultureItem;
    x: number;
    y: number;
  } | null>(null);
  const [finished, setFinished] = useState(false);

  const dropRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const checkMatch = (item: CultureItem, targetRegionId: RegionId) => {
    if (matched[targetRegionId] || matched[item.regionId]) return;
    if (item.regionId === targetRegionId) {
      sound.playCorrect();
      onEarnPoints(25, 0);
      setStarBurstRegion(targetRegionId);
      const nextMatched = { ...matched, [targetRegionId]: true };
      setMatched(nextMatched);
      setSelectedItemId(null);
      setFeedback({
        type: 'ok',
        text: `Cocok! ${item.name} berasal dari ${item.origin}. (+25 Koin)`,
      });
      setTimeout(() => setStarBurstRegion(null), 700);

      if (Object.keys(nextMatched).length >= REGIONS.length) {
        onEarnPoints(40, 1);
        onRoundComplete(roundIdx + 1);
        setTimeout(() => {
          setFeedback(null);
          if (roundIdx + 1 >= CATEGORY_ORDER.length) {
            sound.playMissionSuccess();
            sound.playPlayerReaction('Berhasil!');
            setFinished(true);
            onComplete();
          } else {
            sound.playUnlock();
            setMatched({});
            setRoundIdx((r) => r + 1);
          }
        }, 1200);
      }
    } else {
      sound.playWrong();
      setSelectedItemId(null);
      setFeedback({
        type: 'hint',
        text: `Belum pas! Petunjuk untuk ${item.name}: ${item.clue}`,
      });
    }
  };

  // Pointer-based Drag & Drop (works smoothly on both Mouse & Touch!)
  const handleItemPointerDown = (e: React.PointerEvent<HTMLButtonElement>, item: CultureItem) => {
    if (matched[item.regionId]) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setSelectedItemId(item.id);
    setDragging({ item, x: e.clientX, y: e.clientY });
  };

  const handleItemPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragging) return;
    setDragging((prev) => (prev ? { ...prev, x: e.clientX, y: e.clientY } : null));
  };

  const handleItemPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragging) return;
    const draggedItem = dragging.item;
    setDragging(null);

    // Hit test against all region drop slots
    let hitRegion: RegionId | null = null;
    for (const r of REGIONS) {
      const el = dropRefs.current[r.id];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        hitRegion = r.id;
        break;
      }
    }

    if (hitRegion) {
      checkMatch(draggedItem, hitRegion);
    }
  };

  const unmatchedItems = items.filter((i) => !matched[i.regionId]);

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#2E1E12]">
      <img
        src={ASSETS.bgFestival}
        alt=""
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35 blur-[2px]"
      />

      {/* Top Header */}
      <div className="relative z-20 flex items-center justify-between gap-3 px-[2.5%] pt-[2%]">
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onBack();
          }}
          className="btn-game flex shrink-0 items-center gap-1.5 rounded-2xl border-[2.5px] border-[#8B5A2B] bg-[#FFFDF7] px-3.5 py-2 font-display text-sm font-bold text-[#5C3415] shadow-[0_3px_0_#8B5A2B] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Festival
        </button>

        <div className="rounded-2xl border-[3px] border-[#D97706] bg-[#FFFDF7]/96 px-5 py-2 text-center shadow-[0_4px_0_#B45309]">
          <p className="font-display text-xs font-bold text-[#B45309] tabular-nums">
            Misi 2: Pasangan Budaya · Ronde {roundIdx + 1}/{CATEGORY_ORDER.length}
          </p>
          <h2 className="font-display text-[clamp(14px,1.7vw,20px)] font-bold text-[#3B2414]">
            Pasangkan {CATEGORY_LABELS[category]} dengan Daerah Asalnya!
          </h2>
        </div>

        <div className="rounded-2xl border-[2.5px] border-[#C99153] bg-[#FEF3C7] px-3.5 py-2 font-display text-sm font-bold text-[#78350F] tabular-nums whitespace-nowrap">
          {Object.keys(matched).length}/6 Cocok
        </div>
      </div>

      {/* Main Drag & Drop Arena */}
      <div className="relative z-10 mx-auto flex flex-1 w-full max-w-[1160px] flex-col justify-between gap-3 overflow-y-auto px-[2.5%] py-3">
        {/* Top Row: 6 Region Drop Zones */}
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
          {REGIONS.map((region) => {
            const isMatched = Boolean(matched[region.id]);
            const matchedItem = isMatched
              ? items.find((it) => it.regionId === region.id)
              : null;
            return (
              <div
                key={region.id}
                ref={(el) => {
                  dropRefs.current[region.id] = el;
                }}
                onClick={() => {
                  if (isMatched || !selectedItemId) return;
                  const sel = items.find((it) => it.id === selectedItemId);
                  if (sel) checkMatch(sel, region.id);
                }}
                className={`relative flex min-h-[120px] sm:min-h-[145px] flex-col items-center justify-between rounded-2xl border-[3px] p-2 text-center transition-all ${
                  isMatched
                    ? 'border-[#16A34A] bg-[#DCFCE7]'
                    : selectedItemId
                      ? 'border-dashed border-[#F59E0B] bg-[#FFFBEB]/95 cursor-pointer hover:bg-[#FEF3C7]'
                      : 'border-dashed border-[#C99153] bg-[#FFFDF7]/90'
                }`}
              >
                <p className="font-display text-[clamp(11px,1.15vw,13.5px)] font-bold text-[#5C3415] leading-tight">
                  {region.shortName}
                </p>

                {isMatched && matchedItem ? (
                  <div className="flex flex-col items-center">
                    <img
                      src={matchedItem.image}
                      alt={matchedItem.name}
                      className="h-14 sm:h-16 w-auto object-contain"
                    />
                    <span className="mt-1 inline-flex items-center gap-0.5 text-[10px] font-bold text-[#15803D]">
                      <CheckCircle2 className="h-3 w-3" />
                      {matchedItem.name}
                    </span>
                  </div>
                ) : (
                  <span className="my-auto text-[11px] font-bold text-[#A16207]">
                    {selectedItemId ? 'Ketuk / Lepas di sini' : 'Tarik gambar ke sini'}
                  </span>
                )}

                {starBurstRegion === region.id && (
                  <div className="animate-star-burst pointer-events-none absolute left-1/2 top-1/2">
                    <img src={ASSETS.rewardStar} alt="" className="h-14 w-14 object-contain" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Feedback Strip */}
        <div className="min-h-[38px] flex items-center justify-center">
          {feedback ? (
            <p
              className={`animate-pop-in rounded-xl border-2 px-4 py-1.5 text-center font-display text-sm font-bold ${
                feedback.type === 'ok'
                  ? 'border-[#16A34A] bg-[#DCFCE7] text-[#14532D]'
                  : 'border-[#D97706] bg-[#FEF3C7] text-[#92400E]'
              }`}
            >
              {feedback.text}
            </p>
          ) : (
            <p className="rounded-xl bg-[#3B2414]/65 px-4 py-1 text-center text-xs sm:text-sm font-semibold text-[#FEF3C7]">
              Seret gambar budaya ke kotak daerah asalnya — atau klik gambar lalu klik kotak daerah!
            </p>
          )}
        </div>

        {/* Bottom Tray: Draggable Cultural Cards */}
        <div className="rounded-3xl border-[3px] border-[#8B5A2B] bg-[#FFFDF7]/92 p-3 shadow-inner">
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
            {unmatchedItems.length === 0 ? (
              <div className="col-span-full py-5 text-center font-display text-lg font-bold text-[#15803D]">
                Semua pasangan ronde ini cocok! Memuat ronde berikutnya...
              </div>
            ) : (
              unmatchedItems.map((item) => {
                const isSelected = selectedItemId === item.id;
                const isBeingDragged = dragging?.item.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onPointerDown={(e) => handleItemPointerDown(e, item)}
                    onPointerMove={handleItemPointerMove}
                    onPointerUp={handleItemPointerUp}
                    onPointerCancel={() => setDragging(null)}
                    className={`flex touch-none flex-col items-center justify-center rounded-2xl border-[3px] p-2 shadow-sm transition-transform cursor-grab active:cursor-grabbing ${
                      isSelected
                        ? 'border-[#0EA5E9] bg-[#E0F2FE] scale-105'
                        : 'border-[#DEC49E] bg-white hover:border-[#F59E0B] hover:scale-105'
                    } ${isBeingDragged ? 'opacity-40' : ''}`}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      draggable={false}
                      className="pointer-events-none h-16 sm:h-20 w-auto object-contain"
                    />
                    <span className="font-display mt-1 max-w-full truncate text-[11px] sm:text-xs font-bold text-[#3B2414]">
                      {item.name}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Floating Drag Ghost */}
      {dragging && (
        <div
          style={{
            left: dragging.x,
            top: dragging.y,
            transform: 'translate(-50%, -50%) scale(1.1)',
          }}
          className="pointer-events-none fixed z-[80] flex flex-col items-center rounded-2xl border-[3px] border-[#0EA5E9] bg-white/95 p-2 shadow-2xl"
        >
          <img
            src={dragging.item.image}
            alt=""
            className="h-20 w-auto object-contain"
          />
          <span className="font-display text-xs font-bold text-[#3B2414]">
            {dragging.item.name}
          </span>
        </div>
      )}

      {/* Finished Modal */}
      {finished && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]">
          <div className="animate-pop-in w-full max-w-[440px] rounded-3xl border-4 border-[#D97706] bg-[#FFFDF7] p-6 text-center shadow-[0_12px_0_#92400E]">
            <img
              src={ASSETS.rewardStar}
              alt="Bintang"
              className="animate-float-slow mx-auto h-24 w-24 object-contain"
            />
            <h2 className="font-display mt-2 text-2xl font-bold text-[#B45309]">
              Misi 2 Selesai!
            </h2>
            <p className="mt-1.5 text-[15px] font-semibold text-[#4A2E1A]">
              Luar biasa! Kamu berhasil memasangkan 24 budaya Indonesia dari keempat kategori!
            </p>
            <div className="mt-3 inline-flex items-center gap-1.5 font-display text-sm font-bold text-[#15803D]">
              <Sparkles className="h-4 w-4" />
              Misi Pasangan Budaya tuntas!
            </div>
            <button
              type="button"
              onClick={() => {
                sound.playClick();
                onBack();
              }}
              className="btn-game mt-5 block w-full rounded-2xl border-[3px] border-[#14532D] bg-[#22C55E] py-3 font-display text-lg font-bold text-white shadow-[0_4px_0_#14532D] cursor-pointer"
            >
              Kembali ke Festival
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
