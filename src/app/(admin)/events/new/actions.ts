"use server";

import { db } from "@/db";
import { events } from "@/db/schema";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function createEvent(formData: FormData) {
  const name = formData.get("name") as string;
  const slug = formData.get("slug") as string;
  const date = formData.get("date") as string;
  const location = formData.get("location") as string;

  if (!name || !slug) {
    throw new Error("Nombre y slug son obligatorios");
  }

  await db.insert(events).values({
    name,
    slug: slug.toLowerCase().replace(/\s+/g, "-"),
    date: date ? new Date(date) : null,
    location: location || null,
    isActive: true,
  });

  revalidatePath("/events");
  revalidatePath("/dashboard");
  redirect("/events");
}