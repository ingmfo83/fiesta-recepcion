import { db } from "@/db";
import { events, invitations, tables } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function EventOccupancyPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;

  const [event] = await db.select().from(events).where(eq(events.id, eventId));
  if (!event) notFound();

  const eventTables = await db
    .select({
      id: tables.id,
      name: tables.name,
      section: tables.section,
      capacity: tables.capacity,
      occupied: sql<number>`COALESCE(SUM(CASE WHEN ${invitations.status} = 'checked_in' THEN ${invitations.partySize} ELSE 0 END), 0)`.as("occupied"),
      assigned: sql<number>`COALESCE(SUM(CASE WHEN ${invitations.status} != 'cancelled' THEN ${invitations.partySize} ELSE 0 END), 0)`.as("assigned"),
    })
    .from(tables)
    .leftJoin(invitations, eq(invitations.tableId, tables.id))
    .where(eq(tables.eventId, eventId))
    .groupBy(tables.id)
    .orderBy(tables.name);

  return (
    <div>
      <div className="mb-6">
        <Link href="/ocupacion" className="text-sm text-indigo-600 hover:underline">
          ← Volver a eventos
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 mt-2">{event.name}</h1>
        <p className="text-gray-600">Ocupación de mesas</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {eventTables.map((table) => {
          const occupied = Number(table.occupied || 0);
          const assigned = Number(table.assigned || 0);
          const available = table.capacity - assigned;
          const percentage = Math.round((occupied / table.capacity) * 100);

          return (
            <div key={table.id} className="bg-white rounded-lg shadow p-5 border">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-semibold">{table.name}</h3>
                  <p className="text-sm text-gray-500">{table.section || "Sin sección"}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  available <= 0 ? "bg-red-100 text-red-700" :
                  available <= 2 ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700"
                }`}>
                  {available} libres
                </span>
              </div>

              <div className="space-y-1 text-sm">
                <div className="flex justify-between"><span className="text-gray-500">Capacidad</span><span>{table.capacity}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Asignados</span><span>{assigned}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Ingresaron</span><span className="text-green-600">{occupied}</span></div>
              </div>

              <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${percentage >= 100 ? "bg-red-500" : percentage >= 70 ? "bg-yellow-500" : "bg-green-500"}`}
                  style={{ width: `${Math.min(percentage, 100)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}