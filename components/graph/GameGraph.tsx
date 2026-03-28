'use client';

import { useCallback } from 'react';
import ReactFlow, {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  NodeMouseHandler,
  ReactFlowProvider,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { useGameStore } from '@/store/gameStore';
import { nodeTypes } from './NodeTypes';
import { edgeTypes } from './EdgeTypes';
import type { GameNode, GameEdge } from '@/lib/gameTypes';

function GameGraphInner() {
  const nodes = useGameStore((s) => s.nodes);
  const edges = useGameStore((s) => s.edges);
  const setSelectedNode = useGameStore((s) => s.setSelectedNode);

  const onNodeClick: NodeMouseHandler = useCallback(
    (_event, node) => {
      setSelectedNode(node.id);
    },
    [setSelectedNode]
  );

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, [setSelectedNode]);

  // Map game nodes to React Flow nodes
  const rfNodes = nodes.map((node: GameNode) => ({
    id: node.id,
    type: node.type,
    position: node.position,
    data: node.data,
    draggable: false,
  }));

  // Map game edges to React Flow edges
  const rfEdges = edges.map((edge: GameEdge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    type: 'default',
    animated: false,
    sourceHandle: null,
    targetHandle: null,
  }));

  return (
    <ReactFlow
      nodes={rfNodes}
      edges={rfEdges}
      nodeTypes={nodeTypes}
      edgeTypes={edgeTypes}
      onNodeClick={onNodeClick}
      onPaneClick={onPaneClick}
      fitView
      fitViewOptions={{ padding: 0.2 }}
      minZoom={0.4}
      maxZoom={2}
      attributionPosition="bottom-left"
      className="h-full w-full"
    >
      <Background
        variant={BackgroundVariant.Dots}
        gap={24}
        size={1}
        color="hsl(220, 15%, 18%)"
      />
      <Controls showInteractive={false} />
      <MiniMap
        nodeColor={(node) => {
          switch (node.type) {
            case 'hub': return 'hsl(150, 60%, 50%)';
            case 'resource': return 'hsl(40, 80%, 55%)';
            case 'relay': return 'hsl(190, 60%, 50%)';
            case 'infected': return 'hsl(0, 70%, 55%)';
            case 'locked': return 'hsl(220, 15%, 35%)';
            default: return 'hsl(210, 40%, 35%)';
          }
        }}
        maskColor="rgba(10, 14, 22, 0.7)"
        style={{ background: 'var(--color-surface)', borderRadius: 8 }}
      />
    </ReactFlow>
  );
}

export function GameGraph() {
  return (
    <ReactFlowProvider>
      <GameGraphInner />
    </ReactFlowProvider>
  );
}
