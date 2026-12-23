"use client";

import { useState } from "react";
import { createInvitation, type ActionResult } from "./actions";

type Event = { id: string; name: string };
type Table = { 
  id: string; 
  name: string; 
  section: string | null; 
  capacity: number;
  eventId: string;   // Necesario para filtrar
};

export default function InvitationForm({
  events,
  tables,
}: {
  events: Event[];
  tables: Table[];
}) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState("");

  // Filtrar mesas según el evento seleccionado
  const filteredTables = selectedEventId
    ? tables.filter((table) => table.eventId === selectedEventId)
    : [];

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError(null);

    const result: ActionResult = await createInvitation(formData);

    if (!result.success && result.error) {
      setError(result.error);
      setLoading(false);
    }
  }

  return (
    <form action={handleSubmit} className="bg-white rounded-lg shadow p-6 space-y-6">
      {error && (
        <div className="rounded-md bg-red-50 p-4 text-sm text-red-700 border border-red-200">
          {error}
        </div>
      )}

      {/* Evento */}
      <div>
        <label htmlFor="eventId" className="block text-sm font-medium text-gray-700">
          Evento *
        </label>
        <select
          name="eventId"
          id="eventId"
          required
          value={selectedEventId}
          onChange={(e) => setSelectedEventId(e.target.value)}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
        >
          <option value="">Selecciona un evento</option>
          {events.map((event) => (
            <option key={event.id} value={event.id}>
              {event.name}
            </option>
          ))}
        </select>
      </div>

      {/* Nombre del grupo */}
      <div>
        <label htmlFor="groupName" className="block text-sm font-medium text-gray-700">
          Nombre del grupo / Familia *
        </label>
        <input
          type="text"
          name="groupName"
          id="groupName"
          required
          placeholder="Ej: Familia Pérez"
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 placeholder:text-gray-400 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
        />
      </div>

      {/* Cantidad de personas */}
      <div>
        <label htmlFor="partySize" className="block text-sm font-medium text-gray-700">
          Número de personas *
        </label>
        <input
          type="number"
          name="partySize"
          id="partySize"
          required
          min="1"
          max="20"
          defaultValue={4}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
        />
      </div>

      {/* Nombres individuales */}
      <div>
        <label htmlFor="individualNames" className="block text-sm font-medium text-gray-700">
          Nombres individuales (opcional)
        </label>
        <textarea
          name="individualNames"
          id="individualNames"
          rows={3}
          placeholder="Uno por línea:&#10;Juan Pérez&#10;María Pérez"
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 placeholder:text-gray-400 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
        />
      </div>

      {/* Mesa (filtrada por evento) */}
      <div>
        <label htmlFor="tableId" className="block text-sm font-medium text-gray-700">
          Mesa asignada *
        </label>
        <select
          name="tableId"
          id="tableId"
          required
          disabled={!selectedEventId}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 disabled:bg-gray-100"
        >
          <option value="">
            {selectedEventId ? "Selecciona una mesa" : "Primero selecciona un evento"}
          </option>
          {filteredTables.map((table) => (
            <option key={table.id} value={table.id}>
              {table.name} — {table.section || "Sin sección"} (Capacidad: {table.capacity})
            </option>
          ))}
        </select>
      </div>

      {/* Sección */}
      <div>
        <label htmlFor="section" className="block text-sm font-medium text-gray-700">
          Sección (opcional)
        </label>
        <input
          type="text"
          name="section"
          id="section"
          placeholder="Ej: Poniente, Jardín..."
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 placeholder:text-gray-400 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
        />
      </div>

      {/* Notas */}
      <div>
        <label htmlFor="notes" className="block text-sm font-medium text-gray-700">
          Notas
        </label>
        <textarea
          name="notes"
          id="notes"
          rows={2}
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 placeholder:text-gray-400 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
        />
      </div>

      <div className="flex gap-4 pt-4">
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 text-sm font-medium disabled:opacity-50"
        >
          {loading ? "Creando..." : "Crear Invitación y Generar QR"}
        </button>
        <a
          href="/invitations"
          className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 text-sm font-medium"
        >
          Cancelar
        </a>
      </div>
    </form>
  );
}