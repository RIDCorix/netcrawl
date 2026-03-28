import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { GameNode, GameEdge, ResourceMap, Worker } from '@/lib/gameTypes';

export interface WorkspaceRevision {
  id: number;
  files: Record<string, string>;
  classes: string[];
  timestamp: number;
}

export interface WorkspaceState {
  files: Record<string, string>;
  publishedRevisions: WorkspaceRevision[];
}

interface GameStore {
  nodes: GameNode[];
  edges: GameEdge[];
  resources: ResourceMap;
  workers: Worker[];
  tick: number;
  codeTerminalUnlocked: boolean;
  shields: number;
  selectedNodeId: string | null;
  editorOpen: boolean;

  // Workspace
  workspace: WorkspaceState;
  setWorkspaceFile: (path: string, content: string) => void;
  deleteWorkspaceFile: (path: string) => void;
  publishWorkspace: () => WorkspaceRevision;
  restoreRevision: (id: number) => void;

  // Actions
  setSelectedNode: (id: string | null) => void;
  setEditorOpen: (open: boolean) => void;
  unlockNode: (nodeId: string) => void;
  gatherFromNode: (nodeId: string) => void;
  craftShield: () => void;
  useShield: (nodeId: string) => void;
  assignWorker: (nodeId: string) => void;
  gameTick: () => void;
  addWorker: (worker: Worker) => void;
  updateWorker: (workerId: string, updates: Partial<Worker>) => void;
  removeWorker: (workerId: string) => void;
  loadState: (state: Partial<GameStore>) => void;
}

const INITIAL_NODES: GameNode[] = [
  {
    id: 'hub',
    type: 'hub',
    position: { x: 300, y: 250 },
    data: { label: 'Hub', type: 'hub', unlocked: true },
  },
  {
    id: 'r1',
    type: 'resource',
    position: { x: 150, y: 100 },
    data: {
      label: 'Energy Node',
      type: 'resource',
      resource: 'energy',
      rate: 5,
      unlocked: false,
      unlockCost: { energy: 20 },
    },
  },
  {
    id: 'r2',
    type: 'resource',
    position: { x: 500, y: 120 },
    data: {
      label: 'Ore Mine',
      type: 'resource',
      resource: 'ore',
      rate: 3,
      unlocked: false,
      unlockCost: { energy: 30 },
    },
  },
  {
    id: 'r3',
    type: 'resource',
    position: { x: 480, y: 380 },
    data: {
      label: 'Data Cache',
      type: 'resource',
      resource: 'data',
      rate: 2,
      unlocked: false,
      unlockCost: { energy: 40, ore: 20 },
    },
  },
  {
    id: 'relay1',
    type: 'relay',
    position: { x: 320, y: 420 },
    data: {
      label: 'Relay Alpha',
      type: 'relay',
      unlocked: false,
      unlockCost: { energy: 50, ore: 30 },
    },
  },
  {
    id: 'locked1',
    type: 'locked',
    position: { x: 650, y: 280 },
    data: {
      label: 'Unknown Node',
      type: 'locked',
      unlocked: false,
      unlockCost: { energy: 100, ore: 50, data: 20 },
    },
  },
  {
    id: 'infected1',
    type: 'infected',
    position: { x: 100, y: 350 },
    data: {
      label: 'Infected Node',
      type: 'infected',
      infected: true,
      infectionLevel: 1,
      unlocked: false,
    },
  },
];

const INITIAL_EDGES: GameEdge[] = [
  { id: 'e1', source: 'hub', target: 'r1' },
  { id: 'e2', source: 'hub', target: 'r2' },
  { id: 'e3', source: 'hub', target: 'r3' },
  { id: 'e4', source: 'hub', target: 'relay1' },
  { id: 'e5', source: 'relay1', target: 'locked1' },
  { id: 'e6', source: 'hub', target: 'infected1' },
];

