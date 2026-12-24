"use client";

import DraggableMarker from "@/components/draggable-marker";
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

type Marker = {
  id: string;
  type: string;
  label: string;
  positionX: number | null;
  positionY: number | null;
};

export default function MapEditor({
  initialTables,
  initialMarkers = [],
  salonHeight = 800,
}: {
  initialTables: Table[];
  initialMarkers?: Marker[];
  salonHeight?: number;
}) {
  const [tables, setTables] = useState(initialTables);
  const [dragging, setDragging] = useState<string | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  function handleMouseDown(e: React.MouseEvent, tableId: string) {
    e.stopPropagation();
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

    const newX = Math.max(0, e.clientX - offset.x);
    const newY = Math.max(0, e.clientY - offset.y);

    setTables((prev) =>
      prev.map((t) => (t.id === dragging ? { ...t, positionX: newX, positionY: newY } : t))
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
    setTables((prev) => prev.map((t) => (t.id === tableId ? { ...t, shape: newShape } : t)));
    await updateTableShape(tableId, newShape);
  }

  
  return (
  <div className="w-full overflow-hidden">
    <div
      className="relative bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl"
      style={{ 
        height: 720,
        overflow: "auto",
        overflowX: "auto",
        overflowY: "auto"
      }}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <div className="sticky top-3 left-3 text-xs text-gray-500 bg-white/90 px-2 py-1 rounded z-10 inline-block mb-2">
        Arrastra las mesas · Desplaza con las barras
      </div>

      {/* Contenedor interno con tamaño fijo grande */}
      <div
        style={{
          position: "relative",
          width: "3000px",
          height: "1800px",
          backgroundColor: "#f9fafb",
        }}
      >
        {/* Mesas */}
        {tables.map((table, index) => (
          <div
            key={table.id}
            onMouseDown={(e) => handleMouseDown(e, table.id)}
            className={`absolute cursor-move select-none flex flex-col items-center justify-center border-4 bg-white shadow-lg text-center ${
              table.shape === "round" ? "rounded-full" :
              table.shape === "square" ? "rounded-lg" : "rounded-md"
            } ${dragging === table.id ? "z-50 shadow-2xl" : "z-20"}`}
            style={{
              left: table.positionX ?? 150 + (index % 5) * 180,
              top: table.positionY ?? 150 + Math.floor(index / 5) * 160,
              width: table.shape === "rectangular" ? 150 : 120,
              height: table.shape === "rectangular" ? 90 : 120,
            }}
          >
            <div className="font-bold text-sm">{table.name}</div>
            <div className="text-xs text-gray-500">{table.capacity}</div>

            <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 flex gap-1 opacity-0 hover:opacity-100 bg-white rounded shadow px-1 py-0.5 z-30 border text-xs">
              <button type="button" onClick={(e) => { e.stopPropagation(); changeShape(table.id, "round"); }}>●</button>
              <button type="button" onClick={(e) => { e.stopPropagation(); changeShape(table.id, "square"); }}>■</button>
              <button type="button" onClick={(e) => { e.stopPropagation(); changeShape(table.id, "rectangular"); }}>▬</button>
            </div>
          </div>
        ))}

        {/* Señalamientos - solo una vez */}
        {initialMarkers.map((marker) => (
          <DraggableMarker
            key={marker.id}
            id={marker.id}
            type={marker.type}
            label={marker.label}
            initialX={marker.positionX || 100}
            initialY={marker.positionY || 100}
          />
        ))}
      </div>
    </div>
  </div>
);


}