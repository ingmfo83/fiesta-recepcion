import { db } from "@/db";
import { events, invitations, tables } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import ZoomableMap from "@/components/zoomable-map";

import { markers } from "@/db/schema";

async function EventSeatsMap({ eventId }: { eventId: string }) {
  const [event] = await db.select().from(events).where(eq(events.id, eventId));
  if (!event) notFound();

  const allTables = await db
    .select({
      id: tables.id,
      name: tables.name,
      section: tables.section,
      capacity: tables.capacity,
      shape: tables.shape,
      positionX: tables.positionX,
      positionY: tables.positionY,
      occupied: sql<number>`COALESCE(SUM(CASE WHEN ${invitations.status} = 'checked_in' THEN ${invitations.partySize} ELSE 0 END), 0)`.as("occupied"),
      assigned: sql<number>`COALESCE(SUM(CASE WHEN ${invitations.status} != 'cancelled' THEN ${invitations.partySize} ELSE 0 END), 0)`.as("assigned"),
    })
    .from(tables)
    .leftJoin(invitations, eq(invitations.tableId, tables.id))
    .where(eq(tables.eventId, eventId))
    .groupBy(tables.id)
    .orderBy(tables.name);

    const eventMarkers = await db
  .select()
  .from(markers)
  .where(eq(markers.eventId, eventId));

  // Invitaciones para tooltips
  const invitationsData = await db
    .select({
      tableId: invitations.tableId,
      groupName: invitations.groupName,
      partySize: invitations.partySize,
    })
    .from(invitations)
    .where(sql`${invitations.status} != 'cancelled' AND ${invitations.eventId} = ${eventId}`);

  const groupsByTable: Record<string, { groupName: string; partySize: number }[]> = {};
  invitationsData.forEach((inv) => {
    if (!inv.tableId) return;
    if (!groupsByTable[inv.tableId]) groupsByTable[inv.tableId] = [];
    groupsByTable[inv.tableId].push({
      groupName: inv.groupName,
      partySize: inv.partySize,
    });
  });

  return (
    <div>
      <div className="mb-6">
        <Link href="/mapa-sillas" className="text-sm text-indigo-600 hover:underline">
          ← Volver a eventos
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 mt-2">{event.name}</h1>
        <p className="text-gray-600">Mapa de sillas del evento</p>
      </div>


<ZoomableMap contentWidth={1800} contentHeight={1200}>
  <div className="relative w-full h-full">
    
        {allTables.map((table) => {
          const occupied = Number(table.occupied || 0);
          const assigned = Number(table.assigned || 0);
          const groups = groupsByTable[table.id] || [];

          const seats: { status: "occupied" | "assigned" | "available"; groupName?: string }[] = [];
          let occupiedLeft = occupied;
          let assignedLeft = assigned - occupied;

          for (const group of groups) {
            const takeOcc = Math.min(group.partySize, occupiedLeft);
            for (let i = 0; i < takeOcc; i++) seats.push({ status: "occupied", groupName: group.groupName });
            occupiedLeft -= takeOcc;

            const rem = group.partySize - takeOcc;
            const takeAss = Math.min(rem, assignedLeft);
            for (let i = 0; i < takeAss; i++) seats.push({ status: "assigned", groupName: group.groupName });
            assignedLeft -= takeAss;
          }
          while (seats.length < table.capacity) seats.push({ status: "available" });

          const x = table.positionX ?? 200;
          const y = table.positionY ?? 200;
          const shapeClass =
            table.shape === "round" ? "rounded-full w-28 h-28" :
            table.shape === "square" ? "rounded-lg w-28 h-28" : "rounded-md w-36 h-20";

          return (
            <div key={table.id} className="absolute" style={{ left: x, top: y, transform: "translate(-50%, -50%)" }}>
              <div className="relative" style={{ width: 280, height: 280 }}>
                {seats.map((seat, i) => {
                  const angle = (i / table.capacity) * 2 * Math.PI - Math.PI / 2;
                  const r = 115;
                  const sx = Math.cos(angle) * r;
                  const sy = Math.sin(angle) * r;

                  return (
                    <div
                      key={i}
                      className={`absolute w-7 h-7 rounded-full border-2 flex items-center justify-center text-[10px] font-medium group ${
                        seat.status === "occupied" ? "bg-red-500 border-red-600 text-white" :
                        seat.status === "assigned" ? "bg-yellow-400 border-yellow-500 text-yellow-900" :
                        "bg-green-400 border-green-500 text-green-900"
                      }`}
                      style={{ left: `calc(50% + ${sx}px - 14px)`, top: `calc(50% + ${sy}px - 14px)` }}
                    >
                      {i + 1}
                      {seat.groupName && (
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-50">
                          <div className="bg-gray-900 text-white text-xs rounded px-2 py-1 whitespace-nowrap shadow">
                            {seat.groupName}
                          </div>
                        </div>
                      )}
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

               {/* Señalamientos */}
                    {eventMarkers.map((marker) => (
                        <div
                            key={marker.id}
                            className={`absolute px-3 py-1.5 rounded-lg text-white text-sm font-medium shadow z-10 pointer-events-none ${
                            marker.type === "entrance" ? "bg-green-600" :
                            marker.type === "emergency" ? "bg-red-600" :
                            marker.type === "bathroom" ? "bg-blue-600" :
                            marker.type === "stage" ? "bg-purple-600" : "bg-gray-600"
                            }`}
                            style={{
                            left: (marker.positionX || 100),
                            top: (marker.positionY || 100),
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