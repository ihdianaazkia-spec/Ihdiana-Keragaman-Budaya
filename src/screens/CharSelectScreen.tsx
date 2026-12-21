import React, { useState } from 'react';
import { ArrowLeft, Check } from 'lucide-react';
import { ASSETS } from '../data/cultureData';
import { AvatarId } from '../types/game';
import { sound } from '../utils/audio';

interface CharSelectScreenProps {
  initialAvatar: AvatarId;
  initialName: string;
  onConfirm: (avatar: AvatarId, name: string) => void;
  onBack: () => void;
}

const NAME_SUGGESTIONS = ['Kirana', 'Bima', 'Sari', 'Raka', 'Nadia', 'Putra'];

export const CharSelectScreen: React.FC<CharSelectScreenProps> = ({
  initialAvatar,
  initialName,
  onConfirm,
  onBack,
}) => {
  const [avatar, setAvatar] = useState<AvatarId>(initialAvatar);
  const [name, setName] = useState(initialName);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = name.trim();
    if (!cleaned) {
      sound.playWrong();
      setError('Tuliskan nama penjelajahmu dulu ya!');
      return;
    }
    sound.playUnlock();
    onConfirm(avatar, cleaned.slice(0, 18));
  };

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
      <img
        src={ASSETS.bgGate}
        alt=""
        className="absolute inset-0 h-full w-full object-cover blur-[3px] brightness-75 scale-105"
      />

      <button
        type="button"
        onClick={() => {
          sound.playClick();
          onBack();
        }}
        className="btn-game absolute left-[2.5%] top-[3.5%] z-20 flex items-center gap-1.5 rounded-2xl border-[2.5px] border-[#8B5A2B] bg-[#FFFDF7] px-4 py-2 font-display text-sm font-bold text-[#5C3415] shadow-[0_3px_0_#8B5A2B] cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4 stroke-[2.8]" />
        Kembali
      </button>

      <form
        onSubmit={handleSubmit}
        className="animate-pop-in relative z-10 flex w-[92%] max-w-[760px] flex-col items-center rounded-3xl border-4 border-[#8B5A2B] bg-[#FFFDF7]/97 px-6 py-5 shadow-[0_12px_0_rgba(89,52,22,0.55),0_24px_44px_rgba(0,0,0,0.4)]"
      >
        <h2 className="font-display text-[clamp(22px,3vw,32px)] font-bold text-[#5C3415]">
          Pilih Karakter Penjelajah
        </h2>
        <p className="mt-0.5 text-sm font-semibold text-[#92400E]">
          Pilih teman petualanganmu dan tuliskan namamu!
        </p>

        {/* Two Character Cards */}
        <div className="mt-4 grid w-full max-w-[540px] grid-cols-2 gap-4">
          {([
            { id: 'girl', label: 'Penjelajah Perempuan', img: ASSETS.playerGirl },
            { id: 'boy', label: 'Penjelajah Laki-Laki', img: ASSETS.playerBoy },
          ] as const).map((opt) => {
            const selected = avatar === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  sound.playClick();
                  setAvatar(opt.id);
                }}
                className={`btn-game relative flex flex-col items-center rounded-3xl border-4 p-3 transition-all cursor-pointer ${
                  selected
                    ? 'border-[#16A34A] bg-gradient-to-b from-[#ECFDF5] to-[#D1FAE5] shadow-[0_6px_0_#15803D]'
                    : 'border-[#E2C8A4] bg-[#FFF8EB] hover:border-[#C99153] shadow-[0_4px_0_#D4B58D]'
                }`}
              >
                {selected && (
                  <span className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#16A34A] text-white shadow">
                    <Check className="h-4 w-4 stroke-[3]" />
                  </span>
                )}
                <img
                  src={opt.img}
                  alt={opt.label}
                  className={`h-[clamp(115px,24vh,185px)] w-auto object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.2)] ${
                    selected ? 'animate-float-slow' : ''
                  }`}
                />
                <span className="font-display mt-2 text-[clamp(13px,1.5vw,16px)] font-bold text-[#3B2414]">
                  {opt.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Name Input */}
        <div className="mt-4 w-full max-w-[440px]">
          <label
            htmlFor="explorer-name"
            className="font-display mb-1 block text-center text-sm font-bold text-[#5C3415]"
          >
            Nama Penjelajah
          </label>
          <input
            id="explorer-name"
            type="text"
            maxLength={18}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError('');
            }}
            placeholder="Contoh: Kirana atau Bima"
            className="w-full rounded-2xl border-[3px] border-[#C99153] bg-white px-4 py-2.5 text-center font-display text-lg font-bold text-[#3B2414] outline-none placeholder:text-[#BFA181] focus:border-[#16A34A]"
          />
          {error && (
            <p className="mt-1 text-center text-xs font-bold text-[#DC2626]">{error}</p>
          )}
          <div className="mt-2 flex flex-wrap justify-center gap-1.5">
            {NAME_SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  sound.playClick();
                  setName(s);
                  setError('');
                }}
                className="rounded-lg border border-[#DEC49E] bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-bold text-[#7C4A22] hover:bg-[#FDE68A] cursor-pointer"
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="btn-game mt-5 inline-flex items-center gap-2 rounded-2xl border-4 border-[#FFFDF7] bg-gradient-to-b from-[#22C55E] to-[#15803D] px-10 py-3 font-display text-lg font-bold text-white shadow-[0_5px_0_#14532D] cursor-pointer"
        >
          <Check className="h-5 w-5 stroke-[3]" />
          Konfirmasi
        </button>
      </form>
    </div>
  );
};
