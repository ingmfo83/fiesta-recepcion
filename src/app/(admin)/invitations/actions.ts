"use server";

import { db } from "@/db";
import { invitations } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function updateInvitationStatus(id: string, status: "pending" | "checked_in" | "cancelled") {
  await db
    .update(invitations)
    .set({ 
      status,
      checkedInAt: status === "checked_in" ? new Date() : null,
    })
    .where(eq(invitations.id, id));

  revalidatePath("/invitations");
  revalidatePath("/ocupacion");
  revalidatePath("/mapa-sillas");
  revalidatePath("/tables");
}

export async function cancelInvitation(id: string) {
  await updateInvitationStatus(id, "cancelled");
}

export async function markAsPending(id: string) {
  await updateInvitationStatus(id, "pending");
}

export async function deleteInvitation(id: string) {
  await db.delete(invitations).where(eq(invitations.id, id));

  revalidatePath("/invitations");
  revalidatePath("/ocupacion");
  revalidatePath("/mapa-sillas");
  revalidatePath("/tables");
}