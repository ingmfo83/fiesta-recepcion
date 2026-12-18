import DeleteButton from "@/components/delete-button";
import { db } from "@/db";
import { events, invitations, tables } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { desc, eq } from "drizzle-orm";
import Link from "next/link";
import { Suspense } from "react";
import { cancelInvitation, deleteInvitation, markAsPending } from "./actions";

async function InvitationsList() {
  const user = await getCurrentUser();
  const isAdmin = user?.role === "admin";

  let query = db
    .select({
      id: invitations.id,
      token: invitations.token,
      groupName: invitations.groupName,
      partySize: invitations.partySize,
      status: invitations.status,
      section: invitations.section,
      tableName: tables.name,
      eventName: events.name,
    })
    .from(invitations)
    .leftJoin(tables, eq(invitations.tableId, tables.id))
    .leftJoin(events, eq(invitations.eventId, events.id));

  if (!isAdmin && user?.eventId) {
    query = query.where(eq(invitations.eventId, user.eventId));
  }

  const allInvitations = await query.orderBy(desc(invitations.createdAt));

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Grupo</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Personas</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Mesa</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Evento</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {allInvitations.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                No hay invitaciones.
              </td>
            </tr>
          ) : (
            allInvitations.map((inv) => (
              <tr key={inv.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm font-medium">{inv.groupName}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{inv.partySize}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{inv.tableName || "-"}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{inv.eventName || "-"}</td>
                <td className="px-6 py-4">
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      inv.status === "checked_in"
                        ? "bg-green-100 text-green-800"
                        : inv.status === "pending"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {inv.status === "checked_in" ? "Ingresó" : inv.status === "pending" ? "Pendiente" : "Cancelada"}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm space-x-3">
                  <Link href={`/invitations/${inv.token}`} className="text-indigo-600 hover:underline">
                    Ver QR
                  </Link>
                  {inv.status !== "cancelled" && (
                    <form action={cancelInvitation.bind(null, inv.id)} className="inline">
                      <button type="submit" className="text-orange-600 hover:underline">Liberar</button>
                    </form>
                  )}
                  {inv.status === "cancelled" && (
                    <form action={markAsPending.bind(null, inv.id)} className="inline">
                      <button type="submit" className="text-yellow-600 hover:underline">Reactivar</button>
                    </form>
                  )}
                  <DeleteButton
                    action={deleteInvitation.bind(null, inv.id)}
                    label="Eliminar"
                    confirmMessage="¿Eliminar esta invitación permanentemente?"
                  />
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default function InvitationsPage() {
  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Invitaciones</h1>
          <p className="text-gray-600 mt-1">Administra las invitaciones del evento</p>
        </div>
        <Link
          href="/invitations/new"
          className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 text-sm font-medium"
        >
          + Nueva Invitación
        </Link>
      </div>

      <Suspense fallback={<div className="text-gray-500 py-8">Cargando invitaciones...</div>}>
        <InvitationsList />
      </Suspense>
    </div>
  );
}