"use server";

import { db } from "@/db";
import { tables } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function updateTablePosition(id: string, x: number, y: number) {
  await db
    .update(tables)
    .set({
      positionX: Math.round(x),
      positionY: Math.round(y),
    })
    .where(eq(tables.id, id));

  revalidatePath("/mapa-editor");
  revalidatePath("/mapa");
  revalidatePath("/mapa-sillas");
}

export async function updateTableShape(id: string, shape: "round" | "square" | "rectangular") {
  await db
    .update(tables)
    .set({ shape })
    .where(eq(tables.id, id));

  revalidatePath("/mapa-editor");
  revalidatePath("/mapa-sillas");
}