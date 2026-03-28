'use client';

import { memo } from 'react';
import { EdgeProps, getStraightPath } from 'reactflow';

export const CustomEdge = memo(
  ({
    id,
    sourceX,
    sourceY,
    targetX,
    targetY,
    markerEnd,
  }: EdgeProps) => {
    const [edgePath] = getStraightPath({
      sourceX,
      sourceY,
      targetX,
      targetY,
    });

    return (
      <>
        {/* Glow layer */}
        <path
          d={edgePath}
          fill="none"
          style={{
            stroke: 'var(--color-edge)',
            strokeWidth: 6,
            strokeOpacity: 0.18,
            filter: 'blur(3px)',
          }}
        />
        {/* Main edge */}
        <path
          id={id}
          d={edgePath}
          fill="none"
          markerEnd={markerEnd}
          style={{
            stroke: 'var(--color-edge)',
            strokeWidth: 1.5,
          }}
        />
      </>
    );
  }
);
CustomEdge.displayName = 'CustomEdge';

export const edgeTypes = {
  default: CustomEdge,
};
