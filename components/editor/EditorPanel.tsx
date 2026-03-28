'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Code2, X, Play, Plus, Trash2, ChevronRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useGameStore } from '@/store/gameStore';
import type { Worker } from '@/lib/gameTypes';
import dynamic from 'next/dynamic';

const CodeEditor = dynamic(
  () => import('./CodeEditor').then((m) => ({ default: m.CodeEditor })),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center h-48 rounded-lg" style={{ background: 'var(--color-surface)' }}>
        <span className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>Loading editor...</span>
      </div>
    ),
  }
);

const DEFAULT_SCRIPT = `// Worker Script
// Available API: __worker.move(id), __worker.harvest(), __worker.deposit()
// __worker.scan(), __worker.findPath(from, to), __worker.log(msg)

__worker.log("Worker started!");
const nodes = __worker.scan();
__worker.log("Found " + nodes.length + " nodes");
`;

export function EditorPanel() {
  const editorOpen = useGameStore((s) => s.editorOpen);
  const setEditorOpen = useGameStore((s) => s.setEditorOpen);
  const workers = useGameStore((s) => s.workers);
  const addWorker = useGameStore((s) => s.addWorker);
  const removeWorker = useGameStore((s) => s.removeWorker);
  const nodes = useGameStore((s) => s.nodes);
  const edges = useGameStore((s) => s.edges);
  const resources = useGameStore((s) => s.resources);

  const [selectedWorkerId, setSelectedWorkerId] = useState<string | null>(null);
  const [scripts, setScripts] = useState<Record<string, string>>({});
  const [runResults, setRunResults] = useState<Record<string, { logs: string[]; error?: string }>>({});
  const [running, setRunning] = useState<Record<string, boolean>>({});

  const selectedWorker = workers.find((w) => w.id === selectedWorkerId);
  const currentScript = selectedWorkerId ? (scripts[selectedWorkerId] ?? selectedWorker?.script ?? DEFAULT_SCRIPT) : DEFAULT_SCRIPT;

  const createWorker = useCallback(() => {
    const id = `worker-${Date.now()}`;
    const worker: Worker = {
      id,
      name: `Worker ${workers.length + 1}`,
      currentNodeId: 'hub',
      targetNodeId: null,
      path: [],
      pathProgress: 0,
      script: DEFAULT_SCRIPT,
      status: 'idle',
      logs: [],
      carrying: {},
    };
    addWorker(worker);
    setSelectedWorkerId(id);
    setScripts((s) => ({ ...s, [id]: DEFAULT_SCRIPT }));
  }, [workers.length, addWorker]);

  const runScript = useCallback(
    async (worker: Worker) => {
      if (!worker) return;
      setRunning((r) => ({ ...r, [worker.id]: true }));

      try {
        const { runWorkerScript } = await import('@/lib/sandbox');
        const result = await runWorkerScript(scripts[worker.id] ?? worker.script, {
          worker,
          nodes,
          edges,
          resources,
          onMove: () => {},
          onHarvest: () => {},
          onDeposit: () => {},
          onLog: (wid, msg) => {
            setRunResults((r) => ({
              ...r,
              [wid]: { ...r[wid], logs: [...(r[wid]?.logs ?? []), msg] },
            }));
          },
          onRepair: () => {},
        });
        setRunResults((r) => ({ ...r, [worker.id]: result }));
      } catch (err) {
        setRunResults((r) => ({
          ...r,
          [worker.id]: {
            logs: [],
            error: err instanceof Error ? err.message : 'Unknown error',
          },
        }));
      } finally {
        setRunning((r) => ({ ...r, [worker.id]: false }));
      }
    },
    [scripts, nodes, edges, resources]
  );

  if (!editorOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 22, stiffness: 260 }}
        className="absolute bottom-0 left-0 right-0 h-[60vh] glass-panel rounded-t-2xl flex overflow-hidden"
        style={{ zIndex: 30 }}
      >
        {/* Sidebar: Worker list */}
        <div
          className="w-48 flex-shrink-0 border-r flex flex-col"
          style={{ borderColor: 'var(--color-border)' }}
        >
          <div className="flex items-center justify-between p-3 border-b" style={{ borderColor: 'var(--color-border)' }}>
            <div className="flex items-center gap-2">
              <Code2 size={14} style={{ color: 'var(--color-accent)' }} />
              <span className="text-xs font-mono font-bold" style={{ color: 'var(--color-text)' }}>
                Workers
              </span>
            </div>
            <button
              onClick={createWorker}
              className="p-1 rounded transition-colors hover:bg-white/10"
              style={{ minWidth: 32, minHeight: 32, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <Plus size={14} style={{ color: 'var(--color-accent)' }} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {workers.length === 0 && (
              <p className="text-[10px] font-mono text-center p-3" style={{ color: 'var(--color-text-muted)' }}>
                No workers yet.
                <br />Click + to create one.
              </p>
            )}
            {workers.map((w) => (
              <button
                key={w.id}
                onClick={() => setSelectedWorkerId(w.id)}
                className="w-full flex items-center gap-2 px-2 py-2 rounded-lg transition-all duration-150 text-left"
                style={{
                  background: selectedWorkerId === w.id ? 'rgba(255,255,255,0.08)' : 'transparent',
                  border: selectedWorkerId === w.id ? '1px solid var(--color-accent)' : '1px solid transparent',
                  minHeight: 44,
                }}
              >
                <div
                  className="w-2 h-2 rounded-full flex-shrink-0"
                  style={{
                    background:
                      w.status === 'working'
                        ? 'var(--color-accent)'
                        : w.status === 'moving'
                        ? 'var(--color-energy)'
                        : w.status === 'error'
                        ? 'var(--color-danger)'
                        : 'var(--color-text-muted)',
                  }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-mono font-bold truncate" style={{ color: 'var(--color-text)' }}>
                    {w.name}
                  </p>
                  <p className="text-[9px] font-mono truncate" style={{ color: 'var(--color-text-muted)' }}>
                    {w.currentNodeId}
                  </p>
                </div>
                <ChevronRight size={12} style={{ color: 'var(--color-text-muted)' }} />
              </button>
            ))}
          </div>
        </div>

        {/* Main editor area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Toolbar */}
          <div className="flex items-center justify-between px-4 py-2 border-b" style={{ borderColor: 'var(--color-border)' }}>
            <div className="flex items-center gap-2">
              {selectedWorker ? (
                <>
                  <span className="text-xs font-mono font-bold" style={{ color: 'var(--color-text)' }}>
                    {selectedWorker.name}
                  </span>
                  <span className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>
                    — {selectedWorker.currentNodeId}
                  </span>
                </>
              ) : (
                <span className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>
                  Select or create a worker
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {selectedWorker && (
                <>
                  <button
                    onClick={() => { removeWorker(selectedWorker.id); setSelectedWorkerId(null); }}
                    className="p-1.5 rounded-lg transition-colors hover:bg-red-500/20"
                    style={{ minWidth: 32, minHeight: 32, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >
                    <Trash2 size={14} style={{ color: 'var(--color-danger)' }} />
                  </button>
                  <button
                    onClick={() => runScript(selectedWorker)}
                    disabled={running[selectedWorker.id]}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg font-mono text-xs font-bold transition-all duration-150 hover:opacity-90"
                    style={{
                      background: 'var(--color-accent)',
                      color: 'var(--color-bg)',
                      minHeight: 32,
                      opacity: running[selectedWorker.id] ? 0.7 : 1,
                    }}
                  >
                    <Play size={12} />
                    {running[selectedWorker.id] ? 'Running...' : 'Run'}
                  </button>
                </>
              )}
              <button
                onClick={() => setEditorOpen(false)}
                className="p-1.5 rounded-lg transition-colors hover:bg-white/10"
                style={{ minWidth: 32, minHeight: 32, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <X size={16} style={{ color: 'var(--color-text-muted)' }} />
              </button>
            </div>
          </div>

          {/* Editor + Logs */}
          <div className="flex flex-1 min-h-0">
            {/* Code editor */}
            <div className="flex-1 min-w-0">
              {selectedWorker ? (
                <CodeEditor
                  value={currentScript}
                  onChange={(v) => setScripts((s) => ({ ...s, [selectedWorker.id]: v }))}
                  height="100%"
                />
              ) : (
                <div className="h-full flex items-center justify-center" style={{ background: 'var(--color-surface)' }}>
                  <div className="text-center space-y-2">
                    <Code2 size={32} style={{ color: 'var(--color-text-muted)', margin: '0 auto' }} />
                    <p className="text-sm font-mono" style={{ color: 'var(--color-text-muted)' }}>
                      Create a worker to start scripting
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Logs panel */}
            {selectedWorker && runResults[selectedWorker.id] && (
              <div
                className="w-56 flex-shrink-0 border-l flex flex-col"
                style={{ borderColor: 'var(--color-border)' }}
              >
                <div className="px-3 py-2 border-b" style={{ borderColor: 'var(--color-border)' }}>
                  <span className="text-[10px] font-mono uppercase tracking-widest" style={{ color: 'var(--color-text-muted)' }}>
                    Output
                  </span>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-1">
                  {runResults[selectedWorker.id].error && (
                    <div className="flex items-start gap-2 px-2 py-1.5 rounded" style={{ background: 'rgba(200,30,30,0.15)' }}>
                      <AlertCircle size={12} style={{ color: 'var(--color-danger)', flexShrink: 0, marginTop: 2 }} />
                      <span className="text-[10px] font-mono break-all" style={{ color: 'var(--color-danger)' }}>
                        {runResults[selectedWorker.id].error}
                      </span>
                    </div>
                  )}
                  {!runResults[selectedWorker.id].error && (
                    <div className="flex items-center gap-2 px-2 py-1">
                      <CheckCircle2 size={12} style={{ color: 'var(--color-accent)' }} />
                      <span className="text-[10px] font-mono" style={{ color: 'var(--color-accent)' }}>
                        Script ran OK
                      </span>
                    </div>
                  )}
                  {runResults[selectedWorker.id].logs.map((log, i) => (
                    <p key={i} className="text-[10px] font-mono px-2 py-0.5 break-all" style={{ color: 'var(--color-text-muted)' }}>
                      › {log}
                    </p>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
