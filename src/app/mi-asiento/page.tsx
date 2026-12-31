"use client";

import {
  Armchair,
  Bath,
  CircleCheck,
  CircleX,
  Clock,
  Compass,
  DoorOpen,
  MapPin,
  Music,
  PartyPopper,
  Siren,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import SearchForm from "./search-form";

const MARKERS: Record<string, { bg: string; icon: LucideIcon; name: string }> = {
  entrance: { bg: "bg-green-600", icon: DoorOpen, name: "Entrada" },
  emergency: { bg: "bg-red-600", icon: Siren, name: "Emergencia" },
  bathroom: { bg: "bg-blue-600", icon: Bath, name: "Baños" },
  stage: { bg: "bg-purple-600", icon: Music, name: "Escenario" },
  other: { bg: "bg-gray-600", icon: MapPin, name: "Otro" },
};

const STATUS: Record<string, { text: string; style: string; icon: LucideIcon }> = {
  checked_in: { text: "Ya ingresaste", style: "bg-green-100 text-green-800", icon: CircleCheck },
  pending: { text: "Te esperamos", style: "bg-amber-100 text-amber-800", icon: Clock },
  cancelled: { text: "Cancelada", style: "bg-red-100 text-red-800", icon: CircleX },
  no_show: { text: "No asistió", style: "bg-gray-200 text-gray-800", icon: CircleX },
};

const CSS = `
.seat-hero { background: linear-gradient(120deg, #1e1b4b 0%, #4338ca 55%, #7e22ce 100%); }
.seat-floor { background-color: #f8fafc; background-image: radial-gradient(#cbd5e1 1px, transparent 1px); background-size: 20px 20px; }
.my-table { animation: seat-glow 1.8s ease-out infinite; }
@keyframes seat-glow { 0% { box-shadow: 0 0 0 0 rgb(99 102 241 / 0.7); } 100% { box-shadow: 0 0 0 18px rgb(99 102 241 / 0); } }
@media (prefers-reduced-motion: reduce) { .my-table { animation: none; } }
`;

function SeatMap({ tables, markers, myTableId }: { tables: any[]; markers: any[]; myTableId: string }) {
  const [picked, setPicked] = useState<string | null>(null);
  const items = [...tables, ...markers];
  const xs = items.map((i) => i.positionX || 100);
  const ys = items.map((i) => i.positionY || 100);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const rangeX = Math.max(...xs) - minX;
  const rangeY = Math.max(...ys) - minY;

  // Conserva la proporción real del salón
  const left = (x: number) => (rangeX ? 8 + (((x || 100) - minX) / rangeX) * 84 : 50);
  const top = (y: number) => (rangeY ? 12 + (((y || 100) - minY) / rangeY) * 76 : 50);
  const ratio = rangeX && rangeY ? Math.min(Math.max(rangeX / rangeY, 0.9), 1.8) : 1.5;
  const usedTypes = Object.keys(MARKERS).filter((t) => markers.some((m) => (MARKERS[m.type] ? m.type : "other") === t));

  return (
    <section className="bg-white rounded-3xl shadow-lg border border-gray-100 p-4 sm:p-6">
      <div className="flex items-center gap-2 mb-1">
        <MapPin size={20} className="text-indigo-600" />
        <h3 className="text-lg font-semibold text-gray-900">Ubicación en el salón</h3>
      </div>
      <p className="text-sm text-gray-600 mb-4">
        {picked || "Tu mesa está iluminada. Toca cualquier elemento para ver su nombre."}
      </p>

      <div className="overflow-x-auto rounded-2xl border border-gray-200">
        <div className="seat-floor relative min-w-[520px] max-h-[560px]" style={{ aspectRatio: ratio }}>
          {markers.map((m) => {
            const s = MARKERS[m.type] || MARKERS.other;
            const Icon = s.icon;
            return (
              <button
                key={m.id}
                type="button"
                title={m.label}
                onClick={() => setPicked(`${s.name}: ${m.label}`)}
                className={`absolute z-10 flex items-center gap-1 px-2 py-1 rounded-lg text-white text-xs font-medium shadow whitespace-nowrap ${s.bg}`}
                style={{ left: `${left(m.positionX)}%`, top: `${top(m.positionY)}%`, translate: "-50% -50%" }}
              >
                <Icon size={14} /> {m.label}
              </button>
            );
          })}

          {tables.map((t) => {
            const mine = t.id === myTableId;
            return (
              <button
                key={t.id}
                type="button"
                title={t.name}
                onClick={() => setPicked(mine ? `${t.name} (tu mesa)` : t.name)}
                className={`absolute flex items-center justify-center text-[10px] font-semibold leading-tight ${
                  t.shape === "round" ? "rounded-full" : "rounded-lg"
                } ${mine ? "my-table z-20 bg-indigo-600 text-white border-2 border-white" : "z-[5] bg-white text-gray-700 border border-gray-300 shadow-sm"}`}
                style={{
                  left: `${left(t.positionX)}%`,
                  top: `${top(t.positionY)}%`,
                  width: t.shape === "rectangular" ? 68 : 52,
                  height: t.shape === "rectangular" ? 40 : 52,
                  translate: "-50% -50%",
                  scale: mine ? "1.15" : undefined,
                }}
              >
                <span className="px-1 line-clamp-2 break-words">{t.name}</span>
                {mine && (
                  <span className="absolute -top-5 left-1/2 -translate-x-1/2 bg-pink-500 text-white text-[10px] px-2 rounded-full whitespace-nowrap">
                    Tu mesa
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-2 mt-4 text-xs text-gray-700">
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-indigo-600" /> Tu mesa</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-white border border-gray-400" /> Otras mesas</span>
        {usedTypes.map((t) => (
          <span key={t} className="flex items-center gap-1.5">
            <span className={`w-3 h-3 rounded ${MARKERS[t].bg}`} /> {MARKERS[t].name}
          </span>
        ))}
      </div>
      <p className="sm:hidden text-xs text-gray-600 mt-2">Desliza el plano hacia los lados para verlo completo.</p>
    </section>
  );
}

export default function MiAsientoPage() {
  const [result, setResult] = useState<any>(null);
  const status = result ? STATUS[result.status] || STATUS.pending : null;

  return (
    <div className="min-h-screen bg-slate-100 pb-12">
      <style>{CSS}</style>

      <header className="seat-hero text-white text-center px-4 pt-12 pb-24 rounded-b-[2.5rem]">
        <span className="inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-gradient-to-br from-amber-300 to-pink-500 shadow-lg mb-4">
          <PartyPopper size={28} />
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Encuentra tu asiento</h1>
        <p className="mt-2 text-indigo-100">Escribe el código que aparece en tu invitación</p>
      </header>

      <div className="max-w-4xl mx-auto px-4 -mt-14">
        <SearchForm onResult={setResult} />

        {result && status && (
          <div className="mt-8 space-y-6 animate-in">
            <section className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden grid md:grid-cols-5">
              {result.eventImage && (
                <div className="md:col-span-2 bg-indigo-50 flex items-center justify-center p-4">
                  <img
                    src={result.eventImage}
                    alt={result.eventName || "Evento"}
                    className="max-h-56 md:max-h-72 w-auto object-contain rounded-xl"
                  />
                </div>
              )}

              <div className={`p-6 ${result.eventImage ? "md:col-span-3" : "md:col-span-5"}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-purple-700 uppercase tracking-wide">{result.eventName}</p>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${status.style}`}>
                    <status.icon size={14} /> {status.text}
                  </span>
                </div>

                <h2 className="mt-3 text-2xl sm:text-3xl font-bold text-gray-900 break-words">{result.groupName}</h2>

                <div className="mt-5 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-4 flex items-center gap-4">
                  <Armchair size={36} className="shrink-0" />
                  <div>
                    <p className="text-xs uppercase tracking-wider text-indigo-100">Tu mesa</p>
                    <p className="text-2xl font-bold">{result.tableName || "Por asignar"}</p>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-amber-50 p-3">
                    <p className="flex items-center gap-1.5 text-xs font-medium text-amber-800"><Users size={15} /> Personas</p>
                    <p className="mt-1 text-lg font-semibold text-gray-900">{result.partySize}</p>
                  </div>
                  <div className="rounded-2xl bg-sky-50 p-3">
                    <p className="flex items-center gap-1.5 text-xs font-medium text-sky-800"><Compass size={15} /> Sección</p>
                    <p className="mt-1 text-lg font-semibold text-gray-900 break-words">{result.section || "-"}</p>
                  </div>
                </div>
              </div>
            </section>

            {result.allTables?.length > 0 && (
              <SeatMap tables={result.allTables} markers={result.markers || []} myTableId={result.tableId} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}