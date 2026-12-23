"use server";

import { db } from "@/db";
import { events, invitations, markers, tables } from "@/db/schema";
import { eq } from "drizzle-orm";


export async function searchInvitation(formData: FormData) {
  const token = formData.get("token")?.toString().trim();

  if (!token) {
    return { error: "Ingresa un código de invitación" };
  }

  const [invitation] = await db
  .select({
    id: invitations.id,
    groupName: invitations.groupName,
    partySize: invitations.partySize,
    status: invitations.status,
    section: invitations.section,
    tableId: invitations.tableId,
    tableName: tables.name,
    eventId: invitations.eventId,
    eventImage: events.imageUrl,
    eventName: events.name,
  })
  .from(invitations)
  .leftJoin(tables, eq(invitations.tableId, tables.id))
  .leftJoin(events, eq(invitations.eventId, events.id))
  .where(eq(invitations.token, token))
  .limit(1);

  if (!invitation) {
    return { error: "No se encontró la invitación" };
  }

  // Mesas del evento
  const allTables = await db
    .select()
    .from(tables)
    .where(eq(tables.eventId, invitation.eventId!));

  // Señalamientos del evento
  const eventMarkers = await db
    .select()
    .from(markers)
    .where(eq(markers.eventId, invitation.eventId!));

  return {
  success: true,
  data: {
    groupName: invitation.groupName,
    partySize: invitation.partySize,
    status: invitation.status,
    section: invitation.section,
    tableName: invitation.tableName,
    tableId: invitation.tableId,
    allTables,
    markers: eventMarkers,
    eventImage: invitation.eventImage,
    eventName: invitation.eventName,
  },
};
}