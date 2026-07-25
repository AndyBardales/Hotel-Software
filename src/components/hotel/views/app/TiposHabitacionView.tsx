"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  Plus, Pencil, Trash2, Users, BedDouble, Bath, Check, X, ImageIcon,
} from "lucide-react";
import { motion } from "framer-motion";

import { cn } from "@/lib/utils";
import { useNav } from "@/lib/hotel/store";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getTiposHabitacion, createTipoHabitacion, updateTipoHabitacion, deleteTipoHabitacion } from "@/lib/hotel/api/tipos-habitacion";
import { getSucursales } from "@/lib/hotel/api/sucursales";
import {
  PageHeader, HpButton, EstadoBadge, SearchBar, EmptyState,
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
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
} from "@/components/ui/select";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

interface TipoHabitacion {
  id: string;
  nombre: string;
  descripcion: string;
  capacidadAdultos: number;
  capacidadMenores: number;
  numCamas: number;
  banoPrivado: boolean;
  precioBase: number;
  estado: "Activo" | "Inactivo";
  imagen: string | null;
}

type EstadoFilter = "Todos" | "Activo" | "Inactivo";

const ESTADO_FILTERS: EstadoFilter[] = ["Todos", "Activo", "Inactivo"];

const formatSol = (n: number) =>
  `S/ ${n.toLocaleString("es-PE", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

/* ------------------------------------------------------------------ */
/* New / Edit dialog                                                   */
/* ------------------------------------------------------------------ */

interface FormState {
  nombre: string;
  descripcion: string;
  capacidadAdultos: number;
  capacidadMenores: number;
  numCamas: number;
  banoPrivado: boolean;
  precioBase: number;
  estado: boolean;
}

const emptyForm: FormState = {
  nombre: "",
  descripcion: "",
  capacidadAdultos: 2,
  capacidadMenores: 0,
  numCamas: 1,
  banoPrivado: true,
  precioBase: 0,
  estado: true,
};

function TipoFormDialog({
  open, onOpenChange, onSubmit, initial,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onSubmit: (data: Omit<TipoHabitacion, "id" | "imagen">) => void;
  initial?: TipoHabitacion | null;
}) {
  const [form, setForm] = React.useState<FormState>(emptyForm);

  React.useEffect(() => {
    if (open) {
      if (initial) {
        setForm({
          nombre: initial.nombre,
          descripcion: initial.descripcion,
          capacidadAdultos: initial.capacidadAdultos,
          capacidadMenores: initial.capacidadMenores,
          numCamas: initial.numCamas,
          banoPrivado: initial.banoPrivado,
          precioBase: initial.precioBase,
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
    if (!form.nombre.trim()) {
      toast.error("El nombre del tipo es obligatorio");
      return;
    }
    if (form.precioBase <= 0) {
      toast.error("El precio base debe ser mayor a 0");
      return;
    }
    onSubmit({
      nombre: form.nombre.trim(),
      descripcion: form.descripcion.trim(),
      capacidadAdultos: form.capacidadAdultos,
      capacidadMenores: form.capacidadMenores,
      numCamas: form.numCamas,
      banoPrivado: form.banoPrivado,
      precioBase: form.precioBase,
      estado: form.estado ? "Activo" : "Inactivo",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto scrollbar-thin sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{initial ? "Editar tipo de habitación" : "Nuevo tipo de habitación"}</DialogTitle>
          <DialogDescription>
            {initial
              ? "Actualiza la información del tipo de habitación."
              : "Define un nuevo tipo de habitación disponible en el hotel."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Nombre
            </Label>
            <Input
              value={form.nombre}
              onChange={(e) => update("nombre", e.target.value)}
              placeholder="Ej. Suite Presidencial"
            />
          </div>

          <div className="sm:col-span-2">
            <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Descripción
            </Label>
            <Textarea
              value={form.descripcion}
              onChange={(e) => update("descripcion", e.target.value)}
              placeholder="Describe las características principales..."
              rows={3}
            />
          </div>

          <div>
            <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Adultos
            </Label>
            <NumberInput
              min={1} value={form.capacidadAdultos}
              onChange={(v) => update("capacidadAdultos", Math.max(1, v || 0))}
              className="font-mono-tok"
            />
          </div>
          <div>
            <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Menores
            </Label>
            <NumberInput
              min={0} value={form.capacidadMenores}
              onChange={(v) => update("capacidadMenores", Math.max(0, v || 0))}
              className="font-mono-tok"
            />
          </div>

          <div>
            <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              N° de camas
            </Label>
            <NumberInput
              min={1} value={form.numCamas}
              onChange={(v) => update("numCamas", Math.max(1, v || 0))}
              className="font-mono-tok"
            />
          </div>
          <div>
            <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Precio base / noche
            </Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono-tok text-sm font-semibold text-slate-400">
                S/
              </span>
              <NumberInput
                min={0} step="0.01" decimal value={form.precioBase}
                onChange={(v) => update("precioBase", v || 0)}
                className="pl-9 font-mono-tok"
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-ink-900">Baño privado</p>
              <p className="text-xs text-slate-500">¿La habitación incluye baño?</p>
            </div>
            <Switch checked={form.banoPrivado} onCheckedChange={(v) => update("banoPrivado", v)} />
          </div>

          <div className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-ink-900">Estado</p>
              <p className="text-xs text-slate-500">Activo / Inactivo</p>
            </div>
            <Switch checked={form.estado} onCheckedChange={(v) => update("estado", v)} />
          </div>

        </div>

        <DialogFooter>
          <HpButton variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</HpButton>
          <HpButton variant="primary" icon={Check} onClick={submit}>
            {initial ? "Guardar cambios" : "Crear tipo"}
          </HpButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/* Tipo card                                                           */
/* ------------------------------------------------------------------ */

function TipoCard({
  tipo, index, onEdit, onDelete,
}: {
  tipo: TipoHabitacion;
  index: number;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-200/60"
    >
      {/* Image */}
      <div className="relative h-44 overflow-hidden bg-slate-100">
        <img
          src={tipo.imagen}
          alt={tipo.nombre}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
        {/* Top-left chips */}
        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
            <BedDouble className="h-3.5 w-3.5" /> {tipo.numCamas}
          </span>
          {tipo.banoPrivado && (
            <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
              <Bath className="h-3.5 w-3.5" />
            </span>
          )}
        </div>
        {/* Top-right badge */}
        <div className="absolute right-3 top-3">
          <EstadoBadge estado={tipo.estado} />
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg font-bold tracking-tight text-ink-900">
          {tipo.nombre}
        </h3>
        <p className="mt-1 line-clamp-2 text-sm text-slate-500">
          {tipo.descripcion}
        </p>

        {/* Capacity */}
        <div className="mt-3 flex items-center gap-1.5 text-sm text-slate-600">
          <Users className="h-4 w-4 text-flame-600" />
          <span>
            <span className="font-semibold text-ink-900">{tipo.capacidadAdultos}</span> adultos
            <span className="mx-1.5 text-slate-300">·</span>
            <span className="font-semibold text-ink-900">{tipo.capacidadMenores}</span> menores
          </span>
        </div>

        {/* Beds + bath row */}
        <div className="mt-2 flex items-center gap-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <BedDouble className="h-3.5 w-3.5" /> {tipo.numCamas} cama(s)
          </span>
          {tipo.banoPrivado ? (
            <span className="inline-flex items-center gap-1 text-emerald-600">
              <Bath className="h-3.5 w-3.5" /> Baño privado
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-slate-400">
              <Bath className="h-3.5 w-3.5" /> Baño compartido
            </span>
          )}
        </div>

        {/* Price */}
        <div className="mt-4 flex items-baseline gap-1.5">
          <span className="font-mono-tok text-2xl font-bold text-flame-600">
            {formatSol(tipo.precioBase)}
          </span>
          <span className="text-xs font-medium text-slate-500">/ noche</span>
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
            aria-label={`Eliminar ${tipo.nombre}`}
          />
        </div>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Main view                                                           */
/* ------------------------------------------------------------------ */

export function TiposHabitacionView() {
  const { branchIndex } = useNav();
  const queryClient = useQueryClient();

  const { data: tiposRaw = [], isLoading } = useQuery({
    queryKey: ["tiposHabitacion"],
    queryFn: getTiposHabitacion,
  });

  const { data: sucursales = [] } = useQuery({
    queryKey: ["sucursales"],
    queryFn: getSucursales,
  });

  const tipos: TipoHabitacion[] = tiposRaw.map((t) => ({
    ...t,
    estado: t.estado as "Activo" | "Inactivo",
    imagen: t.imagen ?? "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&q=80",
    descripcion: t.descripcion ?? "",
  }));

  const createMutation = useMutation({
    mutationFn: (data: Omit<TipoHabitacion, "id" | "imagen">) =>
      createTipoHabitacion({ ...data, imagen: null }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tiposHabitacion"] }),
    onError: (err) => toast.error(err instanceof Error ? err.message : "Error al crear"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...data }: { id: string } & Partial<TipoHabitacion>) =>
      updateTipoHabitacion(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tiposHabitacion"] }),
    onError: (err) => toast.error(err instanceof Error ? err.message : "Error al actualizar"),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTipoHabitacion,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["tiposHabitacion"] }),
    onError: (err) => toast.error(err instanceof Error ? err.message : "Error al eliminar"),
  });

  const [search, setSearch] = React.useState("");
  const [sucursal, setSucursal] = React.useState("Todas");
  const [estadoFilter, setEstadoFilter] = React.useState<EstadoFilter>("Todos");
  const [formOpen, setFormOpen] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<TipoHabitacion | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<TipoHabitacion | null>(null);

  const filtered = React.useMemo(() => {
    const q = search.toLowerCase();
    return tipos.filter((t) => {
      if (q && !t.nombre.toLowerCase().includes(q)) return false;
      if (estadoFilter !== "Todos" && t.estado !== estadoFilter) return false;
      return true;
    });
  }, [tipos, search, estadoFilter]);

  const handleCreate = (data: Omit<TipoHabitacion, "id" | "imagen">) => {
    createMutation.mutate(data, {
      onSuccess: () => {
        setFormOpen(false);
        toast.success(`Tipo "${data.nombre}" creado correctamente`);
      },
    });
  };

  const handleEdit = (data: Omit<TipoHabitacion, "id" | "imagen">) => {
    if (!editTarget) return;
    updateMutation.mutate(
      { id: editTarget.id, ...data },
      {
        onSuccess: () => {
          setFormOpen(false);
          setEditTarget(null);
          toast.success(`Tipo "${data.nombre}" actualizado`);
        },
      }
    );
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        toast.success(`Tipo "${deleteTarget.nombre}" eliminado`);
        setDeleteTarget(null);
      },
    });
  };

  const openEdit = (t: TipoHabitacion) => {
    setEditTarget(t);
    setFormOpen(true);
  };

  const openNew = () => {
    setEditTarget(null);
    setFormOpen(true);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader
        title="Tipos de Habitación"
        breadcrumb={["App", "Habitaciones", "Tipos"]}
        description={`Gestiona los tipos de habitación disponibles · Sucursal ${sucursales[branchIndex]?.ciudad ?? "—"}`}
        actions={
          <HpButton variant="primary" icon={Plus} onClick={openNew}>
            Nuevo Tipo
          </HpButton>
        }
      />

      {/* Filters */}
      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Buscar por nombre..."
            className="sm:max-w-xs"
          />
          <Select value={sucursal} onValueChange={setSucursal}>
            <SelectTrigger className="h-10 w-full sm:w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Todas">Todas las sucursales</SelectItem>
              {sucursales.map((b) => (
                <SelectItem key={b.id} value={b.id}>{b.nombre}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-wrap gap-2">
          {ESTADO_FILTERS.map((e) => (
            <button
              key={e}
              onClick={() => setEstadoFilter(e)}
              className={cn(
                "h-9 rounded-full border px-4 text-sm font-medium transition-colors",
                estadoFilter === e
                  ? "border-flame-600 bg-flame-600 text-white shadow-sm"
                  : "border-slate-300 bg-white text-slate-600 hover:border-slate-400 hover:bg-slate-50"
              )}
            >
              {e}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={ImageIcon}
          title="No hay tipos de habitación"
          description="No se encontraron tipos que coincidan con los filtros. Crea un nuevo tipo para empezar."
          action={
            <HpButton variant="primary" icon={Plus} onClick={openNew}>
              Nuevo Tipo
            </HpButton>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((t, i) => (
            <TipoCard
              key={t.id}
              tipo={t}
              index={i}
              onEdit={() => openEdit(t)}
              onDelete={() => setDeleteTarget(t)}
            />
          ))}
        </div>
      )}

      {/* Form dialog */}
      <TipoFormDialog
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
            <AlertDialogTitle>¿Eliminar tipo?</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Eliminar tipo <strong>{deleteTarget?.nombre}</strong>? Esta acción no se puede deshacer.
              Las habitaciones asociadas podrían quedar sin tipo asignado.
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

export default TiposHabitacionView;
