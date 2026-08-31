import { useState, useRef, useCallback, useEffect } from "react";
import Header from "./components/Header.jsx";
import Legend from "./components/Legend.jsx";
import GridBoard from "./components/GridBoard.jsx";
import { SIZE_PRESETS, SPEED_PRESETS, ALGORITHMS } from "./constants";
import { buildGrid, cloneRowReplace, getNodeClasses, cellId } from "./utils/grid";
import { buildSearchGrid, RUN_ALGORITHM } from "./utils/algorithms";
import { generateMazeWalls } from "./utils/maze";

export default function App() {
  const [preset, setPreset] = useState("Medium");
  const { rows, cols, cell } = SIZE_PRESETS[preset];

  const initialStart = { row: Math.floor(rows / 2), col: Math.floor(cols * 0.2) };
  const initialTarget = { row: Math.floor(rows / 2), col: Math.floor(cols * 0.8) };

  const [start, setStart] = useState(initialStart);
  const [target, setTarget] = useState(initialTarget);
  const [grid, setGrid] = useState(() => buildGrid(rows, cols, initialStart, initialTarget));
  const [algorithm, setAlgorithm] = useState("dijkstra");
  const [speed, setSpeed] = useState("Medium");
  const [mode, setMode] = useState("wall"); // 'wall' | 'weight'
  const [isVisualizing, setIsVisualizing] = useState(false);
  const [statusMsg, setStatusMsg] = useState("Draw walls, drag Start/Target, then hit Visualize.");

  const dragRef = useRef(null); // 'start' | 'target' | 'draw' | 'erase' | null
  const mousePressedRef = useRef(false);
  const timeoutsRef = useRef([]);
  const animatedCellsRef = useRef([]);
  const gridRef = useRef(grid);
  gridRef.current = grid;

  // Rebuild the board whenever the grid-size preset changes.
  useEffect(() => {
    const s = { row: Math.floor(rows / 2), col: Math.floor(cols * 0.2) };
    const t = { row: Math.floor(rows / 2), col: Math.floor(cols * 0.8) };
    timeoutsRef.current.forEach((id) => clearTimeout(id));
    timeoutsRef.current = [];
    animatedCellsRef.current = [];
    setIsVisualizing(false);
    setStart(s);
    setTarget(t);
    setGrid(buildGrid(rows, cols, s, t));
    setStatusMsg("New board ready.");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset]);

  // Release drag state even if the mouse is released outside the grid.
  useEffect(() => {
    const handleUp = () => {
      mousePressedRef.current = false;
      dragRef.current = null;
    };
    window.addEventListener("mouseup", handleUp);
    return () => window.removeEventListener("mouseup", handleUp);
  }, []);

  // Cancel any pending animation timers on unmount.
  useEffect(() => {
    return () => timeoutsRef.current.forEach((id) => clearTimeout(id));
  }, []);

  const clearPathVisuals = useCallback(() => {
    timeoutsRef.current.forEach((id) => clearTimeout(id));
    timeoutsRef.current = [];
    animatedCellsRef.current.forEach(({ row, col }) => {
      const el = document.getElementById(cellId(row, col));
      if (el) el.className = getNodeClasses(gridRef.current[row][col]);
    });
    animatedCellsRef.current = [];
    setIsVisualizing(false);
  }, []);

  const handleClearPath = () => {
    clearPathVisuals();
    setStatusMsg("Path cleared. Walls kept.");
  };

  const handleClearBoard = () => {
    clearPathVisuals();
    setGrid(buildGrid(rows, cols, start, target));
    setStatusMsg("Board cleared.");
  };

  const handleGenerateMaze = () => {
    if (isVisualizing) return;
    clearPathVisuals();
    const walls = generateMazeWalls(rows, cols, start, target);
    setGrid((g) => g.map((row, r) => row.map((node, c) => ({ ...node, isWall: walls[r][c], isWeight: false }))));
    setStatusMsg("Maze generated.");
  };

  /* -------- cell interaction -------- */

  const applyWallToggle = (row, col, forceState) => {
    setGrid((g) => {
      const node = g[row][col];
      if (node.isStart || node.isTarget) return g;
      const key = mode === "weight" ? "isWeight" : "isWall";
      const otherKey = mode === "weight" ? "isWall" : "isWeight";
      const next = forceState !== undefined ? forceState : !node[key];
      return cloneRowReplace(g, row, col, { [key]: next, [otherKey]: false });
    });
  };

  const handleMouseDownCell = (row, col) => {
    if (isVisualizing) return;
    const node = grid[row][col];
    mousePressedRef.current = true;
    if (node.isStart) {
      dragRef.current = "start";
    } else if (node.isTarget) {
      dragRef.current = "target";
    } else {
      const key = mode === "weight" ? "isWeight" : "isWall";
      const newState = !node[key];
      dragRef.current = newState ? "draw" : "erase";
      applyWallToggle(row, col, newState);
    }
  };

  const moveEndpoint = (which, row, col) => {
    const node = grid[row][col];
    if (node.isWall) return; // never drop an endpoint on a wall
    if (which === "start") {
      if (row === target.row && col === target.col) return;
      setGrid((g) => {
        let ng = cloneRowReplace(g, start.row, start.col, { isStart: false });
        ng = cloneRowReplace(ng, row, col, { isStart: true, isWall: false, isWeight: false });
        return ng;
      });
      setStart({ row, col });
    } else {
      if (row === start.row && col === start.col) return;
      setGrid((g) => {
        let ng = cloneRowReplace(g, target.row, target.col, { isTarget: false });
        ng = cloneRowReplace(ng, row, col, { isTarget: true, isWall: false, isWeight: false });
        return ng;
      });
      setTarget({ row, col });
    }
  };

  const handleMouseEnterCell = (row, col) => {
    if (!mousePressedRef.current || isVisualizing) return;
    if (dragRef.current === "start") moveEndpoint("start", row, col);
    else if (dragRef.current === "target") moveEndpoint("target", row, col);
    else if (dragRef.current === "draw") applyWallToggle(row, col, true);
    else if (dragRef.current === "erase") applyWallToggle(row, col, false);
  };

  /* -------- visualization / animation engine -------- */

  const animate = (visitedNodesInOrder, pathNodes) => {
    const delay = SPEED_PRESETS[speed];
    const isEndpoint = (n) => (n.row === start.row && n.col === start.col) || (n.row === target.row && n.col === target.col);
    const exploreOnly = visitedNodesInOrder.filter((n) => !isEndpoint(n));

    exploreOnly.forEach((node, i) => {
      const id = setTimeout(() => {
        const el = document.getElementById(cellId(node.row, node.col));
        if (el) el.className = "node-cell border border-slate-700/60 box-border node-visited-anim";
        animatedCellsRef.current.push({ row: node.row, col: node.col });
      }, delay * i);
      timeoutsRef.current.push(id);
    });

    const pathDelay = delay * exploreOnly.length;
    const pathFound = pathNodes.length > 0;

    if (pathFound) {
      const innerPath = pathNodes.filter((n) => !isEndpoint(n));
      innerPath.forEach((node, i) => {
        const id = setTimeout(() => {
          const el = document.getElementById(cellId(node.row, node.col));
          if (el) el.className = "node-cell border border-slate-700/60 box-border node-path-anim";
          animatedCellsRef.current.push({ row: node.row, col: node.col });
        }, pathDelay + delay * 3 * i);
        timeoutsRef.current.push(id);
      });
      const finishDelay = pathDelay + delay * 3 * innerPath.length + 50;
      const finishId = setTimeout(() => {
        setIsVisualizing(false);
        setStatusMsg(`Path found — ${pathNodes.length - 1} steps, ${exploreOnly.length} nodes explored.`);
      }, finishDelay);
      timeoutsRef.current.push(finishId);
    } else {
      const finishId = setTimeout(() => {
        setIsVisualizing(false);
        setStatusMsg("No path found — target is unreachable from here.");
      }, pathDelay + 50);
      timeoutsRef.current.push(finishId);
    }
  };

  const handleVisualize = () => {
    if (isVisualizing) return;
    clearPathVisuals();
    setIsVisualizing(true);
    setStatusMsg(`Running ${ALGORITHMS[algorithm].label}…`);
    const searchGrid = buildSearchGrid(grid);
    const startNode = searchGrid[start.row][start.col];
    const targetNode = searchGrid[target.row][target.col];
    const { visitedNodesInOrder, nodesInShortestPathOrder } = RUN_ALGORITHM[algorithm](searchGrid, startNode, targetNode);
    animate(visitedNodesInOrder, nodesInShortestPathOrder);
  };

  /* -------- render -------- */

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col select-none" onDragStart={(e) => e.preventDefault()}>
      <Header
        algorithm={algorithm}
        setAlgorithm={setAlgorithm}
        preset={preset}
        setPreset={setPreset}
        speed={speed}
        setSpeed={setSpeed}
        mode={mode}
        setMode={setMode}
        isVisualizing={isVisualizing}
        onVisualize={handleVisualize}
        onClearPath={handleClearPath}
        onClearBoard={handleClearBoard}
        onGenerateMaze={handleGenerateMaze}
      />

      <Legend statusMsg={statusMsg} />

      <GridBoard
        grid={grid}
        rows={rows}
        cols={cols}
        cell={cell}
        onCellMouseDown={handleMouseDownCell}
        onCellMouseEnter={handleMouseEnterCell}
      />
    </div>
  );
}
