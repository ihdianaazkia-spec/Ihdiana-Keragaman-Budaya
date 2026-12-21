import React, { useState } from 'react';
import { ArrowLeft, Check, Lightbulb, MapPin, Sparkles } from 'lucide-react';
import { ASSETS, ITEM_MAP, MAP_CHALLENGES, REGION_MAP, REGIONS } from '../data/cultureData';
import { RegionId } from '../types/game';
import { sound } from '../utils/audio';

interface MissionMapScreenProps {
  initialProgress: number;
  onProgress: (nextIdx: number) => void;
  onComplete: () => void;
  onEarnPoints: (coins: number, stars: number) => void;
  onBack: () => void;
}

export const MissionMapScreen: React.FC<MissionMapScreenProps> = ({
  initialProgress,
  onProgress,
  onComplete,
  onEarnPoints,
  onBack,
}) => {
  const [step, setStep] = useState(
    Math.min(initialProgress, MAP_CHALLENGES.length - 1)
  );
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'ok' | 'wrong';
    text: string;
    regionId: RegionId;
  } | null>(null);
  const [finished, setFinished] = useState(false);

  const challenge = MAP_CHALLENGES[step];
  const item = ITEM_MAP[challenge.itemId];

  const handleSelectRegion = (regionId: RegionId) => {
    if (feedback?.type === 'ok' || finished) return;
    if (regionId === challenge.targetRegionId) {
      sound.playCorrect();
      onEarnPoints(30, 1);
      setFeedback({
        type: 'ok',
        regionId,
        text: `Benar sekali! ${item.name} berasal dari ${REGION_MAP[regionId].name}! (+30 Koin & +1 Bintang)`,
      });
      setTimeout(() => {
        setFeedback(null);
        setShowHint(false);
        if (step + 1 >= MAP_CHALLENGES.length) {
          sound.playMissionSuccess();
          sound.playPlayerReaction('Berhasil!');
          setFinished(true);
          onComplete();
        } else {
          const next = step + 1;
          setStep(next);
          onProgress(next);
        }
      }, 1450);
    } else {
      sound.playWrong();
      setFeedback({
        type: 'wrong',
        regionId,
        text: `Itu ${REGION_MAP[regionId].name}. Coba lagi! Petunjuk: ${challenge.hint}`,
      });
    }
  };

  return (
    <div className="relative h-full w-full overflow-hidden">
      <img
        src={ASSETS.bgMap}
        alt="Tantangan Peta Nusantara"
        className="h-full w-full object-cover"
      />

      {/* Top question HUD */}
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

        <div className="flex max-w-[680px] flex-1 items-center gap-3 rounded-3xl border-[3px] border-[#0F766E] bg-[#FFFDF7]/96 px-4 py-2 shadow-[0_5px_0_rgba(15,118,110,0.45)]">
          <img
            src={item.image}
            alt={item.name}
            className="h-14 w-14 sm:h-16 sm:w-16 shrink-0 rounded-2xl border-2 border-[#EED9BD] bg-[#FEF3C7] object-contain p-1"
          />
          <div className="min-w-0 flex-1">
            <p className="font-display text-xs font-bold text-[#0F766E] tabular-nums">
              Misi 3: Tantangan Peta Nusantara · Soal {step + 1}/{MAP_CHALLENGES.length}
            </p>
            <p className="font-display text-[clamp(13px,1.5vw,17px)] font-bold leading-snug text-[#3B2414]">
              {challenge.question}
            </p>
            {showHint && (
              <p className="mt-0.5 text-xs font-bold text-[#B45309]">
                Petunjuk: {challenge.hint}
              </p>
            )}
          </div>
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

      {/* 6 Map Pins */}
      {!finished &&
        REGIONS.map((region) => {
          const isOk = feedback?.type === 'ok' && feedback.regionId === region.id;
          const isWrong = feedback?.type === 'wrong' && feedback.regionId === region.id;
          return (
            <button
              key={region.id}
              type="button"
              onClick={() => handleSelectRegion(region.id)}
              style={{
                left: `${region.mapX}%`,
                top: `${region.mapY}%`,
                transform: 'translate(-50%, -50%)',
              }}
              className={`btn-game group absolute z-20 flex flex-col items-center cursor-pointer ${
                isWrong ? 'animate-shake-soft' : ''
              }`}
            >
              <div
                className={`flex h-[clamp(38px,6vh,50px)] w-[clamp(38px,6vh,50px)] items-center justify-center rounded-full border-[3.5px] border-white shadow-[0_5px_12px_rgba(0,0,0,0.4)] transition-transform group-hover:scale-115 ${
                  isOk
                    ? 'bg-[#16A34A]'
                    : isWrong
                      ? 'bg-[#DC2626]'
                      : 'bg-gradient-to-b from-[#0EA5E9] to-[#0369A1]'
                }`}
              >
                {isOk ? (
                  <Check className="h-6 w-6 stroke-[3.2] text-white" />
                ) : (
                  <MapPin className="h-5 w-5 text-white" />
                )}
              </div>
              <span className="mt-1 rounded-xl border-2 border-[#8B5A2B] bg-[#FFFDF7]/95 px-2.5 py-0.5 font-display text-[clamp(11px,1.1vw,13px)] font-bold text-[#3B2414] shadow whitespace-nowrap">
                {region.shortName}
              </span>
            </button>
          );
        })}

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`animate-pop-in absolute bottom-[4%] left-1/2 z-30 -translate-x-1/2 rounded-2xl border-[3px] px-6 py-2.5 text-center font-display text-[clamp(13px,1.5vw,16px)] font-bold shadow-xl ${
            feedback.type === 'ok'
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
          <div className="animate-pop-in w-full max-w-[440px] rounded-3xl border-4 border-[#0F766E] bg-[#FFFDF7] p-6 text-center shadow-[0_12px_0_#115E59]">
            <img
              src={ASSETS.rewardStar}
              alt="Bintang"
              className="animate-float-slow mx-auto h-24 w-24 object-contain"
            />
            <h2 className="font-display mt-2 text-2xl font-bold text-[#0F766E]">
              Misi 3 Selesai!
            </h2>
            <p className="mt-1.5 text-[15px] font-semibold text-[#4A2E1A]">
              Hebat! Kamu mengenal dengan baik letak dan asal kebudayaan di seluruh Nusantara!
            </p>
            <div className="mt-3 inline-flex items-center gap-1.5 font-display text-sm font-bold text-[#15803D]">
              <Sparkles className="h-4 w-4" />
              Misi Tantangan Peta tuntas!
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
