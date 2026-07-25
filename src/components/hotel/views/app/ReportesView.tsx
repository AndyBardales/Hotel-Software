"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  FileText, Sheet, TrendingUp, DollarSign, Percent, Calendar,
  Banknote, Wallet, Package, ShoppingCart, Wrench, Download, AlertTriangle,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from "recharts";

import {
  PageHeader, HpButton, StatCard, SectionCard, DataTable,
  StatusBadge, type Column,
} from "@/components/hotel/ui";
import {
  Tabs, TabsList, TabsTrigger, TabsContent,
} from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { getReservas } from "@/lib/hotel/api/reservas";
import { getHabitaciones } from "@/lib/hotel/api/habitaciones";
import { getVentas } from "@/lib/hotel/api/ventas";
import { getTiposHabitacion } from "@/lib/hotel/api/tipos-habitacion";
import { getArqueos } from "@/lib/hotel/api/arqueos";
import { getProductos } from "@/lib/hotel/api/productos";
import { getCompras } from "@/lib/hotel/api/compras";
import { getTareas } from "@/lib/hotel/api/tareas";
import { getMetodosPago } from "@/lib/hotel/api/metodos-pago";
import type { ReservaEstado } from "@/lib/hotel/types";

const formatSol = (n: number) =>
  `S/ ${n.toLocaleString("es-PE", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

/* ------------------------------------------------------------------ */
/* CSV Export                                                          */
/* ------------------------------------------------------------------ */
function downloadCSV(rows: Record<string, unknown>[], filename: string) {
  if (!rows.length) { toast.error("No hay datos para exportar"); return; }
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(","),
    ...rows.map((r) => headers.map((h) => `"${String(r[h] ?? "").replace(/"/g, '""')}"`).join(",")),
  ].join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = `${filename}.csv`; a.click();
  URL.revokeObjectURL(url);
  toast.success(`${filename}.csv exportado`);
}

/* ------------------------------------------------------------------ */
/* PDF Export                                                          */
/* ------------------------------------------------------------------ */
function printReport(title: string) {
  const w = window.open("", "_blank");
  if (!w) { toast.error("Bloqueador de ventanas detectado"); return; }
  w.document.write(`
    <html><head><title>${title}</title>
    <style>
      body { font-family: Arial, sans-serif; padding: 20px; color: #1e293b; }
      h1 { font-size: 18px; margin-bottom: 4px; }
      .date { font-size: 11px; color: #64748b; margin-bottom: 20px; }
      table { width: 100%; border-collapse: collapse; font-size: 12px; }
      th { background: #f1f5f9; text-align: left; padding: 8px 10px; border: 1px solid #e2e8f0; }
      td { padding: 6px 10px; border: 1px solid #e2e8f0; }
      .total { font-weight: bold; }
    </style></head><body>
    <h1>${title}</h1>
    <p class="date">${new Date().toLocaleDateString("es-PE")}</p>
    <div id="report-content"></div>
    <script>document.getElementById("report-content").innerHTML = document.getElementById("print-data").textContent;
    window.onload = function(){ window.print(); };</script>
    </body></html>
  `);
  w.document.close();
}

/* ------------------------------------------------------------------ */
/* Tooltip helpers                                                     */
/* ------------------------------------------------------------------ */

function SolTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-ink-900">{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} className="font-mono-tok text-flame-600">{p.name}: {formatSol(p.value)}</p>
      ))}
    </div>
  );
}

function NumberTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-ink-900">{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} style={{ color: p.color || p.fill }} className="font-mono-tok">{p.name}: {p.value}</p>
      ))}
    </div>
  );
}

function PieTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const p = payload[0];
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-ink-900">{p.name}</p>
      <p className="font-mono-tok text-flame-600">{p.value}%</p>
    </div>
  );
}

