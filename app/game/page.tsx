'use client';

import dynamic from 'next/dynamic';
import { useGameStore } from '@/store/gameStore';
import { ResourceBar } from '@/components/hud/ResourceBar';
import { CraftPanel } from '@/components/hud/CraftPanel';
import { NodeDetailPanel } from '@/components/panels/NodeDetailPanel';
import { useGameTick } from '@/hooks/useGameTick';
import { useAutoSave } from '@/hooks/useAutoSave';
import { Code2 } from 'lucide-react';

// Dynamic imports for heavy components
const GameGraph = dynamic(
  () => import('@/components/graph/GameGraph').then((m) => ({ default: m.GameGraph })),
  {
    ssr: false,
    loading: () => (
      <div className="flex-1 flex items-center justify-center" style={{ background: 'var(--color-bg)' }}>
        <div className="text-center space-y-4">
          <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin mx-auto" style={{ borderColor: 'var(--color-accent)', borderTopColor: 'transparent' }} />
          <p className="text-sm font-mono" style={{ color: 'var(--color-text-muted)' }}>
            Initializing network...
          </p>
        </div>
      </div>
    ),
  }
);

const EditorPanel = dynamic(
  () => import('@/components/editor/EditorPanel').then((m) => ({ default: m.EditorPanel })),
  { ssr: false }
);

export default function GamePage() {
  useGameTick(1000);
  useAutoSave(30000);

  const setEditorOpen = useGameStore((s) => s.setEditorOpen);
  const editorOpen = useGameStore((s) => s.editorOpen);
  const codeTerminalUnlocked = useGameStore((s) => s.codeTerminalUnlocked);

  return (
    <div className="relative flex flex-col h-full w-full overflow-hidden" style={{ background: 'var(--color-bg)' }}>
      {/* Top HUD */}
      <div className="relative flex items-center justify-between px-4 py-3 flex-shrink-0" style={{ zIndex: 10 }}>
        <ResourceBar />
        <div className="flex items-center gap-2">
          <CraftPanel />
          {/* Code Terminal toggle */}
          <button
            onClick={() => setEditorOpen(!editorOpen)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl glass-panel transition-all duration-150 hover:opacity-90"
            style={{
              minWidth: 44,
              minHeight: 44,
              border: editorOpen ? '1px solid var(--color-accent)' : '1px solid var(--color-border)',
            }}
          >
            <Code2 size={16} style={{ color: editorOpen ? 'var(--color-accent)' : codeTerminalUnlocked ? 'var(--color-text)' : 'var(--color-text-muted)' }} />
            <span className="text-xs font-mono font-bold" style={{ color: editorOpen ? 'var(--color-accent)' : 'var(--color-text)' }}>
              Terminal
            </span>
          </button>
        </div>
      </div>

      {/* Main content area */}
      <div className="relative flex-1 min-h-0">
        {/* Graph */}
        <div className="absolute inset-0">
          <GameGraph />
        </div>

        {/* Node detail panel */}
        <NodeDetailPanel />

        {/* Editor panel (slides up from bottom) */}
        <EditorPanel />
      </div>

      {/* Bottom status bar */}
      <div
        className="flex items-center justify-between px-4 py-1.5 flex-shrink-0 border-t"
        style={{ borderColor: 'var(--color-border)', background: 'var(--color-surface)' }}
      >
        <span className="text-[10px] font-mono" style={{ color: 'var(--color-text-muted)' }}>
          Click a node to interact • Unlock resource nodes to harvest automatically
        </span>
        <span className="text-[10px] font-mono" style={{ color: 'var(--color-text-muted)' }}>
          NetCrawl v0.1.0
        </span>
      </div>
    </div>
  );
}
