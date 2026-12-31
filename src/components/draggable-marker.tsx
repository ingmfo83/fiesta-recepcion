"use client";

import {
  deleteMarker,
  updateMarker,
  updateMarkerPosition,
} from "@/app/(admin)/mapa-editor/market-actions";
import { useRef, useState } from "react";
import { createPortal } from "react-dom";

const typeStyles: Record<string, string> = {
  entrance: "bg-green-600",
  emergency: "bg-red-600",
  bathroom: "bg-blue-600",
  stage: "bg-purple-600",
  other: "bg-gray-600",
};

const typeNames: Record<string, string> = {
  entrance: "Entrada",
  emergency: "Emergencia",
  bathroom: "Baños",
  stage: "Escenario",
  other: "Otro",
};

export default function DraggableMarker({
  id,
  type,
  label,
  initialX,
  initialY,
}: {
  id: string;
  type: string;
  label: string;
  initialX: number;
  initialY: number;
}) {
  const [pos, setPos] = useState({ x: initialX, y: initialY });
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    x: number;
    y: number;
    moved: boolean;
  } | null>(null);

  const [data, setData] = useState({ type, label });
  const [form, setForm] = useState({ type, label });
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [deleted, setDeleted] = useState(false);

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: pos.x,
      origY: pos.y,
      x: pos.x,
      y: pos.y,
      moved: false,
    };
    setDragging(true);
  }

    function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved && Math.abs(dx) + Math.abs(dy) < 6) return;

    const canvas = e.currentTarget.closest<HTMLElement>("[data-zoom]");
    const zoom = Number(canvas?.dataset.zoom) || 1;

    d.moved = true;
    d.x = Math.max(0, Math.round(d.origX + dx / zoom));
    d.y = Math.max(0, Math.round(d.origY + dy / zoom));
    setPos({ x: d.x, y: d.y });
  }

  function finishDrag(openEditor: boolean) {
    const d = drag.current;
    drag.current = null;
    setDragging(false);
    if (!d) return;

    if (d.moved) {
      updateMarkerPosition(id, d.x, d.y);
    } else if (openEditor) {
      setForm(data);
      setError("");
      setEditing(true);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const clean = { type: form.type, label: form.label.trim() };
    if (!clean.label) {
      setError("Escribe un nombre.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await updateMarker(id, clean.type, clean.label);
      setData(clean);
      setEditing(false);
    } catch {
      setError("No se pudo guardar. Intenta de nuevo.");
    }
    setSaving(false);
  }

  async function handleDelete() {
    if (!confirm(`¿Eliminar "${data.label}" del plano?`)) return;
    setSaving(true);
    setError("");
    try {
      await deleteMarker(id);
      setDeleted(true);
    } catch {
      setError("No se pudo eliminar. Intenta de nuevo.");
    }
    setSaving(false);
  }

  if (deleted) return null;

  return (
    <>
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={() => finishDrag(true)}
        onPointerCancel={() => finishDrag(false)}
        title="Clic para editar o eliminar"
        className={`absolute cursor-move px-3 py-1.5 rounded-lg text-white text-sm font-medium shadow-lg select-none whitespace-nowrap ${
          typeStyles[data.type] || "bg-gray-600"
        } ${dragging ? "z-50 scale-105" : "z-20"}`}
        style={{ left: pos.x, top: pos.y, touchAction: "none" }}
      >
        {data.label}
      </div>

      {editing &&
        createPortal(
          <div className="fixed inset-0 z-[100] bg-black/40 flex items-center justify-center p-4">
            <form
              onSubmit={handleSave}
              className="w-full max-w-sm bg-white rounded-xl shadow-2xl p-5 space-y-4"
            >
              <h2 className="text-lg font-semibold text-gray-900">Editar señalamiento</h2>

              <div>
                <label className="block text-sm font-medium text-gray-700">Tipo</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                >
                  {Object.entries(typeNames).map(([value, name]) => (
                    <option key={value} value={value}>{name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Etiqueta</label>
                <input
                  value={form.label}
                  onChange={(e) => setForm({ ...form, label: e.target.value })}
                  required
                  maxLength={60}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2"
                />
              </div>

              {error && <p className="text-sm text-red-600">{error}</p>}

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-md text-sm font-medium disabled:opacity-50"
                >
                  {saving ? "Guardando..." : "Guardar"}
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setEditing(false)}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md text-sm"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleDelete}
                  className="ml-auto px-4 py-2 bg-red-600 text-white rounded-md text-sm font-medium disabled:opacity-50"
                >
                  Eliminar
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}
    </>
  );
}