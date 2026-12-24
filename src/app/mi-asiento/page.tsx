"use client";

import { useState } from "react";
import SearchForm from "./search-form";

export default function MiAsientoPage() {
  const [result, setResult] = useState<any>(null);

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-center text-gray-900 mb-2">
          Consulta tu asiento
        </h1>
        <p className="text-center text-gray-600 mb-8">
          Ingresa el código de tu invitación
        </p>

        <SearchForm onResult={setResult} />

   {result && (
  <div className="mt-10 space-y-8 animate-in fade-in duration-500">
    {/* Imagen del evento */}
    {result.eventImage && (
      <div className="flex justify-center">
        <img
          src={result.eventImage}
          alt={result.eventName || "Evento"}
          className="h-52 w-auto object-contain rounded-lg shadow-md border"
        />
      </div>
    )}

    {/* Tarjeta de información */}
    <div className="bg-white rounded-2xl shadow-sm border p-6">
      <div className="text-center mb-4">
        <p className="text-sm text-gray-500">Grupo</p>
        <h2 className="text-2xl font-semibold text-gray-900">{result.groupName}</h2>
      </div>

      <div className="grid grid-cols-2 gap-6 text-sm">
        <div className="text-center">
          <p className="text-gray-500">Mesa</p>
          <p className="font-medium text-lg text-gray-900">{result.tableName || "-"}</p>
        </div>
        <div className="text-center">
          <p className="text-gray-500">Personas</p>
          <p className="font-medium text-lg text-gray-900">{result.partySize}</p>
        </div>
        <div className="text-center">
          <p className="text-gray-500">Sección</p>
          <p className="font-medium text-gray-900">{result.section || "-"}</p>
        </div>
        <div className="text-center">
          <p className="text-gray-500">Estado</p>
          <p className={`font-medium ${result.status === "checked_in" ? "text-green-600" : "text-gray-900"}`}>
            {result.status === "checked_in" ? "Ya ingresó" : "Pendiente"}
          </p>
        </div>
      </div>
    </div>
           {/* Mini mapa con escala automática */}
                    {result.allTables && result.allTables.length > 0 && (() => {
                    // Calcular límites reales de las posiciones
                    const positions = result.allTables.map((t: any) => ({
                        x: t.positionX || 100,
                        y: t.positionY || 100,
                    }));

                    const minX = Math.min(...positions.map((p: any) => p.x));
                    const maxX = Math.max(...positions.map((p: any) => p.x));
                    const minY = Math.min(...positions.map((p: any) => p.y));
                    const maxY = Math.max(...positions.map((p: any) => p.y));

                    const rangeX = maxX - minX || 1;
                    const rangeY = maxY - minY || 1;

                    // Margen interno (8% a cada lado)
                    const margin = 8;

                    function getLeft(x: number) {
                        return margin + ((x - minX) / rangeX) * (100 - margin * 2);
                    }

                    function getTop(y: number) {
                        return margin + ((y - minY) / rangeY) * (100 - margin * 2);
                    }

                    return (
                        <div>
                        <p className="text-sm font-medium text-gray-700 mb-3">Ubicación en el salón</p>
                        
                        <div className="relative bg-gray-100 border-2 border-dashed border-gray-300 rounded-xl h-[440px] overflow-hidden">
                            {/* Mesas */}
                            {result.allTables.map((table: any) => {
                            const isMyTable = table.id === result.tableId;
                            const left = getLeft(table.positionX || 100);
                            const top = getTop(table.positionY || 100);

                            return (
                                <div
                                key={table.id}
                                className={`absolute flex items-center justify-center text-xs font-medium shadow ${
                                    isMyTable
                                    ? "bg-indigo-600 text-white z-20 scale-110 border-2 border-indigo-800"
                                    : "bg-white text-gray-700 border border-gray-300"
                                } ${table.shape === "round" ? "rounded-full" : "rounded-lg"}`}
                                style={{
                                    left: `${left}%`,
                                    top: `${top}%`,
                                    width: "50px",
                                    height: "50px",
                                    transform: "translate(-50%, -50%)",
                                }}
                                title={table.name}
                                >
                                <span className="text-center leading-tight px-1">{table.name}</span>
                                {isMyTable && (
                                    <span className="absolute -top-5 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-[10px] px-1.5 rounded whitespace-nowrap">
                                    Tu mesa
                                    </span>
                                )}
                                </div>
                            );
                            })}

                            {/* Señalamientos */}
                            {result.markers?.map((marker: any) => {
                            const left = getLeft(marker.positionX || 100);
                            const top = getTop(marker.positionY || 100);

                            return (
                                <div
                                key={marker.id}
                                className={`absolute px-2 py-1 rounded text-white text-xs font-medium shadow z-5 ${
                                    marker.type === "entrance" ? "bg-green-600" :
                                    marker.type === "emergency" ? "bg-red-600" :
                                    marker.type === "stage" ? "bg-purple-600" :
                                    marker.type === "bathroom" ? "bg-blue-600" : "bg-gray-600"
                                }`}
                                style={{
                                    left: `${left}%`,
                                    top: `${top}%`,
                                    transform: "translate(-50%, -50%)",
                                }}
                                >
                                {marker.label}
                                </div>
                            );
                            })}
                        </div>

                        <p className="text-xs text-gray-500 mt-2 text-center">
                            Distribución automática según las posiciones del salón
                        </p>
                        </div>
                    );
                    })()}

          </div>
        )}
      </div>
    </div>
  );
}