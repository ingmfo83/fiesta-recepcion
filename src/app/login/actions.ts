"use server";

import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function login(formData: FormData) {
  const username = formData.get("username") as string;
  const password = formData.get("password") as string;

  try {
    const [user] = await db.select().from(users).where(eq(users.username, username));

    if (!user || user.passwordHash !== password) {
      return { error: "Usuario o contraseña incorrectos" };
    }

    const cookieStore = await cookies();
    cookieStore.set("user_id", user.id, { httpOnly: true, path: "/" });
    cookieStore.set("user_role", user.role, { httpOnly: true, path: "/" });
  } catch (error: any) {
    // Drizzle guarda la causa real dentro de error.cause
    const cause = error?.cause ?? error;
    const detail = `${cause?.code ?? ""} ${cause?.message || String(cause)}`.trim();
    console.error("Login error causa: " + detail);
    return { error: "Error de conexión: " + detail };
  }

  redirect("/dashboard");
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete("user_id");
  cookieStore.delete("user_role");
  redirect("/login");
}