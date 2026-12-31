import { getCurrentUser } from "@/lib/auth";
import { cookies } from "next/headers";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Devuelve el usuario si puede escanear. El rol se lee de la base de datos.
export async function getScanAccess() {
  const cookieStore = await cookies();
  const userId = cookieStore.get("user_id")?.value;
  if (!userId || !UUID.test(userId)) return { status: "login" as const };

  const user = await getCurrentUser();
  if (!user) return { status: "login" as const };

  if (user.role === "admin") return { status: "ok" as const, user };
  if (user.role === "reception" && user.eventId) return { status: "ok" as const, user };

  return { status: "denied" as const, user };
}