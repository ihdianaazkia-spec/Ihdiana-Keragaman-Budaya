import React, { useCallback, useEffect, useState } from 'react';
import { Award, CheckCircle2, Compass, Puzzle, Search } from 'lucide-react';
import { DialogueBox } from '../components/DialogueBox';
import { HudBar } from '../components/HudBar';
import { VirtualJoystick } from '../components/VirtualJoystick';
import { ASSETS } from '../data/cultureData';
import { useWalkablePlayer } from '../hooks/useWalkablePlayer';
import { DialogueMessage, MissionId, SaveState } from '../types/game';
import { sound } from '../utils/audio';

interface FestivalHubScreenProps {
  save: SaveState;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenAudioSettings: () => void;
  onOpenBook: () => void;
  onOpenMap: () => void;
  onOpenPause: () => void;
  onStartMission: (mission: MissionId) => void;
  onStartQuiz: () => void;
}

// Wide walkable festival plaza
const FEST_BOUNDS = { minX: 12, maxX: 88, minY: 48, maxY: 78 };
// NPC Penjaga Festival on the LEFT side (never blocking center stage!)
const NPC_POS = { x: 15, y: 64 };

const MISSION_BOOTHS: Array<{
  id: MissionId;
  title: string;
  desc: string;
  x: number;
  y: number;
  color: string;
  shadow: string;
  icon: 'search' | 'puzzle' | 'map';
}> = [
  {
    id: 'hunt',
    title: 'Misi 1: Pemburu Budaya',
    desc: 'Cari benda tersembunyi',
    x: 34,
    y: 74,
    color: '#0EA5E9',
    shadow: '#0369A1',
    icon: 'search',
  },
  {
    id: 'match',
    title: 'Misi 2: Pasangan Budaya',
    desc: 'Seret & pasangkan',
    x: 52,
    y: 74,
    color: '#F59E0B',
    shadow: '#B45309',
    icon: 'puzzle',
  },
  {
    id: 'map',
    title: 'Misi 3: Tantangan Peta',
    desc: 'Tunjuk daerah asal',
    x: 70,
    y: 74,
    color: '#10B981',
    shadow: '#047857',
    icon: 'map',
  },
];

