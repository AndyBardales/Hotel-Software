"use client";

import * as React from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Check, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import {
  getCaracteristicas, createCaracteristica,
  updateCaracteristica, deleteCaracteristica,
} from "@/lib/hotel/api/caracteristicas";
import type { CaracteristicaDTO } from "@/lib/hotel/types";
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
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

/* ------------------------------------------------------------------ */
/* Form dialog                                                         */
/* ------------------------------------------------------------------ */

function CaractFormDialog({
  open, onOpenChange, onSubmit, initial,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onSubmit: (data: { nombre: string; estado: "Activo" | "Inactivo" }) => void;
  initial?: CaracteristicaDTO | null;
}) {
  const [nombre, setNombre] = React.useState("");
  const [estado, setEstado] = React.useState(true);

  React.useEffect(() => {
    if (open) {
      if (initial) {
        setNombre(initial.nombre);
        setEstado(initial.estado === "Activo");
      } else {
        setNombre("");
        setEstado(true);
      }
    }
  }, [open, initial]);

  const submit = () => {
    if (!nombre.trim()) {
      toast.error("El nombre es obligatorio");
      return;
    }
    onSubmit({ nombre: nombre.trim(), estado: estado ? "Activo" : "Inactivo" });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {initial ? "Editar característica" : "Nueva característica"}
          </DialogTitle>
          <DialogDescription>
            {initial
              ? "Actualiza el nombre o estado de la característica."
              : "Crea una nueva característica para los tipos de habitación."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4">
          <div>
            <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Nombre
            </Label>
            <Input
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Vista al mar, Jacuzzi, Minibar..."
              autoFocus
            />
          </div>

          <div className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-ink-900">Estado</p>
              <p className="text-xs text-slate-500">Activo / Inactivo</p>
            </div>
            <Switch checked={estado} onCheckedChange={setEstado} />
          </div>
        </div>

        <DialogFooter>
          <HpButton variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</HpButton>
          <HpButton variant="primary" icon={Check} onClick={submit}>
            {initial ? "Guardar cambios" : "Crear característica"}
          </HpButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/* Main view                                                           */
/* ------------------------------------------------------------------ */

export function CaracteristicasView() {
  const qc = useQueryClient();
  const [search, setSearch] = React.useState("");
  const [formOpen, setFormOpen] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<CaracteristicaDTO | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<CaracteristicaDTO | null>(null);

  const { data: items = [] } = useQuery({
    queryKey: ["caracteristicas"],
    queryFn: getCaracteristicas,
  });

  const createMutation = useMutation({
    mutationFn: createCaracteristica,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["caracteristicas"] }); toast.success("Característica creada"); },
    onError: () => toast.error("Error al crear característica"),
  });

  const editMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: { nombre: string; estado: "Activo" | "Inactivo" } }) =>
      updateCaracteristica(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["caracteristicas"] }); toast.success("Característica actualizada"); },
    onError: () => toast.error("Error al actualizar característica"),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCaracteristica,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["caracteristicas"] }); toast.success("Característica eliminada"); },
    onError: () => toast.error("Error al eliminar característica"),
  });

  const filtered = React.useMemo(() => {
    const q = search.toLowerCase();
    if (!q) return items;
    return items.filter((c) => c.nombre.toLowerCase().includes(q));
  }, [items, search]);

  const handleSubmitForm = (data: { nombre: string; estado: "Activo" | "Inactivo" }) => {
    if (editTarget) {
      editMutation.mutate({ id: editTarget.id, data });
    } else {
      createMutation.mutate(data);
    }
    setFormOpen(false);
    setEditTarget(null);
  };

  const columns: Column<CaracteristicaDTO>[] = [
    {
      key: "nombre", header: "Nombre", sortable: true,
      render: (r) => (
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-flame-50 text-flame-600">
            <Sparkles className="h-4 w-4" />
          </span>
          <span className="font-medium text-ink-900">{r.nombre}</span>
        </div>
      ),
    },
    { key: "estado", header: "Estado", sortable: true,
      render: (r) => <EstadoBadge estado={r.estado} /> },
    {
      key: "acciones", header: "Acciones",
      render: (r) => (
        <div className="flex items-center gap-1">
          <HpButton
            variant="ghost" size="icon" icon={Pencil}
            onClick={() => { setEditTarget(r); setFormOpen(true); }}
            aria-label="Editar característica"
          />
          <HpButton
            variant="ghost" size="icon" icon={Trash2}
            className="text-hp-error hover:bg-red-50"
            onClick={() => setDeleteTarget(r)}
            aria-label="Eliminar característica"
          />
        </div>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader
        title="Características de Habitación"
        breadcrumb={["App", "Habitaciones", "Características"]}
        description="Define las características que pueden asignarse a los tipos de habitación"
        actions={
          <HpButton variant="primary" icon={Plus} onClick={() => { setEditTarget(null); setFormOpen(true); }}>
            Nueva Característica
          </HpButton>
        }
      />

      <div className="mb-4">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Buscar característica..."
          className="sm:max-w-sm"
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        <DataTable columns={columns} data={filtered} pageSize={10} />
      </motion.div>

      <CaractFormDialog
        open={formOpen}
        onOpenChange={(o) => {
          setFormOpen(o);
          if (!o) setEditTarget(null);
        }}
        onSubmit={handleSubmitForm}
        initial={editTarget}
      />

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar característica?</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Eliminar la característica <strong>{deleteTarget?.nombre}</strong>? Esta acción no se puede deshacer.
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

export default CaracteristicasView;
