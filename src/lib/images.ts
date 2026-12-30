import { db } from "@/db";
import { sql } from "drizzle-orm";

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif"];

// Guarda la imagen en la base de datos y devuelve su URL
export async function saveEventImage(eventId: string, file: File) {
  if (!ALLOWED.includes(file.type)) {
    throw new Error("Formato no permitido. Usa JPG, PNG, WEBP o GIF.");
  }
  if (file.size > MAX_BYTES) {
    throw new Error("La imagen supera el límite de 5 MB.");
  }

  const data = Buffer.from(await file.arrayBuffer()).toString("base64");

  const [row] = await db.execute<{ id: string }>(sql`
    insert into event_images (event_id, mime_type, data)
    values (${eventId}, ${file.type}, ${data})
    returning id
  `);

  return { id: row.id, url: `/imagenes/${row.id}` };
}

// Borra las imágenes anteriores del mismo evento
export async function deleteOldImages(eventId: string, keepId: string) {
  await db.execute(sql`
    delete from event_images where event_id = ${eventId} and id <> ${keepId}
  `);
}