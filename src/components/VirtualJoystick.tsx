import React, { useCallback, useEffect, useRef, useState } from 'react';
import { sound } from '../utils/audio';

interface VirtualJoystickProps {
  onChange: (vec: { x: number; y: number }) => void;
  actionLabel?: string | null;
  onAction?: () => void;
  hidden?: boolean;
}

export const VirtualJoystick: React.FC<VirtualJoystickProps> = ({
  onChange,
  actionLabel,
  onAction,
  hidden = false,
}) => {
  const baseRef = useRef<HTMLDivElement>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(false);

  // Reset vector whenever hidden so player never keeps sliding after entering Learning Mode
  useEffect(() => {
    if (hidden) {
      pointerIdRef.current = null;
      setActive(false);
      setKnob({ x: 0, y: 0 });
      onChange({ x: 0, y: 0 });
    }
  }, [hidden, onChange]);

  const updateVector = useCallback(
    (clientX: number, clientY: number) => {
      const el = baseRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const maxDist = Math.max(24, rect.width * 0.34);
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxDist) {
        dx = (dx / dist) * maxDist;
        dy = (dy / dist) * maxDist;
      }
      setKnob({ x: dx, y: dy });
      onChange({ x: dx / maxDist, y: dy / maxDist });
    },
    [onChange]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.preventDefault();
    sound.unlock();
    if (pointerIdRef.current !== null) return;
    pointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if browser declines pointer capture
    }
    setActive(true);
    updateVector(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    e.preventDefault();
    updateVector(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    pointerIdRef.current = null;
    setActive(false);
    setKnob({ x: 0, y: 0 });
    onChange({ x: 0, y: 0 });
  };

  if (hidden) return null;

  return (
    <>
      {/* 360° Virtual Joystick (Bottom-Left, safe clearance from center & objects) */}
      <div
        ref={baseRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onClick={(e) => e.stopPropagation()}
        role="application"
        aria-label="Joystick untuk menggerakkan karakter"
        className="absolute bottom-[3.2%] left-[2.4%] z-[35] flex h-[clamp(82px,14vh,112px)] w-[clamp(82px,14vh,112px)] touch-none select-none items-center justify-center rounded-full border-[3px] border-white/80 bg-[#3B2414]/38 shadow-[0_6px_18px_rgba(0,0,0,0.3)] backdrop-blur-[2px] cursor-grab active:cursor-grabbing"
      >
        {/* Cardinal directional cues */}
        <span className="pointer-events-none absolute top-1.5 text-[9px] font-bold text-white/80">▲</span>
        <span className="pointer-events-none absolute bottom-1.5 text-[9px] font-bold text-white/80">▼</span>
        <span className="pointer-events-none absolute left-1.5 text-[9px] font-bold text-white/80">◀</span>
        <span className="pointer-events-none absolute right-1.5 text-[9px] font-bold text-white/80">▶</span>

        <div
          style={{
            transform: `translate3d(${knob.x}px, ${knob.y}px, 0)`,
            transition: active ? 'none' : 'transform 140ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
          className="pointer-events-none flex h-[46%] w-[46%] items-center justify-center rounded-full border-[3px] border-[#FFFDF7] bg-gradient-to-b from-[#FBBF24] to-[#D97706] shadow-[0_4px_10px_rgba(59,36,20,0.5)]"
        >
          <span className="h-3 w-3 rounded-full bg-white/60" />
        </div>
      </div>

      {/* Circular Contextual Action Button (Bottom-Right, safe clearance from joystick) */}
      {actionLabel && onAction && (
        <button
          type="button"
          onPointerDown={(e) => {
            e.stopPropagation();
          }}
          onClick={(e) => {
            e.stopPropagation();
            sound.unlock();
            onAction();
          }}
          aria-label={`Aksi: ${actionLabel}`}
          className="btn-game animate-pop-in absolute bottom-[3.5%] right-[2.5%] z-[35] flex h-[clamp(76px,13vh,104px)] w-[clamp(76px,13vh,104px)] touch-manipulation flex-col items-center justify-center rounded-full border-4 border-[#FFFDF7] bg-gradient-to-b from-[#22C55E] to-[#15803D] text-white shadow-[0_8px_20px_rgba(21,128,61,0.55),0_4px_0_#14532D] cursor-pointer"
        >
          <span className="font-display text-[clamp(13px,1.45vw,17px)] font-bold leading-tight drop-shadow-sm">
            {actionLabel}
          </span>
          <span className="mt-0.5 text-[10px] font-bold text-white/90">[E / Spasi]</span>
        </button>
      )}
    </>
  );
};
