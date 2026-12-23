import PrintButton from "@/components/print-button";
import QRDisplay from "@/components/qr-display";
import { db } from "@/db";
import { events, invitations, tables } from "@/db/schema";
import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

async function InvitationDetails({ token }: { token: string }) {
  const [invitation] = await db
    .select({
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

  if (!invitation) notFound();

  return (
    <div className="print-area bg-white rounded-2xl shadow-lg p-8 text-center border max-w-md mx-auto">
      {invitation.eventImageUrl && (
        <img
          src={invitation.eventImageUrl}
          alt="Logo del evento"
          className="h-55 mx-auto mb-6 object-contain"
        />
      )}

      <div className="mb-6 flex justify-center">
        <QRDisplay value={invitation.token} />
      </div>

      <div className="space-y-2 text-left text-sm">
        <p><span className="font-medium">Grupo:</span> {invitation.groupName}</p>
        <p><span className="font-medium">Personas:</span> {invitation.partySize}</p>
        <p><span className="font-medium">Mesa:</span> {invitation.tableName || "-"}</p>
        <p><span className="font-medium">Sección:</span> {invitation.section || "-"}</p>
        <p><span className="font-medium">Evento:</span> {invitation.eventName || "-"}</p>
        <p className="pt-2">
          <span className="font-medium">Código:</span>{" "}
          <code className="bg-gray-100 px-2 py-1 rounded text-xs">{invitation.token}</code>
        </p>
      </div>

      {invitation.individualNames && invitation.individualNames.length > 0 && (
        <div className="mt-4 text-left text-sm">
          <p className="font-medium">Nombres:</p>
          <ul className="list-disc list-inside text-gray-600">
            {invitation.individualNames.map((name: string, i: number) => (
              <li key={i}>{name}</li>
            ))}
          </ul>
        </div>
      )}

      <PrintButton />

      <div className="mt-6 flex justify-center gap-4 text-sm no-print">
        <Link href="/invitations" className="text-indigo-600 hover:underline">
          Volver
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
  const { token } = await params;

  return (
    <div className="py-8">
      <Suspense fallback={<div className="text-center py-20 text-gray-500">Cargando invitación...</div>}>
        <InvitationDetails token={token} />
      </Suspense>
    </div>
  );
}