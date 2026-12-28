import { db } from "@/db";
import { events } from "@/db/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { updateEvent } from "../actions";

async function EditEventContent({ id }: { id: string }) {
  const [event] = await db.select().from(events).where(eq(events.id, id));

  if (!event) {
    notFound();
  }

  return (
    <form action={updateEvent} className="bg-white rounded-lg shadow p-6 space-y-5 max-w-xl">
      <input type="hidden" name="id" value={event.id} />

      <div>
        <label className="block text-sm font-medium text-gray-700">Nombre</label>
        <input
          name="name"
          defaultValue={event.name}
          required
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Ubicación</label>
        <input
          name="location"
          defaultValue={event.location || ""}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Imagen del evento</label>
        <input type="file" name="image" accept="image/*" className="mt-1 block w-full text-sm" />
        {event.imageUrl && (
          <img src={event.imageUrl} alt="Imagen actual" className="mt-2 h-20 object-contain" />
        )}
      </div>

      <div className="flex items-center gap-2">
        <input type="checkbox" name="isActive" id="isActive" defaultChecked={event.isActive} />
        <label htmlFor="isActive" className="text-sm text-gray-700">Evento activo</label>
      </div>

      <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-md text-sm">
        Guardar cambios
      </button>
    </form>
  );
}

export default async function EditEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Editar Evento</h1>
      <Suspense fallback={<div className="text-gray-500 py-8">Cargando evento...</div>}>
        <EditEventContent id={id} />
      </Suspense>
    </div>
  );
}