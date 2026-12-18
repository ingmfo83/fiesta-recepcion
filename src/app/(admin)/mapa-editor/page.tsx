import { db } from "@/db";
import { events, tables } from "@/db/schema";
import { Suspense } from "react";
import MapEditor from "./map-editor";

async function getData() {
  const allTables = await db.select().from(tables).orderBy(tables.name);
  const [event] = await db.select().from(events).limit(1);
  return { allTables, event };
}

export default async function MapEditorPage() {
  const { allTables, event } = await getData();

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Editor de Layout</h1>
        <p className="text-gray-600">
          Arrastra las mesas. Tamaño actual del salón: {event?.salonWidth || 1200} × {event?.salonHeight || 800} px
        </p>
      </div>

      <Suspense fallback={<div>Cargando...</div>}>
        <MapEditor 
          initialTables={allTables} 
          salonWidth={event?.salonWidth || 1200} 
          salonHeight={event?.salonHeight || 800} 
        />
      </Suspense>
    </div>
  );
}