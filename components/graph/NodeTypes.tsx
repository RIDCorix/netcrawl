'use client';

import { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { motion } from 'framer-motion';
import { Zap, Mountain, Database, Wifi, Lock, AlertTriangle, Home } from 'lucide-react';
import type { GameNodeData, ResourceNodeData } from '@/lib/gameTypes';

function NodeWrapper({
  children,
  className,
  onClick,
  style,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  style?: React.CSSProperties;
}) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.15 }}
      className={`relative flex flex-col items-center justify-center rounded-xl cursor-pointer select-none ${className ?? ''}`}
      style={{ width: 80, height: 80, minWidth: 44, minHeight: 44, ...style }}
      onClick={onClick}
    >
      {children}
    </motion.div>
  );
}

export const HubNode = memo(({ data, selected }: NodeProps<GameNodeData>) => (
  <NodeWrapper
    className={`node-glow-hub border-2 ${selected ? 'border-[var(--color-node-hub)]' : 'border-[var(--color-border)]'}`}
    style={{
      background: 'rgba(0,0,0,0.6)',
      backdropFilter: 'blur(12px)',
    } as React.CSSProperties}
  >
    <Handle type="source" position={Position.Top} style={{ opacity: 0 }} />
    <Handle type="target" position={Position.Top} style={{ opacity: 0 }} />
    <div className="flex flex-col items-center gap-1">
      <Home size={24} style={{ color: 'var(--color-node-hub)' }} />
      <span className="text-[10px] font-mono font-bold" style={{ color: 'var(--color-node-hub)' }}>
        {data.label}
      </span>
    </div>
    <Handle type="source" position={Position.Bottom} style={{ opacity: 0 }} />
    <Handle type="target" position={Position.Bottom} style={{ opacity: 0 }} />
    <Handle type="source" position={Position.Left} style={{ opacity: 0 }} />
    <Handle type="target" position={Position.Left} style={{ opacity: 0 }} />
    <Handle type="source" position={Position.Right} style={{ opacity: 0 }} />
    <Handle type="target" position={Position.Right} style={{ opacity: 0 }} />
  </NodeWrapper>
));
HubNode.displayName = 'HubNode';

export const ResourceNode = memo(({ data, selected }: NodeProps<GameNodeData>) => {
  const rData = data as ResourceNodeData;
  const icons = { energy: Zap, ore: Mountain, data: Database };
  const colors = {
    energy: 'var(--color-energy)',
    ore: 'var(--color-ore)',
    data: 'var(--color-data)',
  };
  const Icon = icons[rData.resource] ?? Zap;
  const color = colors[rData.resource] ?? 'var(--color-node-resource)';

  return (
    <NodeWrapper
      className={`node-glow-resource border-2 ${selected ? 'border-[var(--color-node-resource)]' : 'border-[var(--color-border)]'} ${!rData.unlocked ? 'opacity-60' : ''}`}
      style={{
        background: 'rgba(0,0,0,0.6)',
        backdropFilter: 'blur(12px)',
      } as React.CSSProperties}
    >
      <Handle type="source" position={Position.Top} style={{ opacity: 0 }} />
      <Handle type="target" position={Position.Top} style={{ opacity: 0 }} />
      <Handle type="source" position={Position.Bottom} style={{ opacity: 0 }} />
      <Handle type="target" position={Position.Bottom} style={{ opacity: 0 }} />
      <Handle type="source" position={Position.Left} style={{ opacity: 0 }} />
      <Handle type="target" position={Position.Left} style={{ opacity: 0 }} />
      <Handle type="source" position={Position.Right} style={{ opacity: 0 }} />
      <Handle type="target" position={Position.Right} style={{ opacity: 0 }} />
      <div className="flex flex-col items-center gap-1">
        <Icon size={24} style={{ color }} />
        <span className="text-[10px] font-mono font-bold" style={{ color }}>
          {rData.label}
        </span>
        {rData.unlocked && (
          <span className="text-[9px] font-mono" style={{ color: 'var(--color-text-muted)' }}>
            +{rData.rate}/tick
          </span>
        )}
        {!rData.unlocked && (
          <span className="text-[9px] font-mono" style={{ color: 'var(--color-text-muted)' }}>
            LOCKED
          </span>
        )}
      </div>
    </NodeWrapper>
  );
});
ResourceNode.displayName = 'ResourceNode';

