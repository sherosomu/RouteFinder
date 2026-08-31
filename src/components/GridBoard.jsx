import { getNodeClasses, cellId } from "../utils/grid";

export default function GridBoard({ grid, rows, cols, cell, onCellMouseDown, onCellMouseEnter }) {
  return (
    <div className="flex-1 flex items-center justify-center overflow-auto p-6">
      <div
        className="inline-grid border border-slate-700"
        style={{
          gridTemplateColumns: `repeat(${cols}, ${cell}px)`,
          gridTemplateRows: `repeat(${rows}, ${cell}px)`,
        }}
      >
        {grid.map((row) =>
          row.map((node) => (
            <div
              key={`${node.row}-${node.col}`}
              id={cellId(node.row, node.col)}
              className={getNodeClasses(node)}
              onMouseDown={() => onCellMouseDown(node.row, node.col)}
              onMouseEnter={() => onCellMouseEnter(node.row, node.col)}
            />
          ))
        )}
      </div>
    </div>
  );
}
