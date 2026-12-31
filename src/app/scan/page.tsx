"use client";

import { Html5QrcodeScanner } from "html5-qrcode";
import {
  Armchair,
  ArrowLeft,
  CircleCheck,
  CircleX,
  Compass,
  Keyboard,
  LoaderCircle,
  RotateCcw,
  ScanQrCode,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { checkInInvitation } from "./actions";

const CSS = `
.scan-hero { background: linear-gradient(120deg, #1e1b4b 0%, #4338ca 55%, #7e22ce 100%); }
#qr-reader { border: 0 !important; border-radius: 1rem; overflow: hidden; }
#qr-reader img[alt="Info icon"] { display: none; }
#qr-reader__dashboard { padding: 1rem !important; }
#qr-reader__dashboard_section_csr span { color: #374151; }
#qr-reader button { background: #4f46e5; color: #fff; padding: 0.6rem 1.1rem; border-radius: 0.75rem; font-weight: 600; margin: 0.25rem; cursor: pointer; }
#qr-reader select { border: 1px solid #d1d5db; border-radius: 0.6rem; padding: 0.4rem; max-width: 100%; }
#qr-reader a { color: #4f46e5; font-weight: 600; }
#qr-reader video { border-radius: 1rem; }
.scan-pop { animation: scan-pop 0.45s cubic-bezier(.2,1.4,.4,1); }
@keyframes scan-pop { from { opacity: 0; transform: scale(0.4); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { .scan-pop { animation: none; } }
`;

export default function ScanPage() {
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [phase, setPhase] = useState<"scan" | "loading" | "done">("scan");
  const [code, setCode] = useState("");
  const busy = useRef(false);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  async function checkIn(token: string) {
    if (busy.current || !token.trim()) return;
    busy.current = true;
    scannerRef.current?.clear().catch(() => {});
    scannerRef.current = null;
    setPhase("loading");

    try {
      const res = await checkInInvitation(token.trim());
      if (res.success) {
        setResult(res.data);
        setError(null);
        navigator.vibrate?.(150);
      } else {
        setError(res.error || "Error desconocido");
        setResult(null);
        navigator.vibrate?.([100, 80, 100]);
      }
    } catch {
      setError("No hay conexión con el servidor. Intenta de nuevo.");
      setResult(null);
    }
    setPhase("done");
  }

  useEffect(() => {
    if (phase !== "scan") return;
    const scanner = new Html5QrcodeScanner(
      "qr-reader",
      {
        fps: 10,
        qrbox: (w: number, h: number) => {
          const size = Math.max(150, Math.min(260, Math.floor(Math.min(w, h) * 0.75)));
          return { width: size, height: size };
        },
        aspectRatio: 1.0,
      },
      false
    );
    scannerRef.current = scanner;
    scanner.render((text) => checkIn(text), () => {});

    return () => {
      if (scannerRef.current === scanner) {
        scannerRef.current = null;
        scanner.clear().catch(() => {});
      }
    };
  }, [phase]);

  function resetScanner() {
    busy.current = false;
    setResult(null);
    setError(null);
    setCode("");
    setPhase("scan");
  }

  return (
    <div className="min-h-screen bg-slate-100 pb-10">
      <style>{CSS}</style>

      <header className="scan-hero text-white px-4 pt-5 pb-20 rounded-b-[2.5rem]">
        <div className="max-w-lg mx-auto">
          <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-indigo-100 hover:text-white">
            <ArrowLeft size={16} /> Volver al panel
          </Link>
          <div className="mt-4 flex items-center gap-3">
            <span className="flex items-center justify-center h-12 w-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-green-600 shadow-lg shrink-0">
              <ScanQrCode size={26} />
            </span>
            <div>
              <h1 className="text-2xl font-bold">Recepción</h1>
              <p className="text-sm text-indigo-100">Escanea el código QR del invitado</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 -mt-12 space-y-4">
        {phase === "scan" && (
          <>
            <section className="bg-white rounded-3xl shadow-xl p-3 sm:p-4 text-center animate-in">
              <div id="qr-reader" className="w-full" />
            </section>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                checkIn(code.toUpperCase());
              }}
              className="bg-white rounded-2xl shadow p-4"
            >
              <label htmlFor="code" className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-2">
                <Keyboard size={17} className="text-indigo-600" /> ¿No lee el QR? Escribe el código
              </label>
              <div className="flex gap-2">
                <input
                  id="code"
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Código"
                  autoComplete="off"
                  required
                  className="flex-1 min-w-0 rounded-xl border border-gray-300 px-3 py-2.5 focus:outline-none focus:border-indigo-500"
                />
                <button type="submit" className="px-4 rounded-xl bg-indigo-600 text-white font-semibold">
                  Registrar
                </button>
              </div>
            </form>
          </>
        )}

        {phase === "loading" && (
          <div className="bg-white rounded-3xl shadow-xl py-16 flex flex-col items-center gap-3 text-gray-700">
            <LoaderCircle size={40} className="animate-spin text-indigo-600" />
            Validando invitación...
          </div>
        )}

        {phase === "done" && error && (
          <section className="bg-white rounded-3xl shadow-xl overflow-hidden text-center animate-in">
            <div className="bg-gradient-to-br from-rose-500 to-red-600 text-white px-6 py-8">
              <CircleX size={64} className="mx-auto scan-pop" />
              <h2 className="mt-3 text-2xl font-bold">Acceso no registrado</h2>
              <p className="mt-1 text-red-50">{error}</p>
            </div>
            <div className="p-5">
              <button onClick={resetScanner} className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gray-900 text-white font-semibold">
                <RotateCcw size={18} /> Escanear de nuevo
              </button>
            </div>
          </section>
        )}

        {phase === "done" && result && (
          <section className="bg-white rounded-3xl shadow-xl overflow-hidden animate-in">
            <div className="bg-gradient-to-br from-emerald-500 to-green-600 text-white text-center px-6 py-7">
              <CircleCheck size={60} className="mx-auto scan-pop" />
              <p className="mt-2 text-sm font-semibold uppercase tracking-wider text-emerald-50">Ingreso registrado</p>
              <h2 className="mt-1 text-2xl font-bold break-words">{result.groupName}</h2>
            </div>

            <div className="p-5">
              <div className="rounded-2xl bg-indigo-50 p-4 text-center">
                <p className="flex items-center justify-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-700">
                  <Armchair size={16} /> Mesa
                </p>
                <p className="mt-1 text-3xl font-bold text-indigo-950">{result.tableName || "-"}</p>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-amber-50 p-3 text-center">
                  <p className="flex items-center justify-center gap-1.5 text-xs font-medium text-amber-800"><Users size={15} /> Personas</p>
                  <p className="mt-1 text-xl font-semibold text-gray-900">{result.partySize}</p>
                </div>
                <div className="rounded-2xl bg-sky-50 p-3 text-center">
                  <p className="flex items-center justify-center gap-1.5 text-xs font-medium text-sky-800"><Compass size={15} /> Sección</p>
                  <p className="mt-1 text-xl font-semibold text-gray-900 break-words">{result.section || "-"}</p>
                </div>
              </div>

              {result.individualNames?.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">Invitados</p>
                  <div className="flex flex-wrap gap-2">
                    {result.individualNames.map((name: string, i: number) => (
                      <span key={i} className="px-3 py-1 rounded-full bg-gray-100 text-sm text-gray-800">{name}</span>
                    ))}
                  </div>
                </div>
              )}

              <button onClick={resetScanner} className="mt-6 w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold">
                <ScanQrCode size={20} /> Escanear siguiente
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}