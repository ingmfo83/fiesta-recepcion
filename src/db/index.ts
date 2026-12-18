
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL!;

// Importante: prepare: false es recomendado para serverless y también funciona bien en local
const client = postgres(connectionString, { prepare: false });

export const db = drizzle(client, { schema });