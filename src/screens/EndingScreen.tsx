import React from 'react';
import { BookOpen, CheckCircle2, Home, RotateCcw } from 'lucide-react';
import { ASSETS, REGIONS } from '../data/cultureData';
import { SaveState } from '../types/game';
import { sound } from '../utils/audio';

interface EndingScreenProps {
  save: SaveState;
  onOpenBook: () => void;
  onPlayAgain: () => void;
  onMainMenu: () => void;
}

export const EndingScreen: React.FC<EndingScreenProps> = ({
  save,
  onOpenBook,
  onPlayAgain,
  onMainMenu,
}) => {
  const avatarSrc = save.avatar === 'girl' ? ASSETS.playerGirl : ASSETS.playerBoy;

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
      <img
        src={ASSETS.bgGate}
        alt=""
        className="absolute inset-0 h-full w-full object-cover brightness-75 blur-[2px] scale-105"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-amber-500/20 via-transparent to-[#2D1A0E]/65" />

      <div className="animate-pop-in relative z-10 flex max-h-[94vh] w-[94%] max-w-[920px] flex-col overflow-hidden rounded-3xl border-4 border-[#D97706] bg-[#FFFDF7]/97 shadow-[0_12px_0_rgba(146,64,14,0.6),0_24px_48px_rgba(0,0,0,0.45)]">
        {/* Hero Celebration Header */}
        <div className="flex flex-col items-center border-b-2 border-[#EED9BD] bg-gradient-to-r from-[#FEF3C7] via-[#FFFBEB] to-[#FEF3C7] px-6 py-4 text-center">
          <div className="flex items-center justify-center gap-4">
            <img
              src={ASSETS.rewardBadge}
              alt="Lencana Penjelajah Budaya"
              className="animate-float-gentle h-16 sm:h-20 w-auto object-contain drop-shadow"
            />
            <img
              src={ASSETS.rewardChest}
              alt="Peti Harta Karun"
              className="animate-float-slow h-16 sm:h-20 w-auto object-contain drop-shadow"
            />
          </div>
          <h1 className="font-display mt-1 text-[clamp(22px,3.2vw,34px)] font-bold text-[#92400E]">
            SELAMAT, PENJELAJAH!
          </h1>
          <p className="font-display text-[clamp(13px,1.5vw,17px)] font-semibold text-[#5C3415]">
            Kamu berhasil menyelesaikan Ekspedisi Budaya Nusantara!
          </p>
        </div>

        {/* Content Body */}
        <div className="scroll-warm flex-1 overflow-y-auto px-6 py-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[200px_1fr] sm:items-center">
            {/* Player Summary Card */}
            <div className="flex flex-col items-center rounded-2xl border-2 border-[#EED9BD] bg-[#FFF8EB] p-3 text-center">
              <img
                src={avatarSrc}
                alt={save.playerName}
                className="h-28 w-auto object-contain drop-shadow"
              />
              <p className="font-display mt-1 text-lg font-bold text-[#3B2414]">
                {save.playerName}
              </p>
              <p className="text-xs font-bold text-[#9A632A]">
                Penjelajah Budaya Nusantara
              </p>
            </div>

            {/* Achievements Grid */}
            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-2xl border-2 border-[#EED9BD] bg-white p-2.5 text-center">
                  <img src={ASSETS.rewardBook} alt="" className="mx-auto h-8 w-8 object-contain" />
                  <p className="font-display mt-1 text-lg font-bold text-[#3B2414] tabular-nums">
                    {save.discoveredItems.length}/24
                  </p>
                  <p className="text-[11px] font-bold text-[#9A632A]">Koleksi Budaya</p>
                </div>

                <div className="rounded-2xl border-2 border-[#EED9BD] bg-white p-2.5 text-center">
                  <img src={ASSETS.rewardBadge} alt="" className="mx-auto h-8 w-8 object-contain" />
                  <p className="font-display mt-1 text-lg font-bold text-[#3B2414] tabular-nums">
                    {save.completedMissions.length}/3
                  </p>
                  <p className="text-[11px] font-bold text-[#9A632A]">Misi Selesai</p>
                </div>

                <div className="rounded-2xl border-2 border-[#EED9BD] bg-white p-2.5 text-center">
                  <img src={ASSETS.rewardStar} alt="" className="mx-auto h-8 w-8 object-contain" />
                  <p className="font-display mt-1 text-lg font-bold text-[#15803D] tabular-nums">
                    {save.quizScore}
                  </p>
                  <p className="text-[11px] font-bold text-[#9A632A]">
                    Nilai ({save.quizCorrectCount}/10)
                  </p>
                </div>

                <div className="rounded-2xl border-2 border-[#EED9BD] bg-white p-2.5 text-center">
                  <img src={ASSETS.rewardCoin} alt="" className="mx-auto h-8 w-8 object-contain" />
                  <p className="font-display mt-1 text-lg font-bold text-[#B45309] tabular-nums">
                    {save.coins}
                  </p>
                  <p className="text-[11px] font-bold text-[#9A632A]">
                    Koin · {save.stars} ★
                  </p>
                </div>
              </div>

              {/* 6 Regions visited */}
              <div className="rounded-2xl border-2 border-[#EED9BD] bg-[#FFF8EB] px-4 py-2.5">
                <p className="font-display mb-1.5 text-xs font-bold text-[#7C4A22]">
                  Enam Wilayah Nusantara yang Telah Dikunjungi
                </p>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-bold text-[#3B2414]">
                  {REGIONS.map((r) => (
                    <span key={r.id} className="inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A]" />
                      {r.shortName}
                    </span>
                  ))}
                </div>
              </div>

              {/* Closing Message */}
              <div className="rounded-2xl border-2 border-[#FCD34D] bg-[#FEF9C3] px-4 py-2.5 text-center">
                <p className="font-display text-[14px] font-bold leading-relaxed text-[#78350F]">
                  “Keberagaman budaya adalah kekayaan bangsa Indonesia. Mari kita kenali, cintai, dan lestarikan budaya Indonesia!”
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 border-t-2 border-[#EED9BD] bg-[#FFF8EB] px-5 py-3">
          <button
            type="button"
            onClick={() => {
              sound.playOpenBook();
              onOpenBook();
            }}
            className="btn-game inline-flex items-center gap-2 rounded-2xl border-[3px] border-[#0369A1] bg-[#0EA5E9] px-5 py-2.5 font-display text-sm sm:text-base font-bold text-white shadow-[0_4px_0_#0369A1] cursor-pointer"
          >
            <BookOpen className="h-4 w-4" />
            Lihat Buku Koleksi
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onPlayAgain();
            }}
            className="btn-game inline-flex items-center gap-2 rounded-2xl border-[3px] border-[#14532D] bg-[#22C55E] px-6 py-2.5 font-display text-sm sm:text-base font-bold text-white shadow-[0_4px_0_#14532D] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            Main Lagi
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onMainMenu();
            }}
            className="btn-game inline-flex items-center gap-2 rounded-2xl border-[3px] border-[#8B5A2B] bg-white px-5 py-2.5 font-display text-sm sm:text-base font-bold text-[#5C3415] shadow-[0_4px_0_#8B5A2B] cursor-pointer"
          >
            <Home className="h-4 w-4" />
            Kembali ke Menu Utama
          </button>
        </div>
      </div>
    </div>
  );
};
