import { randomUUID } from "crypto";

export function generateToken(): string {
  // Genera un token corto y único ( ideales para QR )
  return randomUUID().replace(/-/g, "").substring(0, 12).toUpperCase();
}