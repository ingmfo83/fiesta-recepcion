import { db } from "@/db";
import { events, invitations, tables } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import Link from "next/link";
import { Suspense } from "react";

//export const revalidate = 0; // Desactiva caché

async function OccupancyContent() {
  const allTables = await db
    .select({
      id: tables.id,
      name: tables.name,
      section: tables.section,
      capacity: tables.capacity,
      shape: tables.shape,
      eventName: events.name,
      occupied: sql<number>`COALESCE(SUM(CASE WHEN ${invitations.status} = 'checked_in' THEN ${invitations.partySize} ELSE 0 END), 0)`.as("occupied"),
      assigned: sql<number>`COALESCE(SUM(CASE WHEN ${invitations.status} != 'cancelled' THEN ${invitations.partySize} ELSE 0 END), 0)`.as("assigned"),
    })
    .from(tables)
    .leftJoin(events, eq(tables.eventId, events.id))
    .leftJoin(invitations, eq(invitations.tableId, tables.id))
    .groupBy(tables.id, events.name)
    .orderBy(tables.name);

  // Agrupar por sección
  const bySection: Record<string, typeof allTables> = {};
  allTables.forEach((table) => {
    const section = table.section || "Sin sección";
    if (!bySection[section]) bySection[section] = [];
    bySection[section].push(table);
  });

  return (
    <div className="space-y-8">
      {Object.entries(bySection).map(([section, tablesInSection]) => (
        <div key={section}>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">{section}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {tablesInSection.map((table) => {
              const occupied = Number(table.occupied || 0);
              const assigned = Number(table.assigned || 0);
              const available = table.capacity - assigned;
              const percentage = Math.round((occupied / table.capacity) * 100);

              return (
                <div
                  key={table.id}
                  className="bg-white rounded-lg shadow p-5 border border-gray-100"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-semibold text-gray-900">{table.name}</h3>
                      <p className="text-sm text-gray-500 capitalize">{table.shape}</p>
                    </div>
                    <span
                      className={`text-xs font-medium px-2 py-1 rounded-full ${
                        available <= 0
                          ? "bg-red-100 text-red-700"
                          : available <= 2
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-green-100 text-green-700"
                      }`}
                    >
                      {available} libres
                    </span>
                  </div>

                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Capacidad</span>
                      <span className="font-medium">{table.capacity}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Asignados</span>
                      <span className="font-medium">{assigned}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Ya ingresaron</span>
                      <span className="font-medium text-green-600">{occupied}</span>
                    </div>
                  </div>

                  {/* Barra de progreso */}
                  <div className="mt-4">
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>Ocupación</span>
                      <span>{percentage}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          percentage >= 100 ? "bg-red-500" : percentage >= 70 ? "bg-yellow-500" : "bg-green-500"
                        }`}
                        style={{ width: `${Math.min(percentage, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {allTables.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          No hay mesas creadas todavía.
        </div>
      )}
    </div>
  );
}


export default function OccupancyPage() {
  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Ocupación en Vivo</h1>
          <p className="text-gray-600 mt-1">
            Estado actual de las mesas. Se actualiza automáticamente cada 15 segundos.
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/scan"
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm font-medium"
          >
            Ir al Escáner
          </Link>
          <Link
            href="/tables"
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 text-sm font-medium"
          >
            Gestionar Mesas
          </Link>
        </div>
      </div>

      <Suspense fallback={<div className="text-gray-500 py-12 text-center">Cargando ocupación...</div>}>
        <OccupancyContent />
      </Suspense>

      {/* Auto-refresh cada 15 segundos */}
      <script
        dangerouslySetInnerHTML={{
          __html: `
            setTimeout(() => {
              window.location.reload();
            }, 15000);
          `,
        }}
      />
    </div>
  );
}