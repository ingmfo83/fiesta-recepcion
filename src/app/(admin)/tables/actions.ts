"use server";

import { db } from "@/db";
import { tables } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { invitations } from "@/db/schema";

export async function updateTable(formData: FormData) {
  const id = formData.get("id") as string;
  const name = formData.get("name") as string;
  const capacity = Number(formData.get("capacity"));
  const section = formData.get("section") as string;
  const shape = formData.get("shape") as "round" | "square" | "rectangular";

  if (!id || !name || !capacity) return;

  await db
    .update(tables)
    .set({
      name,
      capacity,
      section: section || null,
      shape: shape || "round",
    })
    .where(eq(tables.id, id));

  revalidatePath("/tables");
  revalidatePath("/mapa-editor");
  revalidatePath("/mapa-sillas");
  redirect("/tables");
}

export async function deleteTable(id: string) {
  // Primero cancelamos o eliminamos las invitaciones asociadas (opcional)
   await db.delete(invitations).where(eq(invitations.tableId, id));

  await db.delete(tables).where(eq(tables.id, id));

  revalidatePath("/tables");
  revalidatePath("/mapa-editor");
  revalidatePath("/mapa-sillas");
}