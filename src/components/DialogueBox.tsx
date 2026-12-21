import React, { useCallback, useEffect, useState } from 'react';
import { ChevronRight, Pause, Play, Volume2 } from 'lucide-react';
import { DialogueMessage } from '../types/game';
import { sound, SpeechSnapshot } from '../utils/audio';

interface DialogueBoxProps {
  messages: DialogueMessage[];
  index: number;
  onNext: () => void;
  onClose?: () => void;
}

export const DialogueBox: React.FC<DialogueBoxProps> = ({
  messages,
  index,
  onNext,
  onClose,
}) => {
  const msg = messages[index];
  const ownerId = `dialogue_${index}_${msg?.speaker || ''}`;
  const [speech, setSpeech] = useState<SpeechSnapshot>(() => sound.getSpeechSnapshot());

  useEffect(() => {
    return sound.subscribeSpeech(setSpeech);
  }, []);

  const speakCurrent = useCallback(
    (force = false) => {
      if (!msg) return;
      sound.speak(msg.text, {
        role: msg.voiceRole,
        ownerId,
        force,
      });
    },
    [msg, ownerId]
  );

  // Auto-read NPC dialogue whenever message changes
  useEffect(() => {
    if (!msg) return;
    const t = window.setTimeout(() => {
      if (sound.getSettings().narrationEnabled) {
        speakCurrent(false);
      }
    }, 180);
    return () => {
      window.clearTimeout(t);
      sound.stopSpeech();
    };
  }, [msg, index, speakCurrent]);

  const handleNext = useCallback(() => {
    sound.stopSpeech();
    onNext();
  }, [onNext]);

  const handleClose = useCallback(() => {
    sound.stopSpeech();
    if (onClose) onClose();
  }, [onClose]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'Escape' && onClose) {
        handleClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [handleNext, handleClose, onClose]);

  if (!msg) return null;
  const isLast = index >= messages.length - 1;
  const isSpeakingThis = speech.ownerId === ownerId && speech.status === 'speaking';
  const isPausedThis = speech.ownerId === ownerId && speech.status === 'paused';

  return (
    <div
      className="absolute inset-x-0 bottom-0 z-[45] flex items-end justify-center bg-black/25 px-[3%] pb-[3%] pt-12 pointer-events-auto"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="animate-pop-in relative flex w-full max-w-[900px] items-end gap-3 sm:gap-4 rounded-3xl border-4 border-[#8B5A2B] bg-[#FFFDF7] p-4 sm:px-5 sm:py-4 shadow-[0_10px_0_rgba(89,52,22,0.55),0_18px_36px_rgba(0,0,0,0.38)]">
        {/* Clean Framed NPC Portrait (no full-body floating over scene!) */}
        <div className="flex h-[clamp(78px,15vh,124px)] w-[clamp(72px,13vh,112px)] shrink-0 items-end justify-center overflow-hidden rounded-2xl border-[3px] border-[#D99B52] bg-gradient-to-b from-[#FEF3C7] to-[#FDE68A] p-1">
          <img
            src={msg.avatar}
            alt={msg.speaker}
            className="h-full w-auto object-contain object-bottom drop-shadow"
          />
        </div>

        {/* Text & Voice Controls */}
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-baseline gap-2">
              <h3 className="font-display text-[clamp(15px,1.7vw,20px)] font-bold leading-tight text-[#8B4513]">
                {msg.speaker}
              </h3>
              <span className="text-[11px] font-bold text-[#A16207]">
                {msg.role}
              </span>
            </div>
            <span className="font-display text-xs font-semibold text-[#9C7A58] tabular-nums">
              {index + 1} / {messages.length}
            </span>
          </div>

          <p className="text-[clamp(13.5px,1.5vw,16.5px)] font-semibold leading-relaxed text-[#3B2414]">
            “{msg.text}”
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            {/* Voice Over Controls */}
            {speech.supported ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    sound.unlock();
                    speakCurrent(true);
                  }}
                  aria-label="Dengarkan ulang dialog"
                  className="btn-game inline-flex items-center gap-1 rounded-xl border-2 border-[#0369A1] bg-[#E0F2FE] px-3 py-1.5 font-display text-xs font-bold text-[#0369A1] cursor-pointer"
                >
                  <Volume2 className={`h-3.5 w-3.5 ${isSpeakingThis ? 'animate-pulse' : ''}`} />
                  Ulangi
                </button>
                <button
                  type="button"
                  disabled={!isSpeakingThis && !isPausedThis}
                  onClick={() => {
                    if (isSpeakingThis) sound.pauseSpeech();
                    else if (isPausedThis) sound.resumeSpeech();
                  }}
                  aria-label={isPausedThis ? 'Lanjutkan suara' : 'Jeda suara'}
                  className="btn-game inline-flex items-center gap-1 rounded-xl border-2 border-[#B45309] bg-[#FEF3C7] px-3 py-1.5 font-display text-xs font-bold text-[#92400E] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  {isPausedThis ? (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current" />
                      Lanjut
                    </>
                  ) : (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      Jeda
                    </>
                  )}
                </button>
              </div>
            ) : (
              <span />
            )}

            <button
              type="button"
              onClick={handleNext}
              className="btn-game inline-flex items-center gap-1.5 rounded-xl border-2 border-[#14532D] bg-[#22C55E] px-5 py-2 font-display text-[clamp(13px,1.35vw,15.5px)] font-bold text-white shadow-[0_3px_0_#14532D] cursor-pointer"
            >
              {isLast ? 'Mengerti' : 'Lanjutkan'}
              <ChevronRight className="h-4 w-4 stroke-[3]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
