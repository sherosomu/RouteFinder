import LegendItem from "./LegendItem.jsx";

export default function Legend({ statusMsg }) {
  return (
    <div className="px-4 py-2 border-b border-slate-800 bg-slate-900/40 flex flex-wrap gap-4 text-xs text-slate-300">
      <LegendItem color="bg-green-500" label="Start" />
      <LegendItem color="bg-red-500" label="Target" />
      <LegendItem color="bg-slate-800" label="Unvisited" border />
      <LegendItem color="bg-sky-400" label="Visited" />
      <LegendItem color="bg-slate-950" label="Wall" border />
      <LegendItem color="bg-orange-700" label="Weight (5)" />
      <LegendItem color="bg-yellow-400" label="Shortest Path" />
      <span className="ml-auto text-slate-400 truncate max-w-md">{statusMsg}</span>
    </div>
  );
}
