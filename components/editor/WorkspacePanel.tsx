'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Code2,
  X,
  Plus,
  Trash2,
  FolderPlus,
  FilePlus,
  ChevronRight,
  GitCommit,
  Clock,
  ChevronDown,
  File,
  Folder,
  FolderOpen,
} from 'lucide-react';
import { useGameStore } from '@/store/gameStore';
import type { WorkspaceRevision } from '@/store/gameStore';
import dynamic from 'next/dynamic';

const CodeEditor = dynamic(
  () => import('./CodeEditor').then((m) => ({ default: m.CodeEditor })),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center h-full rounded-lg" style={{ background: 'var(--color-surface)' }}>
        <span className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>Loading editor...</span>
      </div>
    ),
  }
);

// ──────────────────────────────────────────────
// File tree helpers
// ──────────────────────────────────────────────

interface TreeNode {
  name: string;
  path: string;
  isDir: boolean;
  children: TreeNode[];
}

function buildTree(files: Record<string, string>): TreeNode[] {
  const root: TreeNode[] = [];
  const dirMap: Record<string, TreeNode> = {};

  // Sort so folders appear before files
  const sortedPaths = Object.keys(files).sort((a, b) => {
    const aDepth = a.split('/').length;
    const bDepth = b.split('/').length;
    if (aDepth !== bDepth) return aDepth - bDepth;
    return a.localeCompare(b);
  });

  for (const filePath of sortedPaths) {
    const parts = filePath.split('/');
    let currentPath = '';
    let currentLevel = root;

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      currentPath = currentPath ? `${currentPath}/${part}` : part;
      const isLast = i === parts.length - 1;

      if (isLast) {
        // File
        currentLevel.push({ name: part, path: filePath, isDir: false, children: [] });
      } else {
        // Directory
        if (!dirMap[currentPath]) {
          const dirNode: TreeNode = { name: part, path: currentPath, isDir: true, children: [] };
          dirMap[currentPath] = dirNode;
          currentLevel.push(dirNode);
        }
        currentLevel = dirMap[currentPath].children;
      }
    }
  }

  return root;
}

// ──────────────────────────────────────────────
// File tree component
// ──────────────────────────────────────────────

