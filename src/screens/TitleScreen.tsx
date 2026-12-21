import React from 'react';
import { Maximize2, Play, RotateCcw, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { ASSETS } from '../data/cultureData';

interface TitleScreenProps {
  hasSave: boolean;
  savedName?: string;
  soundEnabled: boolean;
  isFullscreen: boolean;
  onStartNew: () => void;
  onContinue: () => void;
  onToggleSound: () => void;
  onOpenAudioSettings: () => void;
  onToggleFullscreen: () => void;
}

const LEAVES = [
  { top: '-5%', left: '8%', dur: '13s', delay: '0s', size: 22, color: '#84CC16' },
  { top: '-8%', left: '34%', dur: '16s', delay: '3s', size: 18, color: '#4ADE80' },
  { top: '-6%', left: '62%', dur: '14s', delay: '6s', size: 24, color: '#FACC15' },
  { top: '-10%', left: '22%', dur: '18s', delay: '9s', size: 16, color: '#65A30D' },
  { top: '-4%', left: '80%', dur: '15s', delay: '2s', size: 20, color: '#F59E0B' },
];

export const TitleScreen: React.FC<TitleScreenProps> = ({
  hasSave,
  savedName,
  soundEnabled,
  isFullscreen,
  onStartNew,
  onContinue,
  onToggleSound,
  onOpenAudioSettings,
  onToggleFullscreen,
}) => {
  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* Background Gerbang Petualangan */}
      <img
        src={ASSETS.bgGate}
        alt="Gerbang Petualangan Ekspedisi Budaya Nusantara"
        className="h-full w-full object-cover"
      />

      {/* Warm sunlit atmosphere overlay */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-amber-100/15 via-transparent to-[#2D1A0E]/45" />

      {/* Animated sunbeams */}
      <div
        className="pointer-events-none absolute -top-24 left-[18%] h-[130%] w-40 origin-top bg-gradient-to-b from-amber-200/45 via-amber-100/15 to-transparent blur-sm"
        style={{ animation: 'sunbeam-sway 7s ease-in-out infinite' }}
      />
      <div
        className="pointer-events-none absolute -top-24 right-[20%] h-[120%] w-32 origin-top bg-gradient-to-b from-yellow-200/40 via-amber-100/10 to-transparent blur-sm"
        style={{ animation: 'sunbeam-sway 9s ease-in-out infinite reverse' }}
      />

      {/* Animated drifting tropical leaves (SVG) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {LEAVES.map((l, idx) => (
          <svg
            key={idx}
            viewBox="0 0 24 24"
            width={l.size}
            height={l.size}
            style={{
              position: 'absolute',
              top: l.top,
              left: l.left,
              animation: `leaf-drift ${l.dur} linear ${l.delay} infinite`,
            }}
          >
            <path
              d="M12 2C6 4 3 10 5 18c8 2 14-1 16-7 1-5-3-9-9-9Z"
              fill={l.color}
              opacity="0.88"
            />
            <path d="M5 18L16 7" stroke="#365314" strokeWidth="1.2" opacity="0.5" />
          </svg>
        ))}
      </div>

      {/* Top-left Install App Button (auto-hides when already installed) */}
      <div className="absolute left-[2.5%] top-[3%] z-20">
        <PWAInstallButton variant="title" />
      </div>

      {/* Top-right Audio Settings, Sound & Fullscreen */}
      <div className="absolute right-[2.5%] top-[3%] z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenAudioSettings}
          title="Pengaturan Audio & Musik"
          className="btn-game flex h-11 items-center gap-1.5 rounded-2xl border-[2.5px] border-[#0369A1] bg-[#E0F2FE]/95 px-3.5 font-display text-sm font-bold text-[#0369A1] shadow-[0_3px_0_#0369A1] cursor-pointer"
        >
          <SlidersHorizontal className="h-4 w-4" />
          <span className="hidden sm:inline">Audio</span>
        </button>
        <button
          type="button"
          onClick={onToggleSound}
          title={soundEnabled ? 'Matikan Suara' : 'Nyalakan Suara'}
          className="btn-game flex h-11 items-center gap-1.5 rounded-2xl border-[2.5px] border-[#8B5A2B] bg-[#FFFDF7]/95 px-3.5 font-display text-sm font-bold text-[#5C3415] shadow-[0_3px_0_#8B5A2B] cursor-pointer"
        >
          {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-[#DC2626]" />}
          <span className="hidden sm:inline">{soundEnabled ? 'Suara' : 'Senyap'}</span>
        </button>
        <button
          type="button"
          onClick={onToggleFullscreen}
          title={isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}
          className="btn-game flex h-11 items-center gap-1.5 rounded-2xl border-[2.5px] border-[#8B5A2B] bg-[#FFFDF7]/95 px-3.5 font-display text-sm font-bold text-[#5C3415] shadow-[0_3px_0_#8B5A2B] cursor-pointer"
        >
          <Maximize2 className="h-4 w-4" />
          <span className="hidden sm:inline">Layar Penuh</span>
        </button>
      </div>

      {/* Center Hero Title & CTA */}
      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center px-4 pt-6 text-center">
        <div className="animate-float-gentle flex flex-col items-center">
          <img
            src={ASSETS.rewardBadge}
            alt="Lencana Ekspedisi Budaya Nusantara"
            className="mb-1 h-[clamp(58px,11vh,92px)] w-auto object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.35)]"
          />
          <h1
            className="font-display max-w-[820px] text-[clamp(28px,5.2vw,60px)] font-bold leading-[1.06] tracking-tight text-[#FFFDF7] text-balance"
            style={{
              textShadow:
                '0 4px 0 #78350F, 0 7px 18px rgba(59,36,20,0.75)',
            }}
          >
            Ekspedisi Budaya Nusantara
          </h1>
          <p
            className="font-display mt-2 max-w-[600px] rounded-2xl border-2 border-[#D99B52]/90 bg-[#3B2414]/65 px-5 py-1.5 text-[clamp(13px,1.7vw,20px)] font-semibold text-[#FEF3C7] backdrop-blur-[2px]"
          >
            Petualangan Menjelajahi Keberagaman Budaya Indonesia
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3.5">
          {hasSave && (
            <button
              type="button"
              onClick={onContinue}
              className="btn-game inline-flex items-center gap-2.5 rounded-2xl border-4 border-[#FFFDF7] bg-gradient-to-b from-[#0EA5E9] to-[#0284C7] px-7 py-3.5 font-display text-[clamp(15px,1.9vw,21px)] font-bold text-white shadow-[0_6px_0_#075985,0_12px_24px_rgba(0,0,0,0.35)] cursor-pointer"
            >
              <RotateCcw className="h-5 w-5 stroke-[2.8]" />
              Lanjutkan{savedName ? ` (${savedName})` : ''}
            </button>
          )}

          <button
            type="button"
            onClick={onStartNew}
            className="btn-game inline-flex items-center gap-2.5 rounded-2xl border-4 border-[#FFFDF7] bg-gradient-to-b from-[#22C55E] to-[#15803D] px-8 py-3.5 font-display text-[clamp(16px,2vw,22px)] font-bold text-white shadow-[0_6px_0_#14532D,0_12px_24px_rgba(0,0,0,0.35)] cursor-pointer"
          >
            <Play className="h-5 w-5 fill-white" />
            {hasSave ? 'Mulai Baru' : 'Mulai Petualangan'}
          </button>
        </div>

        <p className="mt-5 font-display text-xs sm:text-sm font-semibold text-[#FEF3C7] drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
          Pendidikan Pancasila · Kelas V SD
        </p>
      </div>
    </div>
  );
};
