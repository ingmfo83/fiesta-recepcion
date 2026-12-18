"use server";

import { db } from "@/db";
import { tables } from "@/db/schema";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function createTable(formData: FormData) {
  const eventId = formData.get("eventId") as string;
  const name = formData.get("name") as string;
  const section = formData.get("section") as string;
  const capacity = Number(formData.get("capacity"));
  const shape = formData.get("shape") as "round" | "square" | "rectangular";
  const notes = formData.get("notes") as string;

  if (!eventId || !name || !capacity || capacity < 1) {
    throw new Error("Evento, nombre y capacidad son obligatorios");
  }

  await db.insert(tables).values({
    eventId,
    name,
    section: section || null,
    capacity,
    shape: shape || "round",
    notes: notes || null,
  });

  revalidatePath("/tables");
  revalidatePath("/dashboard");
  redirect("/tables");
}