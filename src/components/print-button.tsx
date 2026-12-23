"use client";

export default function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="mt-6 px-5 py-2.5 bg-gray-800 text-white rounded-md text-sm font-medium hover:bg-gray-900"
    >
      Imprimir / Guardar como PDF
    </button>
  );
}