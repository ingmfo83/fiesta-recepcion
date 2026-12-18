"use server";

import { db } from "@/db";
import { invitations, tables } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function checkInInvitation(token: string) {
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
    })
    .from(invitations)
    .leftJoin(tables, eq(invitations.tableId, tables.id))
    .where(eq(invitations.token, token));

  if (!invitation) {
    return { success: false, error: "Invitación no encontrada" };
  }

  if (invitation.status === "checked_in") {
    return { success: false, error: "Esta invitación ya fue utilizada" };
  }

  if (invitation.status === "cancelled") {
    return { success: false, error: "Esta invitación está cancelada" };
  }

  // Marcar como checked-in
  await db
    .update(invitations)
    .set({
      status: "checked_in",
      checkedInAt: new Date(),
    })
    .where(eq(invitations.id, invitation.id));

  return {
    success: true,
    data: invitation,
  };
}