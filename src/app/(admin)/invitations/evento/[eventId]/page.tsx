import DeleteButton from "@/components/delete-button";
import { db } from "@/db";
import { events, invitations, tables } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cancelInvitation, deleteInvitation } from "../../actions";

export default async function EventInvitationsPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;

  const [event] = await db.select().from(events).where(eq(events.id, eventId));
  if (!event) notFound();

  const eventInvitations = await db
    .select({
      id: invitations.id,
      token: invitations.token,
      groupName: invitations.groupName,
      partySize: invitations.partySize,
      status: invitations.status,
      tableName: tables.name,
    })
    .from(invitations)
    .leftJoin(tables, eq(invitations.tableId, tables.id))
    .where(eq(invitations.eventId, eventId))
    .orderBy(desc(invitations.createdAt));

  return (
    <div>
      <div className="mb-6">
        <Link href="/invitations" className="text-sm text-indigo-600 hover:underline">
          ← Volver a eventos
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 mt-2">{event.name}</h1>
        <p className="text-gray-600">Invitaciones del evento</p>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Grupo</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Personas</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Mesa</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {eventInvitations.map((inv) => (
              <tr key={inv.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm font-medium">{inv.groupName}</td>
                <td className="px-6 py-4 text-sm">{inv.partySize}</td>
                <td className="px-6 py-4 text-sm">{inv.tableName || "-"}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    inv.status === "checked_in" ? "bg-green-100 text-green-800" :
                    inv.status === "pending" ? "bg-yellow-100 text-yellow-800" : "bg-red-100 text-red-800"
                  }`}>
                    {inv.status === "checked_in" ? "Ingresó" : inv.status === "pending" ? "Pendiente" : "Cancelada"}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm space-x-3">
                  <Link href={`/invitations/${inv.token}`} className="text-indigo-600 hover:underline">Ver QR</Link>
                  {inv.status !== "cancelled" && (
                    <form action={cancelInvitation.bind(null, inv.id)} className="inline">
                      <button className="text-orange-600 hover:underline">Liberar</button>
                    </form>
                  )}
                  <DeleteButton action={deleteInvitation.bind(null, inv.id)} label="Eliminar" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}