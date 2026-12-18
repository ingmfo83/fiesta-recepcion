import { db } from "@/db";
import { tables } from "@/db/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { updateTable } from "../actions";

export default async function EditTablePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [table] = await db.select().from(tables).where(eq(tables.id, id));

  if (!table) notFound();

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold mb-6">Editar Mesa</h1>

      <form action={updateTable} className="bg-white rounded-lg shadow p-6 space-y-5">
        <input type="hidden" name="id" value={table.id} />

        <div>
          <label className="block text-sm font-medium text-gray-700">Nombre</label>
          <input
            name="name"
            defaultValue={table.name}
            required
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Capacidad</label>
          <input
            type="number"
            name="capacity"
            defaultValue={table.capacity}
            min="1"
            required
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Sección</label>
          <input
            name="section"
            defaultValue={table.section || ""}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Forma</label>
          <select
            name="shape"
            defaultValue={table.shape || "round"}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
          >
            <option value="round">Redonda</option>
            <option value="square">Cuadrada</option>
            <option value="rectangular">Rectangular</option>
          </select>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
          >
            Guardar cambios
          </button>
          <a href="/tables" className="px-4 py-2 bg-gray-100 rounded-md">
            Cancelar
          </a>
        </div>
      </form>
    </div>
  );
}