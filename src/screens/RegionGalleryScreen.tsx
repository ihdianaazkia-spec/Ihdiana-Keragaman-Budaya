import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Map } from 'lucide-react';
import { CultureCardModal } from '../components/CultureCardModal';
import { DialogueBox } from '../components/DialogueBox';
import { HudBar } from '../components/HudBar';
import { VirtualJoystick } from '../components/VirtualJoystick';
import {
  ASSETS,
  CATEGORY_LABELS,
  getItemsByRegion,
  REGION_MAP,
} from '../data/cultureData';
import { useWalkablePlayer } from '../hooks/useWalkablePlayer';
import { CultureItem, DialogueMessage, RegionId, SaveState } from '../types/game';
import { PLAYER_REACTIONS, sound } from '../utils/audio';

interface RegionGalleryScreenProps {
  regionId: RegionId;
  save: SaveState;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenAudioSettings: () => void;
  onOpenBook: () => void;
  onOpenMap: () => void;
  onOpenPause: () => void;
  onDiscoverItem: (item: CultureItem) => void;
  onRegionQuizCorrect: (regionId: RegionId) => void;
}

// Wide walkable museum floor so player walks freely around pedestals & NPC
const GALLERY_BOUNDS = { minX: 10, maxX: 90, minY: 48, maxY: 82 };

// 4 well-separated exhibit pedestals (each culture has its own dedicated display space)
const PEDESTAL_POSITIONS = [
  { x: 25, y: 50 },
  { x: 42, y: 46 },
  { x: 60, y: 46 },
  { x: 77, y: 50 },
];

// NPC Penjaga Galeri positioned neatly on the RIGHT side (clear of pedestals & joystick)
const NPC_POS = { x: 89, y: 66 };

