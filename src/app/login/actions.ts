"use server";

import { getSupabase } from "@/db/supabase";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function login(formData: FormData) {
  const username = formData.get("username") as string;
  const password = formData.get("password") as string;

  try {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("username", username)
      .single();

    if (error || !data || data.password_hash !== password) {
      return { error: "Usuario o contraseña incorrectos" };
    }

    const cookieStore = await cookies();
    cookieStore.set("user_id", data.id, { httpOnly: true, path: "/" });
    cookieStore.set("user_role", data.role, { httpOnly: true, path: "/" });
  } catch (error) {
    console.error("Login error:", error);
    return { error: "Error de conexión" };
  }

  redirect("/dashboard");
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete("user_id");
  cookieStore.delete("user_role");
  redirect("/login");
}