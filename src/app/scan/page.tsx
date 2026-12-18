"use client";

import { Html5QrcodeScanner } from "html5-qrcode";
import { useEffect, useState } from "react";
import { checkInInvitation } from "./actions";

export default function ScanPage() {
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(true);

  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      "qr-reader",
      {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0,
      },
      false
    );

    scanner.render(
      async (decodedText) => {
        scanner.clear();
        setScanning(false);

        const res = await checkInInvitation(decodedText);

        if (res.success) {
          setResult(res.data);
          setError(null);
        } else {
          setError(res.error || "Error desconocido");
          setResult(null);
        }
      },
      (errorMessage) => {
        // Ignorar errores de escaneo continuo
      }
    );

    return () => {
      scanner.clear().catch(() => {});
    };
  }, []);

  function resetScanner() {
    setResult(null);
    setError(null);
    setScanning(true);
    window.location.reload(); // Simple reset
  }

  return (
    <div className="max-w-lg mx-auto">
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Escáner de Invitaciones</h1>
        <p className="text-gray-600 mt-1">Apunta la cámara al código QR del invitado</p>
      </div>

      {scanning && (
        <div className="bg-white rounded-lg shadow p-4">
          <div id="qr-reader" className="w-full" />
        </div>
      )}

      {error && (
        <div className="mt-6 rounded-md bg-red-50 p-4 text-sm text-red-700 border border-red-200">
          <p className="font-medium">Error</p>
          <p className="mt-1">{error}</p>
          <button
            onClick={resetScanner}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-md text-sm font-medium"
          >
            Escanear de nuevo
          </button>
        </div>
      )}

      {result && (
        <div className="mt-6 bg-white rounded-lg shadow p-6">
          <div className="text-center mb-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 text-green-600 text-3xl mb-3">
              ✓
            </div>
            <h2 className="text-xl font-semibold text-gray-900">Check-in exitoso</h2>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Grupo</span>
              <span className="font-medium">{result.groupName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Personas</span>
              <span className="font-medium">{result.partySize}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Mesa</span>
              <span className="font-medium">{result.tableName || "-"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Sección</span>
              <span className="font-medium">{result.section || "-"}</span>
            </div>
          </div>

          {result.individualNames && result.individualNames.length > 0 && (
            <div className="mt-4">
              <p className="text-sm text-gray-500 mb-1">Nombres:</p>
              <ul className="text-sm list-disc list-inside">
                {result.individualNames.map((name: string, i: number) => (
                  <li key={i}>{name}</li>
                ))}
              </ul>
            </div>
          )}

          <button
            onClick={resetScanner}
            className="mt-6 w-full px-4 py-2 bg-indigo-600 text-white rounded-md text-sm font-medium"
          >
            Escanear siguiente
          </button>
        </div>
      )}
    </div>
  );
}