export const RegionGalleryScreen: React.FC<RegionGalleryScreenProps> = ({
  regionId,
  save,
  soundEnabled,
  onToggleSound,
  onOpenAudioSettings,
  onOpenBook,
  onOpenMap,
  onOpenPause,
  onDiscoverItem,
  onRegionQuizCorrect,
}) => {
  const region = REGION_MAP[regionId];
  const items = getItemsByRegion(regionId);
  const playerAvatar = save.avatar === 'girl' ? ASSETS.playerGirl : ASSETS.playerBoy;

  const [selectedCard, setSelectedCard] = useState<{ item: CultureItem; isNew: boolean } | null>(null);
  const [dialogue, setDialogue] = useState<DialogueMessage[] | null>(null);
  const [dialogueIdx, setDialogueIdx] = useState(0);
  const [showMiniQuiz, setShowMiniQuiz] = useState(false);
  const [miniAnswer, setMiniAnswer] = useState<number | null>(null);

  const regionDone = save.completedRegions.includes(regionId);
  const regionQuizDone = save.regionQuizAnswered.includes(regionId);
  const foundInRegion = items.filter((i) => save.discoveredItems.includes(i.id)).length;

  useEffect(() => {
    setDialogue([
      {
        speaker: 'Pak Arya',
        role: `Penjaga Galeri · ${region.name}`,
        voiceRole: 'galeri',
        avatar: ASSETS.npcGaleri,
        text: region.greeting,
      },
    ]);
    setDialogueIdx(0);
    setSelectedCard(null);
    setShowMiniQuiz(false);
    setMiniAnswer(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [regionId]);

  // Strict Mode Separation: hide player, full-body NPC, pedestals' interactive overlay, and joystick during Learning/Dialogue Mode
  const isLearningMode = Boolean(selectedCard || showMiniQuiz);
  const isDialogueMode = Boolean(dialogue);
  const isOverlayOpen = isLearningMode || isDialogueMode;

  const { pos, facing, isMoving, marker, setJoystickVector, walkTo } = useWalkablePlayer({
    initialX: 50,
    initialY: 73,
    bounds: GALLERY_BOUNDS,
    disabled: isOverlayOpen,
    speed: 29,
  });

  // Compute nearest interactive object
  let nearestType: 'npc' | 'item' | null = null;
  let nearestItem: CultureItem | null = null;
  let minDist = 17;

  const dNpc = Math.hypot(pos.x - NPC_POS.x, pos.y - NPC_POS.y);
  if (dNpc < minDist) {
    minDist = dNpc;
    nearestType = 'npc';
  }
  for (let idx = 0; idx < items.length; idx += 1) {
    const item = items[idx];
    const p = PEDESTAL_POSITIONS[idx];
    const d = Math.hypot(pos.x - p.x, pos.y - (p.y + 5));
    if (d < 16 && d < minDist) {
      minDist = d;
      nearestType = 'item';
      nearestItem = item;
    }
  }

  const openItem = useCallback(
    (item: CultureItem) => {
      const isNew = !save.discoveredItems.includes(item.id);
      if (isNew) {
        sound.playDiscover();
        onDiscoverItem(item);
      } else {
        sound.playClick();
      }
      setSelectedCard({ item, isNew });
    },
    [onDiscoverItem, save.discoveredItems]
  );

  const handleNextItemFromCard = useCallback(() => {
    if (!selectedCard) return;
    const idx = items.findIndex((i) => i.id === selectedCard.item.id);
    if (idx >= 0 && idx + 1 < items.length) {
      openItem(items[idx + 1]);
    } else {
      setSelectedCard(null);
      sound.playPlayerReaction(PLAYER_REACTIONS[0]);
    }
  }, [items, openItem, selectedCard]);

  const openNpc = useCallback(() => {
    sound.playClick();
    if (regionDone && !regionQuizDone) {
      setShowMiniQuiz(true);
      setMiniAnswer(null);
    } else if (regionDone) {
      setDialogue([
        {
          speaker: 'Pak Arya',
          role: `Penjaga Galeri · ${region.name}`,
          voiceRole: 'galeri',
          avatar: ASSETS.npcGaleri,
          text: `Bagus sekali, ${save.playerName}! Semua budaya dari ${region.name} sudah kamu pelajari. Ayo lanjut jelajahi wilayah lainnya lewat Peta Nusantara!`,
        },
      ]);
      setDialogueIdx(0);
    } else {
      setDialogue([
        {
          speaker: 'Pak Arya',
          role: `Penjaga Galeri · ${region.name}`,
          voiceRole: 'galeri',
          avatar: ASSETS.npcGaleri,
          text: `Sudah ${foundInRegion} dari 4 objek budaya ${region.name} kamu pelajari. Berjalanlah mendekati setiap pajangan budaya lalu tekan tombol Pelajari!`,
        },
      ]);
      setDialogueIdx(0);
    }
  }, [foundInRegion, region.name, regionDone, regionQuizDone, save.playerName]);

  const actionLabel =
    nearestType === 'item' ? 'Pelajari' : nearestType === 'npc' ? 'Bicara' : null;

  const triggerAction = useCallback(() => {
    if (nearestType === 'item' && nearestItem) {
      openItem(nearestItem);
    } else if (nearestType === 'npc') {
      openNpc();
    }
  }, [nearestItem, nearestType, openItem, openNpc]);

  useEffect(() => {
    if (isOverlayOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (['e', 'E', 'Enter', ' '].includes(e.key) && nearestType) {
        e.preventDefault();
        triggerAction();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOverlayOpen, nearestType, triggerAction]);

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
      {/* Layer 0: Galeri Budaya Background */}
      <img
        src={ASSETS.bgGallery}
        alt={`Galeri Budaya ${region.name}`}
        className="pointer-events-none h-full w-full object-cover"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: region.bgTint }}
      />

      {/* Layer 35: HUD */}
      <HudBar
        save={save}
        objective={`${region.name} · ${foundInRegion}/4 budaya dipelajari`}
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

      {/* Region Sign Banner below HUD */}
      {!isLearningMode && (
        <div className="pointer-events-none absolute left-1/2 top-[11%] z-10 -translate-x-1/2">
          <div
            className="flex items-center gap-2 rounded-2xl border-[2.5px] bg-[#3B2414]/84 px-4 py-1 text-white shadow-md backdrop-blur-[2px]"
            style={{ borderColor: region.accentColor }}
          >
            <span className="font-display text-[clamp(13px,1.5vw,17px)] font-bold whitespace-nowrap">
              Galeri {region.name}
            </span>
            <span aria-hidden="true" className="text-amber-200">·</span>
            <span className="text-xs font-bold text-amber-200 whitespace-nowrap tabular-nums">
              {foundInRegion}/4
            </span>
            {regionDone && <CheckCircle2 className="h-4 w-4 text-[#4ADE80]" />}
          </div>
        </div>
      )}

      {/* Back to Map button */}
      {!isOverlayOpen && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            sound.playDoor();
            onOpenMap();
          }}
          className="btn-game absolute left-[2.2%] top-[12.5%] z-20 flex items-center gap-1.5 rounded-xl border-2 border-[#8B5A2B] bg-[#FFFDF7]/95 px-3 py-1.5 font-display text-xs sm:text-sm font-bold text-[#5C3415] shadow-[0_3px_0_#8B5A2B] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Peta
        </button>
      )}

      {/* Layer 10: 4 Dedicated Cultural Display Pedestals (hidden when Learning Mode is open) */}
      {!isLearningMode &&
        items.map((item, idx) => {
          const p = PEDESTAL_POSITIONS[idx];
          const learned = save.discoveredItems.includes(item.id);
          const isNear = nearestType === 'item' && nearestItem?.id === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openItem(item);
              }}
              style={{
                left: `${p.x}%`,
                top: `${p.y}%`,
                transform: 'translate(-50%, -88%)',
                zIndex: 10 + idx,
              }}
              className="btn-game group absolute flex flex-col items-center cursor-pointer"
            >
              {/* Category label above pedestal */}
              <span
                className={`mb-1 inline-flex items-center gap-1 rounded-xl border-2 border-white px-2.5 py-0.5 font-display text-[clamp(10px,1.02vw,12px)] font-bold shadow whitespace-nowrap transition-colors ${
                  isNear
                    ? 'bg-[#0284C7] text-white'
                    : learned
                      ? 'bg-[#16A34A] text-white'
                      : 'bg-[#F59E0B] text-white'
                }`}
              >
                {learned && <CheckCircle2 className="h-3.5 w-3.5" />}
                {isNear ? 'Pelajari!' : CATEGORY_LABELS[item.category].replace(' Tradisional', '')}
              </span>

              {/* Display pedestal frame */}
              <div
                className={`relative flex h-[clamp(74px,15vh,114px)] w-[clamp(78px,10.5vw,124px)] items-center justify-center rounded-2xl border-[3px] p-2 shadow-[0_8px_16px_rgba(0,0,0,0.3)] transition-transform group-hover:scale-105 ${
                  isNear
                    ? 'scale-105 border-[#0EA5E9] bg-[#E0F2FE]/96 ring-4 ring-[#38BDF8]/50'
                    : learned
                      ? 'border-[#22C55E] bg-[#FFFDF7]/95'
                      : 'border-[#F59E0B] bg-[#FEF3C7]/95'
                }`}
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="max-h-full max-w-full object-contain drop-shadow-[0_4px_6px_rgba(0,0,0,0.22)]"
                />
                {!learned && (
                  <span className="animate-sparkle absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-[#EF4444] font-display text-xs font-bold text-white shadow">
                    !
                  </span>
                )}
              </div>

              <span className="mt-1 max-w-[132px] truncate rounded-lg bg-[#3B2414]/84 px-2 py-0.5 font-display text-[11px] font-bold text-[#FEF3C7]">
                {item.name}
              </span>
            </button>
          );
        })}

      {/* Layer 30: Click-to-walk ripple indicator */}
      {!isOverlayOpen && marker && (
        <span
          key={marker.id}
          style={{ left: `${marker.x}%`, top: `${marker.y}%` }}
          className="animate-floor-ripple pointer-events-none absolute z-30 h-10 w-10 rounded-full border-[3px] border-[#FDE047] bg-[#FDE047]/25"
        />
      )}

      {/* Layer 15–25: EXPLORATION MODE ONLY (NPC & Player hidden during Learning & Dialogue) */}
      {!isOverlayOpen && (
        <>
          {/* NPC Penjaga Galeri on RIGHT side */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openNpc();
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
                  nearestType === 'npc'
                    ? 'border-white bg-[#16A34A] text-white'
                    : regionDone && !regionQuizDone
                      ? 'border-white bg-[#F59E0B] text-white'
                      : 'border-[#C99153] bg-[#FFFDF7]/95 text-[#5C3415]'
                }`}
              >
                {nearestType === 'npc'
                  ? 'Bicara · Pak Arya'
                  : regionDone && !regionQuizDone
                    ? 'Pak Arya · Kuis Bonus!'
                    : 'Pak Arya · Galeri'}
              </span>
              <img
                src={ASSETS.npcGaleri}
                alt="Pak Arya, Penjaga Galeri"
                className="h-[clamp(96px,22vh,162px)] w-auto object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.3)]"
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
                className="h-[clamp(96px,22vh,168px)] w-auto object-contain drop-shadow-[0_8px_12px_rgba(0,0,0,0.38)]"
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

      {/* Bottom-center quick CTA once all 4 learned */}
      {regionDone && !isOverlayOpen && (
        <div
          className="absolute bottom-[3.6%] left-1/2 z-30 -translate-x-1/2 flex flex-wrap justify-center gap-2 max-w-[58%]"
          onClick={(e) => e.stopPropagation()}
        >
          {!regionQuizDone && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                sound.playClick();
                setShowMiniQuiz(true);
                setMiniAnswer(null);
              }}
              className="btn-game rounded-2xl border-[2.5px] border-[#FFFDF7] bg-[#F59E0B] px-4 py-2 font-display text-xs sm:text-sm font-bold text-white shadow-[0_3px_0_#B45309] cursor-pointer whitespace-nowrap"
            >
              Pertanyaan Bonus (+1 ★)
            </button>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              sound.playDoor();
              onOpenMap();
            }}
            className="btn-game inline-flex items-center gap-1.5 rounded-2xl border-[2.5px] border-[#FFFDF7] bg-[#14B8A6] px-4 py-2 font-display text-xs sm:text-sm font-bold text-white shadow-[0_3px_0_#0F766E] cursor-pointer whitespace-nowrap"
          >
            <Map className="h-4 w-4" />
            Wilayah Lainnya
          </button>
        </div>
      )}

      {/* Virtual Joystick & Contextual Action (hidden in Learning/Dialogue Mode) */}
      <VirtualJoystick
        onChange={setJoystickVector}
        actionLabel={actionLabel}
        onAction={triggerAction}
        hidden={isOverlayOpen}
      />

      {/* Layer 50: Learning Mode — Dedicated Culture Info Card */}
      {selectedCard && (
        <CultureCardModal
          item={selectedCard.item}
          isNew={selectedCard.isNew}
          onClose={() => setSelectedCard(null)}
          onNext={handleNextItemFromCard}
          nextLabel={
            items.findIndex((i) => i.id === selectedCard.item.id) + 1 < items.length
              ? 'Budaya Berikutnya'
              : 'Selesai'
          }
        />
      )}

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

      {/* Layer 50: Mini Question from Penjaga Galeri */}
      {showMiniQuiz && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#23160D]/75 p-4 backdrop-blur-[3px]"
          onClick={() => setShowMiniQuiz(false)}
        >
          <div
            className="animate-pop-in w-full max-w-[520px] rounded-3xl border-4 border-[#8B5A2B] bg-[#FFFDF7] p-5 shadow-[0_10px_0_rgba(89,52,22,0.5)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <img
                src={ASSETS.npcGaleri}
                alt="Pak Arya"
                className="h-16 w-16 rounded-2xl border-2 border-[#C99153] bg-[#FEF3C7] object-contain p-1"
              />
              <div>
                <p className="font-display text-xs font-bold text-[#B45309]">
                  Pertanyaan Bonus · {region.name}
                </p>
                <h3 className="font-display text-lg font-bold text-[#3B2414] leading-snug">
                  {region.miniQuiz.question}
                </h3>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2.5">
              {region.miniQuiz.options.map((opt, i) => {
                const picked = miniAnswer === i;
                const isCorrect = i === region.miniQuiz.correctIndex;
                let style = 'border-[#DEC49E] bg-white text-[#4A2E1A] hover:bg-[#FEF3C7]';
                if (miniAnswer !== null) {
                  if (isCorrect) style = 'border-[#16A34A] bg-[#DCFCE7] text-[#14532D]';
                  else if (picked) style = 'border-[#DC2626] bg-[#FEE2E2] text-[#991B1B]';
                }
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={miniAnswer !== null}
                    onClick={() => {
                      setMiniAnswer(i);
                      if (i === region.miniQuiz.correctIndex) {
                        sound.playCorrect();
                        onRegionQuizCorrect(regionId);
                      } else {
                        sound.playWrong();
                      }
                    }}
                    className={`btn-game rounded-2xl border-2 px-4 py-2.5 text-left text-[15px] font-bold transition-colors cursor-pointer ${style}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {miniAnswer !== null && (
              <div className="mt-4 rounded-2xl border-2 border-[#FCD34D] bg-[#FEF9C3] p-3.5 text-sm font-semibold text-[#5C3415]">
                <p className="font-display font-bold text-[#92400E]">
                  {miniAnswer === region.miniQuiz.correctIndex
                    ? 'Hebat! Jawabanmu benar! (+1 Bintang)'
                    : 'Hampir benar! Ini penjelasannya:'}
                </p>
                <p className="mt-1">{region.miniQuiz.explanation}</p>
              </div>
            )}

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setShowMiniQuiz(false);
                }}
                className="btn-game rounded-xl border-2 border-[#14532D] bg-[#22C55E] px-6 py-2 font-display text-sm font-bold text-white shadow-[0_3px_0_#14532D] cursor-pointer"
              >
                {miniAnswer !== null ? 'Lanjutkan' : 'Nanti Saja'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
