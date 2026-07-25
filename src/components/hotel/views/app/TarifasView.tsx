"use client";

import * as React from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Check, Tag } from "lucide-react";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { cn } from "@/lib/utils";
import { useNav } from "@/lib/hotel/store";
import { getTarifas, createTarifa, updateTarifa, deleteTarifa } from "@/lib/hotel/api/tarifas";
import { getSucursales } from "@/lib/hotel/api/sucursales";

const formatSol = (n: number) =>
  `S/ ${n.toLocaleString("es-PE", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
import { getTiposHabitacion } from "@/lib/hotel/api/tipos-habitacion";
import { getTemporadas } from "@/lib/hotel/api/temporadas";
import type { TarifaDTO } from "@/lib/hotel/types";
import {
  PageHeader, HpButton, EstadoBadge, DataTable,
  type Column,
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
import { NumberInput } from "@/components/ui/number-input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
} from "@/components/ui/select";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type EstadoFilter = "Todos" | "Activo" | "Inactivo";
const ESTADO_FILTERS: EstadoFilter[] = ["Todos", "Activo", "Inactivo"];

/* ------------------------------------------------------------------ */
/* New / Edit dialog                                                   */
/* ------------------------------------------------------------------ */

interface FormState {
  tipo: string;
  temporada: string;
  precio: number;
  sucursal: string;
  estado: boolean;
}

const emptyForm: FormState = {
  tipo: "",
  temporada: "",
  precio: 0,
  sucursal: "Todas",
  estado: true,
};

function TarifaFormDialog({
  open, onOpenChange, onSubmit, initial, tiposOptions, tempsOptions, sucursalesOptions,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onSubmit: (data: Omit<TarifaDTO, "id">) => void;
  initial?: TarifaDTO | null;
  tiposOptions: { id: string; nombre: string }[];
  tempsOptions: { id: string; nombre: string }[];
  sucursalesOptions: string[];
}) {
  const [form, setForm] = React.useState<FormState>(emptyForm);

  React.useEffect(() => {
    if (open) {
      if (initial) {
        setForm({
          tipo: initial.tipo,
          temporada: initial.temporada,
          precio: initial.precio,
          sucursal: initial.sucursal,
          estado: initial.estado === "Activo",
        });
      } else {
        setForm(emptyForm);
      }
    }
  }, [open, initial]);

  const update = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const submit = () => {
    if (!form.tipo) { toast.error("Selecciona un tipo de habitación"); return; }
    if (!form.temporada) { toast.error("Selecciona una temporada"); return; }
    if (form.precio <= 0) { toast.error("El precio debe ser mayor a 0"); return; }
    onSubmit({
      tipo: form.tipo,
      temporada: form.temporada,
      precio: form.precio,
      sucursal: form.sucursal,
      estado: form.estado ? "Activo" : "Inactivo",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{initial ? "Editar tarifa" : "Nueva tarifa"}</DialogTitle>
          <DialogDescription>
            {initial
              ? "Actualiza los datos de la tarifa."
              : "Define el precio de un tipo de habitación para una temporada."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Tipo de habitación
            </Label>
            <Select value={form.tipo} onValueChange={(v) => update("tipo", v)}>
              <SelectTrigger className="w-full"><SelectValue placeholder="Selecciona..." /></SelectTrigger>
              <SelectContent>
                {tiposOptions.map((t) => (
                  <SelectItem key={t.id} value={t.nombre}>{t.nombre}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Temporada
            </Label>
            <Select value={form.temporada} onValueChange={(v) => update("temporada", v)}>
              <SelectTrigger className="w-full"><SelectValue placeholder="Selecciona..." /></SelectTrigger>
              <SelectContent>
                {tempsOptions.map((t) => (
                  <SelectItem key={t.id} value={t.nombre}>{t.nombre}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Precio / noche
            </Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono-tok text-sm font-semibold text-slate-400">
                S/
              </span>
              <NumberInput
                min={0} step="0.01" decimal value={form.precio}
                onChange={(v) => update("precio", v || 0)}
                className="pl-9 font-mono-tok"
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
                {sucursalesOptions.map((s) => (
                  <SelectItem key={s} value={s}>{s === "Todas" ? "Todas las sucursales" : s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3 sm:col-span-2">
            <div>
              <p className="text-sm font-semibold text-ink-900">Estado</p>
              <p className="text-xs text-slate-500">Tarifa activa / inactiva</p>
            </div>
            <Switch checked={form.estado} onCheckedChange={(v) => update("estado", v)} />
          </div>
        </div>

        <DialogFooter>
          <HpButton variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</HpButton>
          <HpButton variant="primary" icon={Check} onClick={submit}>
            {initial ? "Guardar cambios" : "Crear tarifa"}
          </HpButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/* Filter chips                                                        */
/* ------------------------------------------------------------------ */

function EstadoChips({
  value, onChange,
}: { value: EstadoFilter; onChange: (v: EstadoFilter) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {ESTADO_FILTERS.map((e) => (
        <button
          key={e}
          onClick={() => onChange(e)}
          className={cn(
            "h-9 rounded-full border px-4 text-sm font-medium transition-colors",
            value === e
              ? "border-flame-600 bg-flame-600 text-white shadow-sm"
              : "border-slate-300 bg-white text-slate-600 hover:border-slate-400 hover:bg-slate-50"
          )}
        >
          {e}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Main view                                                           */
/* ------------------------------------------------------------------ */

export function TarifasView() {
  const { branchIndex, user } = useNav();
  const qc = useQueryClient();
  const [sucursal, setSucursal] = React.useState("Todas");
  const [tipoFilter, setTipoFilter] = React.useState("Todos");
  const [tempFilter, setTempFilter] = React.useState("Todas");
  const [estadoFilter, setEstadoFilter] = React.useState<EstadoFilter>("Todos");
  const [formOpen, setFormOpen] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<TarifaDTO | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<TarifaDTO | null>(null);

  const { data: tarifas = [] } = useQuery({ queryKey: ["tarifas"], queryFn: getTarifas });
  const { data: tiposHab = [] } = useQuery({ queryKey: ["tipos-habitacion"], queryFn: getTiposHabitacion });
  const { data: temps = [] } = useQuery({ queryKey: ["temporadas"], queryFn: getTemporadas });
  const { data: rawSucursales = [] } = useQuery({ queryKey: ["sucursales"], queryFn: getSucursales });

  const misSucursales = React.useMemo(
    () => user?.empresaId ? rawSucursales.filter((s) => s.empresaId === user.empresaId) : rawSucursales,
    [rawSucursales, user?.empresaId]
  );

  const TIPOS_OPTS = ["Todos", ...tiposHab.map((t) => t.nombre)];
  const TEMP_OPTS = ["Todas", ...temps.map((t) => t.nombre)];
  const SUCURSALES_OPTS = ["Todas", ...misSucursales.map((s) => s.nombre)];

  const createMutation = useMutation({
    mutationFn: createTarifa,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["tarifas"] }); toast.success("Tarifa creada"); },
    onError: () => toast.error("Error al crear tarifa"),
  });

  const editMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<TarifaDTO> }) => updateTarifa(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["tarifas"] }); toast.success("Tarifa actualizada"); },
    onError: () => toast.error("Error al actualizar tarifa"),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTarifa,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["tarifas"] }); toast.success("Tarifa eliminada"); },
    onError: () => toast.error("Error al eliminar tarifa"),
  });

  const filtered = React.useMemo(() => {
    return tarifas.filter((t) => {
      if (sucursal !== "Todas" && t.sucursal !== sucursal && t.sucursal !== "Todas") return false;
      if (tipoFilter !== "Todos" && t.tipo !== tipoFilter) return false;
      if (tempFilter !== "Todas" && t.temporada !== tempFilter) return false;
      if (estadoFilter !== "Todos" && t.estado !== estadoFilter) return false;
      return true;
    });
  }, [tarifas, sucursal, tipoFilter, tempFilter, estadoFilter]);

  const activas = tarifas.filter((t) => t.estado === "Activo").length;
  const inactivas = tarifas.length - activas;

  const handleCreate = (data: Omit<TarifaDTO, "id">) => {
    createMutation.mutate(data);
    setFormOpen(false);
  };

  const handleEdit = (data: Omit<TarifaDTO, "id">) => {
    if (!editTarget) return;
    editMutation.mutate({ id: editTarget.id, data });
    setFormOpen(false);
    setEditTarget(null);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id);
    setDeleteTarget(null);
  };

  const columns: Column<TarifaDTO>[] = [
    {
      key: "tipo", header: "Tipo Habitación", sortable: true,
      render: (r) => (
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-flame-50 text-flame-600">
            <Tag className="h-3.5 w-3.5" />
          </span>
          <span className="font-medium text-ink-900">{r.tipo}</span>
        </div>
      ),
    },
    { key: "temporada", header: "Temporada", sortable: true,
      render: (r) => <span className="text-slate-600">{r.temporada}</span> },
    { key: "sucursal", header: "Sucursal", sortable: true,
      render: (r) => (
        <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
          {r.sucursal}
        </span>
      ) },
    { key: "precio", header: "Precio/noche", sortable: true,
      render: (r) => (
        <span className="font-mono-tok font-semibold text-flame-600">{formatSol(r.precio)}</span>
      ) },
    { key: "estado", header: "Estado", sortable: true,
      render: (r) => <EstadoBadge estado={r.estado} /> },
    {
      key: "acciones", header: "Acciones",
      render: (r) => (
        <div className="flex items-center gap-1">
          <HpButton
            variant="ghost" size="icon" icon={Pencil}
            onClick={() => { setEditTarget(r); setFormOpen(true); }}
            aria-label="Editar tarifa"
          />
          <HpButton
            variant="ghost" size="icon" icon={Trash2}
            className="text-hp-error hover:bg-red-50"
            onClick={() => setDeleteTarget(r)}
            aria-label="Eliminar tarifa"
          />
        </div>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader
        title="Tarifas"
        breadcrumb={["App", "Habitaciones", "Tarifas"]}
        description={`Tarifas por tipo y temporada · Sucursal ${["Miraflores", "Cusco", "Arequipa"][branchIndex] ?? "—"}`}
        actions={
          <HpButton
            variant="primary" icon={Plus}
            onClick={() => { setEditTarget(null); setFormOpen(true); }}
          >
            Nueva Tarifa
          </HpButton>
        }
      />

      {/* Summary strip */}
      <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm">
        <span className="text-slate-500">
          <span className="font-mono-tok font-bold text-ink-900">{tarifas.length}</span> tarifas
        </span>
        <span className="text-slate-300">·</span>
        <span className="text-slate-500">
          <span className="font-mono-tok font-bold text-hp-success">{activas}</span> activas
        </span>
        <span className="text-slate-300">·</span>
        <span className="text-slate-500">
          <span className="font-mono-tok font-bold text-hp-error">{inactivas}</span> inactivas
        </span>
      </div>

      {/* Filters */}
      <div className="mb-4 grid gap-3 lg:grid-cols-[1fr_1fr_1fr_auto]">
        <Select value={sucursal} onValueChange={setSucursal}>
          <SelectTrigger className="h-10 w-full"><SelectValue /></SelectTrigger>
          <SelectContent>
            {SUCURSALES_OPTS.map((s) => (
              <SelectItem key={s} value={s}>{s === "Todas" ? "Todas las sucursales" : s}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={tipoFilter} onValueChange={setTipoFilter}>
          <SelectTrigger className="h-10 w-full"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="Todos">Todos los tipos</SelectItem>
            {tiposHab.map((t) => (
              <SelectItem key={t.id} value={t.nombre}>{t.nombre}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={tempFilter} onValueChange={setTempFilter}>
          <SelectTrigger className="h-10 w-full"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="Todas">Todas las temporadas</SelectItem>
            {temps.map((t) => (
              <SelectItem key={t.id} value={t.nombre}>{t.nombre}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <EstadoChips value={estadoFilter} onChange={setEstadoFilter} />
      </div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        <DataTable columns={columns} data={filtered} pageSize={8} />
      </motion.div>

      {/* Form dialog */}
      <TarifaFormDialog
        open={formOpen}
        onOpenChange={(o) => {
          setFormOpen(o);
          if (!o) setEditTarget(null);
        }}
        onSubmit={editTarget ? handleEdit : handleCreate}
        initial={editTarget}
        tiposOptions={tiposHab}
        tempsOptions={temps}
        sucursalesOptions={SUCURSALES_OPTS}
      />

      {/* Delete confirm */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar tarifa?</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Eliminar la tarifa de <strong>{deleteTarget?.tipo}</strong> para{" "}
              <strong>{deleteTarget?.temporada}</strong>? Esta acción no se puede deshacer.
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

export default TarifasView;
