import { db } from "@/db";
import { events, invitations, tables } from "@/db/schema";
import { desc, eq, sql } from "drizzle-orm";
import Link from "next/link";
import { Suspense } from "react";


import DeleteButton from "@/components/delete-button";
import { deleteTable } from "./actions";

import { getCurrentUser } from "@/lib/auth";

async function TablesList() {const user = await getCurrentUser();
  const isAdmin = user?.role === "admin";

  let query = db
    .select({
      id: tables.id,
      name: tables.name,
      section: tables.section,
      capacity: tables.capacity,
      shape: tables.shape,
      notes: tables.notes,
      eventName: events.name,
      assignedPeople: sql<number>`COALESCE(SUM(CASE WHEN ${invitations.status} != 'cancelled' THEN ${invitations.partySize} ELSE 0 END), 0)`.as("assigned_people"),
    })
    .from(tables)
    .leftJoin(events, eq(tables.eventId, events.id))
    .leftJoin(invitations, eq(invitations.tableId, tables.id))
    .groupBy(tables.id, events.name);

  if (!isAdmin && user?.eventId) {
    query = query.where(eq(tables.eventId, user.eventId));
  }

 const allTables = await query.orderBy(desc(tables.createdAt));

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Mesa</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Evento</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sección</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Forma</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Capacidad</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Asignadas</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Disponibles</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {allTables.length === 0 ? (
            <tr>
              <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                No hay mesas todavía. Crea la primera.
              </td>
            </tr>
          ) : (
            allTables.map((table) => {
              const available = table.capacity - Number(table.assignedPeople || 0);
              return (
                <tr key={table.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {table.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {table.eventName || "-"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {table.section || "-"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                    {table.shape || "-"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {table.capacity}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {table.assignedPeople}
                  </td>
                  
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        available <= 0
                          ? "bg-red-100 text-red-800"
                          : available <= 2
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-green-100 text-green-800"
                      }`}
                    >
                      {available}
                    </span>
                  </td>

                  

                      <td className="px-6 py-4 text-sm">
                          <a href={`/tables/${table.id}`} className="text-indigo-600 hover:underline">
                            Editar
                          </a>

                          <DeleteButton
                          action={deleteTable.bind(null, table.id)}
                          label="Eliminar"
                          confirmMessage="¿Eliminar esta mesa? Las invitaciones asignadas quedarán sin mesa."
                        />



                        </td>
          
                        

                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

export default function TablesPage() {
  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mesas</h1>
          <p className="text-gray-600 mt-1">
            Administra las mesas y su capacidad. La capacidad disponible se calcula automáticamente.
          </p>
        </div>
        <Link
          href="/tables/new"
          className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 text-sm font-medium"
        >
          + Nueva Mesa
        </Link>
      </div>

      <Suspense fallback={<div className="text-gray-500 py-8">Cargando mesas...</div>}>
        <TablesList />
      </Suspense>
    </div>
  );
}