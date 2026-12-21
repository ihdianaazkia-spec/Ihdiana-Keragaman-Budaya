import React, { useState } from 'react';
import { ArrowLeft, Lightbulb, Sparkles } from 'lucide-react';
import { ASSETS, HUNT_CHALLENGES, ITEM_MAP } from '../data/cultureData';
import { sound } from '../utils/audio';

interface MissionHuntScreenProps {
  initialProgress: number;
  onProgress: (nextIndex: number) => void;
  onComplete: () => void;
  onDiscoverItem: (itemId: string) => void;
  onEarnPoints: (coins: number, stars: number) => void;
  onBack: () => void;
}

export const MissionHuntScreen: React.FC<MissionHuntScreenProps> = ({
  initialProgress,
  onProgress,
  onComplete,
  onDiscoverItem,
  onEarnPoints,
  onBack,
}) => {
  const [step, setStep] = useState(
    Math.min(initialProgress, HUNT_CHALLENGES.length - 1)
  );
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'correct' | 'wrong';
    text: string;
    x?: number;
    y?: number;
  } | null>(null);
  const [foundBurst, setFoundBurst] = useState<{ x: number; y: number } | null>(null);
  const [finished, setFinished] = useState(false);

  const challenge = HUNT_CHALLENGES[step];
  const targetItem = ITEM_MAP[challenge.targetItemId];

  const handlePick = (itemId: string, x: number, y: number) => {
    if (feedback?.type === 'correct' || finished) return;
    if (itemId === challenge.targetItemId) {
      sound.playDiscover();
      sound.playPlayerReaction('Aku menemukan sesuatu!');
      onDiscoverItem(itemId);
      onEarnPoints(30, 1);
      setFoundBurst({ x, y });
      setFeedback({
        type: 'correct',
        text: `Ketemu! Itu ${targetItem.name} dari ${targetItem.origin}! (+30 Koin & +1 Bintang)`,
      });
      setTimeout(() => {
        setFoundBurst(null);
        setFeedback(null);
        setShowHint(false);
        if (step + 1 >= HUNT_CHALLENGES.length) {
          sound.playMissionSuccess();
          setFinished(true);
          onComplete();
        } else {
          const next = step + 1;
          setStep(next);
          onProgress(next);
        }
      }, 1500);
    } else {
      sound.playWrong();
      const clicked = ITEM_MAP[itemId];
      setFeedback({
        type: 'wrong',
        text: `Itu ${clicked.name} (${clicked.origin}). Coba cari benda sesuai petunjuk ya!`,
      });
      setTimeout(() => setFeedback(null), 1600);
    }
  };

  return (
    <div className="relative h-full w-full overflow-hidden">
      <img
        src={ASSETS.bgFestival}
        alt="Area Festival Nusantara - Pemburu Budaya"
        className="h-full w-full object-cover"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/20" />

      {/* Top clue HUD */}
      <div className="absolute inset-x-0 top-0 z-30 flex items-start justify-between gap-3 px-[2.5%] pt-[2%]">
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

        <div className="max-w-[680px] flex-1 rounded-3xl border-[3px] border-[#0284C7] bg-[#FFFDF7]/96 px-5 py-2.5 text-center shadow-[0_5px_0_rgba(3,105,161,0.5)]">
          <p className="font-display text-xs font-bold text-[#0369A1] tabular-nums">
            Misi 1: Pemburu Budaya · Tantangan {step + 1}/{HUNT_CHALLENGES.length}
          </p>
          <p className="font-display mt-0.5 text-[clamp(13px,1.5vw,17px)] font-bold text-[#3B2414]">
            “{challenge.clue}”
          </p>
          {showHint && (
            <p className="mt-1 text-xs font-bold text-[#B45309]">
              Petunjuk: {challenge.hint}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            sound.playClick();
            setShowHint(true);
          }}
          className="btn-game flex shrink-0 items-center gap-1.5 rounded-2xl border-[2.5px] border-[#B45309] bg-[#FEF3C7] px-3.5 py-2 font-display text-sm font-bold text-[#92400E] shadow-[0_3px_0_#B45309] cursor-pointer"
        >
          <Lightbulb className="h-4 w-4" />
          Petunjuk
        </button>
      </div>

      {/* Hidden Cultural Objects inside Festival scene */}
      {!finished &&
        challenge.placements.map((pl) => {
          const item = ITEM_MAP[pl.itemId];
          const isBurstHere = foundBurst && foundBurst.x === pl.x && foundBurst.y === pl.y;
          return (
            <button
              key={`${challenge.id}-${pl.itemId}`}
              type="button"
              onClick={() => handlePick(pl.itemId, pl.x, pl.y)}
              style={{
                left: `${pl.x}%`,
                top: `${pl.y}%`,
                width: `${pl.size}%`,
                transform: `translate(-50%, -50%) rotate(${pl.rotate || 0}deg)`,
              }}
              aria-label={`Periksa benda budaya`}
              className="group absolute z-20 cursor-pointer transition-transform hover:scale-115 focus-visible:outline-none"
            >
              <img
                src={item.image}
                alt="Benda budaya tersembunyi"
                className="w-full h-auto object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)] group-hover:drop-shadow-[0_0_12px_rgba(253,224,71,0.95)]"
              />
              {isBurstHere && (
                <div className="animate-star-burst pointer-events-none absolute left-1/2 top-1/2">
                  <img src={ASSETS.rewardStar} alt="" className="h-14 w-14 object-contain" />
                </div>
              )}
            </button>
          );
        })}

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`animate-pop-in absolute bottom-[4%] left-1/2 z-30 -translate-x-1/2 rounded-2xl border-[3px] px-6 py-2.5 text-center font-display text-[clamp(13px,1.5vw,17px)] font-bold shadow-xl ${
            feedback.type === 'correct'
              ? 'border-[#14532D] bg-[#DCFCE7] text-[#14532D]'
              : 'border-[#B45309] bg-[#FEF3C7] text-[#92400E]'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Finished Modal */}
      {finished && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]">
          <div className="animate-pop-in w-full max-w-[440px] rounded-3xl border-4 border-[#0284C7] bg-[#FFFDF7] p-6 text-center shadow-[0_12px_0_#075985]">
            <img
              src={ASSETS.rewardStar}
              alt="Bintang"
              className="animate-float-slow mx-auto h-24 w-24 object-contain"
            />
            <h2 className="font-display mt-2 text-2xl font-bold text-[#0369A1]">
              Misi 1 Selesai!
            </h2>
            <p className="mt-1.5 text-[15px] font-semibold text-[#4A2E1A]">
              Hebat! Kamu berhasil menemukan keenam benda budaya tersembunyi di Festival Nusantara!
            </p>
            <div className="mt-3 inline-flex items-center gap-1.5 font-display text-sm font-bold text-[#15803D]">
              <Sparkles className="h-4 w-4" />
              Misi Pemburu Budaya tuntas!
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
