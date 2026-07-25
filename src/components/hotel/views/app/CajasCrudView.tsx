"use client";

import * as React from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Check, Wallet } from "lucide-react";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getCajas, createCaja, updateCaja, deleteCaja } from "@/lib/hotel/api/cajas";
import type { CajaDTO } from "@/lib/hotel/types";
import { cn } from "@/lib/utils";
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
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

export default function CajasCrudView() {
  const qc = useQueryClient();

  const { data: cajas = [] } = useQuery({
    queryKey: ["cajas"],
    queryFn: getCajas,
  });

  const createMutation = useMutation({
    mutationFn: createCaja,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["cajas"] });
      setOpen(false);
      toast.success("Caja creada");
    },
    onError: () => toast.error("Ya existe una caja con ese nombre"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof updateCaja>[1] }) =>
      updateCaja(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["cajas"] });
      setOpen(false);
      toast.success("Caja actualizada");
    },
    onError: () => toast.error("Error al actualizar la caja"),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCaja,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cajas"] }),
    onError: () => toast.error("Error al eliminar la caja"),
  });

  const [open, setOpen] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<CajaDTO | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<CajaDTO | null>(null);
  const [form, setForm] = React.useState({ nombre: "", sucursal: "", tipo: "AUXILIAR" });
  const submitting = createMutation.isPending || updateMutation.isPending;

  const resetForm = () => {
    setForm({ nombre: "", sucursal: "", tipo: "AUXILIAR" });
    setEditTarget(null);
  };

  const openCreate = () => {
    resetForm();
    setOpen(true);
  };

  const openEdit = (c: CajaDTO) => {
    setEditTarget(c);
    setForm({ nombre: c.nombre, sucursal: c.sucursal, tipo: c.tipo });
    setOpen(true);
  };

  const handleSubmit = () => {
    const { nombre, sucursal, tipo } = form;
    if (!nombre.trim()) { toast.error("El nombre es obligatorio"); return; }
    if (!sucursal.trim()) { toast.error("La sucursal es obligatoria"); return; }
    if (editTarget) {
      updateMutation.mutate({ id: editTarget.id, data: { nombre: nombre.trim(), sucursal: sucursal.trim(), tipo, estado: editTarget.estado } });
    } else {
      createMutation.mutate({ nombre: nombre.trim(), sucursal: sucursal.trim(), tipo });
    }
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        toast.success(`Caja "${deleteTarget.nombre}" eliminada`);
        setDeleteTarget(null);
      },
    });
  };

  const columns: Column<CajaDTO>[] = [
    { key: "nombre", header: "Nombre", sortable: true,
      render: (r) => (
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <Wallet className="h-4 w-4" />
          </div>
          <span className="font-semibold text-ink-900">{r.nombre}</span>
        </div>
      ),
    },
    { key: "sucursal", header: "Sucursal", sortable: true,
      render: (r) => <span className="text-slate-600">{r.sucursal}</span>,
    },
    { key: "tipo", header: "Tipo",
      render: (r) => (
        <span className={cn(
          "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
          r.tipo === "PRINCIPAL"
            ? "bg-flame-100 text-flame-700"
            : "bg-slate-100 text-slate-600"
        )}>
          {r.tipo === "PRINCIPAL" ? "Principal" : "Auxiliar"}
        </span>
      ),
    },
    { key: "estado", header: "Estado",
      render: (r) => (
        <span className={cn(
          "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
          r.estado === "Activo" ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-500"
        )}>
          {r.estado}
        </span>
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
        title="Cajas"
        breadcrumb={["App", "Caja", "Cajas"]}
        description="Administra las cajas del sistema"
        actions={
          <HpButton variant="primary" icon={Plus} onClick={openCreate}>
            Nueva caja
          </HpButton>
        }
      />

      <SectionCard
        title="Cajas registradas"
        description={`${cajas.length} cajas en total`}
      >
        <DataTable columns={columns} data={cajas} />
      </SectionCard>

      <Dialog open={open} onOpenChange={(o) => { if (!o) resetForm(); setOpen(o); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editTarget ? "Editar caja" : "Nueva caja"}</DialogTitle>
            <DialogDescription>
              {editTarget ? "Actualiza los datos de la caja." : "Registra una nueva caja (Principal o Auxiliar)."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="crud-caja-nombre" className="text-xs font-semibold text-ink-800">Nombre</Label>
              <Input id="crud-caja-nombre" value={form.nombre}
                onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
                placeholder="Ej: Caja 3" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="crud-caja-sucursal" className="text-xs font-semibold text-ink-800">Sucursal</Label>
              <Input id="crud-caja-sucursal" value={form.sucursal}
                onChange={(e) => setForm((f) => ({ ...f, sucursal: e.target.value }))}
                placeholder="Ej: Principal" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="crud-caja-tipo" className="text-xs font-semibold text-ink-800">Tipo</Label>
              <Select value={form.tipo} onValueChange={(v) => setForm((f) => ({ ...f, tipo: v }))}>
                <SelectTrigger id="crud-caja-tipo">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PRINCIPAL">Principal</SelectItem>
                  <SelectItem value="AUXILIAR">Auxiliar</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <HpButton variant="ghost" onClick={() => { resetForm(); setOpen(false); }}>Cancelar</HpButton>
            <HpButton variant="primary" icon={Check} onClick={handleSubmit} loading={submitting}>
              {editTarget ? "Guardar cambios" : "Crear caja"}
            </HpButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar caja?</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Eliminar la caja <strong>{deleteTarget?.nombre}</strong>?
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
