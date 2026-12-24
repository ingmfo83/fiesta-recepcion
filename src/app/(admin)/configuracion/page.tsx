import { db } from "@/db";
import { events } from "@/db/schema";
import { Suspense } from "react";
import ConfigForm from "./form";

async function ConfigContent() {
  const [event] = await db.select().from(events).limit(1);

  if (!event) {
    return <div className="p-8 text-gray-600">Primero debes crear un evento.</div>;
  }

  return <ConfigForm event={event} />;
}

export default function ConfiguracionPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Configuración del salón</h1>
      <Suspense fallback={<div className="p-8 text-gray-500">Cargando...</div>}>
        <ConfigContent />
      </Suspense>
    </div>
  );
}