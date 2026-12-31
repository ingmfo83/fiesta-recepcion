import { logout } from "@/app/login/actions";
import AppNav from "@/components/app-nav";
import UiEnhancer from "@/components/ui-enhancer";
import { cookies } from "next/headers";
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

  const links = [
    { href: "/dashboard", label: "Dashboard", show: true },
    { href: "/events", label: "Eventos", show: isAdmin },
    { href: "/tables", label: "Mesas", show: isAdmin },
    { href: "/invitations", label: "Invitaciones", show: isReception },
    { href: "/ocupacion", label: "Ocupación", show: isViewer },
    { href: "/mapa-sillas", label: "Sillas", show: isViewer },
    { href: "/mapa-editor", label: "Editor", show: isAdmin },
    { href: "/configuracion", label: "Configuración", show: isAdmin },
    { href: "/usuarios", label: "Usuarios", show: isAdmin },
    { href: "/scan", label: "Escáner", show: isReception },
  ]
    .filter((l) => l.show)
    .map(({ href, label }) => ({ href, label }));

  return (
    <AppNav
      links={links}
      logoutButton={
        <form action={logout}>
          <button type="submit" className="text-sm text-gray-600 hover:text-gray-900 py-2">
            Cerrar sesión
          </button>
        </form>
      }
    />
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Suspense fallback={<div className="h-16 bg-white border-b" />}>
        <AdminNav />
      </Suspense>
      <main className="w-full max-w-7xl mx-auto px-3 sm:px-4 py-5 sm:py-8">{children}</main>
      <UiEnhancer />
    </div>
  );
}