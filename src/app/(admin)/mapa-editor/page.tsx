import { db } from "@/db";
import { events, tables } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { eq, sql } from "drizzle-orm";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function MapEditorIndexPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    redirect("/dashboard");
  }

  const eventsWithCount = await db
    .select({
      id: events.id,
      name: events.name,
      tableCount: sql<number>`COUNT(${tables.id})`.as("table_count"),
    })
    .from(events)
    .leftJoin(tables, eq(tables.eventId, events.id))
    .groupBy(events.id)
    .orderBy(events.name);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Editor de Layout</h1>
        <p className="text-gray-600">Selecciona un evento para editar la posición de sus mesas</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {eventsWithCount.map((event) => (
          <Link
            key={event.id}
            href={`/mapa-editor/${event.id}`}
            className="block bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow border"
          >
            <h2 className="text-lg font-semibold text-gray-900">{event.name}</h2>
            <p className="text-sm text-gray-500 mt-1">
              {event.tableCount} mesa{Number(event.tableCount) !== 1 ? "s" : ""}
            </p>
            <div className="mt-4 text-sm text-indigo-600 font-medium">
              Editar layout →
            </div>
          </Link>
        ))}
      </div>

      {eventsWithCount.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No hay eventos creados.
        </div>
      )}
    </div>
  );
}