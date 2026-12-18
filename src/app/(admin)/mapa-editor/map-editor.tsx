"use client";

import { useState } from "react";
import { updateTablePosition, updateTableShape } from "./actions";

type Table = {
  id: string;
  name: string;
  section: string | null;
  capacity: number;
  shape: "round" | "square" | "rectangular" | null;
  positionX: number | null;
  positionY: number | null;
};

export default function MapEditor({ 
  initialTables, 
  salonWidth = 1200, 
  salonHeight = 800 
}: { 
  initialTables: Table[];
  salonWidth?: number;
  salonHeight?: number;
}) {
  const [tables, setTables] = useState(initialTables);
  const [dragging, setDragging] = useState<string | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  function handleMouseDown(e: React.MouseEvent, tableId: string) {
    const table = tables.find((t) => t.id === tableId);
    if (!table) return;

    setDragging(tableId);
    setOffset({
      x: e.clientX - (table.positionX || 100),
      y: e.clientY - (table.positionY || 100),
    });
  }

  function handleMouseMove(e: React.MouseEvent) {
    if (!dragging) return;

    const newX = e.clientX - offset.x;
    const newY = e.clientY - offset.y;

    setTables((prev) =>
      prev.map((t) =>
        t.id === dragging ? { ...t, positionX: Math.max(0, newX), positionY: Math.max(0, newY) } : t
      )
    );
  }

  async function handleMouseUp() {
    if (!dragging) return;

    const table = tables.find((t) => t.id === dragging);
    if (table) {
      await updateTablePosition(table.id, table.positionX || 100, table.positionY || 100);
    }

    setDragging(null);
  }

  async function changeShape(tableId: string, newShape: "round" | "square" | "rectangular") {
    setTables((prev) =>
      prev.map((t) => (t.id === tableId ? { ...t, shape: newShape } : t))
    );

    await updateTableShape(tableId, newShape);
  }

  return (
    <div
      className="relative bg-gray-100 border-2 border-dashed border-gray-300 rounded-xl w-full h-[1200px] overflow-auto"
      style={{ width: "100%", height: salonHeight, minHeight: 600 }}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <div className="absolute top-3 left-3 text-sm text-gray-500 bg-white/80 px-2 py-1 rounded z-20">
        Arrastra las mesas para posicionarlas. Pasa el mouse sobre una mesa para cambiar su forma.
      </div>

      {tables.map((table) => (
        <div
          key={table.id}
          onMouseDown={(e) => handleMouseDown(e, table.id)}
          className={`absolute cursor-move select-none flex flex-col items-center justify-center border-4 bg-white shadow-lg text-center transition-shadow hover:shadow-xl ${
            table.shape === "round" ? "rounded-full" : table.shape === "square" ? "rounded-lg" : "rounded-md"
          } ${dragging === table.id ? "z-50 shadow-2xl scale-105" : "z-10"}`}
          style={{
            left: table.positionX || 100,
            top: table.positionY || 100,
            width: table.shape === "rectangular" ? 140 : 110,
            height: table.shape === "rectangular" ? 80 : 110,
          }}
        >
          <div className="font-bold text-sm">{table.name}</div>
          <div className="text-xs text-gray-500">{table.capacity} sillas</div>
          {table.section && <div className="text-xs text-gray-400">{table.section}</div>}

          {/* Menú de forma (aparece al pasar el mouse) */}
          <div className="absolute -bottom-9 left-1/2 -translate-x-1/2 flex gap-1 opacity-0 hover:opacity-100 transition-opacity bg-white rounded shadow-md px-1 py-0.5 z-30 border">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                changeShape(table.id, "round");
              }}
              className="text-xs px-2 py-0.5 rounded hover:bg-gray-100"
              title="Redonda"
            >
              ●
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                changeShape(table.id, "square");
              }}
              className="text-xs px-2 py-0.5 rounded hover:bg-gray-100"
              title="Cuadrada"
            >
              ■
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                changeShape(table.id, "rectangular");
              }}
              className="text-xs px-2 py-0.5 rounded hover:bg-gray-100"
              title="Rectangular"
            >
              ▬
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}