import ZoomableMap from "@/components/zoomable-map";
import { db } from "@/db";
import { events, invitations, markers, tables } from "@/db/schema";
import { and, asc, eq, ne } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

type Seat = {
  status: "occupied" | "assigned" | "available";
  groupName?: string;
  guestName?: string;
  partySize?: number;
};

const STATUS_LABEL = {
  occupied: "Ya ingresó",
  assigned: "Asignada (pendiente)",
  available: "Disponible",
};

const STATUS_COLOR = {
  occupied: "bg-red-500 border-red-600 text-white",
  assigned: "bg-yellow-400 border-yellow-500 text-yellow-900",
  available: "bg-green-400 border-green-500 text-green-900",
};

async function EventSeatsMap({ eventId }: { eventId: string }) {
  const [event] = await db.select().from(events).where(eq(events.id, eventId));
  if (!event) notFound();

  const allTables = await db
    .select()
    .from(tables)
    .where(eq(tables.eventId, eventId))
    .orderBy(tables.name);

  const eventMarkers = await db
    .select()
    .from(markers)
    .where(eq(markers.eventId, eventId));

  const invitationsData = await db
    .select()
    .from(invitations)
    .where(and(eq(invitations.eventId, eventId), ne(invitations.status, "cancelled")))
    .orderBy(asc(invitations.createdAt));

  // Tamaño del mapa según la posición real de mesas y señalamientos
  const xs = [
    ...allTables.map((t) => t.positionX ?? 200),
    ...eventMarkers.map((m) => m.positionX || 100),
  ];
  const ys = [
    ...allTables.map((t) => t.positionY ?? 200),
    ...eventMarkers.map((m) => m.positionY || 100),
  ];
  const offsetX = xs.length ? 150 - Math.min(...xs) : 0;
  const offsetY = ys.length ? 150 - Math.min(...ys) : 0;
  const mapWidth = xs.length ? Math.max(...xs) + offsetX + 200 : 600;
  const mapHeight = ys.length ? Math.max(...ys) + offsetY + 160 : 400;

  return (
    <div>
      <div className="mb-4">
        <Link href="/mapa-sillas" className="text-sm text-indigo-600 hover:underline">
          ← Volver a eventos
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 mt-2">{event.name}</h1>
        <p className="text-gray-600">Toca o da clic en una silla para ver a quién pertenece.</p>
        <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-700">
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-red-500" /> Ingresó</span>
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-yellow-400" /> Asignada</span>
          <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-green-400" /> Disponible</span>
        </div>
      </div>

      <ZoomableMap contentWidth={mapWidth} contentHeight={mapHeight}>
        <div className="relative w-full h-full">
          {allTables.map((table) => {
            const seats: Seat[] = [];

            for (const inv of invitationsData) {
              if (inv.tableId !== table.id) continue;
              const names = Array.isArray(inv.individualNames) ? inv.individualNames : [];
              for (let i = 0; i < inv.partySize; i++) {
                seats.push({
                  status: inv.status === "checked_in" ? "occupied" : "assigned",
                  groupName: inv.groupName,
                  guestName: names[i],
                  partySize: inv.partySize,
                });
              }
            }

            const occupied = seats.filter((s) => s.status === "occupied").length;
            while (seats.length < table.capacity) seats.push({ status: "available" });

            const x = (table.positionX ?? 200) + offsetX;
            const y = (table.positionY ?? 200) + offsetY;
            const shapeClass =
              table.shape === "round" ? "rounded-full w-28 h-28" :
              table.shape === "square" ? "rounded-lg w-28 h-28" : "rounded-md w-36 h-20";

            return (
              <div
                key={table.id}
                className="absolute pointer-events-none"
                style={{ left: x, top: y, transform: "translate(-50%, -50%)" }}
              >
                <div className="relative" style={{ width: 280, height: 280 }}>
                  {seats.map((seat, i) => {
                    const angle = (i / seats.length) * 2 * Math.PI - Math.PI / 2;
                    const sx = Math.cos(angle) * 115;
                    const sy = Math.sin(angle) * 115;

                    return (
                      <div
                        key={i}
                        data-seat={i + 1}
                        data-table={table.name}
                        data-status={STATUS_LABEL[seat.status]}
                        data-group={seat.groupName || ""}
                        data-guest={seat.guestName || ""}
                        data-size={seat.partySize || ""}
                        className={`absolute w-7 h-7 rounded-full border-2 flex items-center justify-center text-[10px] font-medium cursor-pointer select-none pointer-events-auto ${STATUS_COLOR[seat.status]}`}
                        style={{ left: `calc(50% + ${sx}px - 14px)`, top: `calc(50% + ${sy}px - 14px)` }}
                      >
                        {i + 1}
                      </div>
                    );
                  })}

                  <div className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-white border-4 border-gray-300 flex flex-col items-center justify-center text-center shadow ${shapeClass}`}>
                    <div className="text-sm font-semibold">{table.name}</div>
                    <div className="text-xs text-gray-500">{occupied}/{table.capacity}</div>
                  </div>
                </div>
              </div>
            );
          })}

          {eventMarkers.map((marker) => (
            <div
              key={marker.id}
              className={`absolute px-3 py-1.5 rounded-lg text-white text-sm font-medium shadow z-10 pointer-events-none whitespace-nowrap ${
                marker.type === "entrance" ? "bg-green-600" :
                marker.type === "emergency" ? "bg-red-600" :
                marker.type === "bathroom" ? "bg-blue-600" :
                marker.type === "stage" ? "bg-purple-600" : "bg-gray-600"
              }`}
              style={{
                left: (marker.positionX || 100) + offsetX,
                top: (marker.positionY || 100) + offsetY,
              }}
            >
              {marker.label}
            </div>
          ))}
        </div>
      </ZoomableMap>
    </div>
  );
}

export default async function Page({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;

  return (
    <Suspense fallback={<div className="text-center py-20">Cargando mapa...</div>}>
      <EventSeatsMap eventId={eventId} />
    </Suspense>
  );
}