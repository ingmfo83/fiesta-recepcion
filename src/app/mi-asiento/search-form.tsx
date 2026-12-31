"use client";

import { CircleAlert, LoaderCircle, Search, Ticket } from "lucide-react";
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
    try {
      const result = await searchInvitation(formData);
      if (result.error) {
        setError(result.error);
        onResult(null);
      } else if (result.success && result.data) {
        onResult(result.data);
      }
    } catch {
      setError("No pudimos hacer la consulta. Intenta de nuevo.");
    }
    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-xl mx-auto bg-white rounded-2xl shadow-xl p-3">
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Ticket size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo-500" />
          <input
            type="text"
            name="token"
            placeholder="Código de invitación"
            aria-label="Código de invitación"
            required
            autoComplete="off"
            className="w-full rounded-xl border border-gray-200 pl-11 pr-4 py-3 tracking-wider focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold disabled:opacity-60"
        >
          {loading ? <LoaderCircle size={18} className="animate-spin" /> : <Search size={18} />}
          {loading ? "Buscando..." : "Buscar"}
        </button>
      </div>

      {error && (
        <p className="mt-3 flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">
          <CircleAlert size={18} className="shrink-0" /> {error}
        </p>
      )}
    </form>
  );
}