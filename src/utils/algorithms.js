import { WEIGHT_COST } from "../constants";

// Builds a lightweight working copy of the grid for a single search run,
// decoupled from React state so the animation never triggers re-renders
// while an algorithm is exploring the board.
export function buildSearchGrid(grid) {
  return grid.map((row) =>
    row.map((node) => ({
      row: node.row,
      col: node.col,
      isWall: node.isWall,
      cost: node.isWeight ? WEIGHT_COST : 1,
      distance: Infinity,
      fScore: Infinity,
      isVisited: false,
      previousNode: null,
    }))
  );
}

function getNeighbors(node, searchGrid) {
  const { row, col } = node;
  const neighbors = [];
  if (row > 0) neighbors.push(searchGrid[row - 1][col]);
  if (row < searchGrid.length - 1) neighbors.push(searchGrid[row + 1][col]);
  if (col > 0) neighbors.push(searchGrid[row][col - 1]);
  if (col < searchGrid[0].length - 1) neighbors.push(searchGrid[row][col + 1]);
  return neighbors.filter((n) => !n.isWall);
}

export function manhattan(a, b) {
  return Math.abs(a.row - b.row) + Math.abs(a.col - b.col);
}

function backtrackPath(targetNode) {
  const path = [];
  let current = targetNode;
  while (current !== null) {
    path.unshift(current);
    current = current.previousNode;
  }
  return path;
}

export function dijkstra(searchGrid, startNode, targetNode) {
  const visitedNodesInOrder = [];
  startNode.distance = 0;
  const unvisited = [];
  for (const row of searchGrid) for (const n of row) unvisited.push(n);

  while (unvisited.length) {
    unvisited.sort((a, b) => a.distance - b.distance);
    const current = unvisited.shift();
    if (current.isWall) continue;
    if (current.distance === Infinity) break; // remaining nodes are unreachable
    current.isVisited = true;
    visitedNodesInOrder.push(current);
    if (current.row === targetNode.row && current.col === targetNode.col) {
      return { visitedNodesInOrder, nodesInShortestPathOrder: backtrackPath(current) };
    }
    for (const neighbor of getNeighbors(current, searchGrid)) {
      if (neighbor.isVisited) continue;
      const tentative = current.distance + neighbor.cost;
      if (tentative < neighbor.distance) {
        neighbor.distance = tentative;
        neighbor.previousNode = current;
      }
    }
  }
  return { visitedNodesInOrder, nodesInShortestPathOrder: [] };
}

export function astar(searchGrid, startNode, targetNode) {
  const visitedNodesInOrder = [];
  startNode.distance = 0;
  startNode.fScore = manhattan(startNode, targetNode);
  const open = [startNode];

  while (open.length) {
    open.sort((a, b) => a.fScore - b.fScore);
    const current = open.shift();
    if (current.isVisited) continue;
    current.isVisited = true;
    visitedNodesInOrder.push(current);
    if (current.row === targetNode.row && current.col === targetNode.col) {
      return { visitedNodesInOrder, nodesInShortestPathOrder: backtrackPath(current) };
    }
    for (const neighbor of getNeighbors(current, searchGrid)) {
      if (neighbor.isVisited) continue;
      const tentative = current.distance + neighbor.cost;
      if (tentative < neighbor.distance) {
        neighbor.distance = tentative;
        neighbor.fScore = tentative + manhattan(neighbor, targetNode);
        neighbor.previousNode = current;
        if (!open.includes(neighbor)) open.push(neighbor);
      }
    }
  }
  return { visitedNodesInOrder, nodesInShortestPathOrder: [] };
}

export function bfs(searchGrid, startNode, targetNode) {
  const visitedNodesInOrder = [];
  const queue = [startNode];
  startNode.isVisited = true;

  while (queue.length) {
    const current = queue.shift();
    visitedNodesInOrder.push(current);
    if (current.row === targetNode.row && current.col === targetNode.col) {
      return { visitedNodesInOrder, nodesInShortestPathOrder: backtrackPath(current) };
    }
    for (const neighbor of getNeighbors(current, searchGrid)) {
      if (!neighbor.isVisited) {
        neighbor.isVisited = true;
        neighbor.previousNode = current;
        queue.push(neighbor);
      }
    }
  }
  return { visitedNodesInOrder, nodesInShortestPathOrder: [] };
}

export function dfs(searchGrid, startNode, targetNode) {
  const visitedNodesInOrder = [];
  const stack = [startNode];

  while (stack.length) {
    const current = stack.pop();
    if (current.isVisited) continue;
    current.isVisited = true;
    visitedNodesInOrder.push(current);
    if (current.row === targetNode.row && current.col === targetNode.col) {
      return { visitedNodesInOrder, nodesInShortestPathOrder: backtrackPath(current) };
    }
    for (const neighbor of getNeighbors(current, searchGrid)) {
      if (!neighbor.isVisited) {
        // Record the first-discovery parent so a (non-shortest) path is
        // still reconstructable — DFS doesn't guarantee optimality.
        if (!neighbor.previousNode) neighbor.previousNode = current;
        stack.push(neighbor);
      }
    }
  }
  return { visitedNodesInOrder, nodesInShortestPathOrder: [] };
}

export const RUN_ALGORITHM = { dijkstra, astar, bfs, dfs };
