import { useEffect, useRef } from 'react';
import { useGameStore } from '@/store/gameStore';

export function useGameTick(intervalMs = 1000) {
  const gameTick = useGameStore((s) => s.gameTick);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      gameTick();
    }, intervalMs);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [gameTick, intervalMs]);
}
