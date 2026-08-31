# RouteFinder

An interactive pathfinding algorithm visualizer built with React and Tailwind CSS —
no state-management libraries, just component state and refs.

## Getting started

```bash
npm install
npm run dev
```

Then open the printed local URL (typically `http://localhost:5173`).

To build a production bundle:

```bash
npm run build
npm run preview
```

## Project structure

```
src/
  constants.js            grid size presets, speed presets, algorithm registry
  utils/
    grid.js                node shape, immutable grid updates, CSS class resolution
    algorithms.js           Dijkstra, A*, BFS, DFS — each returns
                             { visitedNodesInOrder, nodesInShortestPathOrder }
    maze.js                 recursive-division maze generator with a
                             solvability check + retry loop
  components/
    Header.jsx               algorithm selector, grid size, speed, wall/weight
                              mode toggle, and the action buttons
    Legend.jsx                node-type legend + live status line
    LegendItem.jsx             a single legend swatch
    GridBoard.jsx              renders the grid and wires up mouse handlers
  App.jsx                    owns all state, drag interactions, and the
                              step-by-step animation engine
  main.jsx                   mounts <App /> into #root
  index.css                   Tailwind directives + node animation keyframes
```

## How it works

- **Grid & interaction**: `grid` state is a 2D array of plain node objects
  (`{ row, col, isStart, isTarget, isWall, isWeight }`). Clicking and
  dragging toggles walls (or weighted cells in Weight mode); dragging
  directly on the Start/Target cell relocates it. Updates use
  `cloneRowReplace`, which only clones the affected row for performance
  during fast drags.

- **Algorithms** (`src/utils/algorithms.js`): each search runs against a
  disposable "search graph" built by `buildSearchGrid`, completely
  decoupled from React state. This means running Dijkstra/A*/BFS/DFS never
  triggers a re-render mid-search — the algorithm just returns two arrays,
  `visitedNodesInOrder` and `nodesInShortestPathOrder`, which the animation
  engine consumes afterward.

- **Animation engine** (`App.jsx` → `animate`): schedules a `setTimeout`
  per visited node, mutating each cell's `className` directly via
  `document.getElementById` rather than through React state — the standard
  technique for this kind of visualizer, since animating 800+ cells through
  React state would cause a re-render per step. Once exploration finishes,
  it schedules a second wave of timeouts to trace back the shortest path.
  All scheduled timeouts are tracked in a ref so **Clear Path** / **Clear
  Board** can cancel mid-run and restore each touched cell to its correct
  class based on the real `grid` state.

- **Maze generation** (`src/utils/maze.js`): classic recursive division.
  Because recursive division can occasionally wall off the target, each
  generated maze is checked with a BFS `isSolvable` pass and regenerated
  (up to 8 attempts) until solvable, falling back to an empty board as a
  last resort.

## Customizing

- Grid sizes live in `SIZE_PRESETS` (`src/constants.js`) — add a new key to
  add another size option.
- Animation speed values (ms per step) live in `SPEED_PRESETS`.
- Colors are plain Tailwind utility classes in `utils/grid.js`
  (`getNodeClasses`) and `index.css` (animation keyframes) — change them
  there to re-theme the board.
