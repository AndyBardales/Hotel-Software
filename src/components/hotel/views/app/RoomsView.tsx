"use client";

import * as React from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Check, DoorOpen, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import {
  getHabitaciones, createHabitacion,
  updateHabitacion, deleteHabitacion,
} from "@/lib/hotel/api/habitaciones";
import { getTiposHabitacion } from "@/lib/hotel/api/tipos-habitacion";
import { getCaracteristicas } from "@/lib/hotel/api/caracteristicas";
import type { HabitacionDTO } from "@/lib/hotel/types";
import { cn } from "@/lib/utils";
import {
  PageHeader, HpButton, EstadoBadge, DataTable, SearchBar,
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
import {
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
} from "@/components/ui/select";

const ESTADOS = ["DISPONIBLE", "OCUPADA", "MANTENIMIENTO", "LIMPIEZA", "RESERVADA"];

function RoomFormDialog({
  open, onOpenChange, onSubmit, initial, tiposOptions, caractOptions,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onSubmit: (data: Omit<HabitacionDTO, "id">) => void;
  initial?: HabitacionDTO | null;
  tiposOptions: { id: string; nombre: string }[];
  caractOptions: { id: string; nombre: string; estado: string }[];
}) {
  const [numero, setNumero] = React.useState("");
  const [piso, setPiso] = React.useState(1);
  const [tipoId, setTipoId] = React.useState("");
  const [estado, setEstado] = React.useState("DISPONIBLE");
  const [caractSeleccionadas, setCaractSeleccionadas] = React.useState<string[]>([]);

  React.useEffect(() => {
    if (open) {
      if (initial) {
        setNumero(initial.numero);
        setPiso(initial.piso);
        setTipoId(initial.tipoId);
        setEstado(initial.estado);
        setCaractSeleccionadas([...initial.caracteristicas]);
      } else {
        setNumero("");
        setPiso(1);
        setTipoId("");
        setEstado("DISPONIBLE");
        setCaractSeleccionadas([]);
      }
    }
  }, [open, initial]);

  const toggleCaract = (nombre: string) =>
    setCaractSeleccionadas((prev) =>
      prev.includes(nombre) ? prev.filter((c) => c !== nombre) : [...prev, nombre],
    );

  const submit = () => {
    if (!numero.trim()) { toast.error("El número de habitación es obligatorio"); return; }
    if (!tipoId) { toast.error("Selecciona un tipo de habitación"); return; }
    onSubmit({ numero: numero.trim(), piso, tipoId, estado, caracteristicas: caractSeleccionadas });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto scrollbar-thin sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{initial ? "Editar habitación" : "Nueva habitación"}</DialogTitle>
          <DialogDescription>
            {initial ? "Actualiza los datos de la habitación." : "Registra una nueva habitación en el hotel."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Número
            </Label>
            <Input
              value={numero}
              onChange={(e) => setNumero(e.target.value)}
              placeholder="Ej. 101, 202A"
            />
          </div>

          <div>
            <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Piso
            </Label>
            <NumberInput
              min={1} value={piso}
              onChange={(v) => setPiso(Math.max(1, v || 1))}
            />
          </div>

          <div className="sm:col-span-2">
            <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Tipo de habitación
            </Label>
            <Select value={tipoId} onValueChange={setTipoId}>
              <SelectTrigger className="w-full"><SelectValue placeholder="Selecciona un tipo..." /></SelectTrigger>
              <SelectContent>
                {tiposOptions.map((t) => (
                  <SelectItem key={t.id} value={t.id}>{t.nombre}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="sm:col-span-2">
            <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Estado
            </Label>
            <Select value={estado} onValueChange={setEstado}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                {ESTADOS.map((e) => (
                  <SelectItem key={e} value={e}>{e}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="sm:col-span-2">
            <Label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Características ({caractSeleccionadas.length} seleccionadas)
            </Label>
            <div className="flex flex-wrap gap-2">
              {caractOptions.filter((c) => c.estado === "Activo").map((c) => {
                const active = caractSeleccionadas.includes(c.nombre);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleCaract(c.nombre)}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all",
                      active
                        ? "border-flame-600 bg-flame-600 text-white shadow-sm"
                        : "border-slate-300 bg-white text-slate-600 hover:border-slate-400 hover:bg-slate-50",
                    )}
                  >
                    {active && <Check className="h-3 w-3" strokeWidth={3} />}
                    {c.nombre}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <DialogFooter>
          <HpButton variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</HpButton>
          <HpButton variant="primary" icon={Check} onClick={submit}>
            {initial ? "Guardar cambios" : "Crear habitación"}
          </HpButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function RoomsView() {
  const qc = useQueryClient();
  const [search, setSearch] = React.useState("");
  const [formOpen, setFormOpen] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<HabitacionDTO | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<HabitacionDTO | null>(null);

  const { data: items = [] } = useQuery({
    queryKey: ["habitaciones"],
    queryFn: getHabitaciones,
  });

  const { data: tiposHab = [] } = useQuery({
    queryKey: ["tipos-habitacion"],
    queryFn: getTiposHabitacion,
  });

  const { data: caracteristicasData = [] } = useQuery({
    queryKey: ["caracteristicas"],
    queryFn: getCaracteristicas,
  });

  const createMutation = useMutation({
    mutationFn: createHabitacion,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["habitaciones"] }); toast.success("Habitación creada"); },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Error al crear habitación"),
  });

  const editMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<HabitacionDTO> }) => updateHabitacion(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["habitaciones"] }); toast.success("Habitación actualizada"); },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Error al actualizar habitación"),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteHabitacion,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["habitaciones"] }); toast.success("Habitación eliminada"); },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Error al eliminar habitación"),
  });

  const tipoMap = React.useMemo(() => {
    const m = new Map<string, string>();
    tiposHab.forEach((t) => m.set(t.id, t.nombre));
    return m;
  }, [tiposHab]);

  const filtered = React.useMemo(() => {
    const q = search.toLowerCase();
    if (!q) return items;
    return items.filter((r) =>
      r.numero.toLowerCase().includes(q) ||
      r.piso.toString().includes(q) ||
      (tipoMap.get(r.tipoId) ?? "").toLowerCase().includes(q)
    );
  }, [items, search, tipoMap]);

  const handleSubmitForm = (data: Omit<HabitacionDTO, "id">) => {
    if (editTarget) {
      editMutation.mutate({ id: editTarget.id, data });
    } else {
      createMutation.mutate(data);
    }
    setFormOpen(false);
    setEditTarget(null);
  };

  const columns: Column<HabitacionDTO>[] = [
    {
      key: "numero", header: "Habitación", sortable: true,
      render: (r) => (
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-flame-50 text-flame-600">
            <DoorOpen className="h-4 w-4" />
          </span>
          <span className="font-medium text-ink-900">{r.numero}</span>
        </div>
      ),
    },
    {
      key: "piso", header: "Piso", sortable: true,
      render: (r) => <span className="text-slate-600">{r.piso}</span>,
    },
    {
      key: "tipoId", header: "Tipo", sortable: true,
      render: (r) => (
        <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
          {tipoMap.get(r.tipoId) ?? "—"}
        </span>
      ),
    },
    {
      key: "caracteristicas", header: "Características",
      render: (r) => (
        <div className="flex flex-wrap gap-1">
          {r.caracteristicas.slice(0, 4).map((c, i) => (
            <span key={i} className="inline-flex items-center rounded-md bg-flame-50 px-2 py-0.5 text-[11px] font-medium text-flame-600">
              <Sparkles className="mr-1 h-3 w-3" />
              {c}
            </span>
          ))}
          {r.caracteristicas.length > 4 && (
            <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
              +{r.caracteristicas.length - 4}
            </span>
          )}
        </div>
      ),
    },
    {
      key: "estado", header: "Estado", sortable: true,
      render: (r) => <EstadoBadge estado={r.estado} />,
    },
    {
      key: "acciones", header: "Acciones",
      render: (r) => (
        <div className="flex items-center gap-1">
          <HpButton
            variant="ghost" size="icon" icon={Pencil}
            onClick={() => { setEditTarget(r); setFormOpen(true); }}
            aria-label="Editar habitación"
          />
          <HpButton
            variant="ghost" size="icon" icon={Trash2}
            className="text-hp-error hover:bg-red-50"
            onClick={() => setDeleteTarget(r)}
            aria-label="Eliminar habitación"
          />
        </div>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader
        title="Habitaciones"
        breadcrumb={["App", "Alojamiento", "Habitaciones"]}
        description="Gestiona las habitaciones del hotel"
        actions={
          <HpButton variant="primary" icon={Plus} onClick={() => { setEditTarget(null); setFormOpen(true); }}>
            Nueva Habitación
          </HpButton>
        }
      />

      <div className="mb-4">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Buscar habitación..."
          className="sm:max-w-sm"
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        <DataTable columns={columns} data={filtered} pageSize={10} />
      </motion.div>

      <RoomFormDialog
        open={formOpen}
        onOpenChange={(o) => {
          setFormOpen(o);
          if (!o) setEditTarget(null);
        }}
        onSubmit={handleSubmitForm}
        initial={editTarget}
        tiposOptions={tiposHab}
        caractOptions={caracteristicasData}
      />

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar habitación?</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Eliminar la habitación <strong>{deleteTarget?.numero}</strong>? Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-hp-error text-white hover:bg-red-700"
              onClick={() => {
                if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
                setDeleteTarget(null);
              }}
            >
              Sí, eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default RoomsView;
