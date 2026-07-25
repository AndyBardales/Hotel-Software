"use client";

import * as React from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Check, Tag } from "lucide-react";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getCategorias, createCategoria, updateCategoria, deleteCategoria } from "@/lib/hotel/api/categorias";
import { getProductos } from "@/lib/hotel/api/productos";
import type { CategoriaDTO } from "@/lib/hotel/types";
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

export default function CategoriasCrudView() {
  const qc = useQueryClient();

  const { data: categorias = [] } = useQuery({
    queryKey: ["categorias"],
    queryFn: getCategorias,
  });

  const { data: prods = [] } = useQuery({
    queryKey: ["productos"],
    queryFn: getProductos,
  });

  const createMutation = useMutation({
    mutationFn: createCategoria,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["categorias"] }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, nombre }: { id: string; nombre: string }) =>
      updateCategoria(id, { nombre }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["categorias"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCategoria,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["categorias"] }),
  });

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<CategoriaDTO | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<CategoriaDTO | null>(null);
  const [nombreInput, setNombreInput] = React.useState("");

  const cats = categorias.map((c) => ({
    ...c,
    count: prods.filter((p) => p.categoriaId === c.id).length,
  }));

  const openCreate = () => {
    setEditTarget(null);
    setNombreInput("");
    setDialogOpen(true);
  };

  const openEdit = (c: CategoriaDTO) => {
    setEditTarget(c);
    setNombreInput(c.nombre);
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    const name = nombreInput.trim();
    if (!name) { toast.error("El nombre es obligatorio"); return; }
    if (editTarget) {
      updateMutation.mutate(
        { id: editTarget.id, nombre: name },
        { onSuccess: () => { setDialogOpen(false); toast.success("Categoría actualizada"); } }
      );
    } else {
      createMutation.mutate(
        { nombre: name },
        { onSuccess: () => { setDialogOpen(false); toast.success("Categoría creada"); } }
      );
    }
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        toast.success(`Categoría "${deleteTarget.nombre}" eliminada`);
        setDeleteTarget(null);
      },
    });
  };

  const columns: Column<{ id: string; nombre: string; count: number }>[] = [
    { key: "nombre", header: "Categoría", sortable: true,
      render: (r) => (
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
            <Tag className="h-4 w-4" />
          </div>
          <span className="font-semibold text-ink-900">{r.nombre}</span>
        </div>
      ),
    },
    { key: "count", header: "Nº productos", sortable: true,
      render: (r) => <Badge variant="secondary" className="bg-slate-100">{r.count}</Badge> },
    { key: "acciones", header: "Acciones",
      render: (r) => (
        <div className="flex items-center gap-1">
          <HpButton variant="ghost" size="icon" icon={Pencil}
            onClick={() => openEdit({ id: r.id, nombre: r.nombre })} aria-label="Editar" />
          <HpButton variant="ghost" size="icon" icon={Trash2}
            className="text-hp-error hover:bg-red-50"
            onClick={() => setDeleteTarget({ id: r.id, nombre: r.nombre })} aria-label="Eliminar" />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categorías"
        breadcrumb={["App", "Inventario", "Categorías"]}
        description="Categorías para clasificar productos"
        actions={
          <HpButton variant="primary" icon={Plus} onClick={openCreate}>
            Nueva categoría
          </HpButton>
        }
      />

      <SectionCard
        title="Categorías de productos"
        description={`${cats.length} categorías registradas`}
      >
        <DataTable columns={columns} data={cats} />
      </SectionCard>

      <Dialog open={dialogOpen} onOpenChange={(o) => { setDialogOpen(o); if (!o) setEditTarget(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editTarget ? "Editar categoría" : "Nueva categoría"}</DialogTitle>
            <DialogDescription>
              {editTarget ? "Actualiza el nombre de la categoría." : "Las categorías agrupan productos para reportes e inventario."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="cat-nombre" className="text-xs font-semibold text-ink-800">Nombre</Label>
              <Input id="cat-nombre" value={nombreInput}
                onChange={(e) => setNombreInput(e.target.value)}
                placeholder="Ej: Lencería" />
            </div>
          </div>
          <DialogFooter>
            <HpButton variant="ghost" onClick={() => setDialogOpen(false)}>Cancelar</HpButton>
            <HpButton variant="primary" icon={Check} onClick={handleSubmit}>
              {editTarget ? "Guardar cambios" : "Crear categoría"}
            </HpButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar categoría?</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Eliminar la categoría <strong>{deleteTarget?.nombre}</strong>?
              {deleteTarget && cats.find((c) => c.id === deleteTarget.id)?.count
                ? ` Tiene ${cats.find((c) => c.id === deleteTarget.id)?.count} producto(s) asociados.`
                : ""}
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
