export const SIZE_PRESETS = {
  Small: { rows: 15, cols: 30, cell: 28 },
  Medium: { rows: 20, cols: 40, cell: 22 },
  Large: { rows: 25, cols: 50, cell: 18 },
};

export const SPEED_PRESETS = {
  Slow: 35,
  Medium: 14,
  Fast: 4,
};

export const ALGORITHMS = {
  dijkstra: { label: "Dijkstra's Algorithm" },
  astar: { label: "A* Search" },
  bfs: { label: "Breadth-First Search" },
  dfs: { label: "Depth-First Search" },
};

// Traversal cost of a "weighted" cell. Normal cells cost 1.
export const WEIGHT_COST = 5;
