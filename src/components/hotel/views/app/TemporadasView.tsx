"use client";

import * as React from "react";
import { toast } from "sonner";
import { format, differenceInCalendarDays, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { Plus, Pencil, Trash2, Check, CalendarDays, MapPin, Clock } from "lucide-react";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { cn } from "@/lib/utils";
import { useNav } from "@/lib/hotel/store";
import {
  getTemporadas, createTemporada, updateTemporada, deleteTemporada,
} from "@/lib/hotel/api/temporadas";
import { getSucursales } from "@/lib/hotel/api/sucursales";
import type { TemporadaDTO, SucursalDTO } from "@/lib/hotel/types";
import {
  PageHeader, HpButton, StatusBadge, EmptyState,
} from "@/components/hotel/ui";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
  DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle,
  AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
} from "@/components/ui/select";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type TempEstado = "activa" | "próxima" | "pasada";

type EstadoFilter = "Todas" | TempEstado;
const ESTADO_FILTERS: { value: EstadoFilter; label: string }[] = [
  { value: "Todas", label: "Todas" },
  { value: "activa", label: "Activa" },
  { value: "próxima", label: "Próxima" },
  { value: "pasada", label: "Finalizada" },
];

let SUCURSALES_CACHE = ["Todas"];

/* ------------------------------------------------------------------ */
/* Estado config                                                       */
/* ------------------------------------------------------------------ */

const estadoConfig: Record<
  TempEstado,
  { tone: "success" | "info" | "neutral"; label: string; barClass: string }
> = {
  activa: { tone: "success", label: "Activa", barClass: "bg-gradient-to-r from-emerald-500 to-emerald-400" },
  próxima: { tone: "info", label: "Próxima", barClass: "bg-gradient-to-r from-flame-600 to-flame-400" },
  pasada: { tone: "neutral", label: "Finalizada", barClass: "bg-gradient-to-r from-slate-400 to-slate-300" },
};

function fmtDate(iso: string): string {
  try {
    return format(parseISO(iso), "dd MMM", { locale: es });
  } catch {
    return iso;
  }
}

function durationDays(inicio: string, fin: string): number {
  try {
    return differenceInCalendarDays(parseISO(fin), parseISO(inicio)) + 1;
  } catch {
    return 0;
  }
}

/* ------------------------------------------------------------------ */
/* Form dialog                                                         */
/* ------------------------------------------------------------------ */

interface FormState {
  nombre: string;
  inicio: string;
  fin: string;
  sucursal: string;
}

const today = new Date();
const emptyForm: FormState = {
  nombre: "",
  inicio: today.toISOString().slice(0, 10),
  fin: today.toISOString().slice(0, 10),
  sucursal: "Todas",
};

