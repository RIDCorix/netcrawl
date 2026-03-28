'use client';

import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Zap,
  Mountain,
  Database,
  Lock,
  AlertTriangle,
  Home,
  Wifi,
  Shield,
  MousePointerClick,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react';
import { useGameStore } from '@/store/gameStore';
import type { ResourceNodeData } from '@/lib/gameTypes';

function ResourceCost({ cost }: { cost: Record<string, number> }) {
  const icons: Record<string, React.ElementType> = { energy: Zap, ore: Mountain, data: Database };
  const colors: Record<string, string> = {
    energy: 'var(--color-energy)',
    ore: 'var(--color-ore)',
    data: 'var(--color-data)',
  };
  const resources = useGameStore((s) => s.resources);

  return (
    <div className="flex items-center gap-3 flex-wrap">
      {Object.entries(cost).map(([key, val]) => {
        const Icon = icons[key] ?? Zap;
        const color = colors[key] ?? 'var(--color-text)';
        const resVal = resources[key as keyof typeof resources] ?? 0;
        const canAfford = resVal >= val;
        return (
          <span
            key={key}
            className="flex items-center gap-1 text-sm font-mono"
            style={{ color: canAfford ? color : 'var(--color-danger)' }}
          >
            <Icon size={14} />
            {val}
          </span>
        );
      })}
    </div>
  );
}

