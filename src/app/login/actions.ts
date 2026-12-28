"use server";

import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function login(formData: FormData) {
  console.log("DB URL length:", process.env.DATABASE_URL?.length || 0);
  try {
    const username = formData.get("username") as string;
    const password = formData.get("password") as string;

    const [user] = await db.select().from(users).where(eq(users.username, username));

    if (!user || user.passwordHash !== password) {
      return { error: "Usuario o contraseña incorrectos" };
    }

    const cookieStore = await cookies();
    cookieStore.set("user_id", user.id, { httpOnly: true, path: "/" });
    cookieStore.set("user_role", user.role, { httpOnly: true, path: "/" });

    redirect("/dashboard");
  } catch (error) {
    console.error("Login error:", error);
    return { error: "Error interno del servidor" };
  }
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete("user_id");
  cookieStore.delete("user_role");
  redirect("/login");
}