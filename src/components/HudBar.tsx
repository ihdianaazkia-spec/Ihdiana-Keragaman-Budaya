import React from 'react';
import { Map, Pause, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import { ASSETS } from '../data/cultureData';
import { SaveState } from '../types/game';

interface HudBarProps {
  save: SaveState;
  objective: string;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenAudioSettings: () => void;
  onOpenBook: () => void;
  onOpenMap: () => void;
  onOpenPause: () => void;
  showMapButton?: boolean;
}

export function computeLevel(save: SaveState): number {
  const pts =
    save.discoveredItems.length +
    save.completedRegions.length * 2 +
    save.completedMissions.length * 4 +
    (save.quizCompleted ? 6 : 0);
  return Math.max(1, Math.min(10, 1 + Math.floor(pts / 5)));
}

export const HudBar: React.FC<HudBarProps> = ({
  save,
  objective,
  soundEnabled,
  onToggleSound,
  onOpenAudioSettings,
  onOpenBook,
  onOpenMap,
  onOpenPause,
  showMapButton = true,
}) => {
  const avatarSrc = save.avatar === 'girl' ? ASSETS.playerGirl : ASSETS.playerBoy;
  const level = computeLevel(save);

  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-[35] flex items-center justify-between gap-2 px-[2%] pt-[1.4%]">
      {/* Kiri Atas: Avatar, Nama, Level, Koin & Bintang */}
      <div className="pointer-events-auto flex items-center gap-2 rounded-2xl border-[2.5px] border-[#C99153] bg-[#FFFDF7]/95 px-2.5 py-1.5 shadow-[0_4px_0_rgba(139,90,43,0.45)] backdrop-blur-sm">
        <img
          src={avatarSrc}
          alt={save.playerName || 'Penjelajah'}
          className="h-[clamp(30px,4.5vh,44px)] w-[clamp(30px,4.5vh,44px)] rounded-xl border-2 border-[#EAB308] bg-[#FEF3C7] object-contain p-0.5"
        />
        <div className="flex flex-col leading-none pr-1">
          <span className="font-display max-w-[110px] truncate text-[clamp(12px,1.3vw,15px)] font-bold text-[#3B2414]">
            {save.playerName || 'Penjelajah'}
          </span>
          <div className="mt-1 flex items-center gap-1.5 text-[clamp(10px,0.95vw,12px)] font-bold text-[#7C4A22] tabular-nums">
            <span>Lv. {level}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-0.5">
              <img src={ASSETS.rewardCoin} alt="Koin" className="h-3.5 w-3.5 object-contain" />
              {save.coins}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-0.5">
              <img src={ASSETS.rewardStar} alt="Bintang" className="h-3.5 w-3.5 object-contain" />
              {save.stars}
            </span>
          </div>
        </div>
      </div>

      {/* Tengah Atas: Tujuan / Petunjuk Berikutnya */}
      <div className="pointer-events-auto hidden max-w-[38%] items-center justify-center rounded-2xl border-[2.5px] border-[#D99B52] bg-[#FEF3C7]/95 px-4 py-1.5 text-center shadow-[0_4px_0_rgba(139,90,43,0.35)] backdrop-blur-sm md:flex">
        <p className="font-display truncate text-[clamp(11px,1.15vw,14px)] font-semibold text-[#5C3415]">
          {objective}
        </p>
      </div>

      {/* Kanan Atas: Buku Koleksi, Peta, Audio Settings, Suara Cepat, Jeda */}
      <div className="pointer-events-auto flex items-center gap-1.5">
        <button
          type="button"
          onClick={onOpenBook}
          title="Buku Koleksi Budaya"
          className="btn-game flex h-[clamp(34px,5vh,44px)] items-center gap-1.5 rounded-xl border-[2.5px] border-[#8B5A2B] bg-[#FFFDF7] px-2.5 text-[#3B2414] shadow-[0_3px_0_#8B5A2B] cursor-pointer whitespace-nowrap shrink-0"
        >
          <img src={ASSETS.rewardBook} alt="" className="h-4.5 w-4.5 object-contain" />
          <span className="font-display hidden text-[12px] font-bold lg:inline">Koleksi</span>
          <span className="font-display text-[12px] font-bold text-[#B45309] tabular-nums">
            {save.discoveredItems.length}/24
          </span>
        </button>

        {showMapButton && (
          <button
            type="button"
            onClick={onOpenMap}
            title="Peta Nusantara"
            className="btn-game flex h-[clamp(34px,5vh,44px)] items-center gap-1 rounded-xl border-[2.5px] border-[#0F766E] bg-[#14B8A6] px-2.5 text-white shadow-[0_3px_0_#0F766E] cursor-pointer whitespace-nowrap shrink-0"
          >
            <Map className="h-4 w-4" />
            <span className="font-display hidden text-[12px] font-bold sm:inline">Peta</span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenAudioSettings}
          title="Pengaturan Audio & Musik"
          aria-label="Pengaturan Audio"
          className="btn-game flex h-[clamp(34px,5vh,44px)] w-[clamp(34px,5vh,44px)] items-center justify-center rounded-xl border-[2.5px] border-[#0369A1] bg-[#E0F2FE] text-[#0369A1] shadow-[0_3px_0_#0369A1] cursor-pointer shrink-0"
        >
          <SlidersHorizontal className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onToggleSound}
          title={soundEnabled ? 'Matikan Semua Suara' : 'Nyalakan Suara'}
          aria-label={soundEnabled ? 'Matikan Suara' : 'Nyalakan Suara'}
          className="btn-game flex h-[clamp(34px,5vh,44px)] w-[clamp(34px,5vh,44px)] items-center justify-center rounded-xl border-[2.5px] border-[#8B5A2B] bg-[#FFFDF7] text-[#3B2414] shadow-[0_3px_0_#8B5A2B] cursor-pointer shrink-0"
        >
          {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-[#B91C1C]" />}
        </button>

        <button
          type="button"
          onClick={onOpenPause}
          title="Menu Jeda"
          aria-label="Menu Jeda"
          className="btn-game flex h-[clamp(34px,5vh,44px)] w-[clamp(34px,5vh,44px)] items-center justify-center rounded-xl border-[2.5px] border-[#B45309] bg-[#F59E0B] text-white shadow-[0_3px_0_#B45309] cursor-pointer shrink-0"
        >
          <Pause className="h-4 w-4 fill-white" />
        </button>
      </div>
    </header>
  );
};
