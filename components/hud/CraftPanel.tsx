'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Hammer, Shield, ChevronUp, ChevronDown, Zap, Mountain, X, CheckCircle2 } from 'lucide-react';
import { useGameStore } from '@/store/gameStore';

interface CraftRecipe {
  id: string;
  name: string;
  description: string;
  cost: { resource: string; amount: number; icon: React.ElementType; color: string }[];
  onCraft: () => void;
  canCraft: boolean;
  quantity: number;
}

interface CraftDialogProps {
  recipe: CraftRecipe;
  onClose: () => void;
  onConfirm: () => void;
}

function CraftDialog({ recipe, onClose, onConfirm }: CraftDialogProps) {
  const [confirmed, setConfirmed] = useState(false);

  function handleConfirm() {
    setConfirmed(true);
    setTimeout(() => {
      onConfirm();
      onClose();
    }, 220);
  }

  return (
    <AnimatePresence>
      <motion.div
        key="craft-dialog-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.15 }}
        className="fixed inset-0 flex items-center justify-center"
        style={{ zIndex: 100, background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)' }}
        onClick={onClose}
      >
        <motion.div
          key="craft-dialog"
          initial={{ opacity: 0, scale: 0.92, y: 16 }}
          animate={confirmed ? { opacity: 0, scale: 1.04, y: -8 } : { opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 16 }}
          transition={{ duration: confirmed ? 0.18 : 0.2, ease: 'easeOut' }}
          className="rounded-2xl p-6 w-80 relative"
          style={{
            background: 'rgba(12, 16, 28, 0.97)',
            border: '1px solid var(--color-accent)',
            boxShadow: '0 0 32px rgba(100,200,255,0.12)',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-3 right-3 p-1 rounded-lg transition-colors hover:bg-white/10"
            style={{ minWidth: 28, minHeight: 28, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <X size={14} style={{ color: 'var(--color-text-muted)' }} />
          </button>

          {/* Item header */}
          <div className="flex items-center gap-3 mb-4">
            <Shield size={28} style={{ color: 'hsl(200, 80%, 60%)' }} />
            <div>
              <h2 className="text-sm font-mono font-bold" style={{ color: 'var(--color-text)' }}>
                {recipe.name}
              </h2>
              <p className="text-[11px] font-mono" style={{ color: 'var(--color-text-muted)' }}>
                {recipe.description}
              </p>
            </div>
          </div>

          {/* Cost breakdown */}
          <div
            className="rounded-xl p-3 mb-4 space-y-2"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--color-border)' }}
          >
            <p className="text-[10px] font-mono uppercase tracking-widest mb-2" style={{ color: 'var(--color-text-muted)' }}>
              Resource Cost
            </p>
            {recipe.cost.map((c) => {
              const Icon = c.icon;
              return (
                <div key={c.resource} className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>
                    <Icon size={13} style={{ color: c.color }} />
                    {c.resource.charAt(0).toUpperCase() + c.resource.slice(1)}
                  </span>
                  <span className="text-xs font-mono font-bold" style={{ color: recipe.canCraft ? c.color : 'var(--color-danger)' }}>
                    {c.amount}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Confirm / Cancel */}
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl text-xs font-mono font-bold transition-all duration-150 hover:opacity-90"
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid var(--color-border)',
                color: 'var(--color-text-muted)',
                minHeight: 40,
              }}
            >
              Cancel
            </button>
            <motion.button
              onClick={handleConfirm}
              disabled={!recipe.canCraft}
              whileTap={{ scale: 0.96 }}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-mono font-bold transition-all duration-150"
              style={{
                background: recipe.canCraft ? 'var(--color-accent)' : 'rgba(255,255,255,0.06)',
                border: recipe.canCraft ? '1px solid var(--color-accent)' : '1px solid var(--color-border)',
                color: recipe.canCraft ? 'var(--color-bg)' : 'var(--color-text-muted)',
                cursor: recipe.canCraft ? 'pointer' : 'not-allowed',
                minHeight: 40,
              }}
            >
              <CheckCircle2 size={13} />
              Confirm
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export function CraftPanel() {
  const [open, setOpen] = useState(false);
  const [craftingRecipeId, setCraftingRecipeId] = useState<string | null>(null);
  const resources = useGameStore((s) => s.resources);
  const shields = useGameStore((s) => s.shields);
  const craftShield = useGameStore((s) => s.craftShield);

  const canCraftShield = resources.energy >= 50 && resources.ore >= 30;

  const recipes: CraftRecipe[] = [
    {
      id: 'shield',
      name: 'Shield',
      description: 'Cures infected nodes',
      cost: [
        { resource: 'energy', amount: 50, icon: Zap, color: 'var(--color-energy)' },
        { resource: 'ore', amount: 30, icon: Mountain, color: 'var(--color-ore)' },
      ],
      onCraft: craftShield,
      canCraft: canCraftShield,
      quantity: shields,
    },
  ];

  const activeRecipe = craftingRecipeId ? recipes.find((r) => r.id === craftingRecipeId) : null;

  return (
    <>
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

              {recipes.map((recipe) => (
                <div
                  key={recipe.id}
                  className="flex items-center justify-between p-3 rounded-lg mb-2"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--color-border)' }}
                >
                  <div className="flex items-center gap-2">
                    <Shield size={18} style={{ color: 'hsl(200, 80%, 60%)' }} />
                    <div>
                      <p className="text-xs font-mono font-bold" style={{ color: 'var(--color-text)' }}>
                        {recipe.name}
                      </p>
                      <p className="text-[10px] font-mono" style={{ color: 'var(--color-text-muted)' }}>
                        {recipe.description}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        {recipe.cost.map((c) => {
                          const Icon = c.icon;
                          const resVal = resources[c.resource as keyof typeof resources] ?? 0;
                          return (
                            <span
                              key={c.resource}
                              className="flex items-center gap-1 text-[10px] font-mono"
                              style={{ color: resVal >= c.amount ? c.color : 'var(--color-danger)' }}
                            >
                              <Icon size={10} /> {c.amount}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-[10px] font-mono" style={{ color: 'var(--color-text-muted)' }}>
                      ×{recipe.quantity}
                    </span>
                    <button
                      onClick={() => setCraftingRecipeId(recipe.id)}
                      className="px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all duration-150"
                      style={{
                        background: recipe.canCraft ? 'var(--color-accent)' : 'var(--color-surface-2)',
                        color: recipe.canCraft ? 'var(--color-bg)' : 'var(--color-text-muted)',
                        cursor: 'pointer',
                        minWidth: 44,
                        minHeight: 32,
                      }}
                    >
                      Craft
                    </button>
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Craft confirmation dialog */}
      {activeRecipe && (
        <CraftDialog
          recipe={activeRecipe}
          onClose={() => setCraftingRecipeId(null)}
          onConfirm={() => activeRecipe.onCraft()}
        />
      )}
    </>
  );
}