export const FestivalHubScreen: React.FC<FestivalHubScreenProps> = ({
  save,
  soundEnabled,
  onToggleSound,
  onOpenAudioSettings,
  onOpenBook,
  onOpenMap,
  onOpenPause,
  onStartMission,
  onStartQuiz,
}) => {
  const playerAvatar = save.avatar === 'girl' ? ASSETS.playerGirl : ASSETS.playerBoy;
  const allMissionsDone = save.completedMissions.length >= 3;

  const [dialogue, setDialogue] = useState<DialogueMessage[] | null>(null);
  const [dialogueIdx, setDialogueIdx] = useState(0);

  const buildNpcDialogue = (): DialogueMessage[] => {
    if (allMissionsDone) {
      return [
        {
          speaker: 'Pak Raka',
          role: 'Penjaga Festival Nusantara',
          voiceRole: 'festival',
          avatar: ASSETS.npcFestival,
          text: `Luar biasa, ${save.playerName}! Ketiga misi festival sudah kamu selesaikan dengan hebat! Sekarang saatnya mengikuti Kuis Evaluasi Akhir 10 soal untuk membuka Peti Harta Karun!`,
        },
      ];
    }
    return [
      {
        speaker: 'Pak Raka',
        role: 'Penjaga Festival Nusantara',
        voiceRole: 'festival',
        avatar: ASSETS.npcFestival,
        text: `Selamat datang di Area Festival Nusantara, ${save.playerName}! Di sini ada tiga misi seru: Pemburu Budaya, Pasangan Budaya, dan Tantangan Peta Nusantara.`,
      },
      {
        speaker: 'Pak Raka',
        role: 'Penjaga Festival Nusantara',
        voiceRole: 'festival',
        avatar: ASSETS.npcFestival,
        text: 'Selesaikan ketiga misi itu untuk membuka Kuis Evaluasi Akhir. Jangan takut salah ya, kamu selalu dapat petunjuk dan poinmu tidak berkurang!',
      },
    ];
  };

  useEffect(() => {
    setDialogue(buildNpcDialogue());
    setDialogueIdx(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isOverlayOpen = Boolean(dialogue);

  const { pos, facing, isMoving, marker, setJoystickVector, walkTo } = useWalkablePlayer({
    initialX: 46,
    initialY: 64,
    bounds: FEST_BOUNDS,
    disabled: isOverlayOpen,
    speed: 29,
  });

  const distNpc = Math.hypot(pos.x - NPC_POS.x, pos.y - NPC_POS.y);
  let nearestMission: MissionId | null = null;
  let minD = 16;
  MISSION_BOOTHS.forEach((b) => {
    const d = Math.hypot(pos.x - b.x, pos.y - b.y);
    if (d < minD) {
      minD = d;
      nearestMission = b.id;
    }
  });

  const nearTarget: 'npc' | 'mission' | null =
    distNpc < 16 ? 'npc' : nearestMission ? 'mission' : null;
  const actionLabel = nearTarget === 'npc' ? 'Bicara' : nearTarget === 'mission' ? 'Masuk' : null;

  const triggerAction = useCallback(() => {
    if (nearTarget === 'npc') {
      sound.playClick();
      setDialogue(buildNpcDialogue());
      setDialogueIdx(0);
    } else if (nearTarget === 'mission' && nearestMission) {
      sound.playDoor();
      onStartMission(nearestMission);
    }
  }, [nearTarget, nearestMission, onStartMission]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (isOverlayOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (['e', 'E', 'Enter', ' '].includes(e.key) && nearTarget) {
        e.preventDefault();
        triggerAction();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOverlayOpen, nearTarget, triggerAction]);

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isOverlayOpen) return;
    sound.unlock();
    const rect = e.currentTarget.getBoundingClientRect();
    walkTo(((e.clientX - rect.left) / rect.width) * 100, ((e.clientY - rect.top) / rect.height) * 100);
  };

  const npcZ = Math.round(15 + (NPC_POS.y / 100) * 10);
  const playerZ = Math.round(15 + (pos.y / 100) * 10);

  return (
    <div className="relative h-full w-full overflow-hidden" onClick={handleStageClick}>
      {/* Layer 0: Background */}
      <img
        src={ASSETS.bgFestival}
        alt="Area Festival Nusantara"
        className="pointer-events-none h-full w-full object-cover"
      />

      {/* Layer 35: HUD */}
      <HudBar
        save={save}
        objective={
          allMissionsDone
            ? 'Semua misi selesai! Mulai Kuis Evaluasi Akhir!'
            : `Festival Nusantara · Misi selesai ${save.completedMissions.length}/3`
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

      {/* Layer 30: Click-to-walk ripple indicator */}
      {!isOverlayOpen && marker && (
        <span
          key={marker.id}
          style={{ left: `${marker.x}%`, top: `${marker.y}%` }}
          className="animate-floor-ripple pointer-events-none absolute z-30 h-10 w-10 rounded-full border-[3px] border-[#FDE047] bg-[#FDE047]/25"
        />
      )}

      {/* Layer 15–25: EXPLORATION MODE ONLY (NPC & Player hidden during dialogue) */}
      {!isOverlayOpen && (
        <>
          {/* NPC Penjaga Festival positioned on LEFT side */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              sound.playClick();
              setDialogue(buildNpcDialogue());
              setDialogueIdx(0);
            }}
            style={{
              left: `${NPC_POS.x}%`,
              top: `${NPC_POS.y}%`,
              transform: 'translate(-50%, -92%)',
              zIndex: npcZ,
            }}
            className="group absolute flex flex-col items-center cursor-pointer transition-transform hover:scale-105"
          >
            <div className="animate-idle-breathe flex flex-col items-center">
              <span
                className={`mb-1 rounded-xl border-2 px-2.5 py-0.5 font-display text-[11px] font-bold shadow whitespace-nowrap ${
                  nearTarget === 'npc'
                    ? 'border-white bg-[#16A34A] text-white'
                    : 'border-[#C99153] bg-[#FFFDF7]/95 text-[#5C3415]'
                }`}
              >
                {nearTarget === 'npc' ? 'Bicara · Pak Raka' : 'Pak Raka · Festival'}
              </span>
              <img
                src={ASSETS.npcFestival}
                alt="Pak Raka, Penjaga Festival"
                className="h-[clamp(96px,22vh,164px)] w-auto object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.35)]"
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
                style={{ transform: facing === 'left' ? 'scaleX(-1)' : 'scaleX(1)' }}
                className="h-[clamp(94px,21vh,162px)] w-auto object-contain drop-shadow-[0_8px_12px_rgba(0,0,0,0.38)]"
              />
            </div>
            <div
              className={`mx-auto -mt-3 h-3 rounded-full bg-black/28 blur-[2px] transition-transform ${
                isMoving ? 'w-12 scale-90' : 'w-14 scale-100'
              }`}
            />
          </div>
        </>
      )}

      {/* 3 Mission Cards neatly centered at bottom (safe clearance from joystick) */}
      {!isOverlayOpen && (
        <div
          className="absolute bottom-[3.6%] left-1/2 z-30 flex w-[62%] max-w-[720px] -translate-x-1/2 flex-wrap items-stretch justify-center gap-2 sm:gap-2.5"
          onClick={(e) => e.stopPropagation()}
        >
          {MISSION_BOOTHS.map((m) => {
            const done = save.completedMissions.includes(m.id);
            const Icon = m.icon === 'search' ? Search : m.icon === 'puzzle' ? Puzzle : Compass;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  sound.playDoor();
                  onStartMission(m.id);
                }}
                style={{
                  borderColor: done ? '#14532D' : m.shadow,
                  backgroundColor: done ? '#DCFCE7' : '#FFFDF7',
                  boxShadow: `0 4px 0 ${done ? '#15803D' : m.shadow}`,
                }}
                className="btn-game flex min-w-[155px] flex-1 items-center gap-2 rounded-2xl border-[2.5px] px-3 py-2 text-left cursor-pointer"
              >
                <span
                  style={{ backgroundColor: done ? '#16A34A' : m.color }}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
                >
                  {done ? <CheckCircle2 className="h-5 w-5" /> : <Icon className="h-4.5 w-4.5" />}
                </span>
                <div className="min-w-0 leading-tight">
                  <p className="font-display truncate text-[clamp(11px,1.15vw,13.5px)] font-bold text-[#3B2414]">
                    {m.title}
                  </p>
                  <p className="text-[10.5px] font-bold text-[#7C4A22]">
                    {done ? 'Selesai ✓' : m.desc}
                  </p>
                </div>
              </button>
            );
          })}

          {allMissionsDone && (
            <button
              type="button"
              onClick={() => {
                sound.playUnlock();
                onStartQuiz();
              }}
              className="btn-game animate-float-slow flex w-full items-center justify-center gap-2 rounded-2xl border-[3px] border-[#FFFDF7] bg-gradient-to-b from-[#DC2626] to-[#991B1B] px-5 py-2 font-display text-[clamp(13px,1.45vw,17px)] font-bold text-white shadow-[0_4px_0_#7F1D1D] cursor-pointer"
            >
              <Award className="h-5 w-5" />
              Mulai Kuis Evaluasi Akhir (10 Soal)
            </button>
          )}
        </div>
      )}

      <VirtualJoystick
        onChange={setJoystickVector}
        actionLabel={actionLabel}
        onAction={triggerAction}
        hidden={isOverlayOpen}
      />

      {/* Layer 45: Dialogue Box */}
      {dialogue && (
        <DialogueBox
          messages={dialogue}
          index={dialogueIdx}
          onNext={() => {
            sound.playClick();
            if (dialogueIdx + 1 >= dialogue.length) setDialogue(null);
            else setDialogueIdx((i) => i + 1);
          }}
          onClose={() => setDialogue(null)}
        />
      )}
    </div>
  );
};
