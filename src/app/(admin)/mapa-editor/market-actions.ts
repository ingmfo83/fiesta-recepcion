"use server";

import { db } from "@/db";
import { markers } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function updateMarkerPosition(id: string, x: number, y: number) {
  await db
    .update(markers)
    .set({
      positionX: Math.round(x),
      positionY: Math.round(y),
    })
    .where(eq(markers.id, id));

  revalidatePath("/mapa-editor");
  revalidatePath("/mapa-sillas");
}

export async function createMarker(eventId: string, formData: FormData) {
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

  revalidatePath("/mapa-editor");
}