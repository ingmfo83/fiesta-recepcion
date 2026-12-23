"use client";

import { useState } from "react";
import { searchInvitation } from "./actions";

export default function SearchForm({ onResult }: { onResult: (data: any) => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const result = await searchInvitation(formData);

    if (result.error) {
      setError(result.error);
    } else if (result.success && result.data) {
      onResult(result.data);
    }

    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 max-w-md mx-auto">
      <input
        type="text"
        name="token"
        placeholder="Ingresa tu código de invitación"
        required
        className="border rounded-md px-4 py-2 text-gray-900"
      />
      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50"
         >
        {loading ? "Buscando..." : "Buscar mi asiento"}
      </button>

      {error && <p className="text-red-600 text-sm">{error}</p>}
    </form>
  );
}