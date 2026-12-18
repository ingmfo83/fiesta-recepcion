"use server";

import { db } from "@/db";
import { events } from "@/db/schema";
import { eq } from "drizzle-orm";
import { writeFile } from "fs/promises";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import path from "path";

export async function updateEvent(formData: FormData) {
  const id = formData.get("id") as string;
  const name = formData.get("name") as string;
  const location = formData.get("location") as string;
  const isActive = formData.get("isActive") === "on";
  const primaryColor = formData.get("primaryColor") as string;
  const file = formData.get("image") as File | null;

  if (!id || !name) return;

  let imageUrl: string | null = null;

  // Subir imagen si se envió un archivo
  if (file && file.size > 0) {
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const filename = `${Date.now()}-${file.name.replace(/\s/g, "_")}`;
    const filepath = path.join(process.cwd(), "public/uploads", filename);

    await writeFile(filepath, buffer);
    imageUrl = `/uploads/${filename}`;
  }

  await db
    .update(events)
    .set({
      name,
      location: location || null,
      isActive,
      primaryColor: primaryColor || "#4f46e5",
      ...(imageUrl && { imageUrl }),
    })
    .where(eq(events.id, id));

  revalidatePath("/events");
  revalidatePath("/dashboard");
  redirect("/events");
}