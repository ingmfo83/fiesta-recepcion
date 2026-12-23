import DeleteButton from "@/components/delete-button";
import { db } from "@/db";
import { events, invitations, tables } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteTable } from "../../actions";

export default async function EventTablesPage({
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
      shape: tables.shape,
      assignedPeople: sql<number>`COALESCE(SUM(CASE WHEN ${invitations.status} != 'cancelled' THEN ${invitations.partySize} ELSE 0 END), 0)`.as("assigned"),
    })
    .from(tables)
    .leftJoin(invitations, eq(invitations.tableId, tables.id))
    .where(eq(tables.eventId, eventId))
    .groupBy(tables.id)
    .orderBy(tables.createdAt, tables.name );

  return (
    <div>
      <div className="mb-6">
        <Link href="/tables" className="text-sm text-indigo-600 hover:underline">
          ← Volver a eventos
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 mt-2">{event.name}</h1>
        <p className="text-gray-600">Mesas del evento</p>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Mesa</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sección</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Forma</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Capacidad</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Asignadas</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Disponibles</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {eventTables.map((table) => {
              const available = table.capacity - Number(table.assignedPeople || 0);
              return (
                <tr key={table.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium">{table.name}</td>
                  <td className="px-6 py-4 text-sm">{table.section || "-"}</td>
                  <td className="px-6 py-4 text-sm capitalize">{table.shape || "-"}</td>
                  <td className="px-6 py-4 text-sm">{table.capacity}</td>
                  <td className="px-6 py-4 text-sm">{table.assignedPeople}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      available <= 0 ? "bg-red-100 text-red-800" :
                      available <= 2 ? "bg-yellow-100 text-yellow-800" : "bg-green-100 text-green-800"
                    }`}>
                      {available}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm space-x-3">
                    <Link href={`/tables/${table.id}`} className="text-indigo-600 hover:underline">Editar</Link>
                    <DeleteButton action={deleteTable.bind(null, table.id)} label="Eliminar" />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}