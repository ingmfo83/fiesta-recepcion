"use client";

import {
    Armchair,
    CalendarDays,
    ChartPie,
    LayoutDashboard,
    LogOut,
    Map as MapIcon,
    Menu,
    PartyPopper,
    PencilRuler,
    ScanQrCode,
    Settings,
    Ticket,
    UserCog,
    X,
    type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

// Para usar tu propio logo, guárdalo en public/logo.png y escribe aquí "/logo.png"
const LOGO_URL = "";

// Icono y color de cada opción del menú
const STYLES: Record<string, { icon: LucideIcon; color: string }> = {
  "/dashboard": { icon: LayoutDashboard, color: "#a5b4fc" },
  "/events": { icon: CalendarDays, color: "#f0abfc" },
  "/tables": { icon: Armchair, color: "#fcd34d" },
  "/invitations": { icon: Ticket, color: "#fda4af" },
  "/ocupacion": { icon: ChartPie, color: "#7dd3fc" },
  "/mapa-sillas": { icon: MapIcon, color: "#5eead4" },
  "/mapa-editor": { icon: PencilRuler, color: "#fdba74" },
  "/configuracion": { icon: Settings, color: "#cbd5e1" },
  "/usuarios": { icon: UserCog, color: "#c4b5fd" },
  "/scan": { icon: ScanQrCode, color: "#86efac" },
};

const CSS = `
.nav-bar { background: linear-gradient(100deg, #080347 0%, #4338ca 55%, #7e22ce 100%); box-shadow: 0 4px 18px rgb(30 27 75 / 0.3); }
.nav-logo { animation: nav-pop 0.6s ease-out; transition: transform 0.3s ease; }
.nav-brand:hover .nav-logo { transform: rotate(-12deg) scale(1.1); }
.nav-item { color: #e0e7ff; transition: background 0.2s ease, color 0.2s ease, transform 0.2s ease; }
.nav-item svg { color: var(--c); transition: transform 0.25s ease; }
.nav-item:hover { background: rgb(255 255 255 / 0.14); color: #fff; }
.nav-item:hover svg { transform: translateY(-2px) scale(1.2); }
.nav-item[aria-current="page"] { background: #fff; color: #312e81; box-shadow: 0 4px 10px rgb(0 0 0 / 0.2); }
.nav-item[aria-current="page"] svg { color: #4338ca; }
.nav-scan:not([aria-current="page"]) { background: rgb(34 197 94 / 0.22); color: #dcfce7; box-shadow: inset 0 0 0 1px rgb(134 239 172 / 0.5); }
.nav-logout button { color: #fff !important; background: rgb(255 255 255 / 0.12); padding: 0.45rem 0.9rem 0.45rem 2.2rem; border-radius: 9999px; }
.nav-logout button:hover { background: rgb(239 68 68 / 0.85); }
.nav-logout svg { position: absolute; left: 0.8rem; top: 50%; transform: translateY(-50%); pointer-events: none; color: #fff; }
.nav-panel { animation: nav-drop 0.25s ease-out; }
.nav-panel .nav-item:not([aria-current="page"]) { background: rgb(255 255 255 / 0.1); }
@keyframes nav-pop { from { opacity: 0; transform: scale(0.5) rotate(-30deg); } to { opacity: 1; transform: none; } }
@keyframes nav-drop { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { .nav-bar * { animation: none !important; transition: none !important; } }
`;

export default function AppNav({
  links,
  logoutButton,
}: {
  links: { href: string; label: string }[];
  logoutButton: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const logout = (
    <div className="nav-logout relative inline-block">
      {logoutButton}
      <LogOut size={15} />
    </div>
  );

  function renderLink(l: { href: string; label: string }, extra: string) {
    const { icon: Icon, color } = STYLES[l.href] || { icon: LayoutDashboard, color: "#e0e7ff" };
    const active = pathname === l.href || pathname.startsWith(l.href + "/");
    return (
      <Link
        key={l.href}
        href={l.href}
        onClick={() => setOpen(false)}
        aria-current={active ? "page" : undefined}
        style={{ "--c": color } as React.CSSProperties}
        className={`nav-item flex items-center gap-2 rounded-lg text-sm font-medium whitespace-nowrap ${
          l.href === "/scan" ? "nav-scan" : ""
        } ${extra}`}
      >
        <Icon size={17} className="shrink-0" />
        {l.label}
      </Link>
    );
  }

  return (
    <header className="nav-bar sticky top-0 z-40">
      <style>{CSS}</style>

      <div className="max-w-7xl mx-auto px-4 flex justify-between items-center gap-4 h-16">
        <Link href="/dashboard" className="nav-brand flex items-center gap-3 text-white">
          {LOGO_URL ? (
            <img src={LOGO_URL} alt="Logo" className="nav-logo h-10 w-10 rounded-xl object-cover" />
          ) : (
            <span className="nav-logo flex items-center justify-center h-10 w-10 rounded-xl bg-gradient-to-br from-amber-300 to-pink-500 shadow-lg">
              <PartyPopper size={22} />
            </span>
          )}
          <span className="text-lg sm:text-xl font-bold tracking-tight whitespace-nowrap">
            Fiesta Recepción
          </span>
        </Link>

        <div className="hidden lg:block whitespace-nowrap">{logout}</div>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="lg:hidden flex items-center gap-2 px-3 py-2 rounded-lg bg-white/15 text-white text-sm font-medium"
        >
          {open ? <X size={18} /> : <Menu size={18} />}
          {open ? "Cerrar" : "Menú"}
        </button>
      </div>

      {/* Menú de escritorio */}
      <nav className="hidden lg:block border-t border-white/10 bg-black/10">
        <div className="max-w-7xl mx-auto px-4 py-2 flex flex-wrap gap-1">
          {links.map((l) => renderLink(l, "px-2.5 py-2"))}
        </div>
      </nav>

      {/* Menú de celular y tableta */}
      {open && (
        <nav className="nav-panel lg:hidden border-t border-white/10 px-4 py-3 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {links.map((l) => renderLink(l, "px-3 py-3"))}
          </div>
          <div className="mt-3 pt-3 border-t border-white/10">{logout}</div>
        </nav>
      )}
    </header>
  );
}