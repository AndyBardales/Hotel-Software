"use client";

import * as React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { UserPlus, Pencil, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import {
  getPersonalLimpieza, createPersonalLimpieza,
  updatePersonalLimpieza, deletePersonalLimpieza,
} from "@/lib/hotel/api/personal-limpieza";
import type { PersonalLimpiezaDTO } from "@/lib/hotel/types";
import {
  PageHeader, HpButton, DataTable, EstadoBadge, SearchBar, EmptyState,
  type Column,
} from "@/components/hotel/ui";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function PersonalFormDialog({
  open,
  onOpenChange,
  edit,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  edit: PersonalLimpiezaDTO | null;
}) {
  const queryClient = useQueryClient();
  const [nombre, setNombre] = React.useState("");
  const [documento, setDocumento] = React.useState("");
  const [telefono, setTelefono] = React.useState("");

  React.useEffect(() => {
    if (open) {
      setNombre(edit?.nombre ?? "");
      setDocumento(edit?.documento ?? "");
      setTelefono(edit?.telefono ?? "");
    }
  }, [open, edit]);

  const createMut = useMutation({
    mutationFn: createPersonalLimpieza,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["personal-limpieza"] });
      toast.success("Personal creado correctamente");
      onOpenChange(false);
    },
    onError: () => toast.error("Error al crear personal"),
  });

  const updateMut = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<PersonalLimpiezaDTO> }) =>
      updatePersonalLimpieza(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["personal-limpieza"] });
      toast.success("Personal actualizado correctamente");
      onOpenChange(false);
    },
    onError: () => toast.error("Error al actualizar personal"),
  });

  const guardar = () => {
    if (!nombre || !documento) {
      toast.error("Nombre y documento son requeridos");
      return;
    }
    const payload = {
      nombre,
      documento,
      telefono: telefono || null,
    };
    if (edit) {
      updateMut.mutate({ id: edit.id, data: { ...payload, estado: edit.estado } });
    } else {
      createMut.mutate({
        ...payload,
        estado: "Activo",
        fecha: new Date().toISOString().split("T")[0],
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{edit ? "Editar" : "Nuevo"} Personal de Limpieza</DialogTitle>
          <DialogDescription>
            {edit ? "Actualiza los datos del personal" : "Registra un nuevo miembro del personal de limpieza"}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div>
            <Label>Nombre completo</Label>
            <Input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Ej: María López" />
          </div>
          <div>
            <Label>Documento (DNI/CE)</Label>
            <Input value={documento} onChange={(e) => setDocumento(e.target.value)} placeholder="Ej: 12345678" />
          </div>
          <div>
            <Label>Teléfono</Label>
            <Input value={telefono} onChange={(e) => setTelefono(e.target.value)} placeholder="Ej: 999888777" />
          </div>
        </div>
        <DialogFooter>
          <HpButton variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</HpButton>
          <HpButton onClick={guardar} loading={createMut.isPending || updateMut.isPending}>
            {edit ? "Guardar Cambios" : "Crear Personal"}
          </HpButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function PersonalLimpiezaView() {
  const queryClient = useQueryClient();
  const [search, setSearch] = React.useState("");
  const [formOpen, setFormOpen] = React.useState(false);
  const [editItem, setEditItem] = React.useState<PersonalLimpiezaDTO | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<PersonalLimpiezaDTO | null>(null);

  const { data: personal = [], isLoading } = useQuery({
    queryKey: ["personal-limpieza"],
    queryFn: getPersonalLimpieza,
  });

  const deleteMut = useMutation({
    mutationFn: deletePersonalLimpieza,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["personal-limpieza"] });
      toast.success("Personal eliminado");
      setDeleteTarget(null);
    },
    onError: () => toast.error("Error al eliminar personal"),
  });

  const toggleEstado = (item: PersonalLimpiezaDTO) => {
    const nuevoEstado = item.estado === "Activo" ? "Inactivo" : "Activo";
    updatePersonalLimpieza(item.id, { estado: nuevoEstado }).then(() => {
      queryClient.invalidateQueries({ queryKey: ["personal-limpieza"] });
      toast.success(`Personal ${nuevoEstado === "Activo" ? "activado" : "desactivado"}`);
    });
  };

  const filtered = search
    ? personal.filter(
        (p) =>
          p.nombre.toLowerCase().includes(search.toLowerCase()) ||
          p.documento.toLowerCase().includes(search.toLowerCase()),
      )
    : personal;

  const columns: Column<PersonalLimpiezaDTO>[] = [
    { key: "nombre", header: "Nombre", sortable: true },
    { key: "documento", header: "Documento", sortable: true },
    {
      key: "telefono",
      header: "Teléfono",
      render: (r) => <span className="text-sm">{r.telefono ?? "—"}</span>,
    },
    {
      key: "estado",
      header: "Estado",
      sortable: true,
      render: (r) => <EstadoBadge estado={r.estado} />,
    },
    {
      key: "acciones",
      header: "Acciones",
      className: "text-right",
      render: (r) => (
        <div className="flex items-center justify-end gap-1">
          <HpButton
            variant="ghost" size="sm" icon={Pencil}
            onClick={() => { setEditItem(r); setFormOpen(true); }}
          />
          <HpButton
            variant={r.estado === "Activo" ? "outline" : "soft"}
            size="sm"
            onClick={() => toggleEstado(r)}
          >
            {r.estado === "Activo" ? "Desactivar" : "Activar"}
          </HpButton>
          <HpButton
            variant="danger" size="sm" icon={Trash2}
            onClick={() => setDeleteTarget(r)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Personal de Limpieza"
        breadcrumb={["App", "Mantenimiento", "Personal"]}
        description="Gestiona el personal de limpieza y mantenimiento"
        actions={
          <HpButton icon={UserPlus} onClick={() => { setEditItem(null); setFormOpen(true); }}>
            Nuevo Personal
          </HpButton>
        }
      />

      <div className="flex items-center gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Buscar por nombre o documento..." className="flex-1 max-w-sm" />
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        emptyMessage="No hay personal registrado. Crea tu primer personal de limpieza."
        pageSize={10}
      />

      <PersonalFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        edit={editItem}
      />

      <Dialog open={!!deleteTarget} onOpenChange={(v) => { if (!v) setDeleteTarget(null); }}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Eliminar Personal</DialogTitle>
            <DialogDescription>
              ¿Estás seguro de eliminar a <strong>{deleteTarget?.nombre}</strong>?
              Esta acción no se puede deshacer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <HpButton variant="ghost" onClick={() => setDeleteTarget(null)}>Cancelar</HpButton>
            <HpButton variant="danger" onClick={() => deleteTarget && deleteMut.mutate(deleteTarget.id)}>
              Eliminar
            </HpButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
