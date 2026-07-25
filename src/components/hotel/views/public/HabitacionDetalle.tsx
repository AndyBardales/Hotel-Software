"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Bed, Users, ChevronLeft, ChevronRight, Bath, Wifi, Tv, Snowflake, Coffee, Dumbbell, Check, ArrowRight } from "lucide-react";
import { useNav } from "@/lib/hotel/store";
import { useQuery } from "@tanstack/react-query";
import { getTiposHabitacion } from "@/lib/hotel/api/tipos-habitacion";
import { getHabitaciones } from "@/lib/hotel/api/habitaciones";
import { HpButton, StatusBadge } from "@/components/hotel/ui";

function formatSol(n: number) {
  return `S/ ${n.toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

const featureIcons: Record<string, any> = { Wifi, Tv, Snowflake, Bath, Coffee, Dumbbell, Check };

export default function HabitacionDetalle() {
  const { goPublic, selectedRoomType, setSelectedRoom } = useNav();
  const [imgIndex, setImgIndex] = useState(0);

  const { data: tipos = [] } = useQuery({ queryKey: ["tipos-habitacion"], queryFn: getTiposHabitacion });
  const { data: habitaciones = [] } = useQuery({ queryKey: ["habitaciones"], queryFn: getHabitaciones });

  const tipo = tipos.find((t) => t.id === selectedRoomType);
  const rooms = habitaciones.filter((h) => h.tipoId === selectedRoomType && h.estado === "DISPONIBLE");

  const images = tipo?.imagen ? [tipo.imagen] : [];

  const reservar = (roomId: string) => {
    setSelectedRoom(roomId);
    goPublic("reservar");
  };

  if (!tipo) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <Bed className="mx-auto h-12 w-12 text-slate-300" />
          <p className="mt-4 text-lg font-semibold text-slate-500">Tipo de habitación no encontrado</p>
          <HpButton variant="outline" className="mt-4" onClick={() => goPublic("habitaciones")}>
            Ver habitaciones
          </HpButton>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-bg-light min-h-screen">
      {/* Breadcrumb */}
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <nav className="flex items-center gap-1.5 text-xs text-slate-400">
          <button onClick={() => goPublic("home")} className="hover:text-flame-400">Inicio</button>
          <span>/</span>
          <button onClick={() => goPublic("habitaciones")} className="hover:text-flame-400">Habitaciones</button>
          <span>/</span>
          <span className="text-ink-700">{tipo.nombre}</span>
        </nav>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* LEFT — Gallery + Info */}
          <div className="lg:col-span-2 space-y-8">
            {/* Gallery */}
            <div className="relative overflow-hidden rounded-2xl">
              {images.length > 0 ? (
                <>
                  <img
                    src={images[imgIndex]}
                    alt={`${tipo.nombre} — vista ${imgIndex + 1}`}
                    className="h-[400px] w-full object-cover"
                  />
                  {images.length > 1 && (
                    <>
                      <button onClick={() => setImgIndex((p) => (p === 0 ? images.length - 1 : p - 1))}
                        className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 shadow transition-colors hover:bg-white">
                        <ChevronLeft className="h-4 w-4 text-ink-900" />
                      </button>
                      <button onClick={() => setImgIndex((p) => (p === images.length - 1 ? 0 : p + 1))}
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/80 p-2 shadow transition-colors hover:bg-white">
                        <ChevronRight className="h-4 w-4 text-ink-900" />
                      </button>
                    </>
                  )}
                  <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
                    {images.map((_, i) => (
                      <button key={i} onClick={() => setImgIndex(i)}
                        className={`h-2 w-2 rounded-full transition-colors ${i === imgIndex ? "bg-white" : "bg-white/50"}`} />
                    ))}
                  </div>
                </>
              ) : (
                <div className="flex h-[400px] items-center justify-center bg-gradient-to-br from-flame-600 to-flame-800">
                  <Bed className="h-24 w-24 text-white/30" />
                </div>
              )}
            </div>

            {/* Room info */}
            <div>
              <div className="flex items-center gap-3">
                <h1 className="font-display text-3xl font-bold text-ink-900">{tipo.nombre}</h1>
                <StatusBadge tone={tipo.estado === "Activo" ? "success" : "error"}>
                  {tipo.estado === "Activo" ? "Disponible" : "Inactivo"}
                </StatusBadge>
              </div>
              <p className="mt-2 text-slate-600 leading-relaxed">
                {tipo.descripcion ?? "Sin descripción disponible."}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                <div className="rounded-xl bg-slate-100 p-3 text-center">
                  <Users className="mx-auto h-5 w-5 text-flame-600" />
                  <p className="mt-1 text-xs text-slate-500">Capacidad</p>
                  <p className="font-semibold text-ink-900">{tipo.capacidadAdultos} adulto(s)</p>
                  {tipo.capacidadMenores > 0 && (
                    <p className="text-xs text-slate-400">+ {tipo.capacidadMenores} menor(es)</p>
                  )}
                </div>
                <div className="rounded-xl bg-slate-100 p-3 text-center">
                  <Bed className="mx-auto h-5 w-5 text-flame-600" />
                  <p className="mt-1 text-xs text-slate-500">Camas</p>
                  <p className="font-semibold text-ink-900">{tipo.numCamas}</p>
                </div>
                <div className="rounded-xl bg-slate-100 p-3 text-center">
                  <Bath className="mx-auto h-5 w-5 text-flame-600" />
                  <p className="mt-1 text-xs text-slate-500">Baño</p>
                  <p className="font-semibold text-ink-900">{tipo.banoPrivado ? "Privado" : "Compartido"}</p>
                </div>
                <div className="rounded-xl bg-slate-100 p-3 text-center">
                  <span className="mx-auto flex h-5 w-5 items-center justify-center text-flame-600 font-bold">S/</span>
                  <p className="mt-1 text-xs text-slate-500">Por noche</p>
                  <p className="font-semibold text-ink-900">{tipo.precioBase}</p>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT — Summary + Rooms */}
          <div className="space-y-6">
            <div className="sticky top-24 space-y-6">
              {/* Price summary */}
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Tarifa referencial</p>
                <p className="mt-1 font-mono-tok text-3xl font-bold text-ink-900">
                  {formatSol(tipo.precioBase)}
                  <span className="ml-1 text-sm font-medium text-slate-400">/ noche</span>
                </p>
                <div className="mt-4 space-y-2 text-xs text-slate-500">
                  <div className="flex justify-between">
                    <span>Capacidad máxima</span>
                    <span className="font-semibold text-ink-700">{tipo.capacidadAdultos} adultos · {tipo.capacidadMenores} menores</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Camas</span>
                    <span className="font-semibold text-ink-700">{tipo.numCamas}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Baño privado</span>
                    <span className="font-semibold text-ink-700">{tipo.banoPrivado ? "Sí" : "No"}</span>
                  </div>
                </div>
              </motion.div>

              {/* Available rooms */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="font-semibold text-ink-900">Habitaciones disponibles</h3>
                <p className="mt-0.5 text-xs text-slate-400">{rooms.length} habitación(es)</p>
                <div className="mt-4 space-y-2">
                  {rooms.length > 0 ? (
                    rooms.map((r) => (
                      <div key={r.id}
                        className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 p-3"
                      >
                        <div>
                          <p className="font-semibold text-ink-900">N° {r.numero}</p>
                          <p className="text-xs text-slate-400">Piso {r.piso}</p>
                        </div>
                        <HpButton variant="soft" size="sm" icon={ArrowRight} onClick={() => reservar(r.id)}>
                          Reservar
                        </HpButton>
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400">No hay habitaciones disponibles en este momento.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
