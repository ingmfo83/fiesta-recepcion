"use server";

import { db } from "@/db";
import { invitations, tables } from "@/db/schema";
import { getScanAccess } from "@/lib/scan-access";
import { and, eq } from "drizzle-orm";

export async function checkInInvitation(token: string) {
  const access = await getScanAccess();
  if (access.status === "login") {
    return { success: false, error: "Tu sesión terminó. Vuelve a iniciar sesión." };
  }
  if (access.status === "denied") {
    return { success: false, error: "No tienes permiso para registrar ingresos." };
  }
  const { user } = access;

  const [invitation] = await db
    .select({
      id: invitations.id,
      token: invitations.token,
      eventId: invitations.eventId,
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

  // Recepción solo registra invitados de su evento
  if (user.role !== "admin" && invitation.eventId !== user.eventId) {
    return { success: false, error: "Esta invitación pertenece a otro evento" };
  }

  if (invitation.status === "checked_in") {
    return { success: false, error: "Esta invitación ya fue utilizada" };
  }

  if (invitation.status === "cancelled") {
    return { success: false, error: "Esta invitación está cancelada" };
  }

  // La condición de estado evita un doble registro si escanean al mismo tiempo
  const updated = await db
    .update(invitations)
    .set({
      status: "checked_in",
      checkedInAt: new Date(),
      checkedInBy: user.username,
    })
    .where(and(eq(invitations.id, invitation.id), eq(invitations.status, invitation.status)))
    .returning({ id: invitations.id });

  if (updated.length === 0) {
    return { success: false, error: "Esta invitación acaba de cambiar. Escanéala de nuevo." };
  }

  return {
    success: true,
    data: invitation,
  };
}