"use client";

import * as React from "react";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Check, Building2 } from "lucide-react";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getProveedores, createProveedor, updateProveedor, deleteProveedor } from "@/lib/hotel/api/proveedores";
import type { ProveedorDTO } from "@/lib/hotel/types";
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

export default function ProveedoresCrudView() {
  const qc = useQueryClient();

  const { data: proveedores = [] } = useQuery({
    queryKey: ["proveedores"],
    queryFn: getProveedores,
  });

  const createMutation = useMutation({
    mutationFn: createProveedor,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["proveedores"] });
      setOpen(false);
      toast.success("Proveedor creado");
    },
    onError: () => toast.error("Ya existe un proveedor con ese RUC"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof updateProveedor>[1] }) =>
      updateProveedor(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["proveedores"] });
      setOpen(false);
      toast.success("Proveedor actualizado");
    },
    onError: () => toast.error("Error al actualizar proveedor"),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteProveedor,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["proveedores"] }),
    onError: () => toast.error("Error al eliminar proveedor"),
  });

  const [open, setOpen] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<ProveedorDTO | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<ProveedorDTO | null>(null);
  const [form, setForm] = React.useState({
    ruc: "", razonSocial: "", nombreComercial: "",
    contacto: "", telefono: "", email: "", direccion: "", estado: "Activo",
  });
  const submitting = createMutation.isPending || updateMutation.isPending;

  const resetForm = () => {
    setForm({ ruc: "", razonSocial: "", nombreComercial: "", contacto: "", telefono: "", email: "", direccion: "", estado: "Activo" });
    setEditTarget(null);
  };

  const openCreate = () => { resetForm(); setOpen(true); };

  const openEdit = (p: ProveedorDTO) => {
    setEditTarget(p);
    setForm({
      ruc: p.ruc, razonSocial: p.razonSocial, nombreComercial: p.nombreComercial ?? "",
      contacto: p.contacto ?? "", telefono: p.telefono ?? "", email: p.email ?? "",
      direccion: p.direccion ?? "", estado: p.estado,
    });
    setOpen(true);
  };

  const handleSubmit = () => {
    if (!form.ruc.trim()) { toast.error("El RUC es obligatorio"); return; }
    if (!/^\d{11}$/.test(form.ruc.trim())) { toast.error("El RUC debe tener 11 dígitos"); return; }
    if (!form.razonSocial.trim()) { toast.error("La razón social es obligatoria"); return; }
    const payload = {
      ruc: form.ruc.trim(),
      razonSocial: form.razonSocial.trim(),
      nombreComercial: form.nombreComercial.trim() || null,
      contacto: form.contacto.trim() || null,
      telefono: form.telefono.trim() || null,
      email: form.email.trim() || null,
      direccion: form.direccion.trim() || null,
      estado: form.estado,
    };
    if (editTarget) {
      updateMutation.mutate({ id: editTarget.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        toast.success(`Proveedor "${deleteTarget.razonSocial}" eliminado`);
        setDeleteTarget(null);
      },
    });
  };

  const columns: Column<ProveedorDTO>[] = [
    { key: "razonSocial", header: "Razón Social", sortable: true,
      render: (r) => (
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-flame-50 text-flame-600">
            <Building2 className="h-4 w-4" />
          </div>
          <div>
            <p className="font-semibold text-ink-900">{r.razonSocial}</p>
            {r.nombreComercial && <p className="text-xs text-slate-400">{r.nombreComercial}</p>}
          </div>
        </div>
      ),
    },
    { key: "ruc", header: "RUC",
      render: (r) => <span className="font-mono-tok text-sm text-slate-600">{r.ruc}</span>,
    },
    { key: "contacto", header: "Contacto",
      render: (r) => (
        <div>
          {r.contacto && <p className="text-sm text-ink-900">{r.contacto}</p>}
          {r.telefono && <p className="text-xs text-slate-400">{r.telefono}</p>}
        </div>
      ),
    },
    { key: "email", header: "Email",
      render: (r) => r.email ? <span className="text-sm text-slate-600">{r.email}</span> : <span className="text-xs text-slate-300">—</span>,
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
        title="Proveedores"
        breadcrumb={["App", "Compras", "Proveedores"]}
        description="Administra los proveedores del hotel"
        actions={
          <HpButton variant="primary" icon={Plus} onClick={openCreate}>
            Nuevo proveedor
          </HpButton>
        }
      />

      <SectionCard
        title="Proveedores registrados"
        description={`${proveedores.length} proveedores`}
      >
        <DataTable columns={columns} data={proveedores} />
      </SectionCard>

      <Dialog open={open} onOpenChange={(o) => { if (!o) resetForm(); setOpen(o); }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editTarget ? "Editar proveedor" : "Nuevo proveedor"}</DialogTitle>
            <DialogDescription>
              {editTarget ? "Actualiza los datos del proveedor." : "Registra un nuevo proveedor."}
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5 col-span-2 sm:col-span-1">
              <Label htmlFor="prv-ruc" className="text-xs font-semibold text-ink-800">RUC <span className="text-hp-error">*</span></Label>
              <Input id="prv-ruc" value={form.ruc} maxLength={11}
                onChange={(e) => setForm((f) => ({ ...f, ruc: e.target.value.replace(/\D/g, "") }))}
                placeholder="20123456789" className="font-mono-tok" />
            </div>
            <div className="space-y-1.5 col-span-2 sm:col-span-1">
              <Label htmlFor="prv-estado" className="text-xs font-semibold text-ink-800">Estado</Label>
              <select
                id="prv-estado"
                value={form.estado}
                onChange={(e) => setForm((f) => ({ ...f, estado: e.target.value }))}
                className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                <option value="Activo">Activo</option>
                <option value="Inactivo">Inactivo</option>
              </select>
            </div>
            <div className="space-y-1.5 col-span-2">
              <Label htmlFor="prv-razon" className="text-xs font-semibold text-ink-800">Razón Social <span className="text-hp-error">*</span></Label>
              <Input id="prv-razon" value={form.razonSocial}
                onChange={(e) => setForm((f) => ({ ...f, razonSocial: e.target.value }))}
                placeholder="Distribuidora San Martín S.A.C." />
            </div>
            <div className="space-y-1.5 col-span-2">
              <Label htmlFor="prv-comercial" className="text-xs font-semibold text-ink-800">Nombre Comercial</Label>
              <Input id="prv-comercial" value={form.nombreComercial}
                onChange={(e) => setForm((f) => ({ ...f, nombreComercial: e.target.value }))}
                placeholder="San Martín" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prv-contacto" className="text-xs font-semibold text-ink-800">Contacto</Label>
              <Input id="prv-contacto" value={form.contacto}
                onChange={(e) => setForm((f) => ({ ...f, contacto: e.target.value }))}
                placeholder="Carlos López" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prv-telefono" className="text-xs font-semibold text-ink-800">Teléfono</Label>
              <Input id="prv-telefono" value={form.telefono}
                onChange={(e) => setForm((f) => ({ ...f, telefono: e.target.value }))}
                placeholder="999888111" />
            </div>
            <div className="space-y-1.5 col-span-2">
              <Label htmlFor="prv-email" className="text-xs font-semibold text-ink-800">Email</Label>
              <Input id="prv-email" type="email" value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="ventas@proveedor.pe" />
            </div>
            <div className="space-y-1.5 col-span-2">
              <Label htmlFor="prv-direccion" className="text-xs font-semibold text-ink-800">Dirección</Label>
              <Input id="prv-direccion" value={form.direccion}
                onChange={(e) => setForm((f) => ({ ...f, direccion: e.target.value }))}
                placeholder="Av. Principal 123" />
            </div>
          </div>
          <DialogFooter>
            <HpButton variant="ghost" onClick={() => { resetForm(); setOpen(false); }}>Cancelar</HpButton>
            <HpButton variant="primary" icon={Check} onClick={handleSubmit} loading={submitting}>
              {editTarget ? "Guardar cambios" : "Crear proveedor"}
            </HpButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar proveedor?</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Eliminar a <strong>{deleteTarget?.razonSocial}</strong>?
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
