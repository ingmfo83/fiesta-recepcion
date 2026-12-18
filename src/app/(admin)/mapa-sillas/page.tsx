import { db } from "@/db";
import { events, invitations, tables } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { eq, sql } from "drizzle-orm";
import Link from "next/link";
import { Suspense } from "react";

async function TablesWithSeats() {
  const user = await getCurrentUser();
  const isAdmin = user?.role === "admin";

  let query = db
    .select({
      id: tables.id,
      name: tables.name,
      section: tables.section,
      capacity: tables.capacity,
      shape: tables.shape,
      positionX: tables.positionX,
      positionY: tables.positionY,
      eventName: events.name,
      occupied: sql<number>`COALESCE(SUM(CASE WHEN ${invitations.status} = 'checked_in' THEN ${invitations.partySize} ELSE 0 END), 0)`.as("occupied"),
      assigned: sql<number>`COALESCE(SUM(CASE WHEN ${invitations.status} != 'cancelled' THEN ${invitations.partySize} ELSE 0 END), 0)`.as("assigned"),
    })
    .from(tables)
    .leftJoin(events, eq(tables.eventId, events.id))
    .leftJoin(invitations, eq(invitations.tableId, tables.id))
    .groupBy(tables.id, events.name);

  if (!isAdmin && user?.eventId) {
    query = query.where(eq(tables.eventId, user.eventId));
  }

  const allTables = await query.orderBy(tables.name);

  // Agrupar por evento
  const tablesByEvent: Record<string, typeof allTables> = {};
  allTables.forEach((table) => {
    const eventName = table.eventName || "Sin evento";
    if (!tablesByEvent[eventName]) tablesByEvent[eventName] = [];
    tablesByEvent[eventName].push(table);
  });

  return (
    <div className="space-y-16">
      {Object.entries(tablesByEvent).map(([eventName, eventTables]) => (
        <div key={eventName}>
          <h2 className="text-2xl font-bold text-gray-900 mb-6 pb-2 border-b">
            {eventName}
          </h2>

          <div
            className="relative bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl overflow-auto"
            style={{ height: 900 }}
          >
            {eventTables.map((table) => {
              const occupied = Number(table.occupied || 0);
              const assigned = Number(table.assigned || 0);
              const available = table.capacity - assigned;

              // Generar estado de cada silla
              const seats = Array.from({ length: table.capacity }, (_, i) => {
                if (i < occupied) return "occupied";
                if (i < assigned) return "assigned";
                return "available";
              });

              const x = table.positionX ?? 200;
              const y = table.positionY ?? 200;

              return (
                <div
                  key={table.id}
                  className="absolute"
                  style={{ left: x, top: y, transform: "translate(-50%, -50%)" }}
                >
                  <div className="relative" style={{ width: 260, height: 260 }}>
                    {/* Sillas alrededor */}
                    {seats.map((status, index) => {
                      const angle = (index / table.capacity) * 2 * Math.PI - Math.PI / 2;
                      const radius = 110;
                      const seatX = Math.cos(angle) * radius;
                      const seatY = Math.sin(angle) * radius;

                      return (
                        <div
                          key={index}
                          className={`absolute w-7 h-7 rounded-full border-2 flex items-center justify-center text-[10px] font-medium ${
                            status === "occupied"
                              ? "bg-red-500 border-red-600 text-white"
                              : status === "assigned"
                              ? "bg-yellow-400 border-yellow-500 text-yellow-900"
                              : "bg-green-400 border-green-500 text-green-900"
                          }`}
                          style={{
                            left: `calc(50% + ${seatX}px - 14px)`,
                            top: `calc(50% + ${seatY}px - 14px)`,
                          }}
                          title={`Silla ${index + 1}`}
                        >
                          {index + 1}
                        </div>
                      );
                    })}

                    {/* Mesa central */}
                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full bg-white border-4 border-gray-300 flex flex-col items-center justify-center text-center shadow">
                      <div className="text-sm font-semibold">{table.name}</div>
                      <div className="text-xs text-gray-500">{occupied}/{table.capacity}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {allTables.length === 0 && (
        <div className="text-center py-20 text-gray-500">No hay mesas para mostrar</div>
      )}
    </div>
  );
}

export default function MapSeatsPage() {
  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mapa de Sillas</h1>
          <p className="text-gray-600">Rojo = Ingresó · Amarillo = Asignado · Verde = Libre</p>
        </div>
        <Link href="/ocupacion" className="text-sm text-indigo-600 hover:underline">
          Ver ocupación
        </Link>
      </div>

      <Suspense fallback={<div className="text-center py-20 text-gray-500">Cargando mapa...</div>}>
        <TablesWithSeats />
      </Suspense>
    </div>
  );
}