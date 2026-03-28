import { GameNode, GameEdge } from './gameTypes';

function heuristic(a: GameNode, b: GameNode): number {
  const dx = a.position.x - b.position.x;
  const dy = a.position.y - b.position.y;
  return Math.sqrt(dx * dx + dy * dy);
}

function getNeighbors(nodeId: string, edges: GameEdge[]): string[] {
  const neighbors: string[] = [];
  for (const edge of edges) {
    if (edge.source === nodeId) neighbors.push(edge.target);
    if (edge.target === nodeId) neighbors.push(edge.source);
  }
  return neighbors;
}

/**
 * A* pathfinding on the game graph.
 * Returns an ordered array of node IDs from `fromId` to `toId`.
 * Returns an empty array if no path is found.
 */
export function astar(
  fromId: string,
  toId: string,
  nodes: GameNode[],
  edges: GameEdge[]
): string[] {
  if (fromId === toId) return [fromId];

  const nodeMap = new Map<string, GameNode>();
  for (const node of nodes) nodeMap.set(node.id, node);

  const startNode = nodeMap.get(fromId);
  const endNode = nodeMap.get(toId);
  if (!startNode || !endNode) return [];

  const gScore = new Map<string, number>();
  const fScore = new Map<string, number>();
  const cameFrom = new Map<string, string>();
  const openSet = new Set<string>();
  const closedSet = new Set<string>();

  gScore.set(fromId, 0);
  fScore.set(fromId, heuristic(startNode, endNode));
  openSet.add(fromId);

  while (openSet.size > 0) {
    let current = '';
    let lowestF = Infinity;
    for (const id of openSet) {
      const f = fScore.get(id) ?? Infinity;
      if (f < lowestF) {
        lowestF = f;
        current = id;
      }
    }

    if (current === toId) {
      const path: string[] = [];
      let c: string | undefined = current;
      while (c) {
        path.unshift(c);
        c = cameFrom.get(c);
      }
      return path;
    }

    openSet.delete(current);
    closedSet.add(current);

    const currentNode = nodeMap.get(current);
    if (!currentNode) continue;

    for (const neighborId of getNeighbors(current, edges)) {
      if (closedSet.has(neighborId)) continue;
      const neighborNode = nodeMap.get(neighborId);
      if (!neighborNode) continue;

      const tentativeG =
        (gScore.get(current) ?? Infinity) + heuristic(currentNode, neighborNode);

      if (tentativeG < (gScore.get(neighborId) ?? Infinity)) {
        cameFrom.set(neighborId, current);
        gScore.set(neighborId, tentativeG);
        fScore.set(neighborId, tentativeG + heuristic(neighborNode, endNode));
        openSet.add(neighborId);
      }
    }
  }

  return [];
}
