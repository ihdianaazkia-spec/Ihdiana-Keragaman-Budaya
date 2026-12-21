import React from 'react';
import { Check, Home, MapPin, Sparkles } from 'lucide-react';
import { HudBar } from '../components/HudBar';
import { ASSETS, REGIONS } from '../data/cultureData';
import { RegionId, SaveState } from '../types/game';
import { sound } from '../utils/audio';

interface MapScreenProps {
  save: SaveState;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenAudioSettings: () => void;
  onOpenBook: () => void;
  onOpenPause: () => void;
  onGoHome: () => void;
  onSelectRegion: (regionId: RegionId) => void;
  onEnterFestival: () => void;
}

export const MapScreen: React.FC<MapScreenProps> = ({
  save,
  soundEnabled,
  onToggleSound,
  onOpenAudioSettings,
  onOpenBook,
  onOpenPause,
  onGoHome,
  onSelectRegion,
  onEnterFestival,
}) => {
  const allCompleted = save.completedRegions.length >= REGIONS.length;

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* Peta Interaktif Nusantara */}
      <img
        src={ASSETS.bgMap}
        alt="Peta Interaktif Nusantara"
        className="h-full w-full object-cover"
      />

      <HudBar
        save={save}
        objective={
          allCompleted
            ? 'Semua wilayah selesai! Klik Festival Nusantara!'
            : `Jelajahi wilayah Nusantara (${save.completedRegions.length}/6 selesai)`
        }
        soundEnabled={soundEnabled}
        onToggleSound={onToggleSound}
        onOpenAudioSettings={onOpenAudioSettings}
        onOpenBook={onOpenBook}
        onOpenMap={() => {}}
        onOpenPause={onOpenPause}
        showMapButton={false}
      />

      {/* Quick Return to Home */}
      <button
        type="button"
        onClick={() => {
          sound.playClick();
          onGoHome();
        }}
        className="btn-game absolute bottom-[3.5%] left-[2.5%] z-20 flex items-center gap-2 rounded-2xl border-[3px] border-[#8B5A2B] bg-[#FFFDF7]/95 px-4 py-2 font-display text-sm font-bold text-[#5C3415] shadow-[0_4px_0_#8B5A2B] cursor-pointer"
      >
        <Home className="h-4 w-4 text-[#B45309]" />
        Rumah Penjelajah
      </button>

      {/* 6 Clickable Region Pins */}
      {REGIONS.map((region) => {
        const visited = save.visitedRegions.includes(region.id);
        const completed = save.completedRegions.includes(region.id);
        const foundCount = save.discoveredItems.filter((id) =>
          id.endsWith(`_${region.id}`)
        ).length;

        return (
          <button
            key={region.id}
            type="button"
            onClick={() => {
              sound.playClick();
              onSelectRegion(region.id);
            }}
            style={{
              left: `${region.mapX}%`,
              top: `${region.mapY}%`,
              transform: 'translate(-50%, -50%)',
            }}
            className="btn-game group absolute z-20 flex flex-col items-center cursor-pointer"
          >
            {/* Pin circle */}
            <div
              className={`relative flex h-[clamp(38px,6vh,50px)] w-[clamp(38px,6vh,50px)] items-center justify-center rounded-full border-[3.5px] border-white shadow-[0_5px_12px_rgba(0,0,0,0.38)] transition-transform group-hover:scale-115 ${
                completed
                  ? 'bg-gradient-to-b from-[#22C55E] to-[#15803D]'
                  : visited
                    ? 'bg-gradient-to-b from-[#F59E0B] to-[#D97706]'
                    : 'bg-gradient-to-b from-[#EF4444] to-[#B91C1C]'
              }`}
            >
              {completed ? (
                <Check className="h-6 w-6 stroke-[3.2] text-white" />
              ) : (
                <MapPin className="h-5 w-5 text-white" />
              )}
              {!completed && (
                <span className="animate-ping pointer-events-none absolute inset-0 rounded-full border-2 border-amber-200 opacity-60" />
              )}
            </div>

            {/* Label card */}
            <div className="mt-1 rounded-xl border-2 border-[#8B5A2B] bg-[#FFFDF7]/95 px-2.5 py-0.5 text-center shadow-[0_3px_0_rgba(89,52,22,0.45)] whitespace-nowrap">
              <p className="font-display text-[clamp(11px,1.15vw,13.5px)] font-bold leading-tight text-[#3B2414]">
                {region.shortName}
              </p>
              <p
                className={`text-[10px] font-bold tabular-nums ${
                  completed ? 'text-[#15803D]' : 'text-[#A16207]'
                }`}
              >
                {completed ? 'Selesai · 4/4' : visited ? `Berjalan · ${foundCount}/4` : 'Belum dikunjungi'}
              </p>
            </div>
          </button>
        );
      })}

      {/* Festival Nusantara Entry Banner (bottom-right) */}
      <div className="absolute bottom-[3.5%] right-[2.5%] z-20">
        {allCompleted ? (
          <button
            type="button"
            onClick={() => {
              sound.playUnlock();
              onEnterFestival();
            }}
            className="btn-game animate-float-slow flex items-center gap-2.5 rounded-2xl border-4 border-[#FFFDF7] bg-gradient-to-b from-[#F59E0B] to-[#C2410C] px-5 py-3 font-display text-[clamp(13px,1.5vw,17px)] font-bold text-white shadow-[0_6px_0_#9A3412,0_12px_24px_rgba(0,0,0,0.38)] cursor-pointer"
          >
            <Sparkles className="h-5 w-5" />
            Masuk Festival Nusantara!
          </button>
        ) : (
          <div className="flex items-center gap-2.5 rounded-2xl border-[2.5px] border-[#C99153] bg-[#FFFDF7]/94 px-4 py-2 shadow-[0_4px_0_rgba(139,90,43,0.4)]">
            <img src={ASSETS.rewardBadge} alt="" className="h-8 w-8 object-contain" />
            <div className="leading-tight">
              <p className="font-display text-xs font-bold text-[#5C3415]">
                Festival Nusantara
              </p>
              <p className="text-[11px] font-bold text-[#9A632A] tabular-nums">
                Terbuka setelah 6 wilayah ({save.completedRegions.length}/6)
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
