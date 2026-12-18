import { db } from "@/db";
import { invitations, tables } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import Link from "next/link";
import { Suspense } from "react";

async function MapContent() {
  const allTables = await db
    .select({
      id: tables.id,
      name: tables.name,
      section: tables.section,
      capacity: tables.capacity,
      shape: tables.shape,
      occupied: sql<number>`COALESCE(SUM(CASE WHEN ${invitations.status} = 'checked_in' THEN ${invitations.partySize} ELSE 0 END), 0)`.as("occupied"),
      assigned: sql<number>`COALESCE(SUM(CASE WHEN ${invitations.status} != 'cancelled' THEN ${invitations.partySize} ELSE 0 END), 0)`.as("assigned"),
    })
    .from(tables)
    .leftJoin(invitations, eq(invitations.tableId, tables.id))
    .groupBy(tables.id)
    .orderBy(tables.name);

  return (
    <div className="relative bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl min-h-[600px] p-8">
      <div className="absolute top-4 left-4 text-sm text-gray-500">
        Vista general del salón (versión inicial)
      </div>

      <div className="flex flex-wrap gap-6 justify-center items-center h-full pt-10">
        {allTables.map((table) => {
          const occupied = Number(table.occupied || 0);
          const assigned = Number(table.assigned || 0);
          const available = table.capacity - assigned;
          const isFull = available <= 0;

          return (
            <div
              key={table.id}
              className={`flex flex-col items-center justify-center rounded-full border-4 w-32 h-32 text-center transition-all ${
                isFull
                  ? "border-red-500 bg-red-50"
                  : occupied > 0
                  ? "border-yellow-500 bg-yellow-50"
                  : "border-green-500 bg-green-50"
              }`}
            >
              <div className="font-bold text-lg">{table.name}</div>
              <div className="text-xs text-gray-600 mt-1">
                {occupied}/{table.capacity}
              </div>
              <div className="text-xs font-medium mt-1">
                {available > 0 ? `${available} libres` : "Llena"}
              </div>
            </div>
          );
        })}
      </div>

      {allTables.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center text-gray-500">
          No hay mesas creadas
        </div>
      )}
    </div>
  );
}

export default function MapPage() {
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mapa de Mesas</h1>
          <p className="text-gray-600">Vista visual de la ocupación (versión inicial)</p>
        </div>
        <Link href="/ocupacion" className="text-sm text-indigo-600 hover:underline">
          ← Volver a lista
        </Link>
      </div>

      <Suspense fallback={<div className="text-center py-20 text-gray-500">Cargando mapa...</div>}>
        <MapContent />
      </Suspense>

      {/* Auto-refresh */}
      <script
        dangerouslySetInnerHTML={{
          __html: `setTimeout(() => window.location.reload(), 20000);`,
        }}
      />
    </div>
  );
}