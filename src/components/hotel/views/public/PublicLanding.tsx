"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import {
  Flame, Users, Bed, ArrowRight, ShieldCheck, Wifi, Headphones, Award,
  Star, CalendarCheck, Loader2,
} from "lucide-react";
import { useNav } from "@/lib/hotel/store";
import { HpButton } from "@/components/hotel/ui";

const formatSol = (n: number) =>
  `S/ ${n.toLocaleString("es-PE", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

const HERO_IMG = "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=900&q=80";

const FEATURES = [
  { icon: ShieldCheck, title: "Reserva Segura", desc: "Pago protegido y confirmación inmediata." },
  { icon: Wifi, title: "Wifi Alta Velocidad", desc: "Fibra óptica en todas las habitaciones." },
  { icon: Headphones, title: "Atención 24/7", desc: "Recepción y conserjería todo el día." },
  { icon: Award, title: "Mejor Precio Garantizado", desc: "Si encuentras menor precio, te lo igualamos." },
];

const STATS = [
  { k: "Sucursales", v: "3" },
  { k: "Habitaciones", v: "120" },
  { k: "Huéspedes / mes", v: "2,500" },
  { k: "Rating promedio", v: "4.9" },
];

const FALLBACK_IMG = "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&q=80";

export default function PublicLanding() {
  const { goPublic, setSelectedRoomType } = useNav();

  const { data: tipos = [], isLoading } = useQuery({
    queryKey: ["public-tipos-habitacion"],
    queryFn: () => fetch("/api/public/tipos-habitacion").then((r) => r.json()),
  });

  const goToDetalle = (id: string) => {
    setSelectedRoomType(id);
    goPublic("detalle");
  };

  return (
    <div className="bg-white">
      {/* ───────── HERO ───────── */}
      <section className="relative overflow-hidden bg-ink-950 text-white">
        <div className="absolute inset-0 bg-grid opacity-60" aria-hidden />
        <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-flame-600/20 blur-3xl" aria-hidden />
        <div className="absolute top-1/3 -left-24 h-72 w-72 rounded-full bg-flame-500/10 blur-3xl" aria-hidden />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:py-28">
          {/* Left — copy */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-flame-200 backdrop-blur">
              <Flame className="h-3.5 w-3.5" /> Grupo LP · Hoteles en Perú
            </span>
            <h1 className="mt-5 font-display text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Tu próxima escapada
              <br className="hidden sm:block" /> empieza en{" "}
              <span className="text-gradient-flame">Hotel PE</span>
            </h1>
            <p className="mt-5 max-w-xl text-base text-slate-300 sm:text-lg">
              Descubre confort, diseño y servicio de clase mundial en Lima, Cusco y Arequipa.
              Reserva en segundos y vive una experiencia memorable.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <HpButton variant="primary" size="lg" icon={CalendarCheck} onClick={() => goPublic("habitaciones")}>
                Reservar Ahora
              </HpButton>
              <HpButton
                variant="ghost"
                size="lg"
                className="border border-white/20 text-white hover:bg-white/10"
                icon={Bed}
                onClick={() => goPublic("habitaciones")}
              >
                Ver Habitaciones
              </HpButton>
            </div>
            {/* Glass stat chips */}
            <div className="mt-10 flex flex-wrap gap-3">
              {[
                { k: "Ocupación", v: "92%" },
                { k: "Rating", v: "4.9★" },
                { k: "Sucursales", v: "3" },
              ].map((s) => (
                <div key={s.k} className="glass rounded-xl px-4 py-2.5">
                  <p className="text-xs text-slate-300">{s.k}</p>
                  <p className="font-display text-lg font-bold text-white">{s.v}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right — floating image card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="relative mx-auto w-full max-w-md lg:max-w-none"
          >
            <div className="animate-float relative overflow-hidden rounded-3xl border border-white/10 shadow-2xl shadow-black/40">
              <img
                src={HERO_IMG}
                alt="Hotel PE — recepción luminosa con vistas a la ciudad"
                className="h-[360px] w-full object-cover sm:h-[440px] lg:h-[520px]"
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/70 via-transparent to-transparent" />
            </div>
            {/* Floating stat badge — guests */}
            <div className="absolute -bottom-5 -left-4 flex items-center gap-3 rounded-2xl bg-white p-3 pr-5 text-ink-900 shadow-xl">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-flame-50 text-flame-600">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <p className="font-display text-base font-bold leading-none">+2,500</p>
                <p className="text-xs text-slate-500">huéspedes felices</p>
              </div>
            </div>
            {/* Floating rating badge */}
            <div className="absolute -top-4 -right-3 flex items-center gap-2 rounded-2xl bg-flame-600 px-4 py-2.5 text-white shadow-xl">
              <Star className="h-4 w-4 fill-current" />
              <div>
                <p className="font-display text-sm font-bold leading-none">4.9 / 5.0</p>
                <p className="text-[10px] text-flame-100">+1,200 reseñas</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ───────── TIPOS DE HABITACIÓN ───────── */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-flame-600">Catálogo</span>
          <h2 className="mt-2 font-display text-3xl font-bold text-ink-900 sm:text-4xl">
            Tipos de Habitación
          </h2>
          <p className="mt-3 text-slate-500">
            Diseñadas para cada tipo de viajero. Todas con baño privado, wifi y servicio de habitación 24h.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading ? (
            <div className="col-span-full flex items-center justify-center py-16 text-slate-400">
              <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Cargando...
            </div>
          ) : tipos.length === 0 ? (
            <p className="col-span-full py-16 text-center text-sm text-slate-400">
              No hay tipos de habitación disponibles por el momento.
            </p>
          ) : (
            tipos.map((t: any, i: number) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.45, delay: i * 0.08 }}
              >
                <button
                  onClick={() => goToDetalle(t.id)}
                  className="group block w-full overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition-all duration-200 hover:-translate-y-1 hover:scale-[1.02] hover:border-flame-200 hover:shadow-xl hover:shadow-flame-500/10"
                >
                  <div className="relative h-52 overflow-hidden">
                    <img
                      src={t.imagen || FALLBACK_IMG}
                      alt={`Habitación: ${t.nombre}`}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-ink-950/10 to-transparent" />
                    {t.precioBase > 300 && (
                      <span className="absolute right-3 top-3 rounded-full bg-flame-600 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white shadow">
                        Temporada Alta
                      </span>
                    )}
                    <h3 className="absolute bottom-3 left-4 right-4 font-display text-lg font-bold text-white drop-shadow">
                      {t.nombre}
                    </h3>
                  </div>
                  <div className="p-5">
                    <p className="text-sm text-slate-500 line-clamp-2">{t.descripcion}</p>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                      <div>
                        <p className="text-xs text-slate-400">Desde</p>
                        <p className="font-mono-tok text-base font-bold text-ink-900">
                          {formatSol(t.precioBase)}
                          <span className="ml-1 text-xs font-medium text-slate-400">/ noche</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-slate-500">
                        <Users className="h-3.5 w-3.5" />
                        {t.capacidadAdultos}A · {t.capacidadMenores}M
                      </div>
                    </div>
                    <div className="mt-4">
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-flame-600 transition-all group-hover:gap-2">
                        Ver detalle <ArrowRight className="h-4 w-4" />
                      </span>
                    </div>
                  </div>
                </button>
              </motion.div>
            ))
          )}
        </div>
      </section>

      {/* ───────── POR QUÉ ELEGIRNOS ───────── */}
      <section className="bg-bg-light">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-widest text-flame-600">Por qué elegirnos</span>
            <h2 className="mt-2 font-display text-3xl font-bold text-ink-900 sm:text-4xl">
              Experiencia sin compromisos
            </h2>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
              >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-flame-50 text-flame-600">
                  <f.icon className="h-7 w-7" strokeWidth={2} />
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-ink-900">{f.title}</h3>
                <p className="mt-1.5 text-sm text-slate-500">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── CTA BAND ───────── */}
      <section className="bg-gradient-to-r from-flame-500 to-flame-600">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 py-14 text-center sm:px-6 lg:flex-row lg:text-left">
          <div>
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              ¿Listo para tu próxima escapada?
            </h2>
            <p className="mt-2 text-flame-100">Reserva ahora y disfruta de tarifas exclusivas por temporada.</p>
          </div>
          <HpButton
            variant="dark"
            size="lg"
            icon={CalendarCheck}
            className="shrink-0"
            onClick={() => goPublic("habitaciones")}
          >
            Reservar Ahora
          </HpButton>
        </div>
      </section>

      {/* ───────── STATS BAND ───────── */}
      <section className="bg-ink-900 text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-12 sm:px-6 lg:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.k} className="text-center">
              <p className="font-display text-4xl font-extrabold text-gradient-flame sm:text-5xl">{s.v}</p>
              <p className="mt-1 text-xs uppercase tracking-wide text-slate-400 sm:text-sm">{s.k}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
