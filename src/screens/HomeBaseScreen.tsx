import React, { useCallback, useEffect, useState } from 'react';
import { Compass, HelpCircle, Target, X } from 'lucide-react';
import { DialogueBox } from '../components/DialogueBox';
import { HudBar } from '../components/HudBar';
import { VirtualJoystick } from '../components/VirtualJoystick';
import { ASSETS } from '../data/cultureData';
import { useWalkablePlayer } from '../hooks/useWalkablePlayer';
import { DialogueMessage, SaveState } from '../types/game';
import { sound } from '../utils/audio';

interface HomeBaseScreenProps {
  save: SaveState;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenAudioSettings: () => void;
  onOpenBook: () => void;
  onOpenMap: () => void;
  onOpenPause: () => void;
  onIntroSeen: () => void;
}

// Wide walkable interior floor (up/down/left/right, clear of bottom buttons & top HUD)
const HOME_BOUNDS = { minX: 14, maxX: 86, minY: 50, maxY: 79 };
// NPC Pemandu positioned cleanly on the RIGHT side (not blocking center map or text)
const NPC_POS = { x: 82, y: 65 };
const MAP_BOARD_POS = { x: 50, y: 51 };

export const HomeBaseScreen: React.FC<HomeBaseScreenProps> = ({
  save,
  soundEnabled,
  onToggleSound,
  onOpenAudioSettings,
  onOpenBook,
  onOpenMap,
  onOpenPause,
  onIntroSeen,
}) => {
  const [infoModal, setInfoModal] = useState<'tujuan' | 'cara' | null>(null);
  const [dialogue, setDialogue] = useState<DialogueMessage[] | null>(null);
  const [dialogueIdx, setDialogueIdx] = useState(0);

  const playerAvatar = save.avatar === 'girl' ? ASSETS.playerGirl : ASSETS.playerBoy;

  const introMessages: DialogueMessage[] = [
    {
      speaker: 'Kak Sari',
      role: 'Pemandu Budaya',
      voiceRole: 'pemandu',
      avatar: ASSETS.npcPemandu,
      text: `Halo, ${save.playerName}! Selamat datang di markas Ekspedisi Budaya Nusantara!`,
    },
    {
      speaker: 'Kak Sari',
      role: 'Pemandu Budaya',
      voiceRole: 'pemandu',
      avatar: ASSETS.npcPemandu,
      text: 'Indonesia memiliki banyak sekali kebudayaan yang menarik. Setiap daerah memiliki rumah adat, pakaian adat, tarian, dan alat musik tradisional yang berbeda.',
    },
    {
      speaker: 'Kak Sari',
      role: 'Pemandu Budaya',
      voiceRole: 'pemandu',
      avatar: ASSETS.npcPemandu,
      text: 'Petualanganmu kali ini adalah menjelajahi enam wilayah Indonesia dan mengenal kekayaan budayanya! Kamu bisa membaca Tujuan Pembelajaran, Cara Bermain, atau langsung Mulai Menjelajah.',
    },
  ];

  useEffect(() => {
    if (!save.homeIntroSeen) {
      setDialogue(introMessages);
      setDialogueIdx(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Mode separation: hide character, full-body NPC, and joystick during dialogue or info panel
  const isLearningOrDialogue = Boolean(dialogue || infoModal);

  const { pos, facing, isMoving, marker, setJoystickVector, walkTo } = useWalkablePlayer({
    initialX: 38,
    initialY: 69,
    bounds: HOME_BOUNDS,
    disabled: isLearningOrDialogue,
    speed: 28,
  });

  const distNpc = Math.hypot(pos.x - NPC_POS.x, pos.y - NPC_POS.y);
  const distMap = Math.hypot(pos.x - MAP_BOARD_POS.x, pos.y - MAP_BOARD_POS.y);

  const nearTarget = distNpc < 17 ? 'npc' : distMap < 17 ? 'map' : null;
  const actionLabel = nearTarget === 'npc' ? 'Bicara' : nearTarget === 'map' ? 'Peta' : null;

  const triggerAction = useCallback(() => {
    if (nearTarget === 'npc') {
      sound.playClick();
      setDialogue(introMessages);
      setDialogueIdx(0);
    } else if (nearTarget === 'map') {
      sound.playDoor();
      onOpenMap();
    }
  }, [nearTarget, onOpenMap]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (isLearningOrDialogue) return;
    const onKey = (e: KeyboardEvent) => {
      if (['e', 'E', 'Enter', ' '].includes(e.key) && nearTarget) {
        e.preventDefault();
        triggerAction();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isLearningOrDialogue, nearTarget, triggerAction]);

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isLearningOrDialogue) return;
    sound.unlock();
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    walkTo(xPct, yPct);
  };

  const handleDialogueNext = () => {
    if (!dialogue) return;
    sound.playClick();
    if (dialogueIdx + 1 >= dialogue.length) {
      setDialogue(null);
      if (!save.homeIntroSeen) {
        onIntroSeen();
      }
    } else {
      setDialogueIdx((i) => i + 1);
    }
  };

  const npcZ = Math.round(15 + (NPC_POS.y / 100) * 10);
  const playerZ = Math.round(15 + (pos.y / 100) * 10);

  return (
    <div className="relative h-full w-full overflow-hidden" onClick={handleStageClick}>
      {/* Layer 0: Background Rumah Penjelajah */}
      <img
        src={ASSETS.bgHome}
        alt="Interior Rumah Penjelajah"
        className="pointer-events-none h-full w-full object-cover"
      />

      {/* Layer 35: HUD */}
      <HudBar
        save={save}
        objective={
          save.completedRegions.length < 6
            ? 'Dekati Kak Sari atau klik Peta untuk menjelajah!'
            : 'Semua wilayah selesai! Menuju Festival Nusantara!'
        }
        soundEnabled={soundEnabled}
        onToggleSound={onToggleSound}
        onOpenAudioSettings={onOpenAudioSettings}
        onOpenBook={onOpenBook}
        onOpenMap={() => {
          sound.playDoor();
          onOpenMap();
        }}
        onOpenPause={onOpenPause}
      />

      {/* Layer 10: Interactive wall map hotspot */}
      {!isLearningOrDialogue && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            sound.playDoor();
            onOpenMap();
          }}
          title="Buka Peta Nusantara"
          className="btn-game group absolute left-[34%] top-[23%] z-10 h-[28%] w-[32%] cursor-pointer rounded-2xl border-2 border-transparent hover:border-amber-300/80 hover:bg-amber-200/10"
        >
          <span className="animate-beacon absolute left-1/2 top-[2%] rounded-xl border-2 border-white bg-[#14B8A6] px-3 py-1 font-display text-xs font-bold text-white shadow-md whitespace-nowrap">
            Klik Peta untuk Menjelajah ▼
          </span>
        </button>
      )}

      {/* Layer 30: Click-to-walk ripple indicator */}
      {!isLearningOrDialogue && marker && (
        <span
          key={marker.id}
          style={{ left: `${marker.x}%`, top: `${marker.y}%` }}
          className="animate-floor-ripple pointer-events-none absolute z-30 h-10 w-10 rounded-full border-[3px] border-[#FDE047] bg-[#FDE047]/25"
        />
      )}

      {/* Layer 15–25: EXPLORATION MODE ONLY (Character & Side NPC hidden during dialogue/modals) */}
      {!isLearningOrDialogue && (
        <>
          {/* NPC Pemandu Budaya standing neatly on the RIGHT side */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              sound.playClick();
              setDialogue(introMessages);
              setDialogueIdx(0);
            }}
            style={{
              left: `${NPC_POS.x}%`,
              top: `${NPC_POS.y}%`,
              transform: 'translate(-50%, -92%)',
              zIndex: npcZ,
            }}
            className="group absolute cursor-pointer transition-transform hover:scale-105"
            aria-label="Bicara dengan Kak Sari, Pemandu Budaya"
          >
            <div className="animate-idle-breathe relative flex flex-col items-center">
              <span
                className={`mb-1 rounded-xl border-2 px-2.5 py-0.5 font-display text-xs font-bold shadow whitespace-nowrap transition-colors ${
                  nearTarget === 'npc'
                    ? 'border-white bg-[#16A34A] text-white'
                    : 'border-[#C99153] bg-[#FFFDF7]/95 text-[#5C3415]'
                }`}
              >
                {nearTarget === 'npc' ? 'Bicara · Kak Sari' : 'Kak Sari · Pemandu'}
              </span>
              <img
                src={ASSETS.npcPemandu}
                alt="Kak Sari, Pemandu Budaya"
                className="h-[clamp(102px,24vh,178px)] w-auto object-contain drop-shadow-[0_8px_12px_rgba(59,36,20,0.35)]"
              />
            </div>
            <div className="mx-auto -mt-3 h-3 w-14 rounded-full bg-black/22 blur-[2px]" />
          </button>

          {/* Walkable Player Avatar */}
          <div
            style={{
              left: `${pos.x}%`,
              top: `${pos.y}%`,
              transform: 'translate(-50%, -92%)',
              zIndex: playerZ,
            }}
            className="pointer-events-none absolute flex flex-col items-center"
          >
            <div className={isMoving ? 'animate-walk-bob' : 'animate-idle-breathe'}>
              <img
                src={playerAvatar}
                alt={save.playerName}
                style={{
                  transform: facing === 'left' ? 'scaleX(-1)' : 'scaleX(1)',
                }}
                className="h-[clamp(96px,23vh,172px)] w-auto object-contain drop-shadow-[0_8px_12px_rgba(59,36,20,0.38)]"
              />
            </div>
            <div
              className={`mx-auto -mt-3 h-3 rounded-full bg-black/28 blur-[2px] transition-transform ${
                isMoving ? 'w-12 scale-90' : 'w-15 scale-100'
              }`}
            />
          </div>
        </>
      )}

      {/* 3 Menu Cards neatly centered at bottom (safe clearance from joystick & action button) */}
      {!isLearningOrDialogue && (
        <div
          className="absolute bottom-[3.6%] left-1/2 z-30 flex -translate-x-1/2 flex-wrap items-center justify-center gap-2 sm:gap-2.5 max-w-[58%]"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setInfoModal('tujuan');
            }}
            className="btn-game flex items-center gap-1.5 rounded-2xl border-[2.5px] border-[#8B5A2B] bg-[#FFFDF7]/95 px-3.5 py-2 font-display text-[clamp(11px,1.2vw,14px)] font-bold text-[#5C3415] shadow-[0_3px_0_#8B5A2B] cursor-pointer whitespace-nowrap"
          >
            <Target className="h-4 w-4 text-[#D97706]" />
            Tujuan Belajar
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setInfoModal('cara');
            }}
            className="btn-game flex items-center gap-1.5 rounded-2xl border-[2.5px] border-[#8B5A2B] bg-[#FFFDF7]/95 px-3.5 py-2 font-display text-[clamp(11px,1.2vw,14px)] font-bold text-[#5C3415] shadow-[0_3px_0_#8B5A2B] cursor-pointer whitespace-nowrap"
          >
            <HelpCircle className="h-4 w-4 text-[#0284C7]" />
            Cara Bermain
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playDoor();
              onOpenMap();
            }}
            className="btn-game flex items-center gap-1.5 rounded-2xl border-[2.5px] border-[#14532D] bg-gradient-to-b from-[#22C55E] to-[#15803D] px-4 py-2 font-display text-[clamp(11px,1.25vw,15px)] font-bold text-white shadow-[0_3px_0_#14532D] cursor-pointer whitespace-nowrap"
          >
            <Compass className="h-4 w-4" />
            Mulai Menjelajah
          </button>
        </div>
      )}

      {/* Virtual Joystick & Contextual Action */}
      <VirtualJoystick
        onChange={setJoystickVector}
        actionLabel={actionLabel}
        onAction={triggerAction}
        hidden={isLearningOrDialogue}
      />

      {/* Layer 45: NPC Dialogue (portrait inside box, full-body NPC hidden) */}
      {dialogue && (
        <DialogueBox
          messages={dialogue}
          index={dialogueIdx}
          onNext={handleDialogueNext}
          onClose={() => setDialogue(null)}
        />
      )}

      {/* Layer 50: Popup Tujuan Pembelajaran / Cara Bermain */}
      {infoModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#23160D]/72 p-4 backdrop-blur-[3px]"
          onClick={() => setInfoModal(null)}
        >
          <div
            className="animate-pop-in w-full max-w-[560px] rounded-3xl border-4 border-[#8B5A2B] bg-[#FFFDF7] shadow-[0_10px_0_rgba(89,52,22,0.5)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b-2 border-[#EED9BD] bg-[#FEF3C7] px-5 py-3">
              <h2 className="font-display text-xl font-bold text-[#5C3415]">
                {infoModal === 'tujuan' ? 'Tujuan Pembelajaran' : 'Cara Bermain'}
              </h2>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                aria-label="Tutup"
                className="btn-game flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#B45309] bg-white text-[#8B4513] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-5">
              {infoModal === 'tujuan' ? (
                <ol className="flex flex-col gap-2.5 text-[15px] font-semibold text-[#4A2E1A]">
                  {[
                    'Mengidentifikasi bentuk-bentuk keberagaman budaya Indonesia.',
                    'Menyebutkan contoh rumah adat, pakaian adat, tarian, dan alat musik dari berbagai daerah.',
                    'Mencocokkan kebudayaan dengan daerah asalnya.',
                    'Menjelaskan pentingnya menghargai keberagaman budaya Indonesia.',
                    'Menunjukkan sikap menghormati perbedaan budaya dalam kehidupan sehari-hari.',
                  ].map((text, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span className="font-display flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F59E0B] text-sm font-bold text-white">
                        {idx + 1}
                      </span>
                      <span className="pt-0.5">{text}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <div className="flex flex-col gap-3 text-[15px] font-semibold text-[#4A2E1A]">
                  <p>
                    <strong className="font-display text-[#8B4513]">1. Bergerak:</strong> Gunakan joystick di kiri bawah, tombol WASD / Panah, atau ketuk lantai untuk berjalan ke segala arah.
                  </p>
                  <p>
                    <strong className="font-display text-[#8B4513]">2. Jelajahi 6 Wilayah:</strong> Buka Peta Nusantara dan kunjungi Sumatera Barat, Jawa Tengah, Bali, Kalimantan Timur, Sulawesi Selatan, dan Papua.
                  </p>
                  <p>
                    <strong className="font-display text-[#8B4513]">3. Dengarkan & Kumpulkan 24 Budaya:</strong> Dekati setiap pajangan lalu tekan Pelajari untuk melihat gambar utuh sekaligus mendengarkan narasinya!
                  </p>
                  <p>
                    <strong className="font-display text-[#8B4513]">4. Misi Festival & Evaluasi:</strong> Selesaikan 3 misi seru di Area Festival Nusantara dan 10 soal evaluasi untuk meraih Lencana serta Peti Harta Karun!
                  </p>
                </div>
              )}

              <div className="mt-5 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setInfoModal(null)}
                  className="btn-game rounded-xl border-2 border-[#8B5A2B] bg-[#F4E7D3] px-5 py-2 font-display text-sm font-bold text-[#5C3415] cursor-pointer"
                >
                  Tutup
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playDoor();
                    setInfoModal(null);
                    onOpenMap();
                  }}
                  className="btn-game rounded-xl border-2 border-[#14532D] bg-[#22C55E] px-5 py-2 font-display text-sm font-bold text-white shadow-[0_3px_0_#14532D] cursor-pointer"
                >
                  Buka Peta Nusantara
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