export const RelayNode = memo(({ data, selected }: NodeProps<GameNodeData>) => (
  <NodeWrapper
    className={`node-glow-relay border-2 ${selected ? 'border-[var(--color-node-default)]' : 'border-[var(--color-border)]'} ${!data.unlocked ? 'opacity-60' : ''}`}
    style={{
      background: 'rgba(0,0,0,0.6)',
      backdropFilter: 'blur(12px)',
    } as React.CSSProperties}
  >
    <Handle type="source" position={Position.Top} style={{ opacity: 0 }} />
    <Handle type="target" position={Position.Top} style={{ opacity: 0 }} />
    <Handle type="source" position={Position.Bottom} style={{ opacity: 0 }} />
    <Handle type="target" position={Position.Bottom} style={{ opacity: 0 }} />
    <Handle type="source" position={Position.Left} style={{ opacity: 0 }} />
    <Handle type="target" position={Position.Left} style={{ opacity: 0 }} />
    <Handle type="source" position={Position.Right} style={{ opacity: 0 }} />
    <Handle type="target" position={Position.Right} style={{ opacity: 0 }} />
    <div className="flex flex-col items-center gap-1">
      <Wifi size={24} style={{ color: 'var(--color-node-default)' }} />
      <span className="text-[10px] font-mono font-bold" style={{ color: 'var(--color-node-default)' }}>
        {data.label}
      </span>
      {!data.unlocked && (
        <span className="text-[9px] font-mono" style={{ color: 'var(--color-text-muted)' }}>
          LOCKED
        </span>
      )}
    </div>
  </NodeWrapper>
));
RelayNode.displayName = 'RelayNode';

export const InfectedNode = memo(({ data, selected }: NodeProps<GameNodeData>) => (
  <NodeWrapper
    className={`node-glow-infected border-2 border-[var(--color-node-infected)] ${selected ? 'ring-2 ring-red-500' : ''}`}
    style={{
      background: 'rgba(80,10,10,0.65)',
      backdropFilter: 'blur(12px)',
    } as React.CSSProperties}
  >
    <Handle type="source" position={Position.Top} style={{ opacity: 0 }} />
    <Handle type="target" position={Position.Top} style={{ opacity: 0 }} />
    <Handle type="source" position={Position.Bottom} style={{ opacity: 0 }} />
    <Handle type="target" position={Position.Bottom} style={{ opacity: 0 }} />
    <Handle type="source" position={Position.Left} style={{ opacity: 0 }} />
    <Handle type="target" position={Position.Left} style={{ opacity: 0 }} />
    <Handle type="source" position={Position.Right} style={{ opacity: 0 }} />
    <Handle type="target" position={Position.Right} style={{ opacity: 0 }} />
    <div className="flex flex-col items-center gap-1">
      <AlertTriangle size={24} style={{ color: 'var(--color-node-infected)' }} />
      <span className="text-[10px] font-mono font-bold" style={{ color: 'var(--color-node-infected)' }}>
        {data.label}
      </span>
      <span className="text-[9px] font-mono" style={{ color: 'var(--color-danger)' }}>
        INFECTED
      </span>
    </div>
  </NodeWrapper>
));
InfectedNode.displayName = 'InfectedNode';

export const LockedNode = memo(({ data, selected }: NodeProps<GameNodeData>) => (
  <NodeWrapper
    className={`border-2 ${selected ? 'border-[var(--color-node-locked)]' : 'border-[var(--color-border)]'} opacity-70`}
    style={{
      background: 'rgba(15,20,35,0.8)',
      backdropFilter: 'blur(12px)',
    } as React.CSSProperties}
  >
    <Handle type="source" position={Position.Top} style={{ opacity: 0 }} />
    <Handle type="target" position={Position.Top} style={{ opacity: 0 }} />
    <Handle type="source" position={Position.Bottom} style={{ opacity: 0 }} />
    <Handle type="target" position={Position.Bottom} style={{ opacity: 0 }} />
    <Handle type="source" position={Position.Left} style={{ opacity: 0 }} />
    <Handle type="target" position={Position.Left} style={{ opacity: 0 }} />
    <Handle type="source" position={Position.Right} style={{ opacity: 0 }} />
    <Handle type="target" position={Position.Right} style={{ opacity: 0 }} />
    <div className="flex flex-col items-center gap-1">
      <Lock size={24} style={{ color: 'var(--color-node-locked)' }} />
      <span className="text-[10px] font-mono font-bold" style={{ color: 'var(--color-text-muted)' }}>
        {data.label}
      </span>
      <span className="text-[9px] font-mono" style={{ color: 'var(--color-text-muted)' }}>
        ???
      </span>
    </div>
  </NodeWrapper>
));
LockedNode.displayName = 'LockedNode';

export const nodeTypes = {
  hub: HubNode,
  resource: ResourceNode,
  relay: RelayNode,
  infected: InfectedNode,
  locked: LockedNode,
};