function FileTreeNode({
  node,
  selectedPath,
  onSelect,
  onDelete,
  depth = 0,
}: {
  node: TreeNode;
  selectedPath: string | null;
  onSelect: (path: string) => void;
  onDelete: (path: string) => void;
  depth?: number;
}) {
  const [expanded, setExpanded] = useState(true);

  if (node.isDir) {
    return (
      <div>
        <button
          onClick={() => setExpanded((v) => !v)}
          className="w-full flex items-center gap-1.5 px-2 py-1 rounded transition-colors hover:bg-white/05 text-left"
          style={{ paddingLeft: `${8 + depth * 12}px`, minHeight: 28 }}
        >
          {expanded ? (
            <FolderOpen size={12} style={{ color: 'var(--color-energy)', flexShrink: 0 }} />
          ) : (
            <Folder size={12} style={{ color: 'var(--color-energy)', flexShrink: 0 }} />
          )}
          <span className="text-[11px] font-mono truncate flex-1" style={{ color: 'var(--color-text-muted)' }}>
            {node.name}
          </span>
          <ChevronDown
            size={10}
            style={{
              color: 'var(--color-text-muted)',
              transform: expanded ? 'rotate(0deg)' : 'rotate(-90deg)',
              transition: 'transform 0.15s',
            }}
          />
        </button>
        {expanded && node.children.map((child) => (
          <FileTreeNode
            key={child.path}
            node={child}
            selectedPath={selectedPath}
            onSelect={onSelect}
            onDelete={onDelete}
            depth={depth + 1}
          />
        ))}
      </div>
    );
  }

  const isSelected = selectedPath === node.path;
  return (
    <div
      className="group flex items-center rounded transition-colors"
      style={{
        background: isSelected ? 'rgba(255,255,255,0.09)' : 'transparent',
        paddingLeft: `${8 + depth * 12}px`,
      }}
    >
      <button
        onClick={() => onSelect(node.path)}
        className="flex items-center gap-1.5 flex-1 py-1 text-left overflow-hidden"
        style={{ minHeight: 28 }}
      >
        <File size={12} style={{ color: 'var(--color-accent)', flexShrink: 0 }} />
        <span
          className="text-[11px] font-mono truncate"
          style={{ color: isSelected ? 'var(--color-text)' : 'var(--color-text-muted)' }}
        >
          {node.name}
        </span>
      </button>
      <button
        onClick={(e) => { e.stopPropagation(); onDelete(node.path); }}
        className="p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity mr-1"
        style={{ minWidth: 20, minHeight: 20, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <Trash2 size={10} style={{ color: 'var(--color-danger)' }} />
      </button>
    </div>
  );
}

// ──────────────────────────────────────────────
// Tab bar
// ──────────────────────────────────────────────

function TabBar({
  openTabs,
  activeTab,
  onSelect,
  onClose,
}: {
  openTabs: string[];
  activeTab: string | null;
  onSelect: (path: string) => void;
  onClose: (path: string) => void;
}) {
  if (openTabs.length === 0) return null;

  return (
    <div
      className="flex items-center overflow-x-auto border-b"
      style={{ borderColor: 'var(--color-border)', minHeight: 36 }}
    >
      {openTabs.map((tab) => {
        const name = tab.split('/').pop() ?? tab;
        const isActive = tab === activeTab;
        return (
          <div
            key={tab}
            className="flex items-center gap-1.5 px-3 py-1.5 border-r cursor-pointer flex-shrink-0 group"
            style={{
              borderColor: 'var(--color-border)',
              background: isActive ? 'rgba(255,255,255,0.07)' : 'transparent',
              borderBottom: isActive ? '2px solid var(--color-accent)' : '2px solid transparent',
              minHeight: 36,
            }}
            onClick={() => onSelect(tab)}
          >
            <span
              className="text-[11px] font-mono"
              style={{ color: isActive ? 'var(--color-text)' : 'var(--color-text-muted)' }}
            >
              {name}
            </span>
            <button
              onClick={(e) => { e.stopPropagation(); onClose(tab); }}
              className="opacity-0 group-hover:opacity-100 transition-opacity rounded p-0.5 hover:bg-white/10"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <X size={10} style={{ color: 'var(--color-text-muted)' }} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

// ──────────────────────────────────────────────
// Revision history panel
// ──────────────────────────────────────────────

function RevisionPanel({
  revisions,
  onRestore,
}: {
  revisions: WorkspaceRevision[];
  onRestore: (id: number) => void;
}) {
  const [open, setOpen] = useState(false);

  if (revisions.length === 0) return null;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] font-mono transition-colors hover:bg-white/10"
        style={{ color: 'var(--color-text-muted)', minHeight: 28 }}
      >
        <Clock size={12} />
        Revisions
        <ChevronDown size={10} style={{ transform: open ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.15s' }} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.12 }}
            className="absolute top-full right-0 mt-1 w-52 rounded-xl p-2 z-50"
            style={{ background: 'rgba(12,16,28,0.98)', border: '1px solid var(--color-border)', boxShadow: '0 8px 24px rgba(0,0,0,0.4)' }}
          >
            {[...revisions].reverse().map((rev) => (
              <button
                key={rev.id}
                onClick={() => { onRestore(rev.id); setOpen(false); }}
                className="w-full flex items-start gap-2 px-2 py-2 rounded-lg text-left transition-colors hover:bg-white/08"
              >
                <GitCommit size={12} style={{ color: 'var(--color-accent)', marginTop: 2, flexShrink: 0 }} />
                <div className="min-w-0">
                  <p className="text-[11px] font-mono font-bold" style={{ color: 'var(--color-text)' }}>
                    Revision #{rev.id}
                  </p>
                  <p className="text-[10px] font-mono truncate" style={{ color: 'var(--color-text-muted)' }}>
                    {rev.classes.length > 0 ? rev.classes.join(', ') : 'No classes'}
                  </p>
                </div>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ──────────────────────────────────────────────
// Main workspace panel
// ──────────────────────────────────────────────

export function WorkspacePanel() {
  const editorOpen = useGameStore((s) => s.editorOpen);
  const setEditorOpen = useGameStore((s) => s.setEditorOpen);
  const workspace = useGameStore((s) => s.workspace);
  const setWorkspaceFile = useGameStore((s) => s.setWorkspaceFile);
  const deleteWorkspaceFile = useGameStore((s) => s.deleteWorkspaceFile);
  const publishWorkspace = useGameStore((s) => s.publishWorkspace);
  const restoreRevision = useGameStore((s) => s.restoreRevision);

  const [openTabs, setOpenTabs] = useState<string[]>(() => {
    const keys = Object.keys(workspace.files);
    return keys.length > 0 ? [keys[0]] : [];
  });
  const [activeTab, setActiveTab] = useState<string | null>(() => {
    const keys = Object.keys(workspace.files);
    return keys.length > 0 ? keys[0] : null;
  });
  const [publishedMsg, setPublishedMsg] = useState<string | null>(null);

  const openFile = useCallback((path: string) => {
    setOpenTabs((tabs) => (tabs.includes(path) ? tabs : [...tabs, path]));
    setActiveTab(path);
  }, []);

  const closeTab = useCallback((path: string) => {
    setOpenTabs((tabs) => {
      const next = tabs.filter((t) => t !== path);
      if (activeTab === path) {
        setActiveTab(next.length > 0 ? next[next.length - 1] : null);
      }
      return next;
    });
  }, [activeTab]);

  const handleDelete = useCallback((path: string) => {
    deleteWorkspaceFile(path);
    closeTab(path);
  }, [deleteWorkspaceFile, closeTab]);

  const handleNewFile = useCallback(() => {
    const name = prompt('New file name (e.g. worker.js):');
    if (!name) return;
    const path = name.trim();
    setWorkspaceFile(path, `// ${path}\n`);
    openFile(path);
  }, [setWorkspaceFile, openFile]);

  const handleNewFolder = useCallback(() => {
    const name = prompt('New folder name:');
    if (!name) return;
    const folderName = name.trim().replace(/\/$/, '');
    const placeholderPath = `${folderName}/.gitkeep`;
    setWorkspaceFile(placeholderPath, '');
    // Don't open the placeholder file
  }, [setWorkspaceFile]);

  const handlePublish = useCallback(() => {
    const rev = publishWorkspace();
    const msg = `Revision #${rev.id} — ${rev.classes.length} class${rev.classes.length !== 1 ? 'es' : ''} discovered: ${rev.classes.join(', ') || 'none'}`;
    setPublishedMsg(msg);
    setTimeout(() => setPublishedMsg(null), 4000);
  }, [publishWorkspace]);

  const treeNodes = buildTree(workspace.files);

  if (!editorOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 22, stiffness: 260 }}
        className="absolute bottom-0 left-0 right-0 h-[65vh] glass-panel rounded-t-2xl flex flex-col overflow-hidden"
        style={{ zIndex: 30 }}
      >
        {/* Top toolbar */}
        <div
          className="flex items-center justify-between px-4 py-2 border-b flex-shrink-0"
          style={{ borderColor: 'var(--color-border)' }}
        >
          <div className="flex items-center gap-2">
            <Code2 size={14} style={{ color: 'var(--color-accent)' }} />
            <span className="text-xs font-mono font-bold" style={{ color: 'var(--color-text)' }}>
              Worker Workspace
            </span>
            {activeTab && (
              <span className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>
                — {activeTab}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <RevisionPanel revisions={workspace.publishedRevisions} onRestore={restoreRevision} />
            <motion.button
              onClick={handlePublish}
              whileTap={{ scale: 0.96 }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all duration-150 hover:opacity-90"
              style={{
                background: 'var(--color-accent)',
                color: 'var(--color-bg)',
                minHeight: 32,
              }}
            >
              <GitCommit size={13} />
              Publish
            </motion.button>
            <button
              onClick={() => setEditorOpen(false)}
              className="p-1.5 rounded-lg transition-colors hover:bg-white/10"
              style={{ minWidth: 32, minHeight: 32, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <X size={16} style={{ color: 'var(--color-text-muted)' }} />
            </button>
          </div>
        </div>

        {/* Published notification */}
        <AnimatePresence>
          {publishedMsg && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-2 px-4 py-2 border-b flex-shrink-0"
              style={{ background: 'rgba(100,200,100,0.12)', borderColor: 'rgba(100,200,100,0.3)' }}
            >
              <GitCommit size={13} style={{ color: '#6dc96d', flexShrink: 0 }} />
              <span className="text-[11px] font-mono" style={{ color: '#6dc96d' }}>
                {publishedMsg}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main area */}
        <div className="flex flex-1 min-h-0">
          {/* File tree sidebar */}
          <div
            className="w-48 flex-shrink-0 border-r flex flex-col"
            style={{ borderColor: 'var(--color-border)' }}
          >
            {/* Sidebar header */}
            <div
              className="flex items-center justify-between px-3 py-2 border-b"
              style={{ borderColor: 'var(--color-border)' }}
            >
              <span className="text-[10px] font-mono uppercase tracking-widest" style={{ color: 'var(--color-text-muted)' }}>
                Explorer
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={handleNewFile}
                  title="New File"
                  className="p-1 rounded transition-colors hover:bg-white/10"
                  style={{ minWidth: 22, minHeight: 22, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <FilePlus size={12} style={{ color: 'var(--color-accent)' }} />
                </button>
                <button
                  onClick={handleNewFolder}
                  title="New Folder"
                  className="p-1 rounded transition-colors hover:bg-white/10"
                  style={{ minWidth: 22, minHeight: 22, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <FolderPlus size={12} style={{ color: 'var(--color-accent)' }} />
                </button>
              </div>
            </div>

            {/* Tree */}
            <div className="flex-1 overflow-y-auto py-1">
              {treeNodes.length === 0 && (
                <p className="text-[10px] font-mono text-center p-3" style={{ color: 'var(--color-text-muted)' }}>
                  No files.
                  <br />Click + to create one.
                </p>
              )}
              {treeNodes.map((node) => (
                <FileTreeNode
                  key={node.path}
                  node={node}
                  selectedPath={activeTab}
                  onSelect={openFile}
                  onDelete={handleDelete}
                />
              ))}
            </div>

            {/* Discovered classes from latest revision */}
            {workspace.publishedRevisions.length > 0 && (() => {
              const latest = workspace.publishedRevisions[workspace.publishedRevisions.length - 1];
              if (latest.classes.length === 0) return null;
              return (
                <div
                  className="border-t p-2"
                  style={{ borderColor: 'var(--color-border)' }}
                >
                  <p className="text-[9px] font-mono uppercase tracking-widest mb-1" style={{ color: 'var(--color-text-muted)' }}>
                    Classes (rev #{latest.id})
                  </p>
                  {latest.classes.map((cls) => (
                    <div key={cls} className="flex items-center gap-1 py-0.5">
                      <ChevronRight size={9} style={{ color: 'var(--color-accent)' }} />
                      <span className="text-[10px] font-mono" style={{ color: 'var(--color-accent)' }}>
                        {cls}
                      </span>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>

          {/* Editor area */}
          <div className="flex-1 flex flex-col min-w-0">
            {/* Tab bar */}
            <TabBar
              openTabs={openTabs}
              activeTab={activeTab}
              onSelect={setActiveTab}
              onClose={closeTab}
            />

            {/* Editor */}
            <div className="flex-1 min-h-0">
              {activeTab && workspace.files[activeTab] !== undefined ? (
                <CodeEditor
                  value={workspace.files[activeTab]}
                  onChange={(v) => setWorkspaceFile(activeTab, v)}
                  height="100%"
                />
              ) : (
                <div
                  className="h-full flex items-center justify-center"
                  style={{ background: 'var(--color-surface)' }}
                >
                  <div className="text-center space-y-2">
                    <Code2 size={32} style={{ color: 'var(--color-text-muted)', margin: '0 auto' }} />
                    <p className="text-sm font-mono" style={{ color: 'var(--color-text-muted)' }}>
                      Open a file to start editing
                    </p>
                    <p className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>
                      Use the file tree on the left
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Status bar */}
        <div
          className="flex items-center gap-4 px-4 py-1 border-t flex-shrink-0"
          style={{ borderColor: 'var(--color-border)', background: 'rgba(0,0,0,0.3)' }}
        >
          <span className="text-[10px] font-mono" style={{ color: 'var(--color-text-muted)' }}>
            {Object.keys(workspace.files).length} file{Object.keys(workspace.files).length !== 1 ? 's' : ''}
          </span>
          <span className="text-[10px] font-mono" style={{ color: 'var(--color-text-muted)' }}>
            {workspace.publishedRevisions.length} revision{workspace.publishedRevisions.length !== 1 ? 's' : ''}
          </span>
          {activeTab && (
            <span className="text-[10px] font-mono ml-auto" style={{ color: 'var(--color-accent)' }}>
              {activeTab}
            </span>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

// Export for deploy UI: get discovered classes from latest revision
export function useDiscoveredClasses(): string[] {
  const revisions = useGameStore((s) => s.workspace.publishedRevisions);
  if (revisions.length === 0) return [];
  return revisions[revisions.length - 1].classes;
}

// Legacy export for components that import EditorPanel
export { WorkspacePanel as EditorPanel };
