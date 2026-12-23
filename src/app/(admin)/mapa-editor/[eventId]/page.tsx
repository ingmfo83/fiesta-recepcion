import { db } from "@/db";
import { events, markers, tables } from "@/db/schema";
import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import MapEditor from "../map-editor";
import { createMarker } from "../market-actions";

export default async function EventMapEditorPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;

  const [event] = await db.select().from(events).where(eq(events.id, eventId));
  if (!event) notFound();

  const eventTables = await db
    .select()
    .from(tables)
    .where(eq(tables.eventId, eventId))
    .orderBy(tables.name);

  const eventMarkers = await db
    .select()
    .from(markers)
    .where(eq(markers.eventId, eventId));

  return (
    <div>
      <div className="mb-6">
        <Link href="/mapa-editor" className="text-sm text-indigo-600 hover:underline">
          ← Volver a eventos
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 mt-2">
          Editor: {event.name}
        </h1>
      </div>

      {/* Formulario para agregar señalamiento */}
      <form action={createMarker.bind(null, eventId)} className="mb-6 flex gap-3 items-end bg-white p-4 rounded-lg shadow">
        <div>
          <label className="block text-xs text-gray-600">Tipo</label>
          <select name="type" className="border rounded px-2 py-1 text-sm">
            <option value="entrance">Entrada</option>
            <option value="emergency">Emergencia</option>
            <option value="bathroom">Baños</option>
            <option value="stage">Escenario</option>
            <option value="other">Otro</option>
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-600">Etiqueta</label>
          <input name="label" placeholder="Ej: Entrada Principal" required className="border rounded px-2 py-1 text-sm" />
        </div>
        <button type="submit" className="px-3 py-1.5 bg-indigo-600 text-white text-sm rounded">
          Agregar
        </button>
      </form>

      {/* Editor de mapa (sin contenedor extra que bloquee el scroll) */}
      <MapEditor
        initialTables={eventTables}
        initialMarkers={eventMarkers}
        salonHeight={800}
      />
    </div>
  );
}