function ChartCard({ title, description, action, children }: { title: string; description?: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-display text-base font-semibold text-ink-900">{title}</h3>
          {description && <p className="text-xs text-slate-500">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Reserva estado colors                                               */
/* ------------------------------------------------------------------ */
const reservaEstadoConfig: Record<ReservaEstado, { color: string; label: string }> = {
  PENDIENTE: { color: "#d97706", label: "Pendiente" },
  CONFIRMADA: { color: "#2563eb", label: "Confirmada" },
  CHECK_IN: { color: "#059669", label: "Check-In" },
  CHECK_OUT: { color: "#64748b", label: "Check-Out" },
  CANCELADA: { color: "#dc2626", label: "Cancelada" },
  NO_SHOW: { color: "#7f1d1d", label: "No-Show" },
};

/* ------------------------------------------------------------------ */
/* 1. Ingresos por período                                             */
/* ------------------------------------------------------------------ */
function IngresosTab({ ventasData }: { ventasData: { fecha: string; total: number; metodoPago?: { nombre: string } }[] }) {
  const today = new Date().toISOString().slice(0, 10);
  const [desde, setDesde] = React.useState(() => {
    const d = new Date(); d.setDate(d.getDate() - 30);
    return d.toISOString().slice(0, 10);
  });
  const [hasta, setHasta] = React.useState(today);

  const filtradas = React.useMemo(() => {
    return ventasData.filter((v) => v.fecha.slice(0, 10) >= desde && v.fecha.slice(0, 10) <= hasta);
  }, [ventasData, desde, hasta]);

  const chartData = React.useMemo(() => {
    const map = new Map<string, number>();
    const d = new Date(desde); const end = new Date(hasta);
    while (d <= end) {
      map.set(d.toISOString().slice(0, 10), 0);
      d.setDate(d.getDate() + 1);
    }
    filtradas.forEach((v) => {
      const key = v.fecha.slice(0, 10);
      if (map.has(key)) map.set(key, (map.get(key) ?? 0) + v.total);
    });
    return Array.from(map.entries()).map(([dia, valor]) => ({
      dia: dia.slice(5),
      valor,
    }));
  }, [filtradas, desde, hasta]);

  const total = filtradas.reduce((s, v) => s + v.total, 0);
  const promedio = chartData.length > 0 ? total / chartData.length : 0;
  const max = Math.max(...(chartData.length ? chartData.map((d) => d.valor) : [0]));
  const maxDia = chartData.find((d) => d.valor === max)?.dia;

  const exportCSV = () => {
    downloadCSV(chartData.map((d) => ({ Fecha: d.dia, "Total (S/)": d.valor })), "reporte-ingresos");
  };

  return (
    <div className="space-y-4">
      <ChartCard
        title="Ingresos por día"
        description="Ventas completadas en el período"
        action={
          <div className="flex items-center gap-2">
            <div>
              <Label className="mb-1 block text-xs font-semibold text-slate-500">Desde</Label>
              <Input type="date" value={desde} onChange={(e) => setDesde(e.target.value)} className="h-9" />
            </div>
            <div>
              <Label className="mb-1 block text-xs font-semibold text-slate-500">Hasta</Label>
              <Input type="date" value={hasta} onChange={(e) => setHasta(e.target.value)} className="h-9" />
            </div>
          </div>
        }
      >
        <div className="h-80" id="report-ingresos">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="dia" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false}
                tickFormatter={(v) => `S/ ${v.toLocaleString("es-PE")}`} />
              <Tooltip content={<SolTooltip />} cursor={{ fill: "rgba(234, 88, 12, 0.08)" }} />
              <Bar dataKey="valor" name="Ingresos" fill="#ea580c" radius={[6, 6, 0, 0]} maxBarSize={48} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      <div className="flex gap-2">
        <HpButton size="sm" variant="outline" icon={Sheet} onClick={exportCSV}>Exportar CSV</HpButton>
        <HpButton size="sm" variant="outline" icon={FileText} onClick={() => printReport("Reporte de Ingresos")}>Exportar PDF</HpButton>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={DollarSign} tone="flame" label="Total del período" value={formatSol(total)} subtitle={`${chartData.length} días`} />
        <StatCard icon={TrendingUp} tone="success" label="Promedio diario" value={formatSol(promedio)} />
        <StatCard icon={Calendar} tone="info" label="Mejor día" value={maxDia ?? "—"} subtitle={formatSol(max)} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Ocupación por tipo                                              */
/* ------------------------------------------------------------------ */
function OcupacionTab({ habitacionesData, tiposData }: { habitacionesData: { tipoId: string; estado: string }[]; tiposData: { id: string; nombre: string }[] }) {
  const tipoMap = React.useMemo(() => {
    const m = new Map<string, string>();
    tiposData.forEach((t) => m.set(t.id, t.nombre));
    return m;
  }, [tiposData]);

  const ocupacionPorTipo = React.useMemo(() => {
    const totalMap = new Map<string, number>();
    const ocupMap = new Map<string, number>();
    habitacionesData.forEach((h) => {
      totalMap.set(h.tipoId, (totalMap.get(h.tipoId) ?? 0) + 1);
      if (h.estado === "OCUPADA") ocupMap.set(h.tipoId, (ocupMap.get(h.tipoId) ?? 0) + 1);
    });
    const colors = ["#ea580c", "#059669", "#2563eb", "#d97706", "#7c3aed", "#0891b2"];
    return Array.from(totalMap.entries()).map(([tipoId, total], i) => {
      const ocup = ocupMap.get(tipoId) ?? 0;
      return { tipo: tipoMap.get(tipoId) ?? tipoId.slice(0, 6), valor: Math.round((ocup / total) * 100), color: colors[i % colors.length] };
    });
  }, [habitacionesData, tipoMap]);

  const total = ocupacionPorTipo.reduce((s, d) => s + d.valor, 0);
  const promedio = ocupacionPorTipo.length > 0 ? total / ocupacionPorTipo.length : 0;
  const maxTipo = [...ocupacionPorTipo].sort((a, b) => b.valor - a.valor)[0];

  const columns: Column<typeof ocupacionPorTipo[number]>[] = [
    { key: "tipo", header: "Tipo de habitación", sortable: true,
      render: (r) => (
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full" style={{ backgroundColor: r.color }} />
          <span className="font-medium text-ink-900">{r.tipo}</span>
        </div>
      ),
    },
    { key: "valor", header: "Ocupación %", sortable: true,
      render: (r) => (
        <div className="flex items-center gap-2">
          <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full" style={{ width: `${r.valor}%`, backgroundColor: r.color }} />
          </div>
          <span className="font-mono-tok font-semibold text-ink-900">{r.valor}%</span>
        </div>
      ),
    },
    { key: "status", header: "Nivel",
      render: (r) => {
        const tone = r.valor >= 80 ? "success" : r.valor >= 50 ? "warning" : "error";
        return <StatusBadge tone={tone as any}>{r.valor >= 80 ? "Alta" : r.valor >= 50 ? "Media" : "Baja"}</StatusBadge>;
      },
    },
  ];

  const exportCSV = () => downloadCSV(
    ocupacionPorTipo.map((d) => ({ Tipo: d.tipo, Ocupacion: `${d.valor}%` })),
    "reporte-ocupacion"
  );

  return (
    <div className="space-y-4">
      <ChartCard title="Ocupación por tipo de habitación" description="Porcentaje de ocupación actual">
        <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
          <div className="h-80" id="report-ocupacion">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={ocupacionPorTipo} dataKey="valor" nameKey="tipo" cx="50%" cy="50%" innerRadius={55} outerRadius={110} paddingAngle={2}>
                  {ocupacionPorTipo.map((entry, i) => <Cell key={i} fill={entry.color} stroke="#fff" strokeWidth={2} />)}
                </Pie>
                <Tooltip content={<PieTooltip />} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="h-80 overflow-y-auto scrollbar-thin">
            <DataTable columns={columns} data={ocupacionPorTipo} pageSize={10} />
          </div>
        </div>
      </ChartCard>

      <div className="flex gap-2">
        <HpButton size="sm" variant="outline" icon={Sheet} onClick={exportCSV}>Exportar CSV</HpButton>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Percent} tone="flame" label="Ocupación promedio" value={`${promedio.toFixed(0)}%`} subtitle="Todos los tipos" />
        <StatCard icon={TrendingUp} tone="success" label="Mayor ocupación" value={maxTipo?.tipo ?? "—"} subtitle={`${maxTipo?.valor}%`} />
        <StatCard icon={Calendar} tone="info" label="Total habitaciones" value={String(habitacionesData.length)} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Reservas por estado                                             */
/* ------------------------------------------------------------------ */
function ReservasEstadoTab({ reservas }: { reservas: { id: string; estado: ReservaEstado }[] }) {
  const counts = React.useMemo(() => {
    const map = new Map<ReservaEstado, number>();
    reservas.forEach((r) => map.set(r.estado, (map.get(r.estado) ?? 0) + 1));
    return Array.from(map.entries()).map(([estado, count]) => ({
      estado, label: reservaEstadoConfig[estado].label, color: reservaEstadoConfig[estado].color, count,
    }));
  }, [reservas]);

  const total = reservas.length;
  const confirmadas = reservas.filter((r) => ["CONFIRMADA", "CHECK_IN", "CHECK_OUT"].includes(r.estado)).length;
  const canceladas = reservas.filter((r) => ["CANCELADA", "NO_SHOW"].includes(r.estado)).length;
  const tasaConfirmacion = total > 0 ? (confirmadas / total) * 100 : 0;
  const chartData = counts.map((c) => ({ name: c.label, value: c.count, color: c.color }));

  const exportCSV = () => downloadCSV(
    counts.map((c) => ({ Estado: c.label, Cantidad: c.count })),
    "reporte-reservas-estado"
  );

  return (
    <div className="space-y-4">
      <ChartCard title="Reservas por estado" description={`Distribución de ${total} reservas`}>
        <div className="h-80" id="report-reservas">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical" margin={{ top: 10, right: 20, left: 30, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 12, fill: "#475569" }} axisLine={false} tickLine={false} width={90} />
              <Tooltip content={<NumberTooltip />} cursor={{ fill: "rgba(234, 88, 12, 0.08)" }} />
              <Bar dataKey="value" name="Reservas" radius={[0, 6, 6, 0]} maxBarSize={32}>
                {chartData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      <div className="flex gap-2">
        <HpButton size="sm" variant="outline" icon={Sheet} onClick={exportCSV}>Exportar CSV</HpButton>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard icon={Calendar} tone="info" label="Total reservas" value={String(total)} />
        <StatCard icon={TrendingUp} tone="success" label="Confirmadas" value={String(confirmadas)} subtitle={`${tasaConfirmacion.toFixed(0)}%`} />
        <StatCard icon={Percent} tone="warning" label="Pendientes" value={String(counts.find((c) => c.estado === "PENDIENTE")?.count ?? 0)} />
        <StatCard icon={Calendar} tone="flame" label="Canceladas/No-show" value={String(canceladas)} subtitle={`${total > 0 ? ((canceladas / total) * 100).toFixed(0) : 0}%`} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Reporte de caja (real data)                                     */
/* ------------------------------------------------------------------ */
function CajaTab({ arqueosData }: { arqueosData: any[] }) {
  const columns: Column<any>[] = [
    { key: "id", header: "Arqueo", sortable: true,
      render: (r) => <span className="font-mono-tok font-semibold text-flame-600">{r.id?.slice(0, 8)}</span> },
    { key: "fechaApertura", header: "Apertura", sortable: true,
      render: (r) => <span className="text-slate-600">{r.fechaApertura}</span> },
    { key: "fechaCierre", header: "Cierre",
      render: (r) => <span className="text-slate-600">{r.fechaCierre ?? "—"}</span> },
    { key: "montoInicial", header: "Inicial S/", sortable: true,
      render: (r) => <span className="font-mono-tok text-slate-600">{formatSol(r.montoInicial)}</span> },
    { key: "totalIngresos", header: "Ingresos", sortable: true,
      render: (r) => <span className="font-mono-tok font-semibold text-hp-success">{formatSol(r.totalIngresos ?? 0)}</span> },
    { key: "totalEgresos", header: "Egresos", sortable: true,
      render: (r) => <span className="font-mono-tok font-semibold text-hp-error">{formatSol(r.totalEgresos ?? 0)}</span> },
    { key: "montoEsperado", header: "Esperado",
      render: (r) => <span className="font-mono-tok text-ink-900">{formatSol(r.montoEsperado ?? 0)}</span> },
    { key: "montoReal", header: "Real",
      render: (r) => <span className="font-mono-tok">{formatSol(r.montoReal ?? 0)}</span> },
    { key: "diferencia", header: "Dif.",
      render: (r) => {
        const d = r.diferencia ?? 0;
        return <span className={cn("font-mono-tok font-semibold", d === 0 ? "text-emerald-600" : d > 0 ? "text-hp-error" : "text-hp-warning")}>{d.toFixed(2)}</span>;
      } },
    { key: "estado", header: "Estado",
      render: (r) => <StatusBadge tone={r.estado === "CERRADO" ? "success" : "neutral"}>{r.estado}</StatusBadge> },
  ];

  const totalIngresos = arqueosData.reduce((s: number, a: any) => s + (a.totalIngresos ?? 0), 0);
  const totalEgresos = arqueosData.reduce((s: number, a: any) => s + (a.totalEgresos ?? 0), 0);
  const totalInicial = arqueosData.reduce((s: number, a: any) => s + a.montoInicial, 0);

  const exportCSV = () => downloadCSV(
    arqueosData.map((a: any) => ({
      Arqueo: a.id?.slice(0, 8) ?? "", Apertura: a.fechaApertura, Cierre: a.fechaCierre ?? "",
      Inicial: a.montoInicial, Ingresos: a.totalIngresos ?? 0, Egresos: a.totalEgresos ?? 0,
      Esperado: a.montoEsperado ?? 0, Real: a.montoReal ?? 0, Diferencia: a.diferencia ?? 0, Estado: a.estado,
    })),
    "reporte-caja"
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={TrendingUp} tone="success" label="Total ingresos" value={formatSol(totalIngresos)} subtitle={`${arqueosData.length} arqueos`} />
        <StatCard icon={Wallet} tone="warning" label="Total egresos" value={formatSol(totalEgresos)} subtitle="Salidas de efectivo" />
        <StatCard icon={Banknote} tone="flame" label="Saldo neto" value={formatSol(totalIngresos - totalEgresos)} subtitle="Ingresos - egresos" />
      </div>

      <div className="flex gap-2">
        <HpButton size="sm" variant="outline" icon={Sheet} onClick={exportCSV}>Exportar CSV</HpButton>
      </div>

      <SectionCard title="Arqueos de caja" description={`${arqueosData.length} arqueos registrados`}>
        <DataTable columns={columns} data={arqueosData} pageSize={8} />
      </SectionCard>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 5. Ventas por método de pago (real data)                              */
/* ------------------------------------------------------------------ */
function VentasMetodoTab({ ventasData, metodosPago }: { ventasData: { total: number; metodoPagoId: string }[]; metodosPago: { id: string; nombre: string }[] }) {
  const metodoMap = React.useMemo(() => {
    const m = new Map<string, string>();
    metodosPago.forEach((mp) => m.set(mp.id, mp.nombre));
    return m;
  }, [metodosPago]);

  const metodoDist = React.useMemo(() => {
    const map = new Map<string, number>();
    ventasData.forEach((v) => {
      const nombre = metodoMap.get(v.metodoPagoId) ?? v.metodoPagoId;
      map.set(nombre, (map.get(nombre) ?? 0) + v.total);
    });
    const colors = ["#059669", "#2563eb", "#7c3aed", "#d97706", "#9333ea", "#0891b2", "#dc2626"];
    return Array.from(map.entries()).map(([metodo, valor], i) => ({ metodo, valor, color: colors[i % colors.length] }));
  }, [ventasData, metodoMap]);

  const total = metodoDist.reduce((s, d) => s + d.valor, 0);
  const top = [...metodoDist].sort((a, b) => b.valor - a.valor)[0];

  const columns: Column<typeof metodoDist[number]>[] = [
    { key: "metodo", header: "Método", sortable: true,
      render: (r) => (
        <div className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full" style={{ backgroundColor: r.color }} />
          <span className="font-medium text-ink-900">{r.metodo}</span>
        </div>
      ),
    },
    { key: "valor", header: "Monto", sortable: true,
      render: (r) => <span className="font-mono-tok font-semibold text-flame-600">{formatSol(r.valor)}</span> },
    { key: "pct", header: "% del total",
      render: (r) => {
        const pct = total > 0 ? (r.valor / total) * 100 : 0;
        return (
          <div className="flex items-center gap-2">
            <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: r.color }} />
            </div>
            <span className="font-mono-tok text-slate-600">{pct.toFixed(1)}%</span>
          </div>
        );
      },
    },
  ];

  const exportCSV = () => downloadCSV(
    metodoDist.map((d) => ({ Metodo: d.metodo, Total: d.valor })),
    "reporte-ventas-metodo"
  );

  return (
    <div className="space-y-4">
      <ChartCard title="Ventas por método de pago" description={`Total: ${formatSol(total)} en ${metodoDist.length} métodos`}>
        <div className="h-80" id="report-metodos">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={metodoDist} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="metodo" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false}
                tickFormatter={(v) => `S/ ${v.toLocaleString("es-PE")}`} />
              <Tooltip content={<SolTooltip />} cursor={{ fill: "rgba(234, 88, 12, 0.08)" }} />
              <Bar dataKey="valor" name="Monto" radius={[6, 6, 0, 0]} maxBarSize={48}>
                {metodoDist.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      <div className="flex gap-2">
        <HpButton size="sm" variant="outline" icon={Sheet} onClick={exportCSV}>Exportar CSV</HpButton>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Banknote} tone="flame" label="Total ventas" value={formatSol(total)} subtitle={`${metodoDist.length} métodos`} />
        <StatCard icon={TrendingUp} tone="success" label="Método top" value={top?.metodo ?? "—"} subtitle={top ? formatSol(top.valor) : ""} />
        <StatCard icon={Percent} tone="info" label="% método top" value={top ? `${((top.valor / total) * 100).toFixed(0)}%` : "—"} />
      </div>

      <SectionCard title="Detalle por método">
        <DataTable columns={columns} data={metodoDist} pageSize={10} />
      </SectionCard>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 6. Stock report                                                     */
/* ------------------------------------------------------------------ */
function StockTab({ productosData }: { productosData: { codigo: string | null; nombre: string; stock: number; stockMinimo: number; categoria?: { nombre: string } | null }[] }) {
  const stockRows = React.useMemo(() => {
    return productosData
      .map((p) => ({ codigo: p.codigo ?? "—", nombre: p.nombre, stock: p.stock, minimo: p.stockMinimo, diferencia: p.stock - p.stockMinimo, nivel: p.stock <= p.stockMinimo ? "Bajo" : p.stock <= p.stockMinimo * 2 ? "Medio" : "Optimo" }))
      .sort((a, b) => a.diferencia - b.diferencia);
  }, [productosData]);

  const bajos = stockRows.filter((r) => r.nivel === "Bajo").length;
  const optimos = stockRows.filter((r) => r.nivel === "Optimo").length;
  const medios = stockRows.filter((r) => r.nivel === "Medio").length;

  const columns: Column<typeof stockRows[number]>[] = [
    { key: "codigo", header: "Código", render: (r) => <span className="font-mono-tok text-xs text-slate-500">{r.codigo}</span> },
    { key: "nombre", header: "Producto", sortable: true, render: (r) => <span className="font-medium text-ink-900">{r.nombre}</span> },
    { key: "stock", header: "Stock", sortable: true, render: (r) => <span className="font-mono-tok font-semibold">{r.stock}</span> },
    { key: "minimo", header: "Stock Mín.", render: (r) => <span className="font-mono-tok text-slate-500">{r.minimo}</span> },
    { key: "diferencia", header: "Diferencia", sortable: true,
      render: (r) => <span className={cn("font-mono-tok font-semibold", r.diferencia < 0 ? "text-hp-error" : r.diferencia === 0 ? "text-hp-warning" : "text-emerald-600")}>{r.diferencia > 0 ? "+" : ""}{r.diferencia}</span> },
    { key: "nivel", header: "Nivel",
      render: (r) => <StatusBadge tone={r.nivel === "Bajo" ? "error" : r.nivel === "Medio" ? "warning" : "success"}>{r.nivel}</StatusBadge> },
  ];

  const exportCSV = () => downloadCSV(
    stockRows.map((r) => ({ Codigo: r.codigo, Producto: r.nombre, Stock: r.stock, Minimo: r.minimo, Diferencia: r.diferencia, Nivel: r.nivel })),
    "reporte-stock"
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Package} tone="flame" label="Total productos" value={String(stockRows.length)} />
        <StatCard icon={AlertTriangle} tone="error" label="Stock bajo" value={String(bajos)} subtitle="Requieren reposición" />
        <StatCard icon={TrendingUp} tone="success" label="Stock óptimo" value={String(optimos)} subtitle={`${medios} en nivel medio`} />
      </div>

      <div className="flex gap-2">
        <HpButton size="sm" variant="outline" icon={Sheet} onClick={exportCSV}>Exportar CSV</HpButton>
      </div>

      <SectionCard title="Inventario" description="Nivel de stock por producto">
        <DataTable columns={columns} data={stockRows} pageSize={10} />
      </SectionCard>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 7. Compras report                                                   */
/* ------------------------------------------------------------------ */
function ComprasTab({ comprasData }: { comprasData: { fecha: string; proveedor: string; total: number; estado: string }[] }) {
  const pendientes = comprasData.filter((c) => c.estado === "PENDIENTE");
  const pagadas = comprasData.filter((c) => c.estado === "PAGADA");
  const canceladas = comprasData.filter((c) => c.estado === "CANCELADA");
  const totalGastado = pagadas.reduce((s, c) => s + c.total, 0);

  const columns: Column<typeof comprasData[number]>[] = [
    { key: "fecha", header: "Fecha", sortable: true, render: (r) => <span className="text-slate-600">{r.fecha}</span> },
    { key: "proveedor", header: "Proveedor", sortable: true, render: (r) => <span className="font-medium text-ink-900">{r.proveedor}</span> },
    { key: "total", header: "Total", sortable: true, render: (r) => <span className="font-mono-tok font-semibold text-ink-900">{formatSol(r.total)}</span> },
    { key: "estado", header: "Estado", render: (r) => <StatusBadge tone={r.estado === "PAGADA" ? "success" : r.estado === "CANCELADA" ? "error" : "warning"}>{r.estado}</StatusBadge> },
  ];

  const exportCSV = () => downloadCSV(
    comprasData.map((c) => ({ Fecha: c.fecha, Proveedor: c.proveedor, Total: c.total, Estado: c.estado })),
    "reporte-compras"
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard icon={ShoppingCart} tone="flame" label="Total compras" value={String(comprasData.length)} />
        <StatCard icon={DollarSign} tone="info" label="Total gastado" value={formatSol(totalGastado)} subtitle="En compras pagadas" />
        <StatCard icon={Wallet} tone="warning" label="Pendientes" value={String(pendientes.length)} subtitle="Por pagar" />
        <StatCard icon={TrendingUp} tone="success" label="Pagadas" value={String(pagadas.length)} />
      </div>

      <div className="flex gap-2">
        <HpButton size="sm" variant="outline" icon={Sheet} onClick={exportCSV}>Exportar CSV</HpButton>
      </div>

      <SectionCard title="Órdenes de compra" description="Todas las compras registradas">
        <DataTable columns={columns} data={comprasData} pageSize={10} />
      </SectionCard>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Main view                                                           */
/* ------------------------------------------------------------------ */
import { cn } from "@/lib/utils";

export function ReportesView() {
  const { data: reservasData = [] } = useQuery({ queryKey: ["reservas"], queryFn: getReservas });
  const { data: habitacionesData = [] } = useQuery({ queryKey: ["habitaciones"], queryFn: getHabitaciones });
  const { data: tiposData = [] } = useQuery({ queryKey: ["tipos-habitacion"], queryFn: getTiposHabitacion });
  const { data: ventasData = [] } = useQuery({ queryKey: ["ventas"], queryFn: getVentas });
  const { data: arqueosData = [] } = useQuery({ queryKey: ["arqueos"], queryFn: getArqueos });
  const { data: productosData = [] } = useQuery({ queryKey: ["productos"], queryFn: getProductos });
  const { data: comprasData = [] } = useQuery({ queryKey: ["compras"], queryFn: getCompras });
  const { data: metodosPago = [] } = useQuery({ queryKey: ["metodos-pago"], queryFn: getMetodosPago });

  const ventasCompletadas = ventasData.filter((v: any) => v.estado === "COMPLETADA");

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader
        title="Reportes"
        breadcrumb={["App", "Reportes"]}
        description="Reportes operativos con datos en vivo"
        actions={
          <HpButton variant="outline" icon={Download} onClick={() => toast.info("Exportación masiva disponible por pestaña")}>
            Exportar todo
          </HpButton>
        }
      />

      <Tabs defaultValue="ingresos" className="w-full">
        <TabsList className="h-auto flex-wrap gap-1 bg-slate-100 p-1.5">
          <TabsTrigger value="ingresos">Ingresos</TabsTrigger>
          <TabsTrigger value="ocupacion">Ocupación</TabsTrigger>
          <TabsTrigger value="reservas">Reservas</TabsTrigger>
          <TabsTrigger value="caja">Caja</TabsTrigger>
          <TabsTrigger value="metodos">Ventas x Método</TabsTrigger>
          <TabsTrigger value="stock">Stock</TabsTrigger>
          <TabsTrigger value="compras">Compras</TabsTrigger>
        </TabsList>

        <TabsContent value="ingresos" className="mt-4">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <IngresosTab ventasData={ventasCompletadas} />
          </motion.div>
        </TabsContent>
        <TabsContent value="ocupacion" className="mt-4">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <OcupacionTab habitacionesData={habitacionesData} tiposData={tiposData} />
          </motion.div>
        </TabsContent>
        <TabsContent value="reservas" className="mt-4">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <ReservasEstadoTab reservas={reservasData} />
          </motion.div>
        </TabsContent>
        <TabsContent value="caja" className="mt-4">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <CajaTab arqueosData={arqueosData} />
          </motion.div>
        </TabsContent>
        <TabsContent value="metodos" className="mt-4">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <VentasMetodoTab ventasData={ventasCompletadas} metodosPago={metodosPago} />
          </motion.div>
        </TabsContent>
        <TabsContent value="stock" className="mt-4">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <StockTab productosData={productosData} />
          </motion.div>
        </TabsContent>
        <TabsContent value="compras" className="mt-4">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
            <ComprasTab comprasData={comprasData} />
          </motion.div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default ReportesView;
