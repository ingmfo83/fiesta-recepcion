import { db } from "@/db";
import { events, tables } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { eq, sql } from "drizzle-orm";
import Link from "next/link";

export default async function TablesIndexPage() {
  const user = await getCurrentUser();
  const isAdmin = user?.role === "admin";

  const baseQuery = db
    .select({
      id: events.id,
      name: events.name,
      tableCount: sql<number>`COUNT(${tables.id})`.as("table_count"),
    })
    .from(events)
    .leftJoin(tables, eq(tables.eventId, events.id))
    .groupBy(events.id);

  //if (!isAdmin && user?.eventId) {
  //  query = query.where(eq(events.id, user.eventId));
 // }

  //const eventsList = await query.orderBy(events.name);


  const result = await (isAdmin || !user?.eventId
  ? baseQuery.orderBy(1)
  : baseQuery.where(eq(events.id, user.eventId))
);

  return (
    <div>
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mesas</h1>
          <p className="text-gray-600">Selecciona un evento para ver sus mesas</p>
        </div>
        <Link
          href="/tables/new"
          className="px-4 py-2 bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-700"
        >
          + Nueva Mesa
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {eventsList.map((event) => (
          <Link
            key={event.id}
            href={`/tables/evento/${event.id}`}
            className="block bg-white rounded-lg shadow p-6 hover:shadow-md transition border"
          >
            <h2 className="text-lg font-semibold text-gray-900">{event.name}</h2>
            <p className="text-sm text-gray-500 mt-1">
              {event.tableCount} mesa{Number(event.tableCount) !== 1 ? "s" : ""}
            </p>
            <div className="mt-4 text-sm text-indigo-600 font-medium">
              Ver mesas →
            </div>
          </Link>
        ))}
      </div>

      {eventsList.length === 0 && (
        <div className="text-center py-12 text-gray-500">No hay eventos.</div>
      )}
    </div>
  );
}