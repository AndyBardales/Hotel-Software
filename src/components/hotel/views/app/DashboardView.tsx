"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  Bar, BarChart, CartesianGrid, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import {
  ArrowUpRight, Bed, CalendarCheck, CalendarRange, CreditCard,
  Download, Info, LogIn, LogOut, PercentCircle, Wallet, ShoppingCart,
  Wrench, TrendingUp, TrendingDown, AlertTriangle,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { useNav } from "@/lib/hotel/store";
import { useQuery } from "@tanstack/react-query";
import { getHabitaciones } from "@/lib/hotel/api/habitaciones";
import { getReservas } from "@/lib/hotel/api/reservas";
import { getSucursales } from "@/lib/hotel/api/sucursales";
import { getVentas } from "@/lib/hotel/api/ventas";
import { getTiposHabitacion } from "@/lib/hotel/api/tipos-habitacion";
import { getTareas } from "@/lib/hotel/api/tareas";
import { getProductos } from "@/lib/hotel/api/productos";
import { getArqueos } from "@/lib/hotel/api/arqueos";
import { getCompras } from "@/lib/hotel/api/compras";
import type { EstadoHabitacion } from "@/lib/hotel/types";
import {
  HpButton, PageHeader, ReservaEstadoBadge, SectionCard, StatCard,
} from "@/components/hotel/ui";

