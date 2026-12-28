import { db } from "@/db";
import { events, invitations, tables } from "@/db/schema";
import { count, eq } from "drizzle-orm";
import Link from "next/link";
import { Suspense } from "react";

export const dynamic = "force-dynamic";

async function DashboardStats() {
  const [eventsCount] = await db.select({ value: count() }).from(events);
  const [tablesCount] = await db.select({ value: count() }).from(tables);
  const [invitationsCount] = await db.select({ value: count() }).from(invitations);
  const [checkedInCount] = await db
    .select({ value: count() })
    .from(invitations)
    .where(eq(invitations.status, "checked_in"));

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm font-medium text-gray-500">Eventos</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{eventsCount.value}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm font-medium text-gray-500">Mesas</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{tablesCount.value}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm font-medium text-gray-500">Invitaciones</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">{invitationsCount.value}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-sm font-medium text-gray-500">Ya ingresaron</p>
          <p className="text-3xl font-bold text-green-600 mt-2">{checkedInCount.value}</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Acciones rápidas</h2>
        <div className="flex flex-wrap gap-4">
          <Link href="/events/new" className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 text-sm font-medium">
            + Nuevo Evento
          </Link>
          <Link href="/tables/new" className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 text-sm font-medium">
            + Nueva Mesa
          </Link>
          <Link href="/invitations" className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 text-sm font-medium">
            Gestionar Invitaciones
          </Link>
          <Link href="/scan" className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm font-medium">
            Abrir Escáner
          </Link>
        </div>
      </div>
    </>
  );
}

export default function DashboardPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Resumen general del sistema de recepción</p>
      </div>

      <Suspense fallback={<div className="text-gray-500">Cargando estadísticas...</div>}>
        <DashboardStats />
      </Suspense>
    </div>
  );
}