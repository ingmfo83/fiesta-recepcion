import { db } from "@/db";
import { events, tables } from "@/db/schema";
import { asc } from "drizzle-orm";
import { Suspense } from "react";
import InvitationForm from "./form";

export const dynamic = "force-dynamic";

async function InvitationFormWithData() {
  const allEvents = await db.select().from(events).orderBy(asc(events.name));
  //const allTables = await db.select().from(tables).orderBy(asc(tables.name));
  const allTables = await db
  .select({
    id: tables.id,
    name: tables.name,
    section: tables.section,
    capacity: tables.capacity,
    eventId: tables.eventId,   // ← Agregar esta línea
  })
  .from(tables)
  .orderBy(tables.name);


  return <InvitationForm events={allEvents} tables={allTables} />;
}

export default function NewInvitationPage() {
  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Nueva Invitación</h1>
        <p className="text-gray-600 mt-1">
          Crea una invitación y genera su código QR. Se validará la capacidad de la mesa.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="bg-white rounded-lg shadow p-6 text-center text-gray-500">
            Cargando eventos y mesas...
          </div>
        }
      >
        <InvitationFormWithData />
      </Suspense>
    </div>
  );
}