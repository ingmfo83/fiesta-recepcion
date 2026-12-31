"use client";

import DraggableMarker from "@/components/draggable-marker";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { updateTablePosition, updateTableShape } from "./actions";

type Shape = "round" | "square" | "rectangular";

type Table = {
  id: string;
  name: string;
  section: string | null;
  capacity: number;
  shape: Shape | null;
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

const SHAPES: { value: Shape; icon: string; label: string }[] = [
  { value: "round", icon: "●", label: "Redonda" },
  { value: "square", icon: "■", label: "Cuadrada" },
  { value: "rectangular", icon: "▬", label: "Rectangular" },
];

const CANVAS_W = 3000;
const CANVAS_H = 1800;
const MIN_ZOOM = 0.15;
const MAX_ZOOM = 2;

export default function MapEditor({
  initialTables,
  initialMarkers = [],
}: {
  initialTables: Table[];
  initialMarkers?: Marker[];
  salonHeight?: number;
}) {
  const [tables, setTables] = useState(() =>
    initialTables.map((t, index) => ({
      ...t,
      positionX: t.positionX ?? 150 + (index % 5) * 180,
      positionY: t.positionY ?? 150 + Math.floor(index / 5) * 160,
    }))
  );
  const [dragging, setDragging] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const viewportRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const pendingScroll = useRef<{ left: number; top: number } | null>(null);

  const drag = useRef<{
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    x: number;
    y: number;
    moved: boolean;
  } | null>(null);

  const selected = tables.find((t) => t.id === selectedId);

  // ---------- Zoom ----------
  useLayoutEffect(() => {
    const el = viewportRef.current;
    if (el && pendingScroll.current) {
      el.scrollLeft = pendingScroll.current.left;
      el.scrollTop = pendingScroll.current.top;
      pendingScroll.current = null;
    }
  }, [zoom]);

  function applyZoom(next: number, left: number, top: number) {
    const el = viewportRef.current;
    if (!el) return;
    if (next === zoom) {
      el.scrollLeft = left;
      el.scrollTop = top;
      return;
    }
    pendingScroll.current = { left, top };
    setZoom(next);
  }

  // Acerca o aleja manteniendo el centro de la vista
  function zoomTo(value: number) {
    const el = viewportRef.current;
    if (!el) return;
    const next = Math.min(Math.max(value, MIN_ZOOM), MAX_ZOOM);
    const cx = (el.scrollLeft + el.clientWidth / 2) / zoom;
    const cy = (el.scrollTop + el.clientHeight / 2) / zoom;
    applyZoom(next, cx * next - el.clientWidth / 2, cy * next - el.clientHeight / 2);
  }

  // Muestra todas las mesas y señalamientos en pantalla
  function fitToScreen() {
    const el = viewportRef.current;
    const canvas = canvasRef.current;
    if (!el || !canvas) return;
    const items = Array.from(canvas.children) as HTMLElement[];
    if (items.length === 0) return;

    const pad = 60;
    const minX = Math.max(0, Math.min(...items.map((i) => i.offsetLeft)) - pad);
    const minY = Math.max(0, Math.min(...items.map((i) => i.offsetTop)) - pad);
    const maxX = Math.max(...items.map((i) => i.offsetLeft + i.offsetWidth)) + pad;
    const maxY = Math.max(...items.map((i) => i.offsetTop + i.offsetHeight)) + pad;

    const scale = Math.min(el.clientWidth / (maxX - minX), el.clientHeight / (maxY - minY), 1);
    const next = Math.max(scale, MIN_ZOOM);
    applyZoom(next, minX * next, minY * next);
  }

  useEffect(() => {
    if (window.innerWidth < 1024) fitToScreen();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isFullscreen]);

  // ---------- Arrastre ----------
  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>, id: string, x: number, y: number) {
    if (e.button !== 0) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id, startX: e.clientX, startY: e.clientY, origX: x, origY: y, x, y, moved: false };
    setSelectedId(id);
    setDragging(id);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved && Math.abs(dx) + Math.abs(dy) < 6) return;

    d.moved = true;
    d.x = Math.max(0, Math.round(d.origX + dx / zoom));
    d.y = Math.max(0, Math.round(d.origY + dy / zoom));
    const { id, x, y } = d;
    setTables((prev) => prev.map((t) => (t.id === id ? { ...t, positionX: x, positionY: y } : t)));
  }

  async function handlePointerUp() {
    const d = drag.current;
    drag.current = null;
    setDragging(null);
    if (d?.moved) await updateTablePosition(d.id, d.x, d.y);
  }

  async function changeShape(tableId: string, newShape: Shape) {
    setTables((prev) => prev.map((t) => (t.id === tableId ? { ...t, shape: newShape } : t)));
    await updateTableShape(tableId, newShape);
  }

  const btn = "h-10 min-w-10 px-2 flex items-center justify-center text-sm font-medium hover:bg-gray-100 rounded";

  return (
    <div className={isFullscreen ? "fixed inset-0 z-50 bg-white p-2 sm:p-4 flex flex-col" : "w-full"}>
      {/* Controles de zoom */}
      <div className="flex flex-wrap items-center gap-1 mb-2">
        <div className="flex gap-1 bg-white rounded-lg shadow border p-1">
          <button type="button" className={btn} aria-label="Alejar" onClick={() => zoomTo(zoom - 0.15)}>−</button>
          <button type="button" className={btn} aria-label="Acercar" onClick={() => zoomTo(zoom + 0.15)}>+</button>
          <button type="button" className={btn} onClick={() => zoomTo(1)}>1:1</button>
          <button type="button" className={btn} onClick={fitToScreen}>Ajustar</button>
          <button
            type="button"
            className={btn}
            title="Pantalla completa"
            onClick={() => setIsFullscreen(!isFullscreen)}
          >
            {isFullscreen ? "✕" : "⛶"}
          </button>
        </div>
        <span className="text-xs text-gray-500 ml-auto">{Math.round(zoom * 100)}%</span>
      </div>

      {/* Barra para cambiar la forma de la mesa seleccionada */}
      <div className="mb-3 min-h-[60px] flex flex-wrap items-center gap-2 bg-white border rounded-lg px-3 py-2">
        {selected ? (
          <>
            <span className="text-sm font-semibold text-gray-900 mr-2">{selected.name}:</span>
            {SHAPES.map((s) => (
              <button
                key={s.value}
                type="button"
                onClick={() => changeShape(selected.id, s.value)}
                className={`px-3 py-2 rounded-md text-sm border ${
                  selected.shape === s.value
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-white text-gray-700 border-gray-300"
                }`}
              >
                {s.icon} {s.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              className="ml-auto px-2 py-2 text-sm text-gray-600"
            >
              ✕
            </button>
          </>
        ) : (
          <span className="text-sm text-gray-600">
            Toca una mesa para cambiar su forma o un señalamiento para editarlo. Arrastra para mover.
          </span>
        )}
      </div>

      <div
        ref={viewportRef}
        className={`relative w-full bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl ${
          isFullscreen ? "flex-1 min-h-0" : "h-[65vh] lg:h-[720px]"
        }`}
        style={{ overflow: "auto" }}
      >
        <div style={{ width: CANVAS_W * zoom, height: CANVAS_H * zoom }}>
          <div
            ref={canvasRef}
            data-zoom={zoom}
            style={{
              position: "relative",
              width: CANVAS_W,
              height: CANVAS_H,
              backgroundColor: "#f9fafb",
              transform: `scale(${zoom})`,
              transformOrigin: "top left",
            }}
          >
            {tables.map((table) => (
              <div
                key={table.id}
                onPointerDown={(e) => handlePointerDown(e, table.id, table.positionX, table.positionY)}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className={`group absolute cursor-move select-none flex flex-col items-center justify-center border-4 bg-white shadow-lg text-center ${
                  table.shape === "round" ? "rounded-full" :
                  table.shape === "square" ? "rounded-lg" : "rounded-md"
                } ${selectedId === table.id ? "border-indigo-500" : ""} ${
                  dragging === table.id ? "z-50 shadow-2xl" : "z-20"
                }`}
                style={{
                  left: table.positionX,
                  top: table.positionY,
                  width: table.shape === "rectangular" ? 150 : 120,
                  height: table.shape === "rectangular" ? 90 : 120,
                  touchAction: "none",
                }}
              >
                <div className="font-bold text-sm">{table.name}</div>
                <div className="text-xs text-gray-500">{table.capacity}</div>

                <div
                  onPointerDown={(e) => e.stopPropagation()}
                  className="absolute -bottom-8 left-1/2 -translate-x-1/2 hidden pointer-fine:flex gap-1 opacity-0 group-hover:opacity-100 bg-white rounded shadow px-1 py-0.5 z-30 border text-xs"
                >
                  {SHAPES.map((s) => (
                    <button
                      key={s.value}
                      type="button"
                      title={s.label}
                      onClick={(e) => {
                        e.stopPropagation();
                        changeShape(table.id, s.value);
                      }}
                    >
                      {s.icon}
                    </button>
                  ))}
                </div>
              </div>
            ))}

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
    </div>
  );
}