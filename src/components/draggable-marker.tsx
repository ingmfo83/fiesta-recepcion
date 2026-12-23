"use client";

import { updateMarkerPosition } from "@/app/(admin)/mapa-editor/market-actions";
import { useState } from "react";

const typeStyles: Record<string, string> = {
  entrance: "bg-green-600",
  emergency: "bg-red-600",
  bathroom: "bg-blue-600",
  stage: "bg-purple-600",
  other: "bg-gray-600",
};

export default function DraggableMarker({
  id,
  type,
  label,
  initialX,
  initialY,
}: {
  id: string;
  type: string;
  label: string;
  initialX: number;
  initialY: number;
}) {
  const [pos, setPos] = useState({ x: initialX, y: initialY });
  const [dragging, setDragging] = useState(false);

  function handleMouseDown(e: React.MouseEvent) {
    setDragging(true);
    const startX = e.clientX - pos.x;
    const startY = e.clientY - pos.y;

    function onMove(ev: MouseEvent) {
      setPos({
        x: ev.clientX - startX,
        y: ev.clientY - startY,
      });
    }

    function onUp() {
      setDragging(false);
      updateMarkerPosition(id, pos.x, pos.y);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    }

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  }

  return (
    <div
      onMouseDown={handleMouseDown}
      className={`absolute cursor-move px-3 py-1.5 rounded-lg text-white text-sm font-medium shadow-lg select-none ${
        typeStyles[type] || "bg-gray-600"
      } ${dragging ? "z-50 scale-105" : "z-20"}`}
      style={{ left: pos.x, top: pos.y }}
    >
      {label}
    </div>
  );
}