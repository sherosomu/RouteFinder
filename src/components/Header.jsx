import { ALGORITHMS, SIZE_PRESETS, SPEED_PRESETS } from "../constants";

export default function Header({
  algorithm,
  setAlgorithm,
  preset,
  setPreset,
  speed,
  setSpeed,
  mode,
  setMode,
  isVisualizing,
  onVisualize,
  onClearPath,
  onClearBoard,
  onGenerateMaze,
}) {
  return (
    <header className="border-b border-slate-800 bg-slate-900/70 backdrop-blur px-4 py-3">
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex items-center gap-2 mr-3">
          <div className="h-8 w-8 rounded-md bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center font-bold text-slate-950">
            R
          </div>
          <span className="font-semibold text-lg tracking-tight">RouteFinder</span>
        </div>

        <select
          value={algorithm}
          disabled={isVisualizing}
          onChange={(e) => setAlgorithm(e.target.value)}
          className="bg-slate-800 border border-slate-700 rounded-md px-3 py-1.5 text-sm disabled:opacity-50"
        >
          {Object.entries(ALGORITHMS).map(([key, a]) => (
            <option key={key} value={key}>
              {a.label}
            </option>
          ))}
        </select>

        <select
          value={preset}
          disabled={isVisualizing}
          onChange={(e) => setPreset(e.target.value)}
          className="bg-slate-800 border border-slate-700 rounded-md px-3 py-1.5 text-sm disabled:opacity-50"
        >
          {Object.keys(SIZE_PRESETS).map((p) => (
            <option key={p} value={p}>
              {p} grid
            </option>
          ))}
        </select>

        <div className="flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-md px-3 py-1.5 text-sm">
          <span className="text-slate-400">Speed</span>
          <select
            value={speed}
            disabled={isVisualizing}
            onChange={(e) => setSpeed(e.target.value)}
            className="bg-transparent focus:outline-none"
          >
            {Object.keys(SPEED_PRESETS).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="flex rounded-md border border-slate-700 overflow-hidden text-sm">
          <button
            onClick={() => setMode("wall")}
            disabled={isVisualizing}
            className={`px-3 py-1.5 ${mode === "wall" ? "bg-sky-600 text-white" : "bg-slate-800 text-slate-300"}`}
          >
            Wall
          </button>
          <button
            onClick={() => setMode("weight")}
            disabled={isVisualizing}
            className={`px-3 py-1.5 ${mode === "weight" ? "bg-orange-600 text-white" : "bg-slate-800 text-slate-300"}`}
          >
            Weight
          </button>
        </div>

        <div className="flex-1" />

        <button
          onClick={onVisualize}
          disabled={isVisualizing}
          className="px-4 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isVisualizing ? "Running…" : "Visualize"}
        </button>
        <button onClick={onClearPath} className="px-3 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-sm border border-slate-700">
          Clear Path
        </button>
        <button onClick={onClearBoard} className="px-3 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-sm border border-slate-700">
          Clear Board
        </button>
        <button
          onClick={onGenerateMaze}
          disabled={isVisualizing}
          className="px-3 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-sm border border-slate-700 disabled:opacity-50"
        >
          Generate Maze
        </button>
      </div>
    </header>
  );
}
