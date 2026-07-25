"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "@/lib/theme-provider";
import {
  Flame, Menu, X, Facebook, Instagram, Twitter, Mail, Phone, MapPin,
  Send, ChevronRight, Sun, Moon,
} from "lucide-react";
import { useNav, type PublicPage } from "@/lib/hotel/store";
import { HpButton, RolBadge } from "@/components/hotel/ui";
import { useClienteSession } from "@/lib/hotel/use-cliente-session";
import PublicLanding from "./PublicLanding";
import HabitacionesList from "./HabitacionesList";
import HabitacionDetalle from "./HabitacionDetalle";
import ReservaForm from "./ReservaForm";
import ClienteRegistro from "./ClienteRegistro";
import ClienteIngreso from "./ClienteIngreso";

type NavLink = { label: string; page: PublicPage | "contacto" };

const navLinks: NavLink[] = [
  { label: "Inicio", page: "home" },
  { label: "Habitaciones", page: "habitaciones" },
  { label: "Contacto", page: "contacto" },
];

function ThemeToggle() {
  const { resolved, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="h-8 w-8" />;
  return (
    <button
      onClick={() => setTheme(resolved === "dark" ? "light" : "dark")}
      className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-white/10"
      aria-label="Cambiar tema"
    >
      {resolved === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}

export default function PublicPortal() {
  const { publicPage, goPublic, goAuth } = useNav();
  const { cliente, logout } = useClienteSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (page: PublicPage | "contacto") => {
    if (page === "contacto") {
      document.getElementById("public-footer")?.scrollIntoView({ behavior: "smooth" });
    } else {
      goPublic(page);
    }
    setMobileOpen(false);
  };

  const isActive = (page: NavLink["page"]) => {
    if (page === "home") return publicPage === "home";
    if (page === "habitaciones") return ["habitaciones", "detalle", "reservar"].includes(publicPage);
    return false;
  };

  const quickLinks: { l: string; action: () => void }[] = [
    { l: "Inicio", action: () => goPublic("home") },
    { l: "Habitaciones", action: () => goPublic("habitaciones") },
    { l: "Reservar", action: () => goPublic("habitaciones") },
    { l: "Iniciar Sesión", action: () => goPublic("ingreso-cliente") },
    { l: "Registrarse", action: () => goPublic("registro-cliente") },
    { l: "Zona Staff", action: () => goAuth("login") },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-ink-950">
      {/* ───────── HEADER ───────── */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-ink-900 text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* Logo */}
          <button onClick={() => handleNav("home")} className="flex items-center gap-2.5" aria-label="Hotel PE — Inicio">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-flame-600 text-white shadow-md shadow-flame-600/30">
              <Flame className="h-5 w-5" />
            </span>
            <span className="flex flex-col items-start leading-none">
              <span className="font-display text-sm font-bold tracking-tight">Grupo LP</span>
              <span className="text-[10px] uppercase tracking-[0.2em] text-flame-400">Hotel PE</span>
            </span>
          </button>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-1 md:flex" aria-label="Navegación principal">
            {navLinks.map((l) => (
              <button
                key={l.label}
                onClick={() => handleNav(l.page)}
                className={
                  "rounded-md px-3 py-2 text-sm font-medium transition-colors " +
                  (isActive(l.page)
                    ? "bg-white/10 text-flame-400"
                    : "text-slate-300 hover:bg-white/5 hover:text-white")
                }
              >
                {l.label}
              </button>
            ))}
          </nav>

          {/* Theme toggle + Right actions */}
          <div className="hidden items-center gap-2 md:flex">
            <ThemeToggle />
            {cliente ? (
              <>
                <span className="flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-sm font-medium text-white">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-flame-600 text-[10px] font-bold">
                    {cliente.nombre.charAt(0).toUpperCase()}
                  </span>
                  {cliente.nombre}
                </span>
                <HpButton variant="ghost" size="sm" className="text-white hover:bg-white/10" onClick={logout}>
                  Cerrar Sesión
                </HpButton>
              </>
            ) : (
              <>
                <HpButton variant="ghost" size="sm" className="text-white hover:bg-white/10" onClick={() => goPublic("ingreso-cliente")}>
                  Iniciar Sesión
                </HpButton>
                <HpButton variant="primary" size="sm" onClick={() => goPublic("registro-cliente")}>
                  Registrarse
                </HpButton>
              </>
            )}
          </div>

          {/* Mobile — show user name or login */}
          {cliente && (
            <div className="flex items-center gap-2 md:hidden">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-flame-600 text-[10px] font-bold text-white">
                {cliente.nombre.charAt(0).toUpperCase()}
              </span>
            </div>
          )}

          {/* Mobile toggle */}
          <button
            className="flex h-9 w-9 items-center justify-center rounded-md text-white hover:bg-white/10 md:hidden"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="border-t border-white/10 bg-ink-900 px-4 py-3 md:hidden">
            <nav className="flex flex-col gap-1" aria-label="Navegación móvil">
              {navLinks.map((l) => (
                <button
                  key={l.label}
                  onClick={() => handleNav(l.page)}
                  className="rounded-md px-3 py-2 text-left text-sm font-medium text-slate-200 hover:bg-white/10"
                >
                  {l.label}
                </button>
              ))}
            </nav>
            <div className="mt-3 flex gap-2">
              {cliente ? (
                <HpButton
                  variant="outline"
                  size="sm"
                  className="flex-1 border-white/20 bg-transparent text-white hover:bg-white/10"
                  onClick={() => { setMobileOpen(false); logout(); }}
                >
                  Cerrar Sesión ({cliente.nombre})
                </HpButton>
              ) : (
                <HpButton
                  variant="outline"
                  size="sm"
                  className="flex-1 border-white/20 bg-transparent text-white hover:bg-white/10"
                  onClick={() => { setMobileOpen(false); goPublic("ingreso-cliente"); }}
                >
                  Iniciar Sesión
                </HpButton>
              )}
              {!cliente && (
                <HpButton
                  variant="primary"
                  size="sm"
                  className="flex-1"
                  onClick={() => { setMobileOpen(false); goPublic("registro-cliente"); }}
                >
                  Registrarse
                </HpButton>
              )}
            </div>
          </div>
        )}
      </header>

      {/* ───────── MAIN ───────── */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={publicPage}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            {publicPage === "home" && <PublicLanding />}
            {publicPage === "habitaciones" && <HabitacionesList />}
            {publicPage === "detalle" && <HabitacionDetalle />}
            {publicPage === "reservar" && <ReservaForm />}
            {publicPage === "registro-cliente" && <ClienteRegistro />}
            {publicPage === "ingreso-cliente" && <ClienteIngreso />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* ───────── FOOTER ───────── */}
      <footer id="public-footer" className="mt-auto bg-ink-900 text-slate-300">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-flame-600 text-white">
                <Flame className="h-5 w-5" />
              </span>
              <span className="flex flex-col leading-none">
                <span className="font-display text-sm font-bold text-white">Grupo LP</span>
                <span className="text-[10px] uppercase tracking-[0.2em] text-flame-400">Hotel PE</span>
              </span>
            </div>
            <p className="mt-4 max-w-xs text-sm text-slate-400">
              Cadena hotelera peruana con presencia en Lima, Cusco y Arequipa. Confort, diseño y servicio de clase mundial.
            </p>
            <div className="mt-4 flex gap-2">
              {[Facebook, Instagram, Twitter].map((Ic, i) => (
                <a
                  key={i}
                  href="#"
                  onClick={(e) => e.preventDefault()}
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 text-slate-300 transition hover:bg-flame-600 hover:text-white"
                  aria-label="Red social"
                >
                  <Ic className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="font-display text-sm font-semibold text-white">Enlaces rápidos</h3>
            <ul className="mt-4 space-y-2 text-sm">
              {quickLinks.map((item) => (
                <li key={item.l}>
                  <button
                    onClick={item.action}
                    className="inline-flex items-center gap-1 text-slate-400 transition hover:text-flame-400"
                  >
                    <ChevronRight className="h-3 w-3" /> {item.l}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-display text-sm font-semibold text-white">Contacto</h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-flame-500" />
                <span>Av. Malecón Cisneros 800, Miraflores, Lima</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-flame-500" />
                <span>+51 1 234-5678</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-flame-500" />
                <span>reservas@hotelpe.com</span>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="font-display text-sm font-semibold text-white">Newsletter</h3>
            <p className="mt-4 text-sm text-slate-400">Suscríbete y recibe ofertas exclusivas.</p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setMobileOpen(false);
              }}
              className="mt-3 flex gap-2"
            >
              <input
                type="email"
                placeholder="Tu email"
                aria-label="Email para newsletter"
                className="h-10 flex-1 rounded-md border border-white/10 bg-white/5 px-3 text-sm text-white placeholder:text-slate-500 focus:border-flame-500 focus:outline-none focus:ring-2 focus:ring-flame-500/20"
              />
              <button
                type="submit"
                className="flex h-10 w-10 items-center justify-center rounded-md bg-flame-600 text-white transition hover:bg-flame-500"
                aria-label="Suscribirse"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:px-6">
            <p>© 2025 Grupo LP — Hotel PE. Todos los derechos reservados.</p>
            <div className="flex gap-4">
              <a href="#" onClick={(e) => e.preventDefault()} className="hover:text-flame-400">Términos</a>
              <a href="#" onClick={(e) => e.preventDefault()} className="hover:text-flame-400">Privacidad</a>
              <a href="#" onClick={(e) => e.preventDefault()} className="hover:text-flame-400">Cookies</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
