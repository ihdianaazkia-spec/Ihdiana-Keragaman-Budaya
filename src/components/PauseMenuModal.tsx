import React, { useState } from 'react';
import {
  BookOpen,
  Home,
  Map,
  Maximize2,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface PauseMenuModalProps {
  soundEnabled: boolean;
  isFullscreen: boolean;
  onResume: () => void;
  onOpenBook: () => void;
  onOpenMap: () => void;
  onOpenAudioSettings: () => void;
  onToggleSound: () => void;
  onToggleFullscreen: () => void;
  onRestart: () => void;
  onMainMenu: () => void;
}

export const PauseMenuModal: React.FC<PauseMenuModalProps> = ({
  soundEnabled,
  isFullscreen,
  onResume,
  onOpenBook,
  onOpenMap,
  onOpenAudioSettings,
  onToggleSound,
  onToggleFullscreen,
  onRestart,
  onMainMenu,
}) => {
  const [confirmRestart, setConfirmRestart] = useState(false);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]"
      onClick={onResume}
    >
      <div
        className="animate-pop-in w-full max-w-[430px] rounded-3xl border-4 border-[#8B5A2B] bg-[#FFFDF7] p-6 shadow-[0_12px_0_rgba(89,52,22,0.55),0_24px_44px_rgba(0,0,0,0.45)]"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="font-display text-center text-2xl font-bold text-[#5C3415]">
          Menu Jeda
        </h2>
        <p className="mt-1 text-center text-xs font-bold text-[#9A632A]">
          Progresmu tersimpan otomatis
        </p>

        {confirmRestart ? (
          <div className="mt-5 rounded-2xl border-2 border-[#FCA5A5] bg-[#FEF2F2] p-4 text-center">
            <p className="font-display text-base font-bold text-[#991B1B]">
              Ulangi permainan dari awal?
            </p>
            <p className="mt-1 text-sm font-semibold text-[#7F1D1D]">
              Semua progres wilayah, koleksi, koin, dan misi akan diatur ulang.
            </p>
            <div className="mt-4 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => setConfirmRestart(false)}
                className="btn-game rounded-xl border-2 border-[#8B5A2B] bg-white px-5 py-2 font-display text-sm font-bold text-[#5C3415] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={onRestart}
                className="btn-game rounded-xl border-2 border-[#991B1B] bg-[#DC2626] px-5 py-2 font-display text-sm font-bold text-white shadow-[0_3px_0_#991B1B] cursor-pointer"
              >
                Ya, Ulangi
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onResume}
              className="btn-game flex items-center justify-center gap-2 rounded-2xl border-2 border-[#14532D] bg-[#22C55E] py-2.5 font-display text-base font-bold text-white shadow-[0_4px_0_#14532D] cursor-pointer"
            >
              <Play className="h-5 w-5 fill-white" />
              Lanjutkan
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onOpenBook}
                className="btn-game flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#C99153] bg-[#FEF3C7] py-2.5 font-display text-sm font-bold text-[#5C3415] shadow-[0_3px_0_#C99153] cursor-pointer"
              >
                <BookOpen className="h-4 w-4" />
                Buku Koleksi
              </button>
              <button
                type="button"
                onClick={onOpenMap}
                className="btn-game flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#0F766E] bg-[#14B8A6] py-2.5 font-display text-sm font-bold text-white shadow-[0_3px_0_#0F766E] cursor-pointer"
              >
                <Map className="h-4 w-4" />
                Peta Nusantara
              </button>
              <button
                type="button"
                onClick={onOpenAudioSettings}
                className="btn-game flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#0369A1] bg-[#E0F2FE] py-2.5 font-display text-sm font-bold text-[#0369A1] shadow-[0_3px_0_#0369A1] cursor-pointer"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Atur Audio
              </button>
              <button
                type="button"
                onClick={onToggleSound}
                className="btn-game flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#C99153] bg-white py-2.5 font-display text-sm font-bold text-[#5C3415] shadow-[0_3px_0_#C99153] cursor-pointer"
              >
                {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-[#DC2626]" />}
                {soundEnabled ? 'Suara Nyala' : 'Suara Mati'}
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleFullscreen}
              className="btn-game flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#C99153] bg-white py-2 font-display text-sm font-bold text-[#5C3415] shadow-[0_3px_0_#C99153] cursor-pointer"
            >
              <Maximize2 className="h-4 w-4" />
              {isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}
            </button>

            <PWAInstallButton variant="menu" />

            <div className="mt-0.5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmRestart(true)}
                className="btn-game flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#B91C1C] bg-[#FEE2E2] py-2.5 font-display text-sm font-bold text-[#991B1B] shadow-[0_3px_0_#B91C1C] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Ulangi Game
              </button>
              <button
                type="button"
                onClick={onMainMenu}
                className="btn-game flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#8B5A2B] bg-[#F4E7D3] py-2.5 font-display text-sm font-bold text-[#5C3415] shadow-[0_3px_0_#8B5A2B] cursor-pointer"
              >
                <Home className="h-4 w-4" />
                Menu Utama
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
