"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  Plus, Lock, TrendingUp, TrendingDown, ArrowDownToLine, ArrowUpFromLine,
  Wallet, Banknote, Scale,
} from "lucide-react";
import { toast } from "sonner";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getMovimientosCaja, createMovimientoCaja } from "@/lib/hotel/api/movimientos-caja";
import { getCajas } from "@/lib/hotel/api/cajas";
import { getArqueos, createArqueo, updateArqueo } from "@/lib/hotel/api/arqueos";
import { useNav } from "@/lib/hotel/store";

const formatSol = (n: number) =>
  `S/ ${n.toLocaleString("es-PE", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
import {
  HpButton, PageHeader, SearchBar, DataTable, EmptyState, StatusBadge,
  type Column,
} from "@/components/hotel/ui";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel,
  AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { NumberInput } from "@/components/ui/number-input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { ArqueoDTO } from "@/lib/hotel/types";

/* --------------------------------------------------------------- */
/* Types                                                            */
/* --------------------------------------------------------------- */
type TipoMov = "ingreso" | "egreso";

interface Movimiento {
  id: string;
  fecha: string;
  monto: number;
  tipo: TipoMov;
  concepto: string;
  caja: string;
  arqueo: string;
}

interface FormState {
  tipo: TipoMov;
  monto: string;
  concepto: string;
  caja: string;
}

const EMPTY_FORM: FormState = {
  tipo: "ingreso",
  monto: "",
  concepto: "",
  caja: "Caja 1",
};

type FiltroTipo = "todos" | "ingreso" | "egreso";

/* --------------------------------------------------------------- */
/* Component                                                        */
/* --------------------------------------------------------------- */
function generarIdArqueo(): string {
  const n = Date.now().toString(36).slice(-4).toUpperCase();
  return `ARQ-${n}`;
}

export default function CajaView() {
  const { user } = useNav();
  const queryClient = useQueryClient();

  const [arqueoActivo, setArqueoActivo] = React.useState<string | null>(() => {
    if (typeof window !== "undefined") return localStorage.getItem("arqueoActivo");
    return null;
  });

  const [montoApertura, setMontoApertura] = React.useState<number>(() => {
    if (typeof window !== "undefined") {
      const v = localStorage.getItem("montoApertura");
      return v ? Number(v) : 0;
    }
    return 0;
  });

  const [cajaApertura, setCajaApertura] = React.useState<string>(() => {
    if (typeof window !== "undefined") return localStorage.getItem("cajaApertura") ?? "Caja Principal";
    return "Caja Principal";
  });

  React.useEffect(() => {
    if (arqueoActivo) {
      localStorage.setItem("arqueoActivo", arqueoActivo);
      localStorage.setItem("montoApertura", String(montoApertura));
      localStorage.setItem("cajaApertura", cajaApertura);
    } else {
      localStorage.removeItem("arqueoActivo");
      localStorage.removeItem("montoApertura");
      localStorage.removeItem("cajaApertura");
    }
  }, [arqueoActivo, montoApertura, cajaApertura]);

  const { data: movimientos = [], isLoading } = useQuery({
    queryKey: ["movimientosCaja"],
    queryFn: getMovimientosCaja,
  });

  const { data: cajasData = [] } = useQuery({
    queryKey: ["cajas"],
    queryFn: getCajas,
  });

  const cajasOptions = React.useMemo(
    () => cajasData.map((c) => c.nombre),
    [cajasData]
  );

  const createMutation = useMutation({
    mutationFn: createMovimientoCaja,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["movimientosCaja"] });
    },
  });

  const createArqueoMut = useMutation({
    mutationFn: createArqueo,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["arqueos"] }),
  });

  const updateArqueoMut = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ArqueoDTO> }) =>
      updateArqueo(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["arqueos"] }),
  });

  const data = movimientos as Movimiento[];
  const [search, setSearch] = React.useState("");
  const [filtroTipo, setFiltroTipo] = React.useState<FiltroTipo>("todos");
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [form, setForm] = React.useState<FormState>(EMPTY_FORM);
  const [cerrarArqueoOpen, setCerrarArqueoOpen] = React.useState(false);
  const [abrirArqueoOpen, setAbrirArqueoOpen] = React.useState(false);
  const [abrirMonto, setAbrirMonto] = React.useState("");
  const [abrirCaja, setAbrirCaja] = React.useState("Caja Principal");
  const [montoReal, setMontoReal] = React.useState("");
  const [arqueoHistoryOpen, setArqueoHistoryOpen] = React.useState(false);
  const [selectedArqueo, setSelectedArqueo] = React.useState<ArqueoDTO | null>(null);

  const { data: arqueosData = [] } = useQuery({
    queryKey: ["arqueos"],
    queryFn: getArqueos,
  });

  const submitting = createMutation.isPending || createArqueoMut.isPending;

  const movsArqueo = React.useMemo(
    () => (arqueoActivo ? data.filter((m) => m.arqueo === arqueoActivo) : []),
    [data, arqueoActivo]
  );

  const totalIngresos = data
    .filter((m) => m.tipo === "ingreso")
    .reduce((s, m) => s + m.monto, 0);
  const totalEgresos = data
    .filter((m) => m.tipo === "egreso")
    .reduce((s, m) => s + m.monto, 0);
  const balance = totalIngresos - totalEgresos;
  const totalIngresosArqueo = movsArqueo
    .filter((m) => m.tipo === "ingreso")
    .reduce((s, m) => s + m.monto, 0);
  const totalEgresosArqueo = movsArqueo
    .filter((m) => m.tipo === "egreso")
    .reduce((s, m) => s + m.monto, 0);
  const balanceArqueo = totalIngresosArqueo - totalEgresosArqueo;
  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.filter((m) => {
      const matchTipo = filtroTipo === "todos" || m.tipo === filtroTipo;
      const matchSearch = !q || m.concepto.toLowerCase().includes(q);
      return matchTipo && matchSearch;
    });
  }, [data, search, filtroTipo]);

  const errs = React.useMemo(() => {
    const e: Partial<Record<keyof FormState, string>> = {};
    const montoNum = Number(form.monto);
    if (!form.monto.trim() || isNaN(montoNum) || montoNum <= 0)
      e.monto = "Monto inválido";
    if (!form.concepto.trim()) e.concepto = "Requerido";
    return e;
  }, [form]);
  const isValid = Object.keys(errs).length === 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) {
      toast.error("Revise los campos del formulario");
      return;
    }
    if (!arqueoActivo) { toast.error("No hay un arqueo activo"); return; }
    createMutation.mutate(
      {
        fecha: new Date().toISOString().slice(0, 16).replace("T", " "),
        monto: Number(form.monto),
        tipo: form.tipo,
        concepto: form.concepto.trim(),
        caja: form.caja,
        arqueo: arqueoActivo,
      },
      {
        onSuccess: () => {
          toast.success(
            `${form.tipo === "ingreso" ? "Ingreso" : "Egreso"} registrado: ${formatSol(Number(form.monto))}`
          );
          setDialogOpen(false);
          setForm(EMPTY_FORM);
        },
        onError: () => {
          toast.error("Error al registrar movimiento");
        },
      }
    );
  };

  const confirmCerrarArqueo = () => {
    if (!arqueoActivo) return;
    const mr = Number(montoReal) || 0;
    const esperado = balanceArqueo + montoApertura;
    updateArqueoMut.mutate({
      id: arqueoActivo,
      data: {
        estado: "CERRADO",
        fechaCierre: new Date().toISOString().slice(0, 16).replace("T", " "),
        totalIngresos: totalIngresosArqueo,
        totalEgresos: totalEgresosArqueo,
        montoEsperado: esperado,
        montoReal: mr,
        diferencia: Math.round((esperado - mr) * 100) / 100,
      },
    });
    toast.success(`Arqueo ${arqueoActivo} cerrado — Balance final ${formatSol(esperado)}`);
    setArqueoActivo(null);
    setCerrarArqueoOpen(false);
    setMontoReal("");
  };

  const confirmAbrirArqueo = () => {
    const monto = Number(abrirMonto);
    if (!abrirMonto.trim() || isNaN(monto) || monto <= 0) {
      toast.error("Ingrese un monto de apertura válido");
      return;
    }
    const nuevoId = generarIdArqueo();
    createArqueoMut.mutate(
      {
        caja: abrirCaja,
        montoInicial: monto,
        usuarioId: user?.id,
        usuarioNombre: user?.name,
      },
      {
        onSuccess: (arq) => {
          const idArqueo = arq.id;
          createMutation.mutate(
            {
              fecha: new Date().toISOString().slice(0, 16).replace("T", " "),
              monto,
              tipo: "ingreso",
              concepto: "Apertura de arqueo",
              caja: abrirCaja,
              arqueo: idArqueo,
            },
            {
              onSuccess: () => {
                setMontoApertura(monto);
                setCajaApertura(abrirCaja);
                setArqueoActivo(idArqueo);
                setAbrirArqueoOpen(false);
                setAbrirMonto("");
                setAbrirCaja("Caja Principal");
                toast.success(`Arqueo ${idArqueo.slice(0, 8)} abierto con ${formatSol(monto)}`);
              },
            }
          );
        },
        onError: () => {
          toast.error("Error al registrar apertura de arqueo");
        },
      }
    );
  };

  const columns: Column<Movimiento>[] = [
    {
      key: "fecha",
      header: "Fecha",
      sortable: true,
      render: (m) => (
        <span className="font-mono-tok text-xs text-slate-600">{m.fecha}</span>
      ),
    },
    {
      key: "concepto",
      header: "Concepto",
      sortable: true,
      render: (m) => (
        <span className="font-medium text-ink-900">{m.concepto}</span>
      ),
    },
    {
      key: "caja",
      header: "Caja",
      render: (m) => (
        <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
          {m.caja}
        </span>
      ),
    },
    {
      key: "arqueo",
      header: "Arqueo",
      render: (m) => (
        <span className="font-mono-tok text-xs text-slate-500">{m.arqueo}</span>
      ),
    },
    {
      key: "tipo",
      header: "Tipo",
      render: (m) =>
        m.tipo === "ingreso" ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
            <ArrowDownToLine className="h-3 w-3" />
            Ingreso
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700">
            <ArrowUpFromLine className="h-3 w-3" />
            Egreso
          </span>
        ),
    },
    {
      key: "monto",
      header: "Monto",
      sortable: true,
      render: (m) => (
        <span
          className={cn(
            "font-mono-tok text-sm font-semibold",
            m.tipo === "ingreso" ? "text-hp-success" : "text-hp-error"
          )}
        >
          {m.tipo === "ingreso" ? "+" : "-"}
          {formatSol(m.monto).replace("S/ ", "S/")}
        </span>
      ),
    },
  ];

  const tipoChips: { value: FiltroTipo; label: string; icon?: typeof TrendingUp }[] = [
    { value: "todos", label: "Todos" },
    { value: "ingreso", label: "Ingresos", icon: TrendingUp },
    { value: "egreso", label: "Egresos", icon: TrendingDown },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Caja"
        breadcrumb={["App", "Caja"]}
        description="Arqueo y movimientos de caja"
        actions={
          <>
            <HpButton
              variant="outline" icon={Scale}
              onClick={() => setArqueoHistoryOpen(true)}
            >
              Historial
            </HpButton>
            {arqueoActivo ? (
              <>
                <HpButton icon={Plus} onClick={() => { setForm(EMPTY_FORM); setDialogOpen(true); }}>
                  Nuevo Movimiento
                </HpButton>
                <HpButton
                  variant="outline"
                  icon={Lock}
                  className="border-hp-error/40 text-hp-error hover:bg-red-50 hover:border-hp-error"
                  onClick={() => setCerrarArqueoOpen(true)}
                >
                  Cerrar Arqueo
                </HpButton>
              </>
            ) : (
              <HpButton
                variant="primary"
                icon={Wallet}
                onClick={() => setAbrirArqueoOpen(true)}
              >
                Abrir Arqueo
              </HpButton>
            )}
          </>
        }
      />

      {/* Top cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-4 md:grid-cols-2">
        {/* Estado arqueo */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="relative overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="flex items-start justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
              <Wallet className="h-5 w-5" />
            </div>
            <span className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
              arqueoActivo
                ? "bg-emerald-100 text-emerald-700"
                : "bg-slate-100 text-slate-500"
            )}>
              <span className={cn("h-1.5 w-1.5 rounded-full", arqueoActivo ? "bg-emerald-500" : "bg-slate-400")} />
              {arqueoActivo ? "Abierta" : "Sin arqueo"}
            </span>
          </div>
          <div className="mt-4">
            <p className="font-mono-tok text-lg font-bold text-ink-900">
              {arqueoActivo ?? "—"}
            </p>
            <p className="text-xs font-medium text-slate-500">Estado del arqueo</p>
            <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Monto inicial</span>
                <span className="font-mono-tok font-semibold text-ink-900">{formatSol(montoApertura)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Movimientos</span>
                <span className="font-mono-tok text-ink-900">{movsArqueo.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Usuario</span>
                <span className="font-medium text-ink-900">{user?.name ?? "—"}</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Ingresos */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.05 }}
          className="relative overflow-hidden rounded-xl border border-emerald-200 bg-emerald-50/50 p-5 shadow-sm"
        >
          <div className="flex items-start justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
              <ArrowDownToLine className="h-5 w-5" />
            </div>
            <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
              <TrendingUp className="h-3 w-3" /> Ingresos
            </span>
          </div>
          <div className="mt-4">
            <p className="font-mono-tok text-2xl font-bold text-emerald-700">
              {formatSol(totalIngresosArqueo)}
            </p>
            <p className="mt-1 text-sm font-medium text-emerald-700/80">Ingresos del arqueo</p>
            <p className="mt-2 text-xs text-emerald-700/60">
              {movsArqueo.filter((m) => m.tipo === "ingreso").length} movimientos
            </p>
          </div>
        </motion.div>

        {/* Egresos */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.1 }}
          className="relative overflow-hidden rounded-xl border border-red-200 bg-red-50/50 p-5 shadow-sm"
        >
          <div className="flex items-start justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-100 text-red-600">
              <ArrowUpFromLine className="h-5 w-5" />
            </div>
            <span className="inline-flex items-center gap-0.5 rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">
              <TrendingDown className="h-3 w-3" /> Egresos
            </span>
          </div>
          <div className="mt-4">
            <p className="font-mono-tok text-2xl font-bold text-red-700">
              {formatSol(totalEgresosArqueo)}
            </p>
            <p className="mt-1 text-sm font-medium text-red-700/80">Egresos del arqueo</p>
            <p className="mt-2 text-xs text-red-700/60">
              {movsArqueo.filter((m) => m.tipo === "egreso").length} movimientos
            </p>
          </div>
        </motion.div>

        {/* Balance */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.15 }}
          className="relative overflow-hidden rounded-xl border border-flame-300 bg-gradient-to-br from-flame-600 to-flame-500 p-5 text-white shadow-md"
        >
          <div className="flex items-start justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20">
              <Scale className="h-5 w-5" />
            </div>
            <span className="inline-flex items-center gap-0.5 rounded-full bg-white/20 px-2 py-0.5 text-xs font-semibold">
              Balance neto
            </span>
          </div>
          <div className="mt-4">
            <p className="font-mono-tok text-3xl font-bold tracking-tight">
              {formatSol(balanceArqueo)}
            </p>
            <p className="mt-1 text-sm font-medium text-white/80">Ingresos − Egresos</p>
            <p className="mt-2 text-xs text-white/70">
              Caja total: <span className="font-mono-tok font-semibold">{formatSol(balanceArqueo + montoApertura)}</span>
            </p>
          </div>
          <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10" />
        </motion.div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {tipoChips.map((chip) => {
            const active = filtroTipo === chip.value;
            const Icon = chip.icon;
            return (
              <button
                key={chip.value}
                onClick={() => setFiltroTipo(chip.value)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all",
                  active
                    ? "bg-flame-600 text-white shadow-sm shadow-flame-600/20"
                    : "bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                )}
              >
                {Icon && <Icon className="h-3.5 w-3.5" />}
                {chip.label}
              </button>
            );
          })}
        </div>
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Buscar por concepto..."
          className="sm:max-w-xs"
        />
      </div>

      {/* Movements table */}
      <DataTable
        columns={columns}
        data={filtered}
        pageSize={10}
        emptyMessage="No hay movimientos que coincidan con los filtros"
      />

      {/* New movement dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-display">
              <Plus className="h-5 w-5 text-flame-600" /> Nuevo Movimiento
            </DialogTitle>
            <DialogDescription>
              Registre un ingreso o egreso en el arqueo actual {arqueoActivo}.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Tipo toggle */}
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-ink-800">Tipo de movimiento</Label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, tipo: "ingreso" }))}
                  className={cn(
                    "flex items-center justify-center gap-2 rounded-md border-2 px-4 py-2.5 text-sm font-semibold transition-all",
                    form.tipo === "ingreso"
                      ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                      : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                  )}
                >
                  <ArrowDownToLine className="h-4 w-4" /> Ingreso
                </button>
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, tipo: "egreso" }))}
                  className={cn(
                    "flex items-center justify-center gap-2 rounded-md border-2 px-4 py-2.5 text-sm font-semibold transition-all",
                    form.tipo === "egreso"
                      ? "border-red-500 bg-red-50 text-red-700"
                      : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                  )}
                >
                  <ArrowUpFromLine className="h-4 w-4" /> Egreso
                </button>
              </div>
            </div>

            {/* Monto */}
            <div className="space-y-1.5">
              <Label htmlFor="monto" className="text-xs font-semibold text-ink-800">
                Monto (S/) <span className="text-hp-error">*</span>
              </Label>
              <div className="relative">
                <Banknote className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <NumberInput
                  id="monto"
                  min="0"
                  step="0.01"
                  decimal
                  value={Number(form.monto) || 0}
                  onChange={(v) => setForm((f) => ({ ...f, monto: String(v) }))}
                  placeholder="0.00"
                  className={cn("pl-9 font-mono-tok", errs.monto && "border-hp-error focus-visible:ring-hp-error/30")}
                  aria-invalid={!!errs.monto}
                />
              </div>
              {errs.monto && <p className="text-xs text-hp-error">{errs.monto}</p>}
            </div>

            {/* Concepto */}
            <div className="space-y-1.5">
              <Label htmlFor="concepto" className="text-xs font-semibold text-ink-800">
                Concepto <span className="text-hp-error">*</span>
              </Label>
              <Input
                id="concepto"
                value={form.concepto}
                onChange={(e) => setForm((f) => ({ ...f, concepto: e.target.value }))}
                placeholder="Ej. Pago reserva, compra insumos..."
                className={cn(errs.concepto && "border-hp-error focus-visible:ring-hp-error/30")}
                aria-invalid={!!errs.concepto}
              />
              {errs.concepto && <p className="text-xs text-hp-error">{errs.concepto}</p>}
            </div>

            {/* Caja */}
            <div className="space-y-1.5">
              <Label htmlFor="caja" className="text-xs font-semibold text-ink-800">Caja</Label>
              <Select
                value={form.caja}
                onValueChange={(v) => setForm((f) => ({ ...f, caja: v }))}
              >
                <SelectTrigger id="caja" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {cajasOptions.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <DialogFooter className="pt-2">
              <HpButton type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancelar
              </HpButton>
              <HpButton type="submit" loading={submitting} disabled={!isValid}>
                Registrar movimiento
              </HpButton>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Cerrar arqueo dialog */}
      <AlertDialog open={cerrarArqueoOpen} onOpenChange={(o) => { if (!o) setMontoReal(""); setCerrarArqueoOpen(o); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-hp-error" /> Cerrar arqueo {arqueoActivo?.slice(0, 8)}
            </AlertDialogTitle>
            <AlertDialogDescription>
              Resumen final del arqueo:
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Ingresos</span>
              <span className="font-mono-tok font-semibold text-emerald-600">+{formatSol(totalIngresosArqueo)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Egresos</span>
              <span className="font-mono-tok font-semibold text-red-600">-{formatSol(totalEgresosArqueo)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2">
              <span className="font-semibold text-ink-900">Balance neto</span>
              <span className="font-mono-tok font-bold text-ink-900">{formatSol(balanceArqueo)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Apertura</span>
              <span className="font-mono-tok text-ink-900">{formatSol(montoApertura)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2">
              <span className="font-semibold text-ink-900">Total esperado</span>
              <span className="font-mono-tok font-bold text-flame-600">{formatSol(balanceArqueo + montoApertura)}</span>
            </div>
            <div className="border-t border-slate-200 pt-2">
              <Label className="text-xs font-medium text-slate-500">Monto real en caja</Label>
              <NumberInput
                min="0" step="0.01" decimal
                value={Number(montoReal) || 0}
                onChange={(v) => setMontoReal(String(v))}
                placeholder="0.00"
                className="mt-1 font-mono-tok"
              />
              {Number(montoReal) > 0 && (
                <p className={cn("mt-1 text-xs font-medium", (balanceArqueo + montoApertura) !== Number(montoReal) ? "text-hp-error" : "text-emerald-600")}>
                  Diferencia: {formatSol(Math.round(((balanceArqueo + montoApertura) - Number(montoReal)) * 100) / 100)}
                </p>
              )}
            </div>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmCerrarArqueo}
              className="bg-hp-error text-white hover:bg-red-700"
            >
              Cerrar arqueo
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Abrir arqueo dialog */}
      <Dialog open={abrirArqueoOpen} onOpenChange={setAbrirArqueoOpen}>
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-display">
              <Wallet className="h-5 w-5 text-flame-600" /> Abrir nuevo arqueo
            </DialogTitle>
            <DialogDescription>
              Ingrese el monto inicial y seleccione la caja para abrir un nuevo arqueo.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Monto inicial */}
            <div className="space-y-1.5">
              <Label htmlFor="abrir-monto" className="text-xs font-semibold text-ink-800">
                Monto inicial (S/) <span className="text-hp-error">*</span>
              </Label>
              <div className="relative">
                <Banknote className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <NumberInput
                  id="abrir-monto"
                  min="0"
                  step="0.01"
                  decimal
                  value={Number(abrirMonto) || 0}
                  onChange={(v) => setAbrirMonto(String(v))}
                  placeholder="0.00"
                  className="pl-9 font-mono-tok"
                />
              </div>
            </div>

            {/* Caja */}
            <div className="space-y-1.5">
              <Label htmlFor="abrir-caja" className="text-xs font-semibold text-ink-800">Caja</Label>
              <Select value={abrirCaja} onValueChange={setAbrirCaja}>
                <SelectTrigger id="abrir-caja" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {cajasOptions.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <HpButton variant="outline" onClick={() => { setAbrirArqueoOpen(false); setAbrirMonto(""); }}>
              Cancelar
            </HpButton>
            <HpButton onClick={confirmAbrirArqueo} loading={submitting}>
              Abrir arqueo
            </HpButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Arqueo history dialog */}
      <Dialog open={arqueoHistoryOpen} onOpenChange={setArqueoHistoryOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Scale className="h-5 w-5 text-flame-600" /> Historial de Arqueos
            </DialogTitle>
            <DialogDescription>Todos los arqueos registrados</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            {arqueosData.length === 0 && (
              <p className="py-8 text-center text-sm text-slate-400">No hay arqueos registrados</p>
            )}
            {arqueosData.map((a) => {
              const diff = a.diferencia ?? 0;
              const total = (a.montoEsperado ?? 0);
              return (
                <div key={a.id} className="rounded-lg border border-slate-200 p-4 text-sm">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tok font-bold text-ink-900">{a.id.slice(0, 8)}</span>
                      <StatusBadge tone={a.estado === "CERRADO" ? "success" : "neutral"} className="text-[10px] px-2 py-0">
                        {a.estado}
                      </StatusBadge>
                    </div>
                    <span className="text-xs text-slate-500">{a.caja}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <span className="text-slate-400">Apertura</span>
                      <p className="font-mono-tok font-medium text-ink-900">{formatSol(a.montoInicial)}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Ingresos</span>
                      <p className="font-mono-tok font-medium text-emerald-600">+{formatSol(a.totalIngresos ?? 0)}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Egresos</span>
                      <p className="font-mono-tok font-medium text-red-600">-{formatSol(a.totalEgresos ?? 0)}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Esperado</span>
                      <p className="font-mono-tok font-medium text-ink-900">{formatSol(total)}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Real</span>
                      <p className="font-mono-tok font-medium text-ink-900">{formatSol(a.montoReal ?? 0)}</p>
                    </div>
                    <div>
                      <span className="text-slate-400">Diferencia</span>
                      <p className={cn("font-mono-tok font-medium", diff === 0 ? "text-emerald-600" : diff > 0 ? "text-hp-error" : "text-hp-warning")}>
                        {diff === 0 ? "0.00" : (diff > 0 ? "+" : "") + diff.toFixed(2)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-2 flex justify-between text-xs text-slate-400">
                    <span>Apertura: {a.fechaApertura}</span>
                    {a.fechaCierre && <span>Cierre: {a.fechaCierre}</span>}
                    {a.usuarioNombre && <span>{a.usuarioNombre}</span>}
                  </div>
                </div>
              );
            })}
          </div>
          <DialogFooter>
            <HpButton variant="ghost" onClick={() => setArqueoHistoryOpen(false)}>Cerrar</HpButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
