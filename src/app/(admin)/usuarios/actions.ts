"use server";

import { db } from "@/db";
import { users } from "@/db/schema";
import { revalidatePath } from "next/cache";

export async function createUser(formData: FormData) {
  const name = formData.get("name") as string;
  const username = formData.get("username") as string;
  const password = formData.get("password") as string;
  const role = formData.get("role") as "admin" | "reception" | "viewer";
  const eventId = formData.get("eventId") as string;

  if (!username || !password || !role) return;

  await db.insert(users).values({
    name: name || null,
    username,
    passwordHash: password,
    role,
    eventId: eventId || null,
  });

  revalidatePath("/usuarios");
}