export function NodeDetailPanel() {
  const selectedNodeId = useGameStore((s) => s.selectedNodeId);
  const nodes = useGameStore((s) => s.nodes);
  const resources = useGameStore((s) => s.resources);
  const shields = useGameStore((s) => s.shields);
  const setSelectedNode = useGameStore((s) => s.setSelectedNode);
  const unlockNode = useGameStore((s) => s.unlockNode);
  const gatherFromNode = useGameStore((s) => s.gatherFromNode);
  const useShield = useGameStore((s) => s.useShield);
  const assignWorker = useGameStore((s) => s.assignWorker);

  const node = nodes.find((n) => n.id === selectedNodeId);

  function canAffordUnlock(cost?: Record<string, number>) {
    if (!cost) return false;
    return Object.entries(cost).every(
      ([k, v]) => (resources[k as keyof typeof resources] ?? 0) >= v
    );
  }

  const typeIcons: Record<string, React.ElementType> = {
    hub: Home,
    resource: Database,
    relay: Wifi,
    infected: AlertTriangle,
    locked: Lock,
  };

  const typeColors: Record<string, string> = {
    hub: 'var(--color-node-hub)',
    resource: 'var(--color-node-resource)',
    relay: 'var(--color-node-default)',
    infected: 'var(--color-node-infected)',
    locked: 'var(--color-node-locked)',
  };

  return (
    <AnimatePresence>
      {node && (
        <motion.div
          key={node.id}
          initial={{ x: 320, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 320, opacity: 0 }}
          transition={{ type: 'spring', damping: 22, stiffness: 260 }}
          className="absolute right-4 top-20 bottom-4 w-72 rounded-2xl glass-panel overflow-hidden flex flex-col"
          style={{ zIndex: 20 }}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
            <div className="flex items-center gap-2">
              {(() => {
                const Icon = typeIcons[node.type] ?? Database;
                return <Icon size={18} style={{ color: typeColors[node.type] ?? 'var(--color-text)' }} />;
              })()}
              <div>
                <h2 className="text-sm font-mono font-bold" style={{ color: 'var(--color-text)' }}>
                  {node.data.label}
                </h2>
                <p className="text-[10px] font-mono uppercase tracking-widest" style={{ color: typeColors[node.type] ?? 'var(--color-text-muted)' }}>
                  {node.type}
                </p>
              </div>
            </div>
            <button
              onClick={() => setSelectedNode(null)}
              className="p-1.5 rounded-lg transition-colors hover:bg-white/10"
              style={{ minWidth: 44, minHeight: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <X size={16} style={{ color: 'var(--color-text-muted)' }} />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* Node ID */}
            <div className="px-3 py-2 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--color-border)' }}>
              <p className="text-[10px] font-mono uppercase tracking-widest mb-1" style={{ color: 'var(--color-text-muted)' }}>
                Node ID
              </p>
              <p className="text-xs font-mono" style={{ color: 'var(--color-accent)' }}>
                {node.id}
              </p>
            </div>

            {/* Resource Node */}
            {node.type === 'resource' && (() => {
              const rData = node.data as ResourceNodeData;
              const resIcons = { energy: Zap, ore: Mountain, data: Database };
              const resColors = {
                energy: 'var(--color-energy)',
                ore: 'var(--color-ore)',
                data: 'var(--color-data)',
              };
              const ResIcon = resIcons[rData.resource] ?? Zap;
              const resColor = resColors[rData.resource] ?? 'var(--color-text)';

              return (
                <>
                  <div className="flex items-center gap-3 px-3 py-2 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--color-border)' }}>
                    <ResIcon size={20} style={{ color: resColor }} />
                    <div>
                      <p className="text-[10px] font-mono uppercase tracking-widest" style={{ color: 'var(--color-text-muted)' }}>
                        Resource
                      </p>
                      <p className="text-sm font-mono font-bold capitalize" style={{ color: resColor }}>
                        {rData.resource}
                      </p>
                    </div>
                    <div className="ml-auto">
                      <p className="text-[10px] font-mono uppercase tracking-widest text-right" style={{ color: 'var(--color-text-muted)' }}>
                        Rate
                      </p>
                      <p className="text-sm font-mono font-bold" style={{ color: resColor }}>
                        +{rData.rate}/tick
                      </p>
                    </div>
                  </div>

                  {rData.unlocked ? (
                    <div className="space-y-2">
                      <button
                        onClick={() => gatherFromNode(node.id)}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-mono font-bold text-sm transition-all duration-150 hover:opacity-90 active:scale-95"
                        style={{
                          background: `linear-gradient(135deg, ${resColor}33, ${resColor}22)`,
                          border: `1px solid ${resColor}66`,
                          color: resColor,
                          minHeight: 44,
                        }}
                      >
                        <MousePointerClick size={16} />
                        Gather +10
                      </button>

                      <button
                        onClick={() => assignWorker(node.id)}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-mono font-bold text-sm transition-all duration-150 hover:opacity-90 active:scale-95"
                        style={{
                          background: rData.assigned ? 'rgba(150,255,150,0.1)' : 'rgba(255,255,255,0.04)',
                          border: rData.assigned ? '1px solid var(--color-accent)' : '1px solid var(--color-border)',
                          color: rData.assigned ? 'var(--color-accent)' : 'var(--color-text-muted)',
                          minHeight: 44,
                        }}
                      >
                        {rData.assigned ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                        {rData.assigned ? 'Auto-Harvest ON' : 'Auto-Harvest OFF'}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <p className="text-[10px] font-mono uppercase tracking-widest" style={{ color: 'var(--color-text-muted)' }}>
                        Unlock Cost
                      </p>
                      <ResourceCost cost={rData.unlockCost ?? {}} />
                      <button
                        onClick={() => unlockNode(node.id)}
                        disabled={!canAffordUnlock(rData.unlockCost)}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-mono font-bold text-sm transition-all duration-150 hover:opacity-90 active:scale-95"
                        style={{
                          background: canAffordUnlock(rData.unlockCost)
                            ? 'var(--color-accent)'
                            : 'rgba(255,255,255,0.04)',
                          color: canAffordUnlock(rData.unlockCost)
                            ? 'var(--color-bg)'
                            : 'var(--color-text-muted)',
                          cursor: canAffordUnlock(rData.unlockCost) ? 'pointer' : 'not-allowed',
                          minHeight: 44,
                        }}
                      >
                        <Lock size={16} />
                        Unlock Node
                      </button>
                    </div>
                  )}
                </>
              );
            })()}

            {/* Hub Node */}
            {node.type === 'hub' && (
              <div className="px-3 py-2 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--color-border)' }}>
                <p className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>
                  This is your base of operations. Workers spawn and deposit resources here.
                </p>
              </div>
            )}

            {/* Relay Node */}
            {node.type === 'relay' && (
              <>
                {!node.data.unlocked ? (
                  <div className="space-y-2">
                    <p className="text-[10px] font-mono uppercase tracking-widest" style={{ color: 'var(--color-text-muted)' }}>
                      Unlock Cost
                    </p>
                    <ResourceCost cost={node.data.unlockCost ?? {}} />
                    <button
                      onClick={() => unlockNode(node.id)}
                      disabled={!canAffordUnlock(node.data.unlockCost)}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-mono font-bold text-sm transition-all duration-150"
                      style={{
                        background: canAffordUnlock(node.data.unlockCost) ? 'var(--color-accent)' : 'rgba(255,255,255,0.04)',
                        color: canAffordUnlock(node.data.unlockCost) ? 'var(--color-bg)' : 'var(--color-text-muted)',
                        cursor: canAffordUnlock(node.data.unlockCost) ? 'pointer' : 'not-allowed',
                        minHeight: 44,
                      }}
                    >
                      <Lock size={16} />
                      Unlock Relay
                    </button>
                  </div>
                ) : (
                  <div className="px-3 py-2 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--color-border)' }}>
                    <p className="text-xs font-mono" style={{ color: 'var(--color-node-default)' }}>
                      Relay active — boosting network throughput
                    </p>
                  </div>
                )}
              </>
            )}

            {/* Infected Node */}
            {node.type === 'infected' && (
              <div className="space-y-3">
                <div className="px-3 py-3 rounded-lg" style={{ background: 'rgba(200,30,30,0.15)', border: '1px solid var(--color-danger)' }}>
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle size={14} style={{ color: 'var(--color-danger)' }} />
                    <p className="text-xs font-mono font-bold" style={{ color: 'var(--color-danger)' }}>
                      CRITICAL: Node Infected
                    </p>
                  </div>
                  <p className="text-[11px] font-mono" style={{ color: 'var(--color-text-muted)' }}>
                    This node spreads corruption to neighboring nodes. Use a Shield to cure it.
                  </p>
                </div>

                <button
                  onClick={() => useShield(node.id)}
                  disabled={shields <= 0}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-mono font-bold text-sm transition-all duration-150"
                  style={{
                    background: shields > 0 ? 'rgba(30,144,255,0.2)' : 'rgba(255,255,255,0.04)',
                    border: shields > 0 ? '1px solid hsl(200, 80%, 60%)' : '1px solid var(--color-border)',
                    color: shields > 0 ? 'hsl(200, 80%, 60%)' : 'var(--color-text-muted)',
                    cursor: shields > 0 ? 'pointer' : 'not-allowed',
                    minHeight: 44,
                  }}
                >
                  <Shield size={16} />
                  {shields > 0 ? `Apply Shield (${shields} left)` : 'No Shields Available'}
                </button>
              </div>
            )}

            {/* Locked Node */}
            {node.type === 'locked' && (
              <div className="space-y-2">
                <p className="text-[10px] font-mono uppercase tracking-widest" style={{ color: 'var(--color-text-muted)' }}>
                  Unlock Cost
                </p>
                <ResourceCost cost={node.data.unlockCost ?? {}} />
                <button
                  onClick={() => unlockNode(node.id)}
                  disabled={!canAffordUnlock(node.data.unlockCost)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-mono font-bold text-sm transition-all duration-150"
                  style={{
                    background: canAffordUnlock(node.data.unlockCost) ? 'var(--color-accent)' : 'rgba(255,255,255,0.04)',
                    color: canAffordUnlock(node.data.unlockCost) ? 'var(--color-bg)' : 'var(--color-text-muted)',
                    cursor: canAffordUnlock(node.data.unlockCost) ? 'pointer' : 'not-allowed',
                    minHeight: 44,
                  }}
                >
                  <Lock size={16} />
                  Explore Node
                </button>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
