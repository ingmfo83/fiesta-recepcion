"use server";

import { db } from "@/db";
import { events } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function updateSalonSize(formData: FormData) {
  const eventId = formData.get("eventId") as string;
  const salonWidth = Number(formData.get("salonWidth"));
  const salonHeight = Number(formData.get("salonHeight"));

  if (!eventId || !salonWidth || !salonHeight) return;

  await db.update(events).set({
  salonWidth: Number(formData.get("salonWidth")),
  salonHeight: Number(formData.get("salonHeight")),
}).where(eq(events.id, eventId));

  revalidatePath("/mapa-editor");
  revalidatePath("/mapa-sillas");
  revalidatePath("/configuracion");

  redirect("/configuracion");
}