import { db } from "@/db";
import { events, users } from "@/db/schema";
import { desc } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { createUser } from "./actions";

async function UsersContent() {
  const cookieStore = await cookies();
  const role = cookieStore.get("user_role")?.value;

  if (role !== "admin") {
    redirect("/dashboard");
  }

  const allUsers = await db.select().from(users).orderBy(desc(users.createdAt));
  const allEvents = await db.select().from(events).orderBy(events.name);

  return (
    <>
      {/* Formulario */}
      <div className="bg-white rounded-lg shadow p-6 mb-8 max-w-xl">
        <h2 className="text-lg font-semibold mb-4 text-gray-900">Nuevo Usuario</h2>
        <form action={createUser} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Nombre completo</label>
            <input
              name="name"
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Usuario</label>
            <input
              name="username"
              required
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Contraseña</label>
            <input
              type="password"
              name="password"
              required
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Rol</label>
            <select
              name="role"
              required
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900"
            >
              <option value="admin">Administrador</option>
              <option value="reception">Recepción</option>
              <option value="viewer">Solo Vista</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Evento asignado</label>
            <select
              name="eventId"
              className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900"
            >
              <option value="">Todos los eventos (solo admin)</option>
              {allEvents.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.name}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-gray-500">
              Si asignas un evento, el usuario solo verá información de ese evento.
            </p>
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
          >
            Crear Usuario
          </button>
        </form>
      </div>

      {/* Listado */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Usuario</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rol</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {allUsers.map((user) => (
              <tr key={user.id}>
                <td className="px-6 py-4 text-sm text-gray-900">{user.name || "-"}</td>
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{user.username}</td>
                <td className="px-6 py-4 text-sm capitalize text-gray-700">{user.role}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function UsuariosPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Usuarios</h1>
        <p className="text-gray-600">Crea y administra los usuarios del sistema</p>
      </div>

      <Suspense fallback={<div className="text-gray-500 py-8">Cargando usuarios...</div>}>
        <UsersContent />
      </Suspense>
    </div>
  );
}