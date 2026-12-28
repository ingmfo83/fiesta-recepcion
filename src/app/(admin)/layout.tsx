import { logout } from "@/app/login/actions";
import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

export const dynamic = "force-dynamic";


async function AdminNav() {
  const cookieStore = await cookies();
  const role = cookieStore.get("user_role")?.value;

  if (!role) {
    redirect("/login");
  }

  const isAdmin = role === "admin";
  const isReception = role === "reception" || isAdmin;
  const isViewer = role === "viewer" || isReception;

  return (
    <header className="bg-white border-b">
      <div className="max-w-7xl mx-auto px-4 flex justify-between items-center h-16">
        <div className="flex items-center gap-8">
          <Link href="/dashboard" className="text-xl font-bold">
            Fiesta Recepción
          </Link>
          <nav className="hidden md:flex gap-6 text-sm">
            <Link href="/dashboard">Dashboard</Link>
            {isAdmin && <Link href="/events">Eventos</Link>}
            {isAdmin && <Link href="/tables">Mesas</Link>}
            {isReception && <Link href="/invitations">Invitaciones</Link>}
            {isViewer && <Link href="/ocupacion">Ocupación</Link>}
            {isViewer && <Link href="/mapa-sillas">Sillas</Link>}
            {isAdmin && <Link href="/mapa-editor">Editor</Link>}
            {isAdmin && <Link href="/configuracion">Configuración</Link>}
            {isAdmin && <Link href="/usuarios">Usuarios</Link>}
            {isReception && (
              <Link href="/scan" className="text-green-600 font-medium">
                Escáner
              </Link>
            )}
          </nav>
        </div>
        <form action={logout}>
          <button type="submit" className="text-sm text-gray-600 hover:text-gray-900">
            Cerrar sesión
          </button>
        </form>
      </div>
    </header>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Suspense fallback={<div className="h-16 bg-white border-b" />}>
        <AdminNav />
      </Suspense>
      <main className="max-w-7xl mx-auto px-4 py-8">{children}</main>
    </div>
  );
}