"use client";

import { useState } from "react";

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

  function toggleFullscreen() {
    setIsFullscreen(!isFullscreen);
  }

  return (
    <div className={isFullscreen ? "fixed inset-0 z-50 bg-white p-4" : "relative"}>
      {/* Controles */}
      <div className="absolute top-3 right-3 z-40 flex flex-col gap-1 bg-white rounded-lg shadow-lg border p-1">
        <button 
          onClick={() => setZoom(z => Math.min(z + 0.15, 2))} 
          className="w-9 h-9 flex items-center justify-center font-bold hover:bg-gray-100 rounded"
        >
          +
        </button>
        <button 
          onClick={() => setZoom(z => Math.max(z - 0.15, 0.3))} 
          className="w-9 h-9 flex items-center justify-center font-bold hover:bg-gray-100 rounded"
        >
          −
        </button>
        <button 
          onClick={() => setZoom(1)} 
          className="w-9 h-9 flex items-center justify-center text-xs hover:bg-gray-100 rounded"
        >
          1:1
        </button>
        <button 
          onClick={toggleFullscreen} 
          className="w-9 h-9 flex items-center justify-center text-xs hover:bg-gray-100 rounded"
          title="Pantalla completa"
        >
          ⛶
        </button>
      </div>

      {/* Área de visualización */}
      <div 
        className={`overflow-auto border-2 border-dashed border-gray-300 rounded-xl bg-gray-50 ${
          isFullscreen ? "h-[calc(100vh-80px)]" : "h-[680px]"
        }`}
      >
        <div
          className="relative origin-top-left"
          style={{
            transform: `scale(${zoom})`,
            width: contentWidth,
            height: contentHeight,
          }}
        >
          {children}
        </div>
      </div>

      <div className="text-right text-xs text-gray-500 mt-1">
        Zoom: {Math.round(zoom * 100)}% {isFullscreen && "· Pantalla completa"}
      </div>
    </div>
  );
}