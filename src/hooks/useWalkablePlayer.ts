import { useCallback, useEffect, useRef, useState } from 'react';
import { sound } from '../utils/audio';

export interface WalkBounds {
  minX: number; // %
  maxX: number; // %
  minY: number; // %
  maxY: number; // %
}

export interface WalkTargetMarker {
  x: number;
  y: number;
  id: number;
}

interface UseWalkablePlayerOptions {
  initialX: number;
  initialY: number;
  bounds: WalkBounds;
  disabled: boolean;
  speed?: number; // % per second at full magnitude
}

export function useWalkablePlayer({
  initialX,
  initialY,
  bounds,
  disabled,
  speed = 29,
}: UseWalkablePlayerOptions) {
  const clamp = useCallback(
    (x: number, y: number) => ({
      x: Math.min(bounds.maxX, Math.max(bounds.minX, x)),
      y: Math.min(bounds.maxY, Math.max(bounds.minY, y)),
    }),
    [bounds.maxX, bounds.maxY, bounds.minX, bounds.minY]
  );

  const initialClamped = clamp(initialX, initialY);
  const [pos, setPos] = useState(initialClamped);
  const [facing, setFacing] = useState<'left' | 'right'>('right');
  const [isMoving, setIsMoving] = useState(false);
  const [marker, setMarker] = useState<WalkTargetMarker | null>(null);

  const posRef = useRef(initialClamped);
  const joyRef = useRef({ x: 0, y: 0 });
  const keysRef = useRef<Set<string>>(new Set());
  const targetRef = useRef<{ x: number; y: number } | null>(null);
  const facingRef = useRef<'left' | 'right'>('right');
  const movingRef = useRef(false);
  const markerSeqRef = useRef(0);

  // Re-clamp position whenever bounds change
  useEffect(() => {
    const next = clamp(posRef.current.x, posRef.current.y);
    if (next.x !== posRef.current.x || next.y !== posRef.current.y) {
      posRef.current = next;
      setPos(next);
    }
  }, [clamp]);

  const resetPosition = useCallback(
    (x: number, y: number) => {
      const c = clamp(x, y);
      posRef.current = c;
      targetRef.current = null;
      joyRef.current = { x: 0, y: 0 };
      setPos(c);
      setMarker(null);
      setIsMoving(false);
      movingRef.current = false;
    },
    [clamp]
  );

  const setJoystickVector = useCallback((vec: { x: number; y: number }) => {
    joyRef.current = vec;
    if (Math.hypot(vec.x, vec.y) > 0.08) {
      targetRef.current = null;
      setMarker(null);
    }
  }, []);

  const walkTo = useCallback(
    (xPct: number, yPct: number) => {
      if (disabled) return;
      const c = clamp(xPct, yPct);
      targetRef.current = c;
      markerSeqRef.current += 1;
      setMarker({ x: c.x, y: c.y, id: markerSeqRef.current });
    },
    [clamp, disabled]
  );

  // Keyboard movement (WASD + Arrow Keys)
  useEffect(() => {
    const moveKeys = new Set([
      'arrowup',
      'arrowdown',
      'arrowleft',
      'arrowright',
      'w',
      'a',
      's',
      'd',
    ]);

    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (!moveKeys.has(k)) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (!disabled) {
        e.preventDefault();
        sound.unlock();
        keysRef.current.add(k);
        targetRef.current = null;
        setMarker(null);
      }
    };

    const up = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };

    const clear = () => {
      keysRef.current.clear();
      joyRef.current = { x: 0, y: 0 };
    };

    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', clear);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', clear);
    };
  }, [disabled]);

  // Clear stuck inputs when entering disabled/learning mode
  useEffect(() => {
    if (disabled) {
      keysRef.current.clear();
      joyRef.current = { x: 0, y: 0 };
      targetRef.current = null;
      setMarker(null);
      if (movingRef.current) {
        movingRef.current = false;
        setIsMoving(false);
      }
    }
  }, [disabled]);

  // Animation loop for smooth 60fps relative coordinate movement
  useEffect(() => {
    if (disabled) return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      let vx = joyRef.current.x;
      let vy = joyRef.current.y;

      let kx = 0;
      let ky = 0;
      if (keysRef.current.has('arrowleft') || keysRef.current.has('a')) kx -= 1;
      if (keysRef.current.has('arrowright') || keysRef.current.has('d')) kx += 1;
      if (keysRef.current.has('arrowup') || keysRef.current.has('w')) ky -= 1;
      if (keysRef.current.has('arrowdown') || keysRef.current.has('s')) ky += 1;

      if (kx !== 0 || ky !== 0) {
        const len = Math.hypot(kx, ky);
        vx = kx / len;
        vy = ky / len;
      } else if (Math.hypot(vx, vy) < 0.08 && targetRef.current) {
        const dx = targetRef.current.x - posRef.current.x;
        const dy = targetRef.current.y - posRef.current.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 1.3) {
          targetRef.current = null;
          setMarker(null);
          vx = 0;
          vy = 0;
        } else {
          vx = (dx / dist) * 0.96;
          vy = (dy / dist) * 0.96;
        }
      }

      const mag = Math.hypot(vx, vy);
      if (mag > 0.08) {
        const clampedMag = Math.min(1, mag);
        const nextX = posRef.current.x + (vx / mag) * clampedMag * speed * dt;
        // Compensate 16:9 aspect ratio so vertical speed feels natural
        const nextY = posRef.current.y + (vy / mag) * clampedMag * speed * 1.15 * dt;
        const next = clamp(nextX, nextY);

        const actuallyMoved =
          Math.abs(next.x - posRef.current.x) > 0.005 ||
          Math.abs(next.y - posRef.current.y) > 0.005;

        posRef.current = next;
        setPos(next);

        if (vx < -0.06 && facingRef.current !== 'left') {
          facingRef.current = 'left';
          setFacing('left');
        } else if (vx > 0.06 && facingRef.current !== 'right') {
          facingRef.current = 'right';
          setFacing('right');
        }

        if (actuallyMoved) {
          if (!movingRef.current) {
            movingRef.current = true;
            setIsMoving(true);
          }
          sound.playStep();
        } else if (targetRef.current) {
          // Stop trying to walk past a wall boundary
          targetRef.current = null;
          setMarker(null);
          if (movingRef.current) {
            movingRef.current = false;
            setIsMoving(false);
          }
        }
      } else if (movingRef.current) {
        movingRef.current = false;
        setIsMoving(false);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [clamp, disabled, speed]);

  return { pos, facing, isMoving, marker, setJoystickVector, walkTo, resetPosition };
}
