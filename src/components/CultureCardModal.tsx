import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Pause,
  Play,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { ASSETS, CATEGORY_LABELS } from '../data/cultureData';
import { AudioSettings, CultureItem } from '../types/game';
import { sound, SpeechSnapshot } from '../utils/audio';

interface CultureCardModalProps {
  item: CultureItem;
  isNew?: boolean;
  onClose: () => void;
  onNext?: () => void;
  nextLabel?: string;
}

export const CultureCardModal: React.FC<CultureCardModalProps> = ({
  item,
  isNew,
  onClose,
  onNext,
  nextLabel = 'Lanjutkan',
}) => {
  const ownerId = `culture_${item.id}`;
  const [speech, setSpeech] = useState<SpeechSnapshot>(() => sound.getSpeechSnapshot());
  const [settings, setSettings] = useState<AudioSettings>(() => sound.getSettings());

  useEffect(() => {
    const unsubSpeech = sound.subscribeSpeech(setSpeech);
    const unsubSettings = sound.subscribeSettings(setSettings);
    return () => {
      unsubSpeech();
      unsubSettings();
    };
  }, []);

  const narrationText = `${item.name}. Asal daerah: ${item.origin}. ${item.description} Fakta menarik: ${item.funFact}`;

  const startNarration = useCallback(
    (force = false) => {
      sound.speak(narrationText, {
        role: 'narrator',
        ownerId,
        force,
      });
    },
    [narrationText, ownerId]
  );

  // Auto-read material when card opens or item changes
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (sound.getSettings().narrationEnabled) {
        startNarration(false);
      }
    }, 240);
    return () => {
      window.clearTimeout(timer);
      sound.stopSpeech();
    };
  }, [item.id, startNarration]);

  const isSpeakingThis = speech.ownerId === ownerId && speech.status === 'speaking';
  const isPausedThis = speech.ownerId === ownerId && speech.status === 'paused';

  const handleClose = () => {
    sound.stopSpeech();
    sound.playClick();
    onClose();
  };

  const handleNext = () => {
    sound.stopSpeech();
    sound.playClick();
    if (onNext) onNext();
    else onClose();
  };

  const handleSpeedChange = (rate: number) => {
    sound.playClick();
    sound.updateSettings({ narrationRate: rate });
    if (isSpeakingThis) {
      window.setTimeout(() => startNarration(true), 60);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#23160D]/75 p-2.5 sm:p-5 backdrop-blur-[3px]"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Materi Budaya: ${item.name}`}
    >
      <div
        className="animate-pop-in relative flex max-h-[94vh] w-full max-w-[820px] flex-col overflow-hidden rounded-3xl border-4 border-[#8B5A2B] bg-[#FFFDF7] shadow-[0_12px_0_rgba(89,52,22,0.55),0_24px_48px_rgba(0,0,0,0.45)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* BAGIAN ATAS: Nama, Kategori, Daerah Asal */}
        <div className="flex items-start justify-between gap-3 border-b-2 border-[#EED9BD] bg-gradient-to-r from-[#FEF3C7] via-[#FFFBEB] to-[#FEF3C7] px-5 py-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="rounded-lg bg-[#F59E0B] px-2.5 py-0.5 font-display text-white">
                {CATEGORY_LABELS[item.category]}
              </span>
              <span className="rounded-lg border border-[#D99B52] bg-white px-2.5 py-0.5 text-[#92400E]">
                Asal: {item.origin}
              </span>
              {isNew && (
                <span className="inline-flex items-center gap-1 font-display text-[#15803D]">
                  <img src={ASSETS.rewardCoin} alt="" className="h-4 w-4 object-contain" />
                  Baru! +20 Koin
                </span>
              )}
            </div>
            <h2 className="font-display mt-1 text-[clamp(21px,2.8vw,30px)] font-bold leading-tight text-[#3B2414]">
              {item.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup materi"
            className="btn-game flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[#B45309] bg-white text-[#8B4513] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* BAGIAN TENGAH: Gambar besar di sisi kiri, Penjelasan di sisi kanan */}
        <div className="scroll-warm flex-1 overflow-y-auto px-5 py-4">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-[minmax(220px,300px)_1fr] sm:items-center">
            {/* Gambar Budaya Besar & Utuh */}
            <div className="flex h-[clamp(145px,40vh,248px)] w-full items-center justify-center rounded-2xl border-[3px] border-[#EED9BD] bg-gradient-to-b from-[#FFF8E7] via-[#FFFDF7] to-[#F7E6C4] p-3.5 shadow-inner">
              <img
                src={item.image}
                alt={item.name}
                className="max-h-full max-w-full object-contain drop-shadow-[0_10px_14px_rgba(59,36,20,0.22)]"
              />
            </div>

            {/* Penjelasan Budaya */}
            <div className="flex flex-col gap-3">
              <div>
                <p className="font-display text-xs font-bold uppercase tracking-wide text-[#B45309]">
                  Penjelasan Budaya
                </p>
                <p className="mt-1 text-[clamp(14.5px,1.55vw,16.5px)] font-semibold leading-relaxed text-[#3B2414]">
                  {item.description}
                </p>
              </div>

              {/* Fakta Menarik */}
              <div className="rounded-2xl border-2 border-[#FCD34D] bg-[#FEF9C3] px-4 py-3">
                <p className="font-display text-xs font-bold text-[#92400E]">
                  Fakta Menarik
                </p>
                <p className="mt-0.5 text-[clamp(13.5px,1.4vw,15px)] font-semibold leading-relaxed text-[#5C3A16]">
                  {item.funFact}
                </p>
              </div>

              {/* Audio status & reading speed */}
              {speech.supported && (
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <span className="text-xs font-bold text-[#7C4A22]">Kecepatan:</span>
                  {[
                    { label: '0.8×', val: 0.8 },
                    { label: '1.0×', val: 0.96 },
                    { label: '1.2×', val: 1.18 },
                  ].map((s) => {
                    const active = Math.abs(settings.narrationRate - s.val) < 0.08;
                    return (
                      <button
                        key={s.label}
                        type="button"
                        onClick={() => handleSpeedChange(s.val)}
                        className={`rounded-lg border-2 px-2.5 py-0.5 font-display text-xs font-bold cursor-pointer ${
                          active
                            ? 'border-[#0369A1] bg-[#0EA5E9] text-white'
                            : 'border-[#E2C8A4] bg-white text-[#5C3415] hover:bg-[#FEF3C7]'
                        }`}
                      >
                        {s.label}
                      </button>
                    );
                  })}
                  {isSpeakingThis && (
                    <span className="ml-1 inline-flex items-center gap-1 font-display text-xs font-bold text-[#0369A1]">
                      <Volume2 className="h-3.5 w-3.5 animate-pulse" />
                      Membacakan...
                    </span>
                  )}
                  {isPausedThis && (
                    <span className="ml-1 font-display text-xs font-bold text-[#B45309]">
                      Dijeda
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* BAGIAN BAWAH: Kontrol Audio + Kembali + Lanjutkan */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t-2 border-[#EED9BD] bg-[#FFF8EB] px-5 py-3">
          {/* Audio controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                sound.unlock();
                startNarration(true);
              }}
              className="btn-game inline-flex items-center gap-1.5 rounded-xl border-2 border-[#0369A1] bg-[#0EA5E9] px-3.5 py-2 font-display text-xs sm:text-sm font-bold text-white shadow-[0_3px_0_#0369A1] cursor-pointer"
            >
              <Volume2 className="h-4 w-4" />
              {isSpeakingThis || isPausedThis ? 'Ulangi' : 'Dengarkan'}
            </button>

            <button
              type="button"
              disabled={!isSpeakingThis && !isPausedThis}
              onClick={() => {
                if (isSpeakingThis) sound.pauseSpeech();
                else if (isPausedThis) sound.resumeSpeech();
              }}
              className="btn-game inline-flex items-center gap-1.5 rounded-xl border-2 border-[#B45309] bg-[#FEF3C7] px-3.5 py-2 font-display text-xs sm:text-sm font-bold text-[#92400E] shadow-[0_3px_0_#D97706] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              {isPausedThis ? (
                <>
                  <Play className="h-4 w-4 fill-current" />
                  Lanjut Baca
                </>
              ) : (
                <>
                  <Pause className="h-4 w-4" />
                  Jeda
                </>
              )}
            </button>

            <button
              type="button"
              disabled={!isSpeakingThis && !isPausedThis}
              onClick={() => sound.stopSpeech()}
              aria-label="Hentikan narasi"
              className="btn-game inline-flex items-center gap-1 rounded-xl border-2 border-[#B91C1C] bg-white px-3 py-2 font-display text-xs sm:text-sm font-bold text-[#991B1B] shadow-[0_3px_0_#FCA5A5] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              Stop
            </button>
          </div>

          {/* Navigation buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleClose}
              className="btn-game inline-flex items-center gap-1.5 rounded-xl border-2 border-[#8B5A2B] bg-white px-4 py-2 font-display text-xs sm:text-sm font-bold text-[#5C3415] shadow-[0_3px_0_#8B5A2B] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="btn-game inline-flex items-center gap-1.5 rounded-xl border-2 border-[#14532D] bg-[#22C55E] px-5 py-2 font-display text-xs sm:text-sm font-bold text-white shadow-[0_3px_0_#14532D] cursor-pointer"
            >
              {onNext ? nextLabel : 'Selesai'}
              <ChevronRight className="h-4 w-4 stroke-[3]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
