'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Hammer, Shield, ChevronUp, ChevronDown, Zap, Mountain } from 'lucide-react';
import { useGameStore } from '@/store/gameStore';

export function CraftPanel() {
  const [open, setOpen] = useState(false);
  const resources = useGameStore((s) => s.resources);
  const shields = useGameStore((s) => s.shields);
  const craftShield = useGameStore((s) => s.craftShield);

  const canCraftShield = resources.energy >= 50 && resources.ore >= 30;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 px-4 py-2 rounded-xl glass-panel transition-all duration-150 hover:opacity-90"
        style={{
          minWidth: 44,
          minHeight: 44,
          border: open ? '1px solid var(--color-accent)' : '1px solid var(--color-border)',
        }}
      >
        <Hammer size={16} style={{ color: 'var(--color-accent)' }} />
        <span className="text-xs font-mono font-bold" style={{ color: 'var(--color-text)' }}>
          Craft
        </span>
        {open ? (
          <ChevronDown size={14} style={{ color: 'var(--color-text-muted)' }} />
        ) : (
          <ChevronUp size={14} style={{ color: 'var(--color-text-muted)' }} />
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute bottom-full mb-2 right-0 w-64 rounded-xl p-4 glass-panel"
            style={{ zIndex: 50 }}
          >
            <h3 className="text-xs font-mono font-bold uppercase tracking-widest mb-3" style={{ color: 'var(--color-text-muted)' }}>
              Crafting
            </h3>

            {/* Shield Recipe */}
            <div className="flex items-center justify-between p-3 rounded-lg mb-2" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--color-border)' }}>
              <div className="flex items-center gap-2">
                <Shield size={18} style={{ color: 'hsl(200, 80%, 60%)' }} />
                <div>
                  <p className="text-xs font-mono font-bold" style={{ color: 'var(--color-text)' }}>
                    Shield
                  </p>
                  <p className="text-[10px] font-mono" style={{ color: 'var(--color-text-muted)' }}>
                    Cures infected nodes
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="flex items-center gap-1 text-[10px] font-mono" style={{ color: resources.energy >= 50 ? 'var(--color-energy)' : 'var(--color-danger)' }}>
                      <Zap size={10} /> 50
                    </span>
                    <span className="flex items-center gap-1 text-[10px] font-mono" style={{ color: resources.ore >= 30 ? 'var(--color-ore)' : 'var(--color-danger)' }}>
                      <Mountain size={10} /> 30
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="text-[10px] font-mono" style={{ color: 'var(--color-text-muted)' }}>
                  ×{shields}
                </span>
                <button
                  onClick={() => craftShield()}
                  disabled={!canCraftShield}
                  className="px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all duration-150"
                  style={{
                    background: canCraftShield ? 'var(--color-accent)' : 'var(--color-surface-2)',
                    color: canCraftShield ? 'var(--color-bg)' : 'var(--color-text-muted)',
                    cursor: canCraftShield ? 'pointer' : 'not-allowed',
                    minWidth: 44,
                    minHeight: 32,
                  }}
                >
                  Craft
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