function TemporadaFormDialog({
  open, onOpenChange, onSubmit, initial,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onSubmit: (data: Omit<TemporadaDTO, "id">) => void;
  initial?: TemporadaDTO | null;
}) {
  const [form, setForm] = React.useState<FormState>(emptyForm);

  React.useEffect(() => {
    if (open) {
      if (initial) {
        setForm({
          nombre: initial.nombre,
          inicio: initial.inicio,
          fin: initial.fin,
          sucursal: initial.sucursal,
        });
      } else {
        setForm(emptyForm);
      }
    }
  }, [open, initial]);

  const update = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const submit = () => {
    if (!form.nombre.trim()) { toast.error("El nombre es obligatorio"); return; }
    if (!form.inicio || !form.fin) { toast.error("Indica las fechas de inicio y fin"); return; }
    if (parseISO(form.fin) < parseISO(form.inicio)) {
      toast.error("La fecha de fin no puede ser anterior a la de inicio");
      return;
    }
    onSubmit({
      nombre: form.nombre.trim(),
      inicio: form.inicio,
      fin: form.fin,
      sucursal: form.sucursal,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{initial ? "Editar temporada" : "Nueva temporada"}</DialogTitle>
          <DialogDescription>
            {initial
              ? "Actualiza la información de la temporada."
              : "Define una temporada y su rango de fechas."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4">
          <div>
            <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Nombre
            </Label>
            <Input
              value={form.nombre}
              onChange={(e) => update("nombre", e.target.value)}
              placeholder="Ej. Verano 2026, Semana Santa..."
              autoFocus
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Fecha inicio
              </Label>
              <Input
                type="date" value={form.inicio}
                onChange={(e) => update("inicio", e.target.value)}
              />
            </div>
            <div>
              <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Fecha fin
              </Label>
              <Input
                type="date" value={form.fin}
                onChange={(e) => update("fin", e.target.value)}
              />
            </div>
          </div>

          <div>
            <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Sucursal
            </Label>
            <Select value={form.sucursal} onValueChange={(v) => update("sucursal", v)}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                {SUCURSALES_CACHE.map((s) => (
                  <SelectItem key={s} value={s}>{s === "Todas" ? "Todas las sucursales" : s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {form.inicio && form.fin && parseISO(form.fin) >= parseISO(form.inicio) && (
            <div className="flex items-center gap-2 rounded-lg bg-flame-50 px-3 py-2 text-xs text-flame-600">
              <Clock className="h-3.5 w-3.5" />
              <span>
                Duración: <strong>{durationDays(form.inicio, form.fin)} días</strong>
                <span className="mx-1.5 text-flame-300">·</span>
                {fmtDate(form.inicio)} — {fmtDate(form.fin)}
              </span>
            </div>
          )}
        </div>

        <DialogFooter>
          <HpButton variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</HpButton>
          <HpButton variant="primary" icon={Check} onClick={submit}>
            {initial ? "Guardar cambios" : "Crear temporada"}
          </HpButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/* Temporada card with timeline                                        */
/* ------------------------------------------------------------------ */

function TemporadaCard({
  temporada, index, onEdit, onDelete,
}: {
  temporada: TemporadaDTO;
  index: number;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const est = temporada.estado as TempEstado;
  const cfg = estadoConfig[est] ?? estadoConfig.pasada;
  const dias = durationDays(temporada.inicio, temporada.fin);

  // Compute progress for active season (current date within range)
  let progress = 100;
  if (est === "activa") {
    try {
      const now = new Date();
      const start = parseISO(temporada.inicio);
      const end = parseISO(temporada.fin);
      const total = differenceInCalendarDays(end, start) || 1;
      const elapsed = differenceInCalendarDays(now, start);
      progress = Math.max(0, Math.min(100, (elapsed / total) * 100));
    } catch {
      progress = 100;
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-flame-50 text-flame-600">
            <CalendarDays className="h-5 w-5" />
          </span>
          <div>
            <h3 className="font-display text-lg font-bold tracking-tight text-ink-900">
              {temporada.nombre}
            </h3>
            <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
              <MapPin className="h-3 w-3" />
              {temporada.sucursal === "Todas" ? "Todas las sucursales" : temporada.sucursal}
            </div>
          </div>
        </div>
        <StatusBadge tone={cfg.tone}>{cfg.label}</StatusBadge>
      </div>

      {/* Timeline bar */}
      <div className="mt-5">
        <div className="relative h-3 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={cn("h-full rounded-full transition-all duration-500", cfg.barClass)}
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-flame-600" />
            <span className="font-mono-tok text-xs font-semibold text-ink-900">
              {fmtDate(temporada.inicio)}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-mono-tok text-xs font-semibold text-ink-900">
              {fmtDate(temporada.fin)}
            </span>
            <span className="h-2 w-2 rounded-full bg-slate-400" />
          </div>
        </div>
      </div>

      {/* Duration */}
      <div className="mt-3 flex items-center gap-1.5 text-sm text-slate-600">
        <Clock className="h-4 w-4 text-flame-600" />
        <span><strong className="text-ink-900">{dias}</strong> día{dias === 1 ? "" : "s"} de duración</span>
      </div>

      {/* Footer */}
      <div className="mt-4 flex items-center gap-1 border-t border-slate-100 pt-3">
        <HpButton
          variant="ghost" size="sm" icon={Pencil}
          onClick={onEdit}
          className="flex-1"
        >
          Editar
        </HpButton>
        <HpButton
          variant="ghost" size="icon" icon={Trash2}
          className="text-hp-error hover:bg-red-50"
          onClick={onDelete}
          aria-label={`Eliminar ${temporada.nombre}`}
        />
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Main view                                                           */
/* ------------------------------------------------------------------ */

export function TemporadasView() {
  const { branchIndex, user } = useNav();
  const qc = useQueryClient();
  const [sucursal, setSucursal] = React.useState("Todas");
  const [estadoFilter, setEstadoFilter] = React.useState<EstadoFilter>("Todas");
  const [formOpen, setFormOpen] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<TemporadaDTO | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<TemporadaDTO | null>(null);

  const { data: temporadas = [] } = useQuery({
    queryKey: ["temporadas"],
    queryFn: getTemporadas,
  });

  const { data: rawSucursales = [] } = useQuery({
    queryKey: ["sucursales"],
    queryFn: getSucursales,
  });

  const misSucursales = React.useMemo(
    () => user?.empresaId ? rawSucursales.filter((s) => s.empresaId === user.empresaId) : rawSucursales,
    [rawSucursales, user?.empresaId]
  );

  SUCURSALES_CACHE = ["Todas", ...misSucursales.map((s) => s.nombre)];

  const createMutation = useMutation({
    mutationFn: createTemporada,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["temporadas"] }); toast.success("Temporada creada"); },
    onError: () => toast.error("Error al crear temporada"),
  });

  const editMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<TemporadaDTO> }) => updateTemporada(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["temporadas"] }); toast.success("Temporada actualizada"); },
    onError: () => toast.error("Error al actualizar temporada"),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTemporada,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["temporadas"] }); toast.success("Temporada eliminada"); },
    onError: () => toast.error("Error al eliminar temporada"),
  });

  const computeEstado = (inicio: string, fin: string): TempEstado => {
    try {
      const now = new Date();
      const start = parseISO(inicio);
      const end = parseISO(fin);
      if (now < start) return "próxima";
      if (now > end) return "pasada";
      return "activa";
    } catch {
      return "activa";
    }
  };

  const filtered = React.useMemo(() => {
    return temporadas.filter((t) => {
      if (sucursal !== "Todas" && t.sucursal !== sucursal && t.sucursal !== "Todas") return false;
      if (estadoFilter !== "Todas") {
        const est = computeEstado(t.inicio, t.fin);
        if (est !== estadoFilter) return false;
      }
      return true;
    });
  }, [temporadas, sucursal, estadoFilter]);

  const handleCreate = (data: Omit<TemporadaDTO, "id">) => {
    createMutation.mutate({ ...data, estado: computeEstado(data.inicio, data.fin) });
    setFormOpen(false);
  };

  const handleEdit = (data: Omit<TemporadaDTO, "id">) => {
    if (!editTarget) return;
    editMutation.mutate({ id: editTarget.id, data: { ...data, estado: computeEstado(data.inicio, data.fin) } });
    setFormOpen(false);
    setEditTarget(null);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id);
    setDeleteTarget(null);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader
        title="Temporadas"
        breadcrumb={["App", "Temporadas"]}
        description={`Gestiona las temporadas y sus rangos de fechas · Sucursal ${misSucursales[branchIndex]?.nombre ?? "—"}`}
        actions={
          <HpButton variant="primary" icon={Plus} onClick={() => { setEditTarget(null); setFormOpen(true); }}>
            Nueva Temporada
          </HpButton>
        }
      />

      {/* Filters */}
      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Select value={sucursal} onValueChange={setSucursal}>
          <SelectTrigger className="h-10 w-full sm:w-56"><SelectValue /></SelectTrigger>
          <SelectContent>
            {SUCURSALES_CACHE.map((s) => (
              <SelectItem key={s} value={s}>{s === "Todas" ? "Todas las sucursales" : s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex flex-wrap gap-2">
          {ESTADO_FILTERS.map((e) => (
            <button
              key={e.value}
              onClick={() => setEstadoFilter(e.value)}
              className={cn(
                "h-9 rounded-full border px-4 text-sm font-medium transition-colors",
                estadoFilter === e.value
                  ? "border-flame-600 bg-flame-600 text-white shadow-sm"
                  : "border-slate-300 bg-white text-slate-600 hover:border-slate-400 hover:bg-slate-50"
              )}
            >
              {e.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No hay temporadas"
          description="No se encontraron temporadas que coincidan con los filtros. Crea una nueva temporada para empezar."
          action={
            <HpButton variant="primary" icon={Plus} onClick={() => { setEditTarget(null); setFormOpen(true); }}>
              Nueva Temporada
            </HpButton>
          }
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {filtered.map((t, i) => (
            <TemporadaCard
              key={t.id}
              temporada={t}
              index={i}
              onEdit={() => { setEditTarget(t); setFormOpen(true); }}
              onDelete={() => setDeleteTarget(t)}
            />
          ))}
        </div>
      )}

      {/* Form dialog */}
      <TemporadaFormDialog
        open={formOpen}
        onOpenChange={(o) => {
          setFormOpen(o);
          if (!o) setEditTarget(null);
        }}
        onSubmit={editTarget ? handleEdit : handleCreate}
        initial={editTarget}
      />

      {/* Delete confirm */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar temporada?</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Eliminar la temporada <strong>{deleteTarget?.nombre}</strong>? Esta acción no se puede deshacer.
              Las tarifas asociadas podrían quedar sin temporada asignada.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-hp-error text-white hover:bg-red-700"
              onClick={handleDelete}
            >
              Sí, eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default TemporadasView;
