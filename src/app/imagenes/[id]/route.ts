import { db } from "@/db";
import { sql } from "drizzle-orm";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  if (!/^[0-9a-f-]{36}$/i.test(id)) {
    return new Response("Imagen no encontrada", { status: 404 });
  }

  const [image] = await db.execute<{ mime_type: string; data: string }>(sql`
    select mime_type, data from event_images where id = ${id}
  `);

  if (!image) {
    return new Response("Imagen no encontrada", { status: 404 });
  }

  return new Response(new Uint8Array(Buffer.from(image.data, "base64")), {
    headers: {
      "Content-Type": image.mime_type,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}