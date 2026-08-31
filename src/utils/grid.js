// Grid model — creating boards and reading/writing individual cells
// without ever mutating React state in place.

export const makeNode = (row, col) => ({
  row,
  col,
  isStart: false,
  isTarget: false,
  isWall: false,
  isWeight: false,
});

export function buildGrid(rows, cols, start, target) {
  const grid = [];
  for (let r = 0; r < rows; r++) {
    const rowArr = [];
    for (let c = 0; c < cols; c++) {
      const node = makeNode(r, c);
      if (r === start.row && c === start.col) node.isStart = true;
      if (r === target.row && c === target.col) node.isTarget = true;
      rowArr.push(node);
    }
    grid.push(rowArr);
  }
  return grid;
}

// Immutable single-cell update: clones only the affected row for
// performance (drag operations can fire many updates per second).
export function cloneRowReplace(grid, row, col, changes) {
  const newGrid = grid.slice();
  const newRow = newGrid[row].slice();
  newRow[col] = { ...newRow[col], ...changes };
  newGrid[row] = newRow;
  return newGrid;
}

export function getNodeClasses(node) {
  const base = "node-cell border border-slate-700/60 box-border";
  if (node.isStart) return base + " bg-green-500";
  if (node.isTarget) return base + " bg-red-500";
  if (node.isWall) return base + " bg-slate-950";
  if (node.isWeight) return base + " bg-orange-700";
  return base + " bg-slate-800";
}

export function cellId(row, col) {
  return `rf-node-${row}-${col}`;
}
