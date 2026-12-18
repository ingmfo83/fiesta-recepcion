import { db } from "@/db";
import { events } from "@/db/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { updateEvent } from "../actions";

export default async function EditEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [event] = await db.select().from(events).where(eq(events.id, id));

  if (!event) notFound();

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold mb-6">Editar Evento</h1>

      <form action={updateEvent} className="bg-white rounded-lg shadow p-6 space-y-5">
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

        <div className="flex items-center">
          <input
            type="checkbox"
            name="isActive"
            id="isActive"
            defaultChecked={event.isActive}
            className="h-4 w-4 text-indigo-600 border-gray-300 rounded"
          />
          <label htmlFor="isActive" className="ml-2 text-sm text-gray-700">
            Evento activo
          </label>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
          >
            Guardar
          </button>
          <a href="/events" className="px-4 py-2 bg-gray-100 rounded-md">
            Cancelar
          </a>
        </div>

              <div>
                      <label className="block text-sm font-medium text-gray-700">Imagen / Logo del evento</label>
                      <input
                        type="file"
                        name="image"
                        accept="image/*"
                        className="mt-1 block w-full text-sm text-gray-900 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                      />
                      {event.imageUrl && (
                        <div className="mt-3">
                          <p className="text-xs text-gray-500 mb-1">Imagen actual:</p>
                          <img src={event.imageUrl} alt="Logo actual" className="h-20 object-contain rounded" />
                        </div>
                      )}
                    </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Color principal</label>
                    <input
                      type="color"
                      name="primaryColor"
                      defaultValue={event.primaryColor || "#4f46e5"}
                      className="mt-1 h-10 w-20 rounded border"
                    />
                  </div>


      </form>
    </div>
  );
}