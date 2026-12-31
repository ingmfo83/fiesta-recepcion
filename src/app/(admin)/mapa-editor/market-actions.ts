"use server";

import { db } from "@/db";
import { markers } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

const TYPES = ["entrance", "emergency", "bathroom", "stage", "other"];

async function requireAdmin() {
  const user = await getCurrentUser();
  if (user?.role !== "admin") throw new Error("No autorizado");
}

function refresh() {
  revalidatePath("/mapa-editor", "layout");
  revalidatePath("/mapa-sillas", "layout");
}

export async function updateMarkerPosition(id: string, x: number, y: number) {
  await requireAdmin();
  await db
    .update(markers)
    .set({ positionX: Math.round(x), positionY: Math.round(y) })
    .where(eq(markers.id, id));

  refresh();
}

export async function createMarker(eventId: string, formData: FormData) {
  await requireAdmin();
  const type = formData.get("type") as string;
  const label = formData.get("label") as string;

  if (!type || !label) return;

  await db.insert(markers).values({
    eventId,
    type,
    label,
    positionX: 200,
    positionY: 200,
  });

  refresh();
}

export async function updateMarker(id: string, type: string, label: string) {
  await requireAdmin();
  const cleanLabel = label.trim();
  if (!TYPES.includes(type) || !cleanLabel) throw new Error("Datos no válidos");

  await db.update(markers).set({ type, label: cleanLabel }).where(eq(markers.id, id));

  refresh();
}

export async function deleteMarker(id: string) {
  await requireAdmin();
  await db.delete(markers).where(eq(markers.id, id));

  refresh();
}