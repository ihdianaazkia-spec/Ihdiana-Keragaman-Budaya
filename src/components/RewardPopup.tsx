import React from 'react';
import { ASSETS } from '../data/cultureData';

export interface RewardCelebration {
  title: string;
  subtitle: string;
  image: 'coin' | 'star' | 'badge' | 'chest' | 'book';
  buttonLabel?: string;
}

interface RewardPopupProps {
  reward: RewardCelebration;
  onClose: () => void;
}

export const RewardPopup: React.FC<RewardPopupProps> = ({ reward, onClose }) => {
  const imgSrc =
    reward.image === 'badge'
      ? ASSETS.rewardBadge
      : reward.image === 'chest'
        ? ASSETS.rewardChest
        : reward.image === 'star'
          ? ASSETS.rewardStar
          : reward.image === 'book'
            ? ASSETS.rewardBook
            : ASSETS.rewardCoin;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="animate-pop-in relative w-full max-w-[460px] rounded-3xl border-4 border-[#D97706] bg-gradient-to-b from-[#FFFDF7] to-[#FEF3C7] p-6 text-center shadow-[0_12px_0_rgba(146,64,14,0.6),0_22px_42px_rgba(0,0,0,0.45)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 flex h-36 w-36 items-center justify-center rounded-full bg-amber-200/60">
          <img
            src={imgSrc}
            alt={reward.title}
            className="animate-float-slow h-32 w-32 object-contain drop-shadow-[0_10px_14px_rgba(146,64,14,0.3)]"
          />
        </div>
        <h2 className="font-display text-2xl font-bold text-[#78350F]">{reward.title}</h2>
        <p className="mt-2 text-[15px] font-semibold leading-relaxed text-[#5C3415]">
          {reward.subtitle}
        </p>
        <button
          type="button"
          onClick={onClose}
          className="btn-game mt-5 rounded-2xl border-[3px] border-[#14532D] bg-[#22C55E] px-8 py-2.5 font-display text-lg font-bold text-white shadow-[0_4px_0_#14532D] cursor-pointer"
        >
          {reward.buttonLabel || 'Hebat! Lanjutkan'}
        </button>
      </div>
    </div>
  );
};