const INITIAL_WORKSPACE: WorkspaceState = {
  files: {
    'main.js': `// Worker Behavior
// Available API: __worker.move(id), __worker.harvest(), __worker.deposit()
// __worker.scan(), __worker.findPath(from, to), __worker.log(msg)

export class HarvesterBehavior {
  run() {
    __worker.log("Harvester started!");
    const nodes = __worker.scan();
    __worker.log("Found " + nodes.length + " nodes");
  }
}
`,
  },
  publishedRevisions: [],
};

function canAfford(resources: ResourceMap, cost: Partial<ResourceMap>): boolean {
  return (
    (resources.energy >= (cost.energy ?? 0)) &&
    (resources.ore >= (cost.ore ?? 0)) &&
    (resources.data >= (cost.data ?? 0))
  );
}

function deductCost(resources: ResourceMap, cost: Partial<ResourceMap>): ResourceMap {
  return {
    energy: resources.energy - (cost.energy ?? 0),
    ore: resources.ore - (cost.ore ?? 0),
    data: resources.data - (cost.data ?? 0),
  };
}

function discoverClasses(files: Record<string, string>): string[] {
  const classPattern = /(?:export\s+)?class\s+(\w+)/g;
  const classes: string[] = [];
  for (const content of Object.values(files)) {
    let match;
    classPattern.lastIndex = 0;
    while ((match = classPattern.exec(content)) !== null) {
      if (!classes.includes(match[1])) {
        classes.push(match[1]);
      }
    }
  }
  return classes;
}

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      nodes: INITIAL_NODES,
      edges: INITIAL_EDGES,
      resources: { energy: 50, ore: 0, data: 0 },
      workers: [],
      tick: 0,
      codeTerminalUnlocked: false,
      shields: 0,
      selectedNodeId: null,
      editorOpen: false,
      workspace: INITIAL_WORKSPACE,

      setWorkspaceFile: (path, content) =>
        set((state) => ({
          workspace: {
            ...state.workspace,
            files: { ...state.workspace.files, [path]: content },
          },
        })),

      deleteWorkspaceFile: (path) =>
        set((state) => {
          const files = { ...state.workspace.files };
          delete files[path];
          return { workspace: { ...state.workspace, files } };
        }),

      publishWorkspace: () => {
        const { workspace } = get();
        const classes = discoverClasses(workspace.files);
        const newRevision: WorkspaceRevision = {
          id: workspace.publishedRevisions.length + 1,
          files: { ...workspace.files },
          classes,
          timestamp: Date.now(),
        };
        set((state) => ({
          workspace: {
            ...state.workspace,
            publishedRevisions: [...state.workspace.publishedRevisions, newRevision],
          },
        }));
        return newRevision;
      },

      restoreRevision: (id) => {
        const { workspace } = get();
        const rev = workspace.publishedRevisions.find((r) => r.id === id);
        if (!rev) return;
        set((state) => ({
          workspace: { ...state.workspace, files: { ...rev.files } },
        }));
      },

      setSelectedNode: (id) => set({ selectedNodeId: id }),
      setEditorOpen: (open) => set({ editorOpen: open }),

      unlockNode: (nodeId) => {
        const { nodes, resources } = get();
        const node = nodes.find((n) => n.id === nodeId);
        if (!node || node.data.unlocked) return;
        const cost = node.data.unlockCost;
        if (!cost || !canAfford(resources, cost)) return;

        set({
          resources: deductCost(resources, cost),
          nodes: nodes.map((n) =>
            n.id === nodeId ? { ...n, data: { ...n.data, unlocked: true } } : n
          ),
        });
      },

      gatherFromNode: (nodeId) => {
        const { nodes, resources } = get();
        const node = nodes.find((n) => n.id === nodeId);
        if (!node || !node.data.unlocked) return;
        if (node.type !== 'resource') return;

        const rData = node.data as { resource: string; rate: number };
        const resourceType = rData.resource as keyof ResourceMap;
        set({
          resources: {
            ...resources,
            [resourceType]: resources[resourceType] + 10,
          },
        });
      },

      craftShield: () => {
        const { resources, shields } = get();
        const cost = { energy: 50, ore: 30 };
        if (!canAfford(resources, cost)) return;
        set({
          resources: deductCost(resources, cost),
          shields: shields + 1,
        });
      },

      useShield: (nodeId) => {
        const { nodes, shields } = get();
        if (shields <= 0) return;
        const node = nodes.find((n) => n.id === nodeId);
        if (!node || node.type !== 'infected') return;

        set({
          shields: shields - 1,
          nodes: nodes.map((n) =>
            n.id === nodeId
              ? {
                  ...n,
                  type: 'relay' as const,
                  data: { ...n.data, type: 'relay' as const, infected: false, unlocked: true },
                }
              : n
          ),
        });
      },

      assignWorker: (nodeId) => {
        const { nodes } = get();
        set({
          nodes: nodes.map((n) => {
            if (n.id === nodeId && n.type === 'resource') {
              const d = n.data as { assigned?: boolean };
              return { ...n, data: { ...n.data, assigned: !d.assigned } };
            }
            return n;
          }),
        });
      },

      gameTick: () => {
        const { nodes, edges, resources, workers, tick } = get();
        let newResources = { ...resources };

        // Harvest from assigned resource nodes
        for (const node of nodes) {
          if (node.type === 'resource' && node.data.unlocked) {
            const rData = node.data as { resource: string; rate: number; assigned?: boolean };
            if (rData.assigned) {
              const rt = rData.resource as keyof ResourceMap;
              newResources[rt] = newResources[rt] + rData.rate;
            }
          }
        }

        // Infection spread
        const newNodes = nodes.map((node) => {
          if (node.type === 'infected') return node;

          // Check if neighbor is infected
          const neighborIds = edges
            .filter((e) => e.source === node.id || e.target === node.id)
            .map((e) => (e.source === node.id ? e.target : e.source));

          const hasInfectedNeighbor = neighborIds.some((nid) => {
            const n = nodes.find((x) => x.id === nid);
            return n?.type === 'infected';
          });

          if (hasInfectedNeighbor && Math.random() < 0.05 && node.type !== 'hub') {
            return {
              ...node,
              type: 'infected' as const,
              data: { ...node.data, type: 'infected' as const, infected: true, infectionLevel: 1 },
            };
          }
          return node;
        });

        // Move workers one step
        const newWorkers = workers.map((w) => {
          if (w.status !== 'moving' || w.path.length < 2) return w;
          const nextIdx = w.path.indexOf(w.currentNodeId) + 1;
          if (nextIdx >= w.path.length) {
            return { ...w, status: 'idle' as const, currentNodeId: w.path[w.path.length - 1] };
          }
          return { ...w, currentNodeId: w.path[nextIdx], pathProgress: nextIdx / (w.path.length - 1) };
        });

        set({
          nodes: newNodes,
          resources: newResources,
          workers: newWorkers,
          tick: tick + 1,
        });
      },

      addWorker: (worker) => set((state) => ({ workers: [...state.workers, worker] })),
      updateWorker: (workerId, updates) =>
        set((state) => ({
          workers: state.workers.map((w) => (w.id === workerId ? { ...w, ...updates } : w)),
        })),
      removeWorker: (workerId) =>
        set((state) => ({ workers: state.workers.filter((w) => w.id !== workerId) })),

      loadState: (newState) => set(newState),
    }),
    {
      name: 'netcrawl-workspace',
      partialize: (state) => ({
        nodes: state.nodes,
        edges: state.edges,
        resources: state.resources,
        workers: state.workers,
        tick: state.tick,
        codeTerminalUnlocked: state.codeTerminalUnlocked,
        shields: state.shields,
        workspace: state.workspace,
      }),
    }
  )
);
