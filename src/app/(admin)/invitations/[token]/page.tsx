import QRDisplay from "@/components/qr-display";
import { db } from "@/db";
import { events, invitations, tables } from "@/db/schema";
import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

async function getInvitation(token: string) {
  const [invitation] = await db
    .select({
      id: invitations.id,
      token: invitations.token,
      groupName: invitations.groupName,
      partySize: invitations.partySize,
      individualNames: invitations.individualNames,
      section: invitations.section,
      status: invitations.status,
      tableName: tables.name,
      eventName: events.name,
      eventImageUrl: events.imageUrl,
    })
    .from(invitations)
    .leftJoin(tables, eq(invitations.tableId, tables.id))
    .leftJoin(events, eq(invitations.eventId, events.id))
    .where(eq(invitations.token, token));

  return invitation;
}

async function InvitationDetails({ token }: { token: string }) {
  const invitation = await getInvitation(token);

  if (!invitation) {
    notFound();
  }

  return (
    <div className="bg-gradient-to-b from-white to-gray-50 rounded-2xl shadow-lg p-8 text-center border">

              {/* Imagen del evento */}
          {invitation.eventImageUrl && (
            <div className="mb-6 flex justify-center">
              <img
                src={invitation.eventImageUrl}
                alt="Logo del evento"
                className="h-55 mx-auto object-contain"
              />
            </div>
          )}

      <div className="mb-6 flex justify-center">
        <QRDisplay value={invitation.token} />
      </div>

      <div className="space-y-2 text-left max-w-md mx-auto">
        <p><span className="font-medium">Grupo:</span> {invitation.groupName}</p>
        <p><span className="font-medium">Personas:</span> {invitation.partySize}</p>
        <p><span className="font-medium">Mesa:</span> {invitation.tableName || "-"}</p>
        <p><span className="font-medium">Sección:</span> {invitation.section || "-"}</p>
        <p>
          <span className="font-medium">Token:</span>{" "}
          <code className="bg-gray-100 px-2 py-1 rounded text-sm">{invitation.token}</code>
        </p>
      </div>

      {invitation.individualNames && invitation.individualNames.length > 0 && (
        <div className="mt-4 text-left max-w-md mx-auto">
          <p className="font-medium">Nombres:</p>
          <ul className="list-disc list-inside text-sm text-gray-600">
            {invitation.individualNames.map((name, i) => (
              <li key={i}>{name}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-8 flex justify-center gap-4">
        <Link href="/invitations" className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 text-sm font-medium">
          Volver a Invitaciones
        </Link>
        <Link href="/invitations/new" className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 text-sm font-medium">
          Crear otra
        </Link>
      </div>
    </div>
  );
}

export default async function InvitationDetailPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const resolvedParams = await params;

  return (
    <div className="max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Invitación creada</h1>
        <p className="text-gray-600 mt-1">Código QR generado correctamente.</p>
      </div>

      <Suspense fallback={<div className="text-center text-gray-500 py-12">Cargando invitación...</div>}>
        <InvitationDetails token={resolvedParams.token} />
      </Suspense>
    </div>
  );
}