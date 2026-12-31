"use client";

import {
  Armchair,
  CircleAlert,
  Eye,
  EyeOff,
  LoaderCircle,
  Lock,
  LogIn,
  MapPin,
  PartyPopper,
  ScanQrCode,
  Ticket,
  User,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { login } from "./actions";

// Si usas tu propio logo, escribe aquí "/logo.png"
const LOGO_URL = "";

const FEATURES = [
  { icon: Ticket, text: "Invitaciones con código QR", color: "#fda4af" },
  { icon: ScanQrCode, text: "Registro de invitados al instante", color: "#86efac" },
  { icon: Armchair, text: "Ocupación de mesas en vivo", color: "#fcd34d" },
];

const CSS = `
.login-bg { background: linear-gradient(120deg, #1e1b4b 0%, #4338ca 50%, #7e22ce 100%); background-size: 200% 200%; animation: login-shift 14s ease infinite; }
.login-blob { position: absolute; border-radius: 9999px; filter: blur(60px); opacity: 0.35; animation: login-float 10s ease-in-out infinite; pointer-events: none; }
.login-logo { animation: login-pop 0.6s cubic-bezier(.2,1.4,.4,1); }
.login-error { animation: login-shake 0.4s ease; }
.login-eye:hover { transform: none; box-shadow: none; }
@keyframes login-shift { 0%, 100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }
@keyframes login-float { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(30px, -30px); } }
@keyframes login-pop { from { opacity: 0; transform: scale(0.5) rotate(-25deg); } to { opacity: 1; transform: none; } }
@keyframes login-shake { 20%, 60% { transform: translateX(-6px); } 40%, 80% { transform: translateX(6px); } }
@media (prefers-reduced-motion: reduce) { .login-bg, .login-bg * { animation: none !important; } }
`;

const inputClass =
  "w-full rounded-xl border border-gray-200 pl-11 py-3 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition";

export default function LoginPage() {
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState("");

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError("");
    const result = await login(formData);
    if (result?.error) {
      setError(result.error);
      setAttempt((a) => a + 1);
      setLoading(false);
    }
  }

  return (
    <div className="login-bg relative min-h-screen overflow-hidden flex items-center justify-center p-4 sm:p-8">
      <style>{CSS}</style>
      <div className="login-blob w-80 h-80 bg-pink-500 -top-20 -left-20" />
      <div className="login-blob w-96 h-96 bg-sky-400 -bottom-32 -right-20" style={{ animationDelay: "-5s" }} />

      <div className="relative w-full max-w-4xl grid md:grid-cols-2 items-center gap-8 md:gap-12 animate-in">
        {/* Presentación */}
        <div className="text-white text-center md:text-left">
          {LOGO_URL ? (
            <img src={LOGO_URL} alt="Logo" className="login-logo h-16 w-16 rounded-2xl object-cover mx-auto md:mx-0" />
          ) : (
            <span className="login-logo inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-gradient-to-br from-amber-300 to-pink-500 shadow-lg">
              <PartyPopper size={32} />
            </span>
          )}
          <h1 className="mt-4 text-3xl md:text-5xl font-bold tracking-tight">Fiesta Recepción</h1>
          <p className="mt-3 text-indigo-100 md:text-lg">Organiza tus eventos y recibe a tus invitados sin complicaciones.</p>

          <ul className="hidden md:block mt-8 space-y-3">
            {FEATURES.map(({ icon: Icon, text, color }) => (
              <li key={text} className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3">
                <Icon size={20} style={{ color }} /> {text}
              </li>
            ))}
          </ul>
        </div>

        {/* Formulario */}
        <div className="w-full max-w-md mx-auto bg-white rounded-3xl shadow-2xl p-6 sm:p-8">
          <h2 className="text-2xl font-bold text-gray-900">Bienvenido</h2>
          <p className="mt-1 mb-6 text-sm text-gray-600">Ingresa con tu cuenta para continuar</p>

          {error && (
            <div key={attempt} role="alert" className="login-error mb-5 flex items-start gap-2 rounded-xl bg-red-50 px-3 py-3 text-sm text-red-700">
              <CircleAlert size={18} className="shrink-0 mt-0.5" />
              <span className="break-words min-w-0">{error}</span>
            </div>
          )}

          <form action={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1.5">Usuario</label>
              <div className="relative">
                <User size={19} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-indigo-500" />
                <input
                  id="username"
                  name="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  autoComplete="username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  placeholder="Tu usuario"
                  className={`${inputClass} pr-4`}
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1.5">Contraseña</label>
              <div className="relative">
                <Lock size={19} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-indigo-500" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  required
                  autoComplete="current-password"
                  placeholder="Tu contraseña"
                  style={{ textTransform: "none" }}
                  className={`${inputClass} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                  className="login-eye absolute right-1.5 top-1/2 -translate-y-1/2 p-2 text-gray-500"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold shadow-lg disabled:opacity-60"
            >
              {loading ? <LoaderCircle size={19} className="animate-spin" /> : <LogIn size={19} />}
              {loading ? "Entrando..." : "Entrar"}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-gray-100 text-center text-sm text-gray-600">
            ¿Eres invitado?{" "}
            <Link href="/mi-asiento" className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline">
              <MapPin size={15} /> Consulta tu asiento
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}