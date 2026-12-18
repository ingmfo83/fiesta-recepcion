"use server";

import { db } from "@/db";
import { invitations, tables } from "@/db/schema";
import { generateToken } from "@/lib/tokens";
import { eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { toUpper } from "@/lib/utils";

export type ActionResult = {
  success: boolean;
  error?: string;
};

export async function createInvitation(formData: FormData): Promise<ActionResult> {
 const eventId = formData.get("eventId") as string;
const groupName = toUpper(formData.get("groupName") as string);
const partySize = Number(formData.get("partySize"));
const individualNamesRaw = formData.get("individualNames") as string;
const tableId = formData.get("tableId") as string;
const section = toUpper(formData.get("section") as string);
const notes = toUpper(formData.get("notes") as string);

  if (!eventId || !groupName || !partySize || !tableId) {
    return { success: false, error: "Faltan campos obligatorios" };
  }

  if (partySize < 1) {
    return { success: false, error: "El número de personas debe ser al menos 1" };
  }

  // Validar capacidad de la mesa
  const [table] = await db.select().from(tables).where(eq(tables.id, tableId));

  if (!table) {
    return { success: false, error: "Mesa no encontrada" };
  }

  const [assignedResult] = await db
    .select({
      assigned: sql<number>`COALESCE(SUM(CASE WHEN status != 'cancelled' THEN party_size ELSE 0 END), 0)`,
    })
    .from(invitations)
    .where(eq(invitations.tableId, tableId));

  const assigned = Number(assignedResult?.assigned || 0);
  const available = table.capacity - assigned;

  if (partySize > available) {
    return {
      success: false,
      error: `No hay capacidad suficiente en la mesa "${table.name}". Disponibles: ${available} lugares. Intentas asignar: ${partySize}`,
    };
  }

  // Procesar nombres individuales
  let individualNames: string[] | null = null;
  if (individualNamesRaw?.trim()) {
    individualNames = individualNamesRaw
      .split("\n")
      .map((name) => name.trim())
      .filter((name) => name.length > 0);
  }

  const token = generateToken();

  await db.insert(invitations).values({
    eventId,
    token,
    groupName,
    partySize,
    individualNames,
    tableId,
    section: section || table.section || null,
    notes: notes || null,
    status: "pending",
  });

  revalidatePath("/invitations");
  revalidatePath("/tables");
  revalidatePath("/dashboard");

  redirect(`/invitations/${token}`);
}