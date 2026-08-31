function randInt(min, max) {
  if (min >= max) return min;
  return min + Math.floor(Math.random() * (max - min + 1));
}

function chooseOrientation(height, width) {
  if (height < width) return "HORIZONTAL";
  if (width < height) return "VERTICAL";
  return Math.random() < 0.5 ? "HORIZONTAL" : "VERTICAL";
}

function divide(walls, rowStart, rowEnd, colStart, colEnd, orientation, protect) {
  if (rowEnd - rowStart < 2 || colEnd - colStart < 2) return;

  if (orientation === "HORIZONTAL") {
    const wallRow = randInt(rowStart + 1, rowEnd - 1);
    const passageCol = randInt(colStart, colEnd);
    for (let c = colStart; c <= colEnd; c++) {
      if (c === passageCol || protect(wallRow, c)) continue;
      walls[wallRow][c] = true;
    }
    divide(
      walls,
      rowStart,
      wallRow - 1,
      colStart,
      colEnd,
      chooseOrientation(wallRow - 1 - rowStart, colEnd - colStart),
      protect
    );
    divide(
      walls,
      wallRow + 1,
      rowEnd,
      colStart,
      colEnd,
      chooseOrientation(rowEnd - (wallRow + 1), colEnd - colStart),
      protect
    );
  } else {
    const wallCol = randInt(colStart + 1, colEnd - 1);
    const passageRow = randInt(rowStart, rowEnd);
    for (let r = rowStart; r <= rowEnd; r++) {
      if (r === passageRow || protect(r, wallCol)) continue;
      walls[r][wallCol] = true;
    }
    divide(
      walls,
      rowStart,
      rowEnd,
      colStart,
      wallCol - 1,
      chooseOrientation(rowEnd - rowStart, wallCol - 1 - colStart),
      protect
    );
    divide(
      walls,
      rowStart,
      rowEnd,
      wallCol + 1,
      colEnd,
      chooseOrientation(rowEnd - rowStart, colEnd - (wallCol + 1)),
      protect
    );
  }
}

function isSolvable(walls, rows, cols, start, target) {
  const visited = Array.from({ length: rows }, () => Array(cols).fill(false));
  const queue = [[start.row, start.col]];
  visited[start.row][start.col] = true;
  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];
  while (queue.length) {
    const [r, c] = queue.shift();
    if (r === target.row && c === target.col) return true;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !visited[nr][nc] && !walls[nr][nc]) {
        visited[nr][nc] = true;
        queue.push([nr, nc]);
      }
    }
  }
  return false;
}

// Generates a wall matrix via recursive division, retrying a handful of
// times if the result happens to seal off the target, and falling back to
// an empty board (never leaves the user with an unsolvable maze).
export function generateMazeWalls(rows, cols, start, target) {
  const protect = (r, c) => (r === start.row && c === start.col) || (r === target.row && c === target.col);
  for (let attempt = 0; attempt < 8; attempt++) {
    const walls = Array.from({ length: rows }, () => Array(cols).fill(false));
    divide(walls, 0, rows - 1, 0, cols - 1, chooseOrientation(rows, cols), protect);
    if (isSolvable(walls, rows, cols, start, target)) return walls;
  }
  return Array.from({ length: rows }, () => Array(cols).fill(false));
}
