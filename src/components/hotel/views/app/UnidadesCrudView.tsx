"use client";

import * as React from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Check, Ruler } from "lucide-react";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getUnidadesMedida, createUnidadMedida, updateUnidadMedida, deleteUnidadMedida } from "@/lib/hotel/api/unidades-medida";
import type { UnidadMedidaDTO } from "@/lib/hotel/types";
import {
  HpButton, PageHeader, SectionCard, DataTable,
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
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

export default function UnidadesCrudView() {
  const qc = useQueryClient();

  const { data: unidades = [] } = useQuery({
    queryKey: ["unidadesMedida"],
    queryFn: getUnidadesMedida,
  });

  const createMutation = useMutation({
    mutationFn: createUnidadMedida,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["unidadesMedida"] }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, nombre, abreviatura }: { id: string; nombre: string; abreviatura: string }) =>
      updateUnidadMedida(id, { nombre, abreviatura }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["unidadesMedida"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteUnidadMedida,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["unidadesMedida"] }),
  });

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<UnidadMedidaDTO | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<UnidadMedidaDTO | null>(null);
  const [nombreInput, setNombreInput] = React.useState("");
  const [abrevInput, setAbrevInput] = React.useState("");

  const openCreate = () => {
    setEditTarget(null);
    setNombreInput("");
    setAbrevInput("");
    setDialogOpen(true);
  };

  const openEdit = (u: UnidadMedidaDTO) => {
    setEditTarget(u);
    setNombreInput(u.nombre);
    setAbrevInput(u.abreviatura);
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    const nombre = nombreInput.trim();
    const abreviatura = abrevInput.trim();
    if (!nombre) { toast.error("El nombre es obligatorio"); return; }
    if (!abreviatura) { toast.error("La abreviatura es obligatoria"); return; }
    if (editTarget) {
      updateMutation.mutate(
        { id: editTarget.id, nombre, abreviatura },
        { onSuccess: () => { setDialogOpen(false); toast.success("Unidad actualizada"); } }
      );
    } else {
      createMutation.mutate(
        { nombre, abreviatura },
        { onSuccess: () => { setDialogOpen(false); toast.success("Unidad creada"); } }
      );
    }
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        toast.success(`Unidad "${deleteTarget.nombre}" eliminada`);
        setDeleteTarget(null);
      },
    });
  };

  const columns: Column<UnidadMedidaDTO>[] = [
    { key: "nombre", header: "Nombre", sortable: true,
      render: (r) => (
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
            <Ruler className="h-4 w-4" />
          </div>
          <span className="font-semibold text-ink-900">{r.nombre}</span>
        </div>
      ),
    },
    { key: "abreviatura", header: "Abreviatura", sortable: true,
      render: (r) => (
        <Badge variant="outline" className="border-slate-300 font-mono-tok">{r.abreviatura}</Badge>
      ),
    },
    { key: "acciones", header: "Acciones",
      render: (r) => (
        <div className="flex items-center gap-1">
          <HpButton variant="ghost" size="icon" icon={Pencil}
            onClick={() => openEdit(r)} aria-label="Editar" />
          <HpButton variant="ghost" size="icon" icon={Trash2}
            className="text-hp-error hover:bg-red-50"
            onClick={() => setDeleteTarget(r)} aria-label="Eliminar" />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Unidades de Medida"
        breadcrumb={["App", "Inventario", "Unidades"]}
        description="Gestiona las unidades de medida para productos"
        actions={
          <HpButton variant="primary" icon={Plus} onClick={openCreate}>
            Nueva unidad
          </HpButton>
        }
      />

      <SectionCard
        title="Unidades registradas"
        description={`${unidades.length} unidades de medida`}
      >
        <DataTable columns={columns} data={unidades} />
      </SectionCard>

      <Dialog open={dialogOpen} onOpenChange={(o) => { setDialogOpen(o); if (!o) setEditTarget(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editTarget ? "Editar unidad" : "Nueva unidad de medida"}</DialogTitle>
            <DialogDescription>
              {editTarget ? "Actualiza el nombre y la abreviatura." : "Registra una nueva unidad de medida para los productos."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="und-nombre" className="text-xs font-semibold text-ink-800">Nombre</Label>
              <Input id="und-nombre" value={nombreInput}
                onChange={(e) => setNombreInput(e.target.value)}
                placeholder="Ej: Kilogramo" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="und-abrev" className="text-xs font-semibold text-ink-800">Abreviatura</Label>
              <Input id="und-abrev" value={abrevInput}
                onChange={(e) => setAbrevInput(e.target.value)}
                placeholder="Ej: kg" className="font-mono-tok" />
            </div>
          </div>
          <DialogFooter>
            <HpButton variant="ghost" onClick={() => setDialogOpen(false)}>Cancelar</HpButton>
            <HpButton variant="primary" icon={Check} onClick={handleSubmit}>
              {editTarget ? "Guardar cambios" : "Crear unidad"}
            </HpButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar unidad?</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Eliminar la unidad <strong>{deleteTarget?.nombre}</strong> ({deleteTarget?.abreviatura})?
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
