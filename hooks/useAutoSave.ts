import { useEffect } from 'react';
import { useGameStore } from '@/store/gameStore';

export function useAutoSave(intervalMs = 30000) {
  const { nodes, edges, resources, workers, tick, codeTerminalUnlocked, shields } = useGameStore();

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const response = await fetch('/api/save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nodes, edges, resources, workers, tick, codeTerminalUnlocked, shields }),
        });
        if (!response.ok) {
          // Silently fail — state is in localStorage anyway
        }
      } catch {
        // Network error — ignore
      }
    }, intervalMs);

    return () => clearInterval(interval);
  }, [nodes, edges, resources, workers, tick, codeTerminalUnlocked, shields, intervalMs]);
}
