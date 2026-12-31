"use client";

import { useEffect, useRef, useState } from "react";

type SeatInfo = {
  seat: string;
  table: string;
  status: string;
  group: string;
  guest: string;
  size: string;
};

function readSeat(target: EventTarget): SeatInfo | null {
  const el = (target as HTMLElement).closest<HTMLElement>("[data-seat]");
  if (!el) return null;
  const d = el.dataset;
  return {
    seat: d.seat || "",
    table: d.table || "",
    status: d.status || "",
    group: d.group || "",
    guest: d.guest || "",
    size: d.size || "",
  };
}

export default function ZoomableMap({
  children,
  contentWidth = 1600,
  contentHeight = 1000,
}: {
  children: React.ReactNode;
  contentWidth?: number;
  contentHeight?: number;
}) {
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hovered, setHovered] = useState<SeatInfo | null>(null);
  const [selected, setSelected] = useState<SeatInfo | null>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  function fitToScreen() {
    const el = viewportRef.current;
    if (!el) return;
    const scale = Math.min(el.clientWidth / contentWidth, el.clientHeight / contentHeight, 1);
    setZoom(Math.max(scale, 0.15));
  }

  useEffect(() => {
    if (window.innerWidth < 1024) fitToScreen();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const info = hovered || selected;
  const btn = "h-10 min-w-10 px-2 flex items-center justify-center text-sm font-medium hover:bg-gray-100 rounded";

  return (
    <div className={isFullscreen ? "fixed inset-0 z-50 bg-white p-2 sm:p-4 flex flex-col" : "relative"}>
      <div className="flex flex-wrap items-center gap-1 mb-2">
        <div className="flex gap-1 bg-white rounded-lg shadow border p-1">
          <button className={btn} aria-label="Alejar" onClick={() => setZoom((z) => Math.max(z - 0.15, 0.15))}>−</button>
          <button className={btn} aria-label="Acercar" onClick={() => setZoom((z) => Math.min(z + 0.15, 2))}>+</button>
          <button className={btn} onClick={() => setZoom(1)}>1:1</button>
          <button className={btn} onClick={fitToScreen}>Ajustar</button>
          <button className={btn} title="Pantalla completa" onClick={() => setIsFullscreen(!isFullscreen)}>
            {isFullscreen ? "✕" : "⛶"}
          </button>
        </div>
        <span className="text-xs text-gray-500 ml-auto">{Math.round(zoom * 100)}%</span>
      </div>

      <div
        ref={viewportRef}
        className={`overflow-auto border-2 border-dashed border-gray-300 rounded-xl bg-gray-50 ${
          isFullscreen ? "flex-1 min-h-0" : "h-[65vh] lg:h-[680px]"
        }`}
        onClick={(e) => {
          setSelected(readSeat(e.target));
          setHovered(null);
        }}
        onPointerOver={(e) => {
          if (e.pointerType === "mouse") setHovered(readSeat(e.target));
        }}
        onPointerLeave={() => setHovered(null)}
      >
        <div style={{ width: contentWidth * zoom, height: contentHeight * zoom }}>
          <div
            className="relative origin-top-left"
            style={{ transform: `scale(${zoom})`, width: contentWidth, height: contentHeight }}
          >
            {children}
          </div>
        </div>
      </div>

      {info && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:w-80 z-50 bg-gray-900 text-white rounded-xl shadow-2xl p-4 text-sm">
          {selected && !hovered && (
            <button
              aria-label="Cerrar"
              onClick={() => setSelected(null)}
              className="absolute top-2 right-2 w-8 h-8 rounded text-white"
            >
              ✕
            </button>
          )}
          <p className="text-base font-semibold pr-8">{info.group || "Silla libre"}</p>
          {info.guest && <p className="mt-1">Invitado: {info.guest}</p>}
          <p className="mt-1 text-gray-200">{info.table} · Silla {info.seat}</p>
          {info.size && <p className="text-gray-200">Grupo de {info.size}</p>}
          <p className="mt-1 font-medium">{info.status}</p>
        </div>
      )}
    </div>
  );
}