import React, { useEffect, useState } from 'react';
import { Mic, Music, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { AudioSettings } from '../types/game';
import { sound } from '../utils/audio';

interface AudioSettingsModalProps {
  onClose: () => void;
}

const SPEED_OPTIONS = [
  { label: 'Lambat (0.8×)', value: 0.8 },
  { label: 'Normal (1.0×)', value: 0.96 },
  { label: 'Cepat (1.2×)', value: 1.18 },
];

export const AudioSettingsModal: React.FC<AudioSettingsModalProps> = ({ onClose }) => {
  const [settings, setSettings] = useState<AudioSettings>(() => sound.getSettings());
  const speechSupported = sound.isSpeechSupported();

  useEffect(() => {
    return sound.subscribeSettings(setSettings);
  }, []);

  const update = (patch: Partial<AudioSettings>) => {
    sound.unlock();
    sound.updateSettings(patch);
  };

  const handleTestVoice = () => {
    sound.unlock();
    sound.playClick();
    sound.speak(
      'Halo penjelajah! Suara narasi Ekspedisi Budaya Nusantara siap menemani petualanganmu.',
      { role: 'pemandu', ownerId: 'audio_test', force: true }
    );
  };

  return (
    <div
      className="fixed inset-0 z-[55] flex items-center justify-center bg-black/60 p-3 sm:p-5 backdrop-blur-[2px]"
      onClick={() => {
        sound.playClick();
        onClose();
      }}
    >
      <div
        className="animate-pop-in flex max-h-[92vh] w-full max-w-[500px] flex-col overflow-hidden rounded-3xl border-4 border-[#8B5A2B] bg-[#FFFDF7] shadow-[0_12px_0_rgba(89,52,22,0.55),0_24px_44px_rgba(0,0,0,0.45)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-[#EED9BD] bg-[#FEF3C7] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-[#B45309] bg-[#F59E0B] text-white">
              <Music className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-xl font-bold leading-tight text-[#5C3415]">
                Pengaturan Audio
              </h2>
              <p className="text-xs font-bold text-[#9A632A]">
                Musik latar, suara narasi, dan efek suara
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            aria-label="Tutup Pengaturan Audio"
            className="btn-game flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#B45309] bg-white text-[#8B4513] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Sliders & Toggles */}
        <div className="scroll-warm flex flex-col gap-3.5 overflow-y-auto p-5">
          {/* Musik Latar */}
          <div className="rounded-2xl border-2 border-[#EED9BD] bg-[#FFF8EB] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display flex items-center gap-2 text-sm font-bold text-[#5C3415]">
                <Music className="h-4 w-4 text-[#B45309]" />
                Musik Latar Tradisional
              </span>
              <button
                type="button"
                onClick={() => {
                  update({ musicEnabled: !settings.musicEnabled });
                  sound.playClick();
                }}
                className={`btn-game rounded-xl border-2 px-3 py-1 font-display text-xs font-bold cursor-pointer ${
                  settings.musicEnabled
                    ? 'border-[#15803D] bg-[#22C55E] text-white'
                    : 'border-[#991B1B] bg-[#FEE2E2] text-[#991B1B]'
                }`}
              >
                {settings.musicEnabled ? 'NYALA' : 'MATI'}
              </button>
            </div>
            <div className="mt-2.5 flex items-center gap-3">
              {settings.musicEnabled ? (
                <Volume2 className="h-4 w-4 shrink-0 text-[#9A632A]" />
              ) : (
                <VolumeX className="h-4 w-4 shrink-0 text-[#B91C1C]" />
              )}
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(settings.musicVolume * 100)}
                disabled={!settings.musicEnabled}
                onChange={(e) => update({ musicVolume: Number(e.target.value) / 100 })}
                aria-label="Volume Musik Latar"
                className="h-2.5 flex-1 cursor-pointer accent-[#D97706] disabled:opacity-45"
              />
              <span className="w-10 text-right font-display text-xs font-bold text-[#5C3415] tabular-nums">
                {Math.round(settings.musicVolume * 100)}%
              </span>
            </div>
          </div>

          {/* Suara Narasi */}
          <div className="rounded-2xl border-2 border-[#BAE6FD] bg-[#F0F9FF] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display flex items-center gap-2 text-sm font-bold text-[#0C4A6E]">
                <Mic className="h-4 w-4 text-[#0284C7]" />
                Suara Narasi & NPC (id-ID)
              </span>
              <button
                type="button"
                onClick={() => {
                  update({ narrationEnabled: !settings.narrationEnabled });
                  sound.playClick();
                }}
                className={`btn-game rounded-xl border-2 px-3 py-1 font-display text-xs font-bold cursor-pointer ${
                  settings.narrationEnabled
                    ? 'border-[#15803D] bg-[#22C55E] text-white'
                    : 'border-[#991B1B] bg-[#FEE2E2] text-[#991B1B]'
                }`}
              >
                {settings.narrationEnabled ? 'NYALA' : 'MATI'}
              </button>
            </div>
            <div className="mt-2.5 flex items-center gap-3">
              <Volume2 className="h-4 w-4 shrink-0 text-[#0284C7]" />
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(settings.narrationVolume * 100)}
                disabled={!settings.narrationEnabled}
                onChange={(e) => update({ narrationVolume: Number(e.target.value) / 100 })}
                aria-label="Volume Suara Narasi"
                className="h-2.5 flex-1 cursor-pointer accent-[#0284C7] disabled:opacity-45"
              />
              <span className="w-10 text-right font-display text-xs font-bold text-[#0C4A6E] tabular-nums">
                {Math.round(settings.narrationVolume * 100)}%
              </span>
            </div>

            <div className="mt-3">
              <p className="font-display mb-1.5 text-xs font-bold text-[#0369A1]">
                Kecepatan Pembacaan Narasi
              </p>
              <div className="grid grid-cols-3 gap-2">
                {SPEED_OPTIONS.map((opt) => {
                  const active = Math.abs(settings.narrationRate - opt.value) < 0.08;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        update({ narrationRate: opt.value });
                        sound.playClick();
                      }}
                      className={`btn-game rounded-xl border-2 px-2 py-1.5 font-display text-xs font-bold cursor-pointer ${
                        active
                          ? 'border-[#0369A1] bg-[#0EA5E9] text-white'
                          : 'border-[#BAE6FD] bg-white text-[#0C4A6E] hover:bg-[#E0F2FE]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {speechSupported ? (
              <button
                type="button"
                onClick={handleTestVoice}
                className="btn-game mt-3 w-full rounded-xl border-2 border-[#0369A1] bg-white py-1.5 font-display text-xs font-bold text-[#0369A1] hover:bg-[#E0F2FE] cursor-pointer"
              >
                Tes Suara Narasi
              </button>
            ) : (
              <p className="mt-2.5 rounded-lg bg-amber-100 px-3 py-1.5 text-xs font-bold text-[#92400E]">
                Perangkat ini belum mendukung pembacaan suara otomatis. Teks tetap bisa dibaca dengan lengkap!
              </p>
            )}
          </div>

          {/* Efek Suara */}
          <div className="rounded-2xl border-2 border-[#BBF7D0] bg-[#F0FDF4] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display flex items-center gap-2 text-sm font-bold text-[#14532D]">
                <Sparkles className="h-4 w-4 text-[#16A34A]" />
                Efek Suara Permainan
              </span>
              <button
                type="button"
                onClick={() => {
                  const next = !settings.sfxEnabled;
                  update({ sfxEnabled: next });
                  if (next) sound.playCoin();
                }}
                className={`btn-game rounded-xl border-2 px-3 py-1 font-display text-xs font-bold cursor-pointer ${
                  settings.sfxEnabled
                    ? 'border-[#15803D] bg-[#22C55E] text-white'
                    : 'border-[#991B1B] bg-[#FEE2E2] text-[#991B1B]'
                }`}
              >
                {settings.sfxEnabled ? 'NYALA' : 'MATI'}
              </button>
            </div>
            <div className="mt-2.5 flex items-center gap-3">
              <Volume2 className="h-4 w-4 shrink-0 text-[#15803D]" />
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(settings.sfxVolume * 100)}
                disabled={!settings.sfxEnabled}
                onChange={(e) => {
                  update({ sfxVolume: Number(e.target.value) / 100 });
                }}
                onPointerUp={() => sound.playCoin()}
                aria-label="Volume Efek Suara"
                className="h-2.5 flex-1 cursor-pointer accent-[#16A34A] disabled:opacity-45"
              />
              <span className="w-10 text-right font-display text-xs font-bold text-[#14532D] tabular-nums">
                {Math.round(settings.sfxVolume * 100)}%
              </span>
            </div>
          </div>

          <p className="text-center text-[11px] font-semibold leading-snug text-[#7C4A22]">
            Musik latar adalah aransemen instrumental sintetis yang terinspirasi nuansa musik tradisional Nusantara.
            Volume musik otomatis mengecil saat narasi berbicara.
          </p>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t-2 border-[#EED9BD] bg-[#FFF8EB] px-5 py-3">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="btn-game rounded-xl border-2 border-[#14532D] bg-[#22C55E] px-6 py-2 font-display text-sm font-bold text-white shadow-[0_3px_0_#14532D] cursor-pointer"
          >
            Simpan & Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
