import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

// Contexto que OpenNext crea para cada petición en Cloudflare.
// En tu computadora (npm run dev) no existe.
type CfContext = { env?: Record<string, unknown> };

function getCfContext(): CfContext | undefined {
  return (globalThis as any)[Symbol.for("__cloudflare-context__")];
}

function createDb(url: string | undefined, inWorker: boolean) {
  if (!url) {
    throw new Error(
      "Falta DATABASE_URL. En Cloudflare agrégala en 'Runtime variables and secrets'."
    );
  }

  const isLocal = url.includes("localhost") || url.includes("127.0.0.1");

  const client = postgres(url, {
    prepare: false, // Requerido por el pooler de Supabase (puerto 6543)
    ssl: isLocal ? false : "require",
    max: inWorker ? 5 : 10,
    fetch_types: false,
    connect_timeout: 15,
  });

  return drizzle(client, { schema });
}

type Db = ReturnType<typeof createDb>;

const perRequest = new WeakMap<object, Db>();
let localDb: Db | undefined;

function getDb(): Db {
  const ctx = getCfContext();

  // Cloudflare: una conexión nueva por petición
  if (ctx) {
    let instance = perRequest.get(ctx);
    if (!instance) {
      const url = (ctx.env?.DATABASE_URL as string) || process.env.DATABASE_URL;
      instance = createDb(url, true);
      perRequest.set(ctx, instance);
    }
    return instance;
  }

  // Local: una sola conexión compartida
  if (!localDb) {
    localDb = createDb(process.env.DATABASE_URL, false);
  }
  return localDb;
}

// Se sigue usando igual que antes: db.select(), db.insert(), etc.
export const db = new Proxy({} as Db, {
  get(_target, prop) {
    if (prop === "then") return undefined;
    const instance = getDb();
    const value = Reflect.get(instance, prop, instance);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});