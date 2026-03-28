export type ResourceType = 'energy' | 'ore' | 'data';

export interface ResourceMap {
  energy: number;
  ore: number;
  data: number;
}

export type NodeType = 'hub' | 'resource' | 'relay' | 'infected' | 'locked';

export interface BaseNodeData {
  label: string;
  unlocked?: boolean;
  unlockCost?: Partial<ResourceMap>;
}

export interface HubNodeData extends BaseNodeData {
  type: 'hub';
}

export interface ResourceNodeData extends BaseNodeData {
  type: 'resource';
  resource: ResourceType;
  rate: number;
  assigned?: boolean;
}

export interface RelayNodeData extends BaseNodeData {
  type: 'relay';
  throughputBonus?: number;
}

export interface InfectedNodeData extends BaseNodeData {
  type: 'infected';
  infected: boolean;
  infectionLevel?: number;
}

export interface LockedNodeData extends BaseNodeData {
  type: 'locked';
  revealedType?: NodeType;
}

export type GameNodeData =
  | HubNodeData
  | ResourceNodeData
  | RelayNodeData
  | InfectedNodeData
  | LockedNodeData;

export interface GameNode {
  id: string;
  type: NodeType;
  position: { x: number; y: number };
  data: GameNodeData;
}

export interface GameEdge {
  id: string;
  source: string;
  target: string;
  animated?: boolean;
}

export interface Worker {
  id: string;
  name: string;
  currentNodeId: string;
  targetNodeId: string | null;
  path: string[];
  pathProgress: number;
  script: string;
  status: 'idle' | 'moving' | 'working' | 'error';
  logs: string[];
  carrying: Partial<ResourceMap>;
}

export interface GameState {
  nodes: GameNode[];
  edges: GameEdge[];
  resources: ResourceMap;
  workers: Worker[];
  tick: number;
  codeTerminalUnlocked: boolean;
  shields: number;
}

export interface NodeInfo {
  id: string;
  type: string;
  resources: number;
  unlocked: boolean;
}
