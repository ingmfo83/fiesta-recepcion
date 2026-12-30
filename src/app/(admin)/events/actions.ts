"use server";

import { db } from "@/db";
import { events } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { deleteOldImages, saveEventImage } from "@/lib/images";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function updateEvent(formData: FormData) {
  const user = await getCurrentUser();
  if (user?.role !== "admin") {
    throw new Error("No autorizado");
  }

  const id = formData.get("id") as string;
  const name = formData.get("name") as string;
  const location = formData.get("location") as string;
  const isActive = formData.get("isActive") === "on";
  const primaryColor = formData.get("primaryColor") as string;
  const file = formData.get("image") as File | null;

  if (!id || !name) return;

  // Guardar la imagen solo si se envió un archivo
  const image = file && file.size > 0 ? await saveEventImage(id, file) : null;

  await db
    .update(events)
    .set({
      name,
      location: location || null,
      isActive,
      primaryColor: primaryColor || "#4f46e5",
      ...(image && { imageUrl: image.url }),
    })
    .where(eq(events.id, id));

  if (image) {
    await deleteOldImages(id, image.id);
  }

  revalidatePath("/events");
  revalidatePath("/dashboard");
  redirect("/events");
}