import { db } from "@/db";
import { events } from "@/db/schema";
import { Suspense } from "react";
import { updateSalonSize } from "./actions";

async function ConfigContent() {
  const [event] = await db.select().from(events).limit(1);

  if (!event) {
    return <div className="p-8">Primero debes crear un evento.</div>;
  }

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold mb-2">Configuración del Salón</h1>
      <p className="text-gray-600 mb-6">
        Define el tamaño del área donde se mostrarán las mesas.
      </p>

      <form action={updateSalonSize} className="bg-white rounded-lg shadow p-6 space-y-5">
        <input type="hidden" name="eventId" value={event.id} />

        <div>
          <label className="block text-sm font-medium text-gray-700">Ancho del salón (px)</label>
          <input
            type="number"
            name="salonWidth"
            defaultValue={event.salonWidth || 1200}
            min="600"
            max="4000"
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Alto del salón (px)</label>
          <input
            type="number"
            name="salonHeight"
            defaultValue={event.salonHeight || 800}
            min="400"
            max="3000"
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
          />
        </div>

        <button
          type="submit"
          className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 text-sm font-medium"
        >
          Guardar tamaño
        </button>
      </form>
    </div>
  );
}

export default function ConfiguracionPage() {
  return (
    <Suspense fallback={<div className="p-8 text-gray-500">Cargando configuración...</div>}>
      <ConfigContent />
    </Suspense>
  );
}