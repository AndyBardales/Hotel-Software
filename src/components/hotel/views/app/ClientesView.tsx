"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { UserPlus, Pencil, Trash2, Users, UserCheck, CalendarDays, Mail, Phone } from "lucide-react";
import { toast } from "sonner";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import {
  getHuespedes, createHuesped, updateHuesped, deleteHuesped,
} from "@/lib/hotel/api/huespedes";
import type { HuespedDTO } from "@/lib/hotel/types";
import { useNav } from "@/lib/hotel/store";
import {
  HpButton, PageHeader, SearchBar, DataTable, StatCard,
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
import { cn } from "@/lib/utils";

/* --------------------------------------------------------------- */
/* Types                                                            */
/* --------------------------------------------------------------- */
type TipoDoc = "DNI" | "CE" | "PASAPORTE";

interface FormState {
  tipoDoc: TipoDoc;
  documento: string;
  nombre: string;
  apellido: string;
  telefono: string;
  email: string;
}

const EMPTY_FORM: FormState = {
  tipoDoc: "DNI",
  documento: "",
  nombre: "",
  apellido: "",
  telefono: "",
  email: "",
};

const tipoDocTone: Record<TipoDoc, string> = {
  DNI: "bg-blue-100 text-blue-700",
  CE: "bg-purple-100 text-purple-700",
  PASAPORTE: "bg-flame-200 text-flame-600",
};

/* --------------------------------------------------------------- */
/* Helpers                                                          */
/* --------------------------------------------------------------- */
function formatDate(iso: string) {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function validateForm(form: FormState) {
  const errs: Partial<Record<keyof FormState, string>> = {};
  if (!form.documento.trim()) errs.documento = "Requerido";
  else if (form.tipoDoc === "DNI" && !/^\d{8}$/.test(form.documento))
    errs.documento = "DNI requiere 8 dígitos";
  else if (form.tipoDoc === "CE" && !/^[A-Za-z0-9]{9,12}$/.test(form.documento))
    errs.documento = "CE inválido";
  else if (form.tipoDoc === "PASAPORTE" && !/^[A-Z0-9]{6,12}$/i.test(form.documento))
    errs.documento = "Pasaporte inválido";

  if (!form.nombre.trim()) errs.nombre = "Requerido";
  if (!form.apellido.trim()) errs.apellido = "Requerido";
  if (form.telefono && !/^\d{7,9}$/.test(form.telefono))
    errs.telefono = "Teléfono inválido";
  if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
    errs.email = "Email inválido";
  return errs;
}

/* --------------------------------------------------------------- */
/* View                                                             */
/* --------------------------------------------------------------- */
export default function ClientesView() {
  const { rol } = useNav();
  void rol;
  const qc = useQueryClient();

  const { data: huespedesData = [] } = useQuery({
    queryKey: ["huespedes"],
    queryFn: getHuespedes,
  });

  const createMutation = useMutation({
    mutationFn: createHuesped,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["huespedes"] }); toast.success("Huésped registrado"); },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Error al registrar huésped"),
  });

  const editMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<HuespedDTO> }) => updateHuesped(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["huespedes"] }); toast.success("Huésped actualizado"); },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Error al actualizar huésped"),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteHuesped,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["huespedes"] }); toast.success("Huésped eliminado"); },
    onError: (err) => toast.error(err instanceof Error ? err.message : "Error al eliminar huésped"),
  });

  const submitting = createMutation.isPending || editMutation.isPending;

  const [search, setSearch] = React.useState("");
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<HuespedDTO | null>(null);
  const [form, setForm] = React.useState<FormState>(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = React.useState<HuespedDTO | null>(null);

  const errs = React.useMemo(() => validateForm(form), [form]);
  const isValid = Object.keys(errs).length === 0;

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return huespedesData;
    return huespedesData.filter((h) =>
      `${h.nombre} ${h.apellido}`.toLowerCase().includes(q) ||
      h.documento.toLowerCase().includes(q)
    );
  }, [huespedesData, search]);

  // Stats
  const totalHuespedes = huespedesData.length;
  const now = new Date();
  const nuevosEsteMes = huespedesData.filter((h) => {
    const [y, m] = h.fecha.split("-");
    return Number(y) === now.getFullYear() && Number(m) === now.getMonth() + 1;
  }).length;
  const conReservasActivas = 5;

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  };

  const openEdit = (h: HuespedDTO) => {
    setEditing(h);
    setForm({
      tipoDoc: h.tipoDoc as TipoDoc,
      documento: h.documento,
      nombre: h.nombre,
      apellido: h.apellido,
      telefono: h.telefono ?? "",
      email: h.email ?? "",
    });
    setDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) {
      toast.error("Revise los campos del formulario");
      return;
    }
    const payload = {
      ...form,
      telefono: form.telefono || null,
      email: form.email || null,
      fecha: new Date().toISOString().slice(0, 10),
    };
    if (editing) {
      editMutation.mutate({ id: editing.id, data: payload });
    } else {
      createMutation.mutate(payload);
    }
    setDialogOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id);
    setDeleteTarget(null);
  };

  const columns: Column<HuespedDTO>[] = [
    {
      key: "documento",
      header: "Documento",
      sortable: true,
      render: (h) => (
        <span className="font-mono-tok text-sm font-semibold text-ink-900">
          {h.documento}
        </span>
      ),
    },
    {
      key: "tipoDoc",
      header: "Tipo Doc",
      render: (h) => (
        <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold", tipoDocTone[h.tipoDoc])}>
          {h.tipoDoc}
        </span>
      ),
    },
    {
      key: "nombre",
      header: "Nombre",
      sortable: true,
      render: (h) => <span className="font-medium text-ink-900">{h.nombre}</span>,
    },
    {
      key: "apellido",
      header: "Apellido",
      sortable: true,
      render: (h) => <span className="font-medium text-ink-900">{h.apellido}</span>,
    },
    {
      key: "telefono",
      header: "Teléfono",
      render: (h) => (
        <span className="inline-flex items-center gap-1.5 text-slate-600">
          <Phone className="h-3.5 w-3.5 text-slate-400" />
          <span className="font-mono-tok text-xs">{h.telefono}</span>
        </span>
      ),
    },
    {
      key: "email",
      header: "Email",
      render: (h) => (
        <span className="inline-flex items-center gap-1.5 text-slate-600">
          <Mail className="h-3.5 w-3.5 text-slate-400" />
          <span className="text-xs">{h.email}</span>
        </span>
      ),
    },
    {
      key: "fecha",
      header: "Fecha registro",
      sortable: true,
      render: (h) => (
        <span className="inline-flex items-center gap-1.5 text-slate-600">
          <CalendarDays className="h-3.5 w-3.5 text-slate-400" />
          <span className="font-mono-tok text-xs">{formatDate(h.fecha)}</span>
        </span>
      ),
    },
    {
      key: "acciones",
      header: "Acciones",
      render: (h) => (
        <div className="flex items-center gap-1">
          <button
            onClick={() => openEdit(h)}
            className="flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-flame-50 hover:text-flame-600"
            aria-label={`Editar huésped ${h.nombre}`}
            title="Editar"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            onClick={() => setDeleteTarget(h)}
            className="flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-red-50 hover:text-hp-error"
            aria-label={`Eliminar huésped ${h.nombre}`}
            title="Eliminar"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Clientes"
        breadcrumb={["App", "Clientes"]}
        description="Registro de huéspedes"
        actions={
          <HpButton icon={UserPlus} onClick={openCreate}>
            Nuevo Huésped
          </HpButton>
        }
      />

      {/* Stat row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          <StatCard
            icon={Users}
            label="Total huéspedes"
            value={String(totalHuespedes)}
            tone="flame"
            subtitle="Registrados en el sistema"
          />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.05 }}
        >
          <StatCard
            icon={UserCheck}
            label="Nuevos este mes"
            value={String(nuevosEsteMes)}
            tone="success"
            delta="+12%"
            trend="up"
            subtitle="vs. mes anterior"
          />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.1 }}
        >
          <StatCard
            icon={CalendarDays}
            label="Con reservas activas"
            value={String(conReservasActivas)}
            tone="info"
            subtitle="Check-in activo o próximo"
          />
        </motion.div>
      </div>

      {/* Filters + Table */}
      <div className="space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Buscar por nombre, apellido o documento..."
            className="sm:max-w-md"
          />
          <p className="text-xs text-slate-400">
            Mostrando <span className="font-semibold text-ink-900">{filtered.length}</span> huéspedes
          </p>
        </div>

        <DataTable
          columns={columns}
          data={filtered}
          pageSize={8}
          emptyMessage="No se encontraron huéspedes con ese criterio"
        />
      </div>

      {/* Create / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[520px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-display">
              {editing ? (
                <><Pencil className="h-5 w-5 text-flame-600" /> Editar Huésped</>
              ) : (
                <><UserPlus className="h-5 w-5 text-flame-600" /> Nuevo Huésped</>
              )}
            </DialogTitle>
            <DialogDescription>
              {editing
                ? "Actualice los datos del huésped seleccionado."
                : "Complete el formulario para registrar un nuevo huésped."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {/* Tipo Doc */}
              <div className="space-y-1.5">
                <Label htmlFor="tipoDoc" className="text-xs font-semibold text-ink-800">
                  Tipo Doc.
                </Label>
                <Select
                  value={form.tipoDoc}
                  onValueChange={(v) => setForm((f) => ({ ...f, tipoDoc: v as TipoDoc }))}
                >
                  <SelectTrigger id="tipoDoc" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DNI">DNI</SelectItem>
                    <SelectItem value="CE">CE</SelectItem>
                    <SelectItem value="PASAPORTE">Pasaporte</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Documento */}
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="documento" className="text-xs font-semibold text-ink-800">
                  N° Documento <span className="text-hp-error">*</span>
                </Label>
                <Input
                  id="documento"
                  value={form.documento}
                  onChange={(e) => setForm((f) => ({ ...f, documento: e.target.value }))}
                  placeholder="Ej. 45678912"
                  className={cn("font-mono-tok", errs.documento && "border-hp-error focus-visible:ring-hp-error/30")}
                  aria-invalid={!!errs.documento}
                />
                {errs.documento && (
                  <p className="text-xs text-hp-error">{errs.documento}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="nombre" className="text-xs font-semibold text-ink-800">
                  Nombre <span className="text-hp-error">*</span>
                </Label>
                <Input
                  id="nombre"
                  value={form.nombre}
                  onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
                  placeholder="Nombre"
                  className={cn(errs.nombre && "border-hp-error focus-visible:ring-hp-error/30")}
                  aria-invalid={!!errs.nombre}
                />
                {errs.nombre && <p className="text-xs text-hp-error">{errs.nombre}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="apellido" className="text-xs font-semibold text-ink-800">
                  Apellido <span className="text-hp-error">*</span>
                </Label>
                <Input
                  id="apellido"
                  value={form.apellido}
                  onChange={(e) => setForm((f) => ({ ...f, apellido: e.target.value }))}
                  placeholder="Apellido"
                  className={cn(errs.apellido && "border-hp-error focus-visible:ring-hp-error/30")}
                  aria-invalid={!!errs.apellido}
                />
                {errs.apellido && <p className="text-xs text-hp-error">{errs.apellido}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="telefono" className="text-xs font-semibold text-ink-800">
                  Teléfono
                </Label>
                <Input
                  id="telefono"
                  value={form.telefono}
                  onChange={(e) => setForm((f) => ({ ...f, telefono: e.target.value }))}
                  placeholder="987654321"
                  className={cn("font-mono-tok", errs.telefono && "border-hp-error focus-visible:ring-hp-error/30")}
                  aria-invalid={!!errs.telefono}
                />
                {errs.telefono && <p className="text-xs text-hp-error">{errs.telefono}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-xs font-semibold text-ink-800">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="cliente@email.com"
                  className={cn(errs.email && "border-hp-error focus-visible:ring-hp-error/30")}
                  aria-invalid={!!errs.email}
                />
                {errs.email && <p className="text-xs text-hp-error">{errs.email}</p>}
              </div>
            </div>

            <DialogFooter className="pt-2">
              <HpButton type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancelar
              </HpButton>
              <HpButton type="submit" loading={submitting} disabled={!isValid}>
                {editing ? "Guardar cambios" : "Registrar huésped"}
              </HpButton>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <Trash2 className="h-5 w-5 text-hp-error" />
              ¿Eliminar huésped?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción realizará un <strong>soft-delete</strong> del huésped{" "}
              <span className="font-semibold text-ink-900">
                {deleteTarget?.nombre} {deleteTarget?.apellido}
              </span>{" "}
              ({deleteTarget?.documento}). El registro se marcará como inactivo pero
              se conservará para fines históricos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-hp-error text-white hover:bg-red-700"
            >
              Sí, eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