const formatSol = (n: number) =>
  `S/ ${n.toLocaleString("es-PE", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

const hoy = new Date().toISOString().slice(0, 10);
const mesActual = hoy.slice(0, 7);

/* ------------------------------ helpers ------------------------------ */

const roomColorMap: Record<EstadoHabitacion, { tile: string; dot: string; label: string }> = {
  DISPONIBLE: { tile: "bg-emerald-50 border-emerald-200 text-emerald-700", dot: "bg-emerald-500", label: "Disponible" },
  OCUPADA: { tile: "bg-red-50 border-red-200 text-red-700", dot: "bg-red-500", label: "Ocupada" },
  LIMPIEZA: { tile: "bg-amber-50 border-amber-200 text-amber-700", dot: "bg-amber-500", label: "Limpieza" },
  MANTENIMIENTO: { tile: "bg-slate-100 border-slate-300 text-slate-600", dot: "bg-slate-500", label: "Mantenimiento" },
  RESERVADA: { tile: "bg-blue-50 border-blue-200 text-blue-700", dot: "bg-blue-500", label: "Reservada" },
};

const alertToneMap: Record<string, { border: string; circle: string }> = {
  warning: { border: "border-l-amber-500", circle: "bg-amber-100 text-amber-600" },
  info: { border: "border-l-blue-500", circle: "bg-blue-100 text-blue-600" },
  error: { border: "border-l-red-500", circle: "bg-red-100 text-red-600" },
};

const alertIconMap: Record<string, LucideIcon> = {
  bed: Bed, "log-out": LogOut, "credit-card": CreditCard, wrench: Wrench,
  shopping: ShoppingCart, alert: AlertTriangle,
};

function IngresosTooltip({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 shadow-md">
      <p className="text-xs font-semibold text-ink-900">{label}</p>
      <p className="mt-0.5 font-mono-tok text-sm font-semibold text-flame-600">{formatSol(payload[0].value)}</p>
    </div>
  );
}

/* ------------------------------ view ------------------------------ */

export function DashboardView() {
  const goApp = useNav((s) => s.goApp);
  const branchIndex = useNav((s) => s.branchIndex);

  const { data: sucursalesData = [] } = useQuery({ queryKey: ["sucursales"], queryFn: getSucursales });
  const { data: habitacionesData = [] } = useQuery({ queryKey: ["habitaciones"], queryFn: getHabitaciones });
  const { data: reservasData = [] } = useQuery({ queryKey: ["reservas"], queryFn: getReservas });
  const { data: ventasData = [] } = useQuery({ queryKey: ["ventas"], queryFn: getVentas });
  const { data: tiposData = [] } = useQuery({ queryKey: ["tipos-habitacion"], queryFn: getTiposHabitacion });
  const { data: tareasData = [] } = useQuery({ queryKey: ["tareas"], queryFn: getTareas });
  const { data: productosData = [] } = useQuery({ queryKey: ["productos"], queryFn: getProductos });
  const { data: arqueosData = [] } = useQuery({ queryKey: ["arqueos"], queryFn: getArqueos });
  const { data: comprasData = [] } = useQuery({ queryKey: ["compras"], queryFn: getCompras });

  const branch = sucursalesData[branchIndex] ?? sucursalesData[0] ?? { nombre: "Hotel PE" };
  const totalHabs = habitacionesData.length || 1;
  const ocupadas = habitacionesData.filter((h) => h.estado === "OCUPADA").length;
  const disponibles = habitacionesData.filter((h) => h.estado === "DISPONIBLE").length;
  const limpieza = habitacionesData.filter((h) => h.estado === "LIMPIEZA").length;
  const mantenimiento = habitacionesData.filter((h) => h.estado === "MANTENIMIENTO").length;
  const reservadas = habitacionesData.filter((h) => h.estado === "RESERVADA").length;
  const ocupacionPct = Math.round((ocupadas / totalHabs) * 100);

  const reservasActivas = reservasData.filter((r) => ["CONFIRMADA", "CHECK_IN", "CHECK_OUT"].includes(r.estado));
  const checkInsHoy = reservasData.filter((r) => r.estado === "CONFIRMADA" && r.ingreso === hoy);
  const checkOutsHoy = reservasData.filter((r) => r.estado === "CHECK_IN" && r.salida === hoy);
  const ventasCompletadas = ventasData.filter((v) => v.estado === "COMPLETADA");

  const ingresosMes = ventasCompletadas
    .filter((v) => v.fecha.slice(0, 7) === mesActual)
    .reduce((s, v) => s + v.total, 0);

  const ingresosSemana = React.useMemo(() => {
    const dayMap = new Map<string, number>();
    const days = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      dayMap.set(d.toISOString().slice(0, 10), 0);
    }
    ventasCompletadas.forEach((v) => {
      const d = v.fecha.slice(0, 10);
      if (dayMap.has(d)) dayMap.set(d, (dayMap.get(d) ?? 0) + v.total);
    });
    return Array.from(dayMap.entries()).map(([fecha, valor]) => {
      const d = new Date(fecha);
      const dayName = days[d.getDay() === 0 ? 6 : d.getDay() - 1];
      return { dia: dayName, valor };
    });
  }, [ventasCompletadas]);

  const totalSemana = ingresosSemana.reduce((s, d) => s + d.valor, 0);
  const ventasHoy = ventasCompletadas.filter((v) => v.fecha.slice(0, 10) === hoy).length;

  const comprasPendientes = comprasData.filter((c) => c.estado === "PENDIENTE").length;
  const tareasPendientes = tareasData.filter((t) => t.estado === "PENDIENTE").length;
  const arqueoAbierto = arqueosData.find((a) => a.estado === "ABIERTO");
  const stockBajo = productosData.filter((p) => p.stock <= p.stockMinimo).length;

  const tipoMap = React.useMemo(() => {
    const m = new Map<string, string>();
    tiposData.forEach((t) => m.set(t.id, t.nombre));
    return m;
  }, [tiposData]);

  const ocupacionPorTipo = React.useMemo(() => {
    const countMap = new Map<string, number>();
    habitacionesData.forEach((h) => {
      countMap.set(h.tipoId, (countMap.get(h.tipoId) ?? 0) + 1);
    });
    const ocupMap = new Map<string, number>();
    habitacionesData.filter((h) => h.estado === "OCUPADA").forEach((h) => {
      ocupMap.set(h.tipoId, (ocupMap.get(h.tipoId) ?? 0) + 1);
    });
    const colors = ["#ea580c", "#059669", "#2563eb", "#d97706", "#7c3aed", "#0891b2"];
    return Array.from(countMap.entries()).map(([tipoId, total], i) => {
      const ocup = ocupMap.get(tipoId) ?? 0;
      return {
        tipo: tipoMap.get(tipoId) ?? `ID:${tipoId.slice(0, 6)}`,
        valor: Math.round((ocup / total) * 100),
        color: colors[i % colors.length],
      };
    }).slice(0, 6);
  }, [habitacionesData, tipoMap]);

  const ocupPromedio = ocupacionPorTipo.reduce((s, t) => s + t.valor, 0) / (ocupacionPorTipo.length || 1);

  const alerts = React.useMemo(() => {
    const result: { tipo: string; icon: string; titulo: string; detalle: string; action?: () => void }[] = [];
    if (limpieza > 0) result.push({ tipo: "warning", icon: "bed", titulo: `${limpieza} habitación(es) en limpieza`, detalle: "Requieren atención del personal de housekeeping", action: () => goApp("mantenimiento-tareas") });
    if (mantenimiento > 0) result.push({ tipo: "warning", icon: "wrench", titulo: `${mantenimiento} habitación(es) en mantenimiento`, detalle: "Requieren revisión técnica", action: () => goApp("mantenimiento-tareas") });
    if (tareasPendientes > 0) result.push({ tipo: "warning", icon: "wrench", titulo: `${tareasPendientes} tarea(s) pendiente(s)`, detalle: "Asignar personal de limpieza/mantenimiento", action: () => goApp("mantenimiento-tareas") });
    if (checkOutsHoy.length > 0) result.push({ tipo: "info", icon: "log-out", titulo: `${checkOutsHoy.length} check-out(s) programados hoy`, detalle: `Hab. ${checkOutsHoy.map((r) => r.habitacion).join(", ")}`, action: () => goApp("reservas") });
    if (stockBajo > 0) result.push({ tipo: "warning", icon: "shopping", titulo: `${stockBajo} producto(s) con stock bajo`, detalle: "Revisar inventario para reposición", action: () => goApp("inventario-alertas") });
    if (comprasPendientes > 0) result.push({ tipo: "info", icon: "shopping", titulo: `${comprasPendientes} compra(s) pendiente(s)`, detalle: "Órdenes de compra por aprobar/pagar", action: () => goApp("compras") });
    if (arqueoAbierto) result.push({ tipo: "info", icon: "credit-card", titulo: `Arqueo abierto: ${arqueoAbierto.id.slice(0, 8)}`, detalle: `Caja: ${arqueoAbierto.caja} · Apertura: ${formatSol(arqueoAbierto.montoInicial)}`, action: () => goApp("caja") });
    if (!arqueoAbierto) result.push({ tipo: "error", icon: "credit-card", titulo: "Sin arqueo activo", detalle: "Abrir un arqueo para registrar movimientos", action: () => goApp("caja") });
    return result;
  }, [limpieza, mantenimiento, tareasPendientes, checkOutsHoy, stockBajo, comprasPendientes, arqueoAbierto, goApp]);

  const recientes = reservasData.slice(0, 5);

  const roomCounts = (
    ["DISPONIBLE", "OCUPADA", "LIMPIEZA", "MANTENIMIENTO", "RESERVADA"] as EstadoHabitacion[]
  ).map((e) => ({
    estado: e,
    count: habitacionesData.filter((h) => h.estado === e).length,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        breadcrumb={["App", "Dashboard"]}
        description={`Resumen operativo de ${branch.nombre}`}
        actions={
          <>
            <HpButton variant="outline" size="md" icon={CalendarRange}>Últimos 7 días</HpButton>
            <HpButton variant="primary" size="md" icon={Download}>Exportar</HpButton>
          </>
        }
      />

      {/* Row 1 — KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <StatCard
            icon={CalendarCheck}
            label="Reservas activas"
            value={String(reservasActivas.length)}
            delta={checkInsHoy.length > 0 ? `${checkInsHoy.length} check-ins hoy` : undefined}
            trend={checkInsHoy.length > 0 ? "up" : undefined}
            tone="flame"
            subtitle="confirmadas y en curso"
          />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.06 }}>
          <StatCard
            icon={PercentCircle}
            label="Ocupación hoy"
            value={`${ocupacionPct}%`}
            delta={`${disponibles} disponibles`}
            trend={ocupacionPct > 60 ? "up" : "down"}
            tone="success"
            subtitle={`${totalHabs} habitaciones`}
          />
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-emerald-100">
            <div className="h-full rounded-full bg-hp-success transition-all duration-500" style={{ width: `${ocupacionPct}%` }} />
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.12 }}>
          <StatCard
            icon={Wallet}
            label="Ingresos del mes"
            value={formatSol(ingresosMes)}
            delta={ventasHoy > 0 ? `${ventasHoy} venta(s) hoy` : undefined}
            trend="up"
            tone="info"
            subtitle={mesActual}
          />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.18 }}>
          <StatCard
            icon={LogIn}
            label="Check-ins pendientes"
            value={String(checkInsHoy.length)}
            delta={checkOutsHoy.length > 0 ? `${checkOutsHoy.length} check-outs hoy` : "0 salidas"}
            trend={checkInsHoy.length > 0 ? "up" : undefined}
            tone="warning"
            subtitle="para hoy"
          />
        </motion.div>
      </div>

      {/* Row 2 — charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <motion.div className="lg:col-span-2" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.24 }}>
          <SectionCard
            title="Ingresos · Últimos 7 días"
            description="Ventas diarias"
            action={
              <div className="text-right">
                <p className="text-xs text-slate-400">Total semanal</p>
                <p className="font-mono-tok text-lg font-bold text-flame-600">{formatSol(totalSemana)}</p>
              </div>
            }
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ingresosSemana} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="dia" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "#64748b" }} />
                  <YAxis hide />
                  <Tooltip content={<IngresosTooltip />} cursor={{ fill: "rgba(234,88,12,0.06)" }} />
                  <Bar dataKey="valor" radius={[6, 6, 0, 0]} maxBarSize={48}>
                    {ingresosSemana.map((_, i) => <Cell key={i} fill="#ea580c" />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </SectionCard>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.3 }}>
          <SectionCard title="Ocupación por tipo" description="Distribución actual por categoría">
            <div className="relative h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={ocupacionPorTipo} dataKey="valor" nameKey="tipo" innerRadius={50} outerRadius={75} paddingAngle={2} stroke="none">
                    {ocupacionPorTipo.map((d, i) => <Cell key={i} fill={d.color} />)}
                  </Pie>
                  <Tooltip formatter={(v: number, n: string) => [`${v}%`, n]} contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-2xl font-bold text-ink-900">{Math.round(ocupPromedio)}%</span>
                <span className="text-[10px] uppercase tracking-wide text-slate-400">promedio</span>
              </div>
            </div>
            <div className="mt-4 space-y-2">
              {ocupacionPorTipo.map((d, i) => (
                <div key={`${d.tipo}-${i}`} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                    <span className="text-slate-600">{d.tipo}</span>
                  </div>
                  <span className="font-mono-tok font-semibold text-ink-900">{d.valor}%</span>
                </div>
              ))}
            </div>
          </SectionCard>
        </motion.div>
      </div>

      {/* Row 3 — quick stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { icon: TrendingUp, label: "Ventas hoy", value: String(ventasHoy), color: "text-flame-600 bg-flame-50" },
          { icon: Bed, label: "Habs. disponibles", value: String(disponibles), color: "text-emerald-600 bg-emerald-50" },
          { icon: ShoppingCart, label: "Compras pendientes", value: String(comprasPendientes), color: "text-amber-600 bg-amber-50" },
          { icon: Wrench, label: "Tareas pendientes", value: String(tareasPendientes), color: "text-blue-600 bg-blue-50" },
        ].map(({ icon: Icon, label, value, color }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.3 + i * 0.05 }}
            className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          >
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}>
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-slate-500">{label}</p>
              <p className="font-mono-tok text-lg font-bold text-ink-900">{value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Row 4 — reservas + alertas */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <motion.div className="lg:col-span-2" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.36 }}>
          <SectionCard
            title="Últimas reservas"
            description="Registradas recientemente"
            action={<HpButton variant="ghost" size="sm" icon={ArrowUpRight} onClick={() => goApp("reservas")}>Ver todas</HpButton>}
            bodyClassName="p-0"
          >
            <div className="overflow-x-auto scrollbar-thin">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-flame-50/60 text-xs uppercase tracking-wide text-flame-600">
                    <th className="px-5 py-3 text-left font-semibold">Huésped</th>
                    <th className="px-5 py-3 text-left font-semibold">Habitación</th>
                    <th className="px-5 py-3 text-left font-semibold">Fechas</th>
                    <th className="px-5 py-3 text-left font-semibold">Estado</th>
                    <th className="px-5 py-3 text-right font-semibold">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recientes.map((r) => (
                    <tr key={r.id} onClick={() => goApp("reservas")} className="cursor-pointer transition-colors hover:bg-flame-50/50">
                      <td className="px-5 py-3">
                        <div className="font-medium text-ink-900">{r.huesped}</div>
                        <div className="text-xs text-slate-400">{r.documento}</div>
                      </td>
                      <td className="px-5 py-3">
                        <div className="font-mono-tok font-semibold text-ink-900">{r.habitacion}</div>
                        <div className="text-xs text-slate-400">{r.tipo}</div>
                      </td>
                      <td className="px-5 py-3 text-slate-600">
                        <span className="font-mono-tok text-xs">{r.ingreso}</span>
                        <span className="mx-1 text-slate-300">→</span>
                        <span className="font-mono-tok text-xs">{r.salida}</span>
                      </td>
                      <td className="px-5 py-3"><ReservaEstadoBadge estado={r.estado} /></td>
                      <td className="px-5 py-3 text-right font-mono-tok font-semibold text-ink-900">{formatSol(r.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.42 }}>
          <SectionCard title="Alertas operativas" description="Requieren atención">
            <div className="space-y-3">
              {alerts.length === 0 && <p className="text-sm text-slate-400">Todo en orden</p>}
              {alerts.map((a, i) => {
                const tone = alertToneMap[a.tipo] ?? alertToneMap.info;
                const Icon = alertIconMap[a.icon] ?? Info;
                return (
                  <div key={i} onClick={a.action} className={cn(
                    "flex items-start gap-3 rounded-lg border border-l-4 border-slate-200 bg-slate-50/50 p-3 transition-all hover:bg-white hover:shadow-sm",
                    a.action && "cursor-pointer", tone.border,
                  )}>
                    <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full", tone.circle)}>
                      <Icon className="h-4 w-4" strokeWidth={2} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink-900">{a.titulo}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{a.detalle}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </SectionCard>
        </motion.div>
      </div>

      {/* Row 5 — room map */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.48 }}>
        <SectionCard
          title="Mapa de habitaciones"
          description="Estado en tiempo real por habitación"
          action={
            <div className="flex flex-wrap items-center gap-2">
              {roomCounts.map(({ estado, count }) => {
                const cfg = roomColorMap[estado];
                return (
                  <span key={estado} className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs">
                    <span className={cn("h-2 w-2 rounded-full", cfg.dot)} />
                    <span className="text-slate-600">{cfg.label}</span>
                    <span className="font-mono-tok font-semibold text-ink-900">{count}</span>
                  </span>
                );
              })}
            </div>
          }
        >
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-8 lg:grid-cols-10">
            {habitacionesData.map((h) => {
              const cfg = roomColorMap[h.estado as EstadoHabitacion] ?? roomColorMap.DISPONIBLE;
              return (
                <div key={h.id} className={cn("flex aspect-square flex-col items-center justify-center rounded-lg border-2 transition-all duration-150 hover:scale-105", cfg.tile)} title={`Hab. ${h.numero} · ${cfg.label}`}>
                  <span className="font-mono-tok text-sm font-bold">{h.numero}</span>
                  <span className="text-[9px] uppercase tracking-wide opacity-70">{cfg.label.slice(0, 4)}</span>
                </div>
              );
            })}
          </div>
        </SectionCard>
      </motion.div>
    </div>
  );
}
