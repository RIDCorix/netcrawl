'use client';

import { useGameStore } from '@/store/gameStore';
import { Zap, Mountain, Database, Shield, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';

function ResourceDisplay({
  icon: Icon,
  value,
  label,
  color,
}: {
  icon: React.ElementType;
  value: number;
  label: string;
  color: string;
}) {
  const prevValue = useRef(value);
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    if (value !== prevValue.current) {
      setFlash(true);
      const t = setTimeout(() => setFlash(false), 300);
      prevValue.current = value;
      return () => clearTimeout(t);
    }
  }, [value]);

  return (
    <div className="flex items-center gap-2 px-4 py-2 rounded-lg" style={{ background: 'rgba(255,255,255,0.04)' }}>
      <Icon size={16} style={{ color }} />
      <div className="flex flex-col">
        <span className="text-[10px] font-mono uppercase tracking-widest" style={{ color: 'var(--color-text-muted)' }}>
          {label}
        </span>
        <AnimatePresence mode="wait">
          <motion.span
            key={value}
            initial={{ y: -4, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 4, opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="text-sm font-mono font-bold tabular-nums"
            style={{ color: flash ? color : 'var(--color-text)' }}
          >
            {Math.floor(value)}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}

export function ResourceBar() {
  const resources = useGameStore((s) => s.resources);
  const shields = useGameStore((s) => s.shields);
  const tick = useGameStore((s) => s.tick);

  return (
    <div
      className="flex items-center gap-2 px-4 py-2 glass-panel rounded-xl"
      style={{ zIndex: 10 }}
    >
      {/* Title */}
      <div className="flex items-center gap-2 mr-4">
        <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: 'var(--color-accent)' }} />
        <span className="text-xs font-mono font-bold tracking-widest uppercase" style={{ color: 'var(--color-accent)' }}>
          NetCrawl
        </span>
      </div>

      <div className="w-px h-6 mx-2" style={{ background: 'var(--color-border)' }} />

      <ResourceDisplay
        icon={Zap}
        value={resources.energy}
        label="Energy"
        color="var(--color-energy)"
      />
      <ResourceDisplay
        icon={Mountain}
        value={resources.ore}
        label="Ore"
        color="var(--color-ore)"
      />
      <ResourceDisplay
        icon={Database}
        value={resources.data}
        label="Data"
        color="var(--color-data)"
      />

      <div className="w-px h-6 mx-2" style={{ background: 'var(--color-border)' }} />

      {/* Shield */}
      <div className="flex items-center gap-2 px-3 py-2 rounded-lg" style={{ background: 'rgba(255,255,255,0.04)' }}>
        <Shield size={16} style={{ color: shields > 0 ? 'hsl(200, 80%, 60%)' : 'var(--color-text-muted)' }} />
        <span className="text-sm font-mono font-bold" style={{ color: shields > 0 ? 'hsl(200, 80%, 60%)' : 'var(--color-text-muted)' }}>
          {shields}
        </span>
      </div>

      <div className="w-px h-6 mx-2" style={{ background: 'var(--color-border)' }} />

      {/* Tick */}
      <div className="flex items-center gap-2 px-3 py-2 rounded-lg" style={{ background: 'rgba(255,255,255,0.04)' }}>
        <Clock size={14} style={{ color: 'var(--color-text-muted)' }} />
        <span className="text-xs font-mono tabular-nums" style={{ color: 'var(--color-text-muted)' }}>
          T:{tick}
        </span>
      </div>
    </div>
  );
}
