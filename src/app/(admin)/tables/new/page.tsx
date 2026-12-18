import { db } from "@/db";
import { events } from "@/db/schema";
import { createTable } from "./actions";

export default async function NewTablePage() {
  const allEvents = await db.select().from(events).orderBy(events.name);

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Nueva Mesa</h1>
        <p className="text-gray-600 mt-1">
          Define la mesa, su capacidad y la sección donde se ubicará.
        </p>
      </div>

      <form action={createTable} className="bg-white rounded-lg shadow p-6 space-y-6">
        {/* Evento */}
        <div>
          <label htmlFor="eventId" className="block text-sm font-medium text-gray-700">
            Evento *
          </label>
          <select
            name="eventId"
            id="eventId"
            required
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
          >
            <option value="">Selecciona un evento</option>
            {allEvents.map((event) => (
              <option key={event.id} value={event.id}>
                {event.name}
              </option>
            ))}
          </select>
        </div>

        {/* Nombre de la mesa */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700">
            Nombre / Número de Mesa *
          </label>
          <input
            type="text"
            name="name"
            id="name"
            required
            placeholder="Ej: Mesa 4 o Mesa Familia Pérez"
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
          />
        </div>

        {/* Sección */}
        <div>
          <label htmlFor="section" className="block text-sm font-medium text-gray-700">
            Sección
          </label>
          <input
            type="text"
            name="section"
            id="section"
            placeholder="Ej: Poniente, Jardín, Salón Principal"
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
          />
        </div>

        {/* Capacidad */}
        <div>
          <label htmlFor="capacity" className="block text-sm font-medium text-gray-700">
            Capacidad (número de sillas) *
          </label>
          <input
            type="number"
            name="capacity"
            id="capacity"
            required
            min="1"
            max="50"
            defaultValue={8}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
          />
        </div>

        {/* Forma */}
        <div>
          <label htmlFor="shape" className="block text-sm font-medium text-gray-700">
            Forma de la mesa
          </label>
          <select
            name="shape"
            id="shape"
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
          >
            <option value="round">Redonda</option>
            <option value="square">Cuadrada</option>
            <option value="rectangular">Rectangular</option>
          </select>
        </div>

        {/* Notas */}
        <div>
          <label htmlFor="notes" className="block text-sm font-medium text-gray-700">
            Notas
          </label>
          <textarea
            name="notes"
            id="notes"
            rows={3}
            placeholder="Observaciones adicionales..."
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
          />
        </div>

        <div className="flex gap-4 pt-4">
          <button
            type="submit"
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 text-sm font-medium"
          >
            Crear Mesa
          </button>
          <a
            href="/tables"
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 text-sm font-medium"
          >
            Cancelar
          </a>
        </div>
      </form>
    </div>
  );
}