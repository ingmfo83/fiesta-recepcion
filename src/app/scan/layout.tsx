import { getScanAccess } from "@/lib/scan-access";
import Link from "next/link";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function ScanLayout({ children }: { children: React.ReactNode }) {
  const access = await getScanAccess();

  if (access.status === "login") redirect("/login");

  if (access.status === "denied") {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="max-w-sm w-full bg-white rounded-3xl shadow-xl p-8 text-center">
          <h1 className="text-xl font-bold text-gray-900">Sin acceso al escáner</h1>
          <p className="mt-2 text-sm text-gray-600">
            {access.user.role === "reception"
              ? "Tu usuario no tiene un evento asignado. Pide al administrador que te asigne uno."
              : "Solo el personal de recepción y los administradores pueden registrar ingresos."}
          </p>
          <Link href="/dashboard" className="mt-6 inline-block px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-semibold">
            Volver al panel
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}