"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Users, Bed, ArrowRight, Search, SlidersHorizontal } from "lucide-react";
import { useNav } from "@/lib/hotel/store";
import { useQuery } from "@tanstack/react-query";
import { getTiposHabitacion } from "@/lib/hotel/api/tipos-habitacion";
import { getHabitaciones } from "@/lib/hotel/api/habitaciones";
import { HpButton, StatusBadge, SearchBar, EmptyState } from "@/components/hotel/ui";

function formatSol(n: number) {
  return `S/ ${n.toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

const categories = ["Todos", "Suites", "Familiares", "Simples"] as const;
type Category = (typeof categories)[number];

function matchCategory(nombre: string, cat: Category): boolean {
  if (cat === "Todos") return true;
  const n = nombre.toLowerCase();
  if (cat === "Suites") return n.includes("suite");
  if (cat === "Familiares") return n.includes("familiar") || n.includes("familiar");
  if (cat === "Simples") return n.includes("simple") || n.includes("individual") || n.includes("estándar");
  return true;
}

export default function HabitacionesList() {
  const { goPublic, setSelectedRoomType } = useNav();
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<Category>("Todos");

  const { data: tipos = [] } = useQuery({ queryKey: ["tipos-habitacion"], queryFn: getTiposHabitacion });
  const { data: habitaciones = [] } = useQuery({ queryKey: ["habitaciones"], queryFn: getHabitaciones });

  const countByTipo = useMemo(() => {
    const m = new Map<string, number>();
    for (const h of habitaciones) {
      m.set(h.tipoId, (m.get(h.tipoId) ?? 0) + 1);
    }
    return m;
  }, [habitaciones]);

  const filtered = useMemo(() => {
    return tipos.filter((t) => {
      const matchesQuery =
        t.nombre.toLowerCase().includes(query.toLowerCase()) ||
        (t.descripcion ?? "").toLowerCase().includes(query.toLowerCase());
      const matchesCat = matchCategory(t.nombre, cat);
      return matchesQuery && matchesCat;
    });
  }, [query, cat, tipos]);

  const goToDetalle = (id: string) => {
    setSelectedRoomType(id);
    goPublic("detalle");
  };

  return (
    <div className="bg-bg-light min-h-[60vh]">
      {/* HEADER */}
      <div className="relative overflow-hidden bg-ink-950 text-white">
        <div className="absolute inset-0 bg-grid opacity-40" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <nav className="flex items-center gap-1.5 text-xs text-slate-400">
            <button onClick={() => goPublic("home")} className="hover:text-flame-400">Inicio</button>
            <span>/</span>
            <span className="text-slate-200">Habitaciones</span>
          </nav>
          <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">Habitaciones Disponibles</h1>
          <p className="mt-2 max-w-2xl text-slate-300">
            Explora nuestra colección de habitaciones y suites. Encuentra el espacio perfecto para tu estadía.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {/* FILTERS */}
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex-1">
            <SearchBar value={query} onChange={setQuery} placeholder="Buscar por nombre o descripción..." />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-slate-400" />
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={
                  "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors " +
                  (cat === c
                    ? "bg-flame-600 text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-flame-50 hover:text-flame-600")
                }
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* GRID */}
        {filtered.length === 0 ? (
          <EmptyState
            icon={Search}
            title="Sin resultados"
            description="No encontramos habitaciones con esos filtros. Prueba con otra búsqueda."
            action={
              <HpButton variant="outline" onClick={() => { setQuery(""); setCat("Todos"); }}>
                Limpiar filtros
              </HpButton>
            }
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((t, i) => (
              <motion.article
                key={t.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: i * 0.06 }}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-flame-500/10"
              >
                <button
                  onClick={() => goToDetalle(t.id)}
                  className="relative block h-56 overflow-hidden"
                  aria-label={`Ver detalle de ${t.nombre}`}
                >
                  {t.imagen ? (
                    <img
                      src={t.imagen}
                      alt={`Habitación: ${t.nombre}`}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-flame-600 to-flame-800">
                      <Bed className="h-16 w-16 text-white/40" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-ink-950/10 to-transparent" />
                  <div className="absolute left-3 top-3">
                    {t.estado === "Activo" ? (
                      <StatusBadge tone="success">Disponible</StatusBadge>
                    ) : (
                      <StatusBadge tone="error">Inactivo</StatusBadge>
                    )}
                  </div>
                  <h3 className="absolute bottom-3 left-4 right-4 font-display text-lg font-bold text-white drop-shadow">
                    {t.nombre}
                  </h3>
                </button>

                <div className="flex flex-1 flex-col p-5">
                  <p className="text-sm text-slate-500 line-clamp-2">{t.descripcion ?? ""}</p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-600">
                      Baño {t.banoPrivado ? "privado" : "compartido"}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center gap-4 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5" /> {t.capacidadAdultos} adultos · {t.capacidadMenores} menores
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Bed className="h-3.5 w-3.5" /> {t.numCamas} camas
                    </span>
                    <span className="ml-auto text-xs text-slate-400">
                      {countByTipo.get(t.id) ?? 0} disp.
                    </span>
                  </div>

                  <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4">
                    <div>
                      <p className="text-xs text-slate-400">Desde</p>
                      <p className="font-mono-tok text-base font-bold text-ink-900">
                        {formatSol(t.precioBase)}
                        <span className="ml-1 text-xs font-medium text-slate-400">/ noche</span>
                      </p>
                    </div>
                    <HpButton variant="soft" size="sm" icon={ArrowRight} onClick={() => goToDetalle(t.id)}>
                      Ver detalle
                    </HpButton>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
