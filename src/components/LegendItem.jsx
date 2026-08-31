export default function LegendItem({ color, label, border }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`inline-block h-3 w-3 rounded-sm ${color} ${border ? "border border-slate-600" : ""}`} />
      {label}
    </span>
  );
}
