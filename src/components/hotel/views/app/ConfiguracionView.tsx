"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  Building2, Upload, Plus, Pencil, Trash2, ShieldAlert, Package,
  Tag, CreditCard, Image as ImageIcon, AlertTriangle, Check, Save, Ruler,
  Percent, FileText, SlidersHorizontal,
} from "lucide-react";
import { motion } from "framer-motion";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { useNav } from "@/lib/hotel/store";
import {
  getSucursales, createSucursal, updateSucursal, deleteSucursal,
} from "@/lib/hotel/api/sucursales";
import {
  getServicios, createServicio, updateServicio, deleteServicio,
} from "@/lib/hotel/api/servicios";
import {
  getProductos, createProducto, updateProducto, deleteProducto,
} from "@/lib/hotel/api/productos";
import {
  getCategorias, createCategoria, updateCategoria, deleteCategoria,
} from "@/lib/hotel/api/categorias";
import {
  getUnidadesMedida, createUnidadMedida, updateUnidadMedida, deleteUnidadMedida,
} from "@/lib/hotel/api/unidades-medida";
import {
  getMetodosPago, createMetodoPago, updateMetodoPago, deleteMetodoPago,
} from "@/lib/hotel/api/metodos-pago";
import {
  getEmpresas, createEmpresa, updateEmpresa, deleteEmpresa,
} from "@/lib/hotel/api/empresas";
import {
  getImpuestos, createImpuesto, updateImpuesto, deleteImpuesto,
} from "@/lib/hotel/api/impuestos";
import {
  getComprobantes, createComprobante, updateComprobante, deleteComprobante,
} from "@/lib/hotel/api/comprobantes";
import {
  getConfig, updateConfig,
} from "@/lib/hotel/api/configuracion";
import type { SucursalDTO, ServicioDTO, ProductoDTO, CategoriaDTO, UnidadMedidaDTO, MetodoPagoDTO, EmpresaDTO, ImpuestoDTO, ComprobanteDTO, ConfiguracionDTO } from "@/lib/hotel/types";
import {
  PageHeader, SectionCard, HpButton, DataTable, EstadoBadge,
  type Column,
} from "@/components/hotel/ui";
import {
  Tabs, TabsList, TabsTrigger, TabsContent,
} from "@/components/ui/tabs";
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
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
} from "@/components/ui/select";

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

const formatSol = (n: number) =>
  `S/ ${n.toLocaleString("es-PE", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

function Field({
  label, children, hint,
}: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </Label>
      {children}
      {hint && <p className="text-xs text-slate-400">{hint}</p>}
    </div>
  );
}

function InfoNote({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
      <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
      <div>{children}</div>
    </div>
  );
}

function ChipButton({
  active, onClick, children,
}: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "h-9 rounded-full border px-4 text-sm font-medium transition-colors",
        active
          ? "border-flame-600 bg-flame-600 text-white shadow-sm"
          : "border-slate-300 bg-white text-slate-600 hover:border-slate-400 hover:bg-slate-50"
      )}
    >
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Empresa tab                                                         */
/* ------------------------------------------------------------------ */

function EmpresaTab() {
  const qc = useQueryClient();
  const [open, setOpen] = React.useState<"create" | "edit" | null>(null);
  const [editItem, setEditItem] = React.useState<EmpresaDTO | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<EmpresaDTO | null>(null);
  const [form, setForm] = React.useState({
    ruc: "", nombreComercial: "", razonSocial: "",
    email: "", telefono: "", sitioWeb: "", direccionFiscal: "",
  });

  const { data: lista = [] } = useQuery({
    queryKey: ["empresas"],
    queryFn: getEmpresas,
  });

  const createMutation = useMutation({
    mutationFn: createEmpresa,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["empresas"] }); setOpen(null); toast.success("Empresa creada"); },
    onError: () => toast.error("Error al crear empresa (RUC duplicado?)"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<EmpresaDTO> }) => updateEmpresa(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["empresas"] }); setOpen(null); setEditItem(null); toast.success("Empresa actualizada"); },
    onError: () => toast.error("Error al actualizar empresa"),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteEmpresa,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["empresas"] }); toast.success("Empresa eliminada"); },
    onError: () => toast.error("Error al eliminar empresa"),
  });

  function openCreate() {
    setForm({ ruc: "", nombreComercial: "", razonSocial: "", email: "", telefono: "", sitioWeb: "", direccionFiscal: "" });
    setOpen("create");
  }

  function openEdit(item: EmpresaDTO) {
    setEditItem(item);
    setForm({
      ruc: item.ruc,
      nombreComercial: item.nombreComercial,
      razonSocial: item.razonSocial,
      email: item.email ?? "",
      telefono: item.telefono ?? "",
      sitioWeb: item.sitioWeb ?? "",
      direccionFiscal: item.direccionFiscal ?? "",
    });
    setOpen("edit");
  }

  function handleSave() {
    if (!form.ruc.trim() || !form.nombreComercial.trim() || !form.razonSocial.trim()) {
      toast.error("RUC, nombre comercial y razón social son obligatorios");
      return;
    }
    const payload = {
      ruc: form.ruc.trim(),
      nombreComercial: form.nombreComercial.trim(),
      razonSocial: form.razonSocial.trim(),
      email: form.email.trim() || null,
      telefono: form.telefono.trim() || null,
      sitioWeb: form.sitioWeb.trim() || null,
      direccionFiscal: form.direccionFiscal.trim() || null,
    };
    if (open === "create") {
      createMutation.mutate(payload);
    } else if (open === "edit" && editItem) {
      updateMutation.mutate({ id: editItem.id, data: payload });
    }
  }

  const columns: Column<EmpresaDTO>[] = [
    { key: "ruc", header: "RUC", sortable: true,
      render: (r) => <span className="font-mono-tok text-sm text-slate-600">{r.ruc}</span> },
    { key: "nombreComercial", header: "Nombre comercial", sortable: true,
      render: (r) => (
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-flame-50 text-flame-600">
            <Building2 className="h-4 w-4" />
          </div>
          <span className="font-semibold text-ink-900">{r.nombreComercial}</span>
        </div>
      ),
    },
    { key: "razonSocial", header: "Razón social",
      render: (r) => <span className="text-slate-500">{r.razonSocial}</span> },
    { key: "email", header: "Email",
      render: (r) => r.email ? <span className="text-slate-500">{r.email}</span> : <span className="text-slate-300">—</span> },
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
    <>
      <SectionCard
        title="Empresas"
        description={`${lista.length} grupos hoteleros registrados`}
        action={
          <HpButton variant="primary" size="sm" icon={Plus} onClick={openCreate}>
            Nueva Empresa
          </HpButton>
        }
      >
        <DataTable columns={columns} data={lista} />
      </SectionCard>

      <Dialog open={open !== null} onOpenChange={(o) => { if (!o) { setOpen(null); setEditItem(null); } }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{open === "edit" ? "Editar empresa" : "Nueva empresa"}</DialogTitle>
            <DialogDescription>
              {open === "edit" ? "Modifica los datos fiscales y comerciales." : "Registra un nuevo grupo hotelero."}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="RUC">
              <Input value={form.ruc} onChange={(e) => setForm({ ...form, ruc: e.target.value })} placeholder="20512345678" className="font-mono-tok" />
            </Field>
            <Field label="Nombre comercial">
              <Input value={form.nombreComercial} onChange={(e) => setForm({ ...form, nombreComercial: e.target.value })} placeholder="Hotel PE" />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Razón social">
                <Input value={form.razonSocial} onChange={(e) => setForm({ ...form, razonSocial: e.target.value })} placeholder="Hotel Peruana de Hotelería SAC" />
              </Field>
            </div>
            <Field label="Email">
              <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="contacto@hotelpe.com" />
            </Field>
            <Field label="Teléfono">
              <Input value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} placeholder="+51 1 555-1234" />
            </Field>
            <Field label="Sitio web">
              <Input value={form.sitioWeb} onChange={(e) => setForm({ ...form, sitioWeb: e.target.value })} placeholder="www.hotelpe.com" />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Dirección fiscal">
                <Textarea value={form.direccionFiscal} onChange={(e) => setForm({ ...form, direccionFiscal: e.target.value })} placeholder="Av. ..." className="min-h-[60px]" />
              </Field>
            </div>
          </div>
          <DialogFooter>
            <HpButton variant="ghost" onClick={() => { setOpen(null); setEditItem(null); }}>Cancelar</HpButton>
            <HpButton variant="primary" icon={Check} onClick={handleSave}>
              {open === "edit" ? "Guardar cambios" : "Crear empresa"}
            </HpButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar empresa?</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminará <strong>{deleteTarget?.nombreComercial}</strong> ({deleteTarget?.ruc}) y todas sus sucursales asociadas.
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
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Sucursales tab                                                      */
/* ------------------------------------------------------------------ */

function SucursalesTab() {
  const { rol } = useNav();
  const qc = useQueryClient();
  const [open, setOpen] = React.useState<"create" | "edit" | null>(null);
  const [deleteId, setDeleteId] = React.useState<string | null>(null);
  const [editItem, setEditItem] = React.useState<SucursalDTO | null>(null);
  const [form, setForm] = React.useState({ nombre: "", ciudad: "", direccion: "", telefono: "", email: "", pais: "PE", empresaId: "" });

  const { data: lista = [] } = useQuery({
    queryKey: ["sucursales"],
    queryFn: getSucursales,
  });

  const { data: empresas = [] } = useQuery({
    queryKey: ["empresas"],
    queryFn: getEmpresas,
  });

  const empresasMap = React.useMemo(() => {
    const m = new Map<string, string>();
    empresas.forEach((e) => m.set(e.id, e.nombreComercial));
    return m;
  }, [empresas]);

  const createMutation = useMutation({
    mutationFn: createSucursal,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["sucursales"] }); toast.success("Sucursal creada"); },
    onError: () => toast.error("Error al crear sucursal"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<SucursalDTO> }) => updateSucursal(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["sucursales"] }); toast.success("Sucursal actualizada"); },
    onError: () => toast.error("Error al actualizar sucursal"),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteSucursal,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["sucursales"] }); toast.success("Sucursal eliminada"); },
    onError: () => toast.error("Error al eliminar sucursal"),
  });

  function openCreate() {
    setForm({ nombre: "", ciudad: "", direccion: "", telefono: "", email: "", pais: "PE", empresaId: "" });
    setOpen("create");
  }

  function openEdit(item: SucursalDTO) {
    setEditItem(item);
    setForm({ nombre: item.nombre, ciudad: item.ciudad, direccion: item.direccion, telefono: item.telefono ?? "", email: item.email ?? "", pais: item.pais, empresaId: item.empresaId });
    setOpen("edit");
  }

  function handleSave() {
    if (open === "create") {
      createMutation.mutate(form);
    } else if (open === "edit" && editItem) {
      updateMutation.mutate({ id: editItem.id, data: form });
    }
    setOpen(null);
    setEditItem(null);
  }

  const columns: Column<SucursalDTO>[] = [
    { key: "nombre", header: "Nombre", sortable: true,
      render: (r) => (
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-flame-50 text-flame-600">
            <Building2 className="h-4 w-4" />
          </div>
          <span className="font-semibold text-ink-900">{r.nombre}</span>
        </div>
      ),
    },
    { key: "ciudad", header: "Ciudad", sortable: true },
    { key: "empresaId", header: "Empresa",
      render: (r) => <Badge variant="outline" className="border-slate-300">{empresasMap.get(r.empresaId) ?? r.empresaId}</Badge> },
    { key: "direccion", header: "Dirección" },
    { key: "acciones", header: "Acciones",
      render: (r) => (
        <div className="flex items-center gap-1">
          <HpButton variant="ghost" size="icon" icon={Pencil}
            onClick={() => openEdit(r)}
            aria-label="Editar" />
          <HpButton variant="ghost" size="icon" icon={Trash2}
            className="text-hp-error hover:bg-red-50"
            onClick={() => setDeleteId(r.id)}
            aria-label="Eliminar" />
        </div>
      ),
    },
  ];

  if (rol !== "SUPER_ADMIN") {
    return (
      <div className="space-y-4">
        <InfoNote>
          Solo el rol <strong>Super Admin</strong> puede gestionar sucursales.
          Contacta al administrador principal si necesitas crear o modificar
          sucursales.
        </InfoNote>
        <DataTable columns={columns} data={lista} />
      </div>
    );
  }

  return (
    <>
      <SectionCard
        title="Sucursales"
        description={`${lista.length} sucursales activas`}
        action={
          <HpButton variant="primary" size="sm" icon={Plus} onClick={openCreate}>
            Nueva Sucursal
          </HpButton>
        }
      >
        <DataTable columns={columns} data={lista} />
      </SectionCard>

      <Dialog open={open !== null} onOpenChange={(o) => { if (!o) { setOpen(null); setEditItem(null); } }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{open === "edit" ? "Editar sucursal" : "Nueva sucursal"}</DialogTitle>
            <DialogDescription>
              {open === "edit" ? "Modifica los datos de la sucursal." : "Registra una nueva ubicación del grupo hotelero."}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nombre">
              <Input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} placeholder="Hotel PE ..." />
            </Field>
            <Field label="Ciudad">
              <Input value={form.ciudad} onChange={(e) => setForm({ ...form, ciudad: e.target.value })} placeholder="Lima" />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Dirección">
                <Input value={form.direccion} onChange={(e) => setForm({ ...form, direccion: e.target.value })} placeholder="Av. ..." />
              </Field>
            </div>
            <Field label="Teléfono">
              <Input value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} placeholder="+51 ..." />
            </Field>
            <Field label="País">
              <Select value={form.pais} onValueChange={(v) => setForm({ ...form, pais: v })}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="PE">Perú</SelectItem>
                  <SelectItem value="BO">Bolivia</SelectItem>
                  <SelectItem value="CL">Chile</SelectItem>
                  <SelectItem value="CO">Colombia</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Empresa">
              <Select value={form.empresaId} onValueChange={(v) => setForm({ ...form, empresaId: v })}>
                <SelectTrigger className="w-full"><SelectValue placeholder="Seleccionar empresa" /></SelectTrigger>
                <SelectContent>
                  {empresas.map((e) => (<SelectItem key={e.id} value={e.id}>{e.nombreComercial}</SelectItem>))}
                </SelectContent>
              </Select>
            </Field>
            <div className="sm:col-span-2">
              <Field label="Email">
                <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="sucursal@hotelpe.com" />
              </Field>
            </div>
          </div>
          <DialogFooter>
            <HpButton variant="ghost" onClick={() => { setOpen(null); setEditItem(null); }}>Cancelar</HpButton>
            <HpButton variant="primary" icon={Check} onClick={handleSave}>
              {open === "edit" ? "Guardar cambios" : "Crear sucursal"}
            </HpButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar sucursal?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. La sucursal será removida del
              listado pero el histórico se conservará.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-hp-error text-white hover:bg-red-700"
              onClick={() => {
                if (deleteId) deleteMutation.mutate(deleteId);
                setDeleteId(null);
              }}
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Servicios tab                                                       */
/* ------------------------------------------------------------------ */

function ServiciosTab() {
  const qc = useQueryClient();
  const [open, setOpen] = React.useState<"create" | "edit" | null>(null);
  const [editItem, setEditItem] = React.useState<ServicioDTO | null>(null);
  const [deleteId, setDeleteId] = React.useState<string | null>(null);
  const [form, setForm] = React.useState({ nombre: "", descripcion: "", precio: "", estado: true });

  const { data: lista = [] } = useQuery({
    queryKey: ["servicios"],
    queryFn: getServicios,
  });

  const createMutation = useMutation({
    mutationFn: (data: { nombre: string; descripcion: string | null; precio: number; estado: string }) =>
      createServicio(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["servicios"] }); toast.success("Servicio creado"); },
    onError: () => toast.error("Error al crear servicio"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ServicioDTO> }) => updateServicio(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["servicios"] }); toast.success("Servicio actualizado"); },
    onError: () => toast.error("Error al actualizar servicio"),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteServicio,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["servicios"] }); toast.success("Servicio eliminado"); },
    onError: () => toast.error("Error al eliminar servicio"),
  });

  function openCreate() {
    setForm({ nombre: "", descripcion: "", precio: "", estado: true });
    setOpen("create");
  }

  function openEdit(item: ServicioDTO) {
    setEditItem(item);
    setForm({ nombre: item.nombre, descripcion: item.descripcion ?? "", precio: String(item.precio), estado: item.estado === "Activo" });
    setOpen("edit");
  }

  function handleSave() {
    if (!form.nombre.trim() || !form.precio) { toast.error("Completa los campos requeridos"); return; }
    const payload = {
      nombre: form.nombre.trim(),
      descripcion: form.descripcion.trim() || null,
      precio: parseFloat(form.precio),
      estado: form.estado ? "Activo" : "Inactivo",
    };
    if (open === "create") {
      createMutation.mutate(payload);
    } else if (open === "edit" && editItem) {
      updateMutation.mutate({ id: editItem.id, data: payload });
    }
    setOpen(null);
    setEditItem(null);
  }

  const columns: Column<ServicioDTO>[] = [
    { key: "nombre", header: "Nombre", sortable: true,
      render: (r) => <span className="font-semibold text-ink-900">{r.nombre}</span> },
    { key: "descripcion", header: "Descripción",
      render: (r) => <span className="text-slate-500">{r.descripcion ?? "—"}</span> },
    { key: "precio", header: "Precio", sortable: true,
      render: (r) => <span className="font-mono-tok font-semibold text-flame-600">{formatSol(r.precio)}</span> },
    { key: "estado", header: "Estado",
      render: (r) => <EstadoBadge estado={r.estado} /> },
    { key: "acciones", header: "Acciones",
      render: (r) => (
        <div className="flex items-center gap-1">
          <HpButton variant="ghost" size="icon" icon={Pencil}
            onClick={() => openEdit(r)} aria-label="Editar" />
          <HpButton variant="ghost" size="icon" icon={Trash2}
            className="text-hp-error hover:bg-red-50"
            onClick={() => setDeleteId(r.id)} aria-label="Eliminar" />
        </div>
      ),
    },
  ];

  return (
    <>
      <SectionCard
        title="Servicios adicionales"
        description={`${lista.length} servicios configurados`}
        action={
          <HpButton variant="primary" size="sm" icon={Plus} onClick={openCreate}>
            Nuevo Servicio
          </HpButton>
        }
      >
        <DataTable columns={columns} data={lista} />
      </SectionCard>

      <Dialog open={open !== null} onOpenChange={(o) => { if (!o) { setOpen(null); setEditItem(null); } }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{open === "edit" ? "Editar servicio" : "Nuevo servicio"}</DialogTitle>
            <DialogDescription>
              {open === "edit" ? "Actualiza los datos del servicio." : "Define un servicio adicional ofertable a huéspedes."}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <Field label="Nombre del servicio">
              <Input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} placeholder="Ej: Desayuno Buffet" />
            </Field>
            <Field label="Descripción">
              <Textarea value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} placeholder="Breve descripción..." />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Precio (S/)">
                <NumberInput value={Number(form.precio) || 0} onChange={(v) => setForm({ ...form, precio: String(v) })} placeholder="0.00" className="font-mono-tok" />
              </Field>
              <div className="flex items-end gap-3 pb-1">
                <Switch checked={form.estado} onCheckedChange={(v) => setForm({ ...form, estado: v })} />
                <Label className="text-sm text-slate-600">
                  {form.estado ? "Activo" : "Inactivo"}
                </Label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <HpButton variant="ghost" onClick={() => { setOpen(null); setEditItem(null); }}>Cancelar</HpButton>
            <HpButton variant="primary" icon={Check} onClick={handleSave}>
              {open === "edit" ? "Guardar cambios" : "Crear servicio"}
            </HpButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar servicio?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. El servicio será removido del listado.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-hp-error text-white hover:bg-red-700"
              onClick={() => { if (deleteId) deleteMutation.mutate(deleteId); setDeleteId(null); }}
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Productos tab                                                       */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/* Métodos de pago tab                                                 */
/* ------------------------------------------------------------------ */

function MetodosPagoTab() {
  const queryClient = useQueryClient();

  const { data: metodos = [] } = useQuery({
    queryKey: ["metodosPago"],
    queryFn: getMetodosPago,
  });

  const createMutation = useMutation({
    mutationFn: createMetodoPago,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["metodosPago"] });
      setDialogOpen(false);
      toast.success("Método de pago creado");
    },
    onError: () => toast.error("Ya existe un método de pago con ese nombre"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, nombre }: { id: string; nombre: string }) =>
      updateMetodoPago(id, { nombre }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["metodosPago"] });
      setDialogOpen(false);
      toast.success("Método de pago actualizado");
    },
    onError: () => toast.error("Ya existe un método de pago con ese nombre"),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteMetodoPago,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["metodosPago"] }),
  });

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<MetodoPagoDTO | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<MetodoPagoDTO | null>(null);
  const [nombreInput, setNombreInput] = React.useState("");

  const openCreate = () => {
    setEditTarget(null);
    setNombreInput("");
    setDialogOpen(true);
  };

  const openEdit = (m: MetodoPagoDTO) => {
    setEditTarget(m);
    setNombreInput(m.nombre);
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    const nombre = nombreInput.trim();
    if (!nombre) { toast.error("El nombre es obligatorio"); return; }
    if (editTarget) {
      updateMutation.mutate({ id: editTarget.id, nombre });
    } else {
      createMutation.mutate({ nombre });
    }
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        toast.success(`Método "${deleteTarget.nombre}" eliminado`);
        setDeleteTarget(null);
      },
    });
  };

  const columns: Column<MetodoPagoDTO>[] = [
    { key: "nombre", header: "Nombre", sortable: true,
      render: (r) => (
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <CreditCard className="h-4 w-4" />
          </div>
          <span className="font-semibold text-ink-900">{r.nombre}</span>
        </div>
      ),
    },
    { key: "estado", header: "Estado",
      render: (r) => (
        <Badge variant={r.estado === "Activo" ? "success" : "secondary"}>{r.estado}</Badge>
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
    <>
      <SectionCard
        title="Métodos de pago"
        description={`${metodos.length} métodos registrados`}
        action={
          <HpButton variant="primary" size="sm" icon={Plus} onClick={openCreate}>
            Nuevo método
          </HpButton>
        }
      >
        <DataTable columns={columns} data={metodos} />
      </SectionCard>

      <Dialog open={dialogOpen} onOpenChange={(o) => { setDialogOpen(o); if (!o) setEditTarget(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editTarget ? "Editar método de pago" : "Nuevo método de pago"}</DialogTitle>
            <DialogDescription>
              {editTarget ? "Actualiza el nombre del método de pago." : "Registra un nuevo método de pago (efectivo, tarjeta, yape, etc.)."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Field label="Nombre">
              <Input value={nombreInput} onChange={(e) => setNombreInput(e.target.value)} placeholder="Ej: Efectivo" />
            </Field>
          </div>
          <DialogFooter>
            <HpButton variant="ghost" onClick={() => setDialogOpen(false)}>Cancelar</HpButton>
            <HpButton variant="primary" icon={Check} onClick={handleSubmit}>
              {editTarget ? "Guardar cambios" : "Crear método"}
            </HpButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar método de pago?</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Eliminar el método <strong>{deleteTarget?.nombre}</strong>?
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
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Impuestos tab                                                       */
/* ------------------------------------------------------------------ */

function ImpuestosTab() {
  const qc = useQueryClient();
  const [open, setOpen] = React.useState<"create" | "edit" | null>(null);
  const [editItem, setEditItem] = React.useState<ImpuestoDTO | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<ImpuestoDTO | null>(null);
  const [form, setForm] = React.useState({ nombre: "", porcentaje: "", activo: true });

  const { data: lista = [] } = useQuery({
    queryKey: ["impuestos"],
    queryFn: getImpuestos,
  });

  const createMutation = useMutation({
    mutationFn: createImpuesto,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["impuestos"] }); setOpen(null); toast.success("Impuesto creado"); },
    onError: () => toast.error("Error al crear impuesto"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ImpuestoDTO> }) => updateImpuesto(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["impuestos"] }); setOpen(null); setEditItem(null); toast.success("Impuesto actualizado"); },
    onError: () => toast.error("Error al actualizar impuesto"),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteImpuesto,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["impuestos"] }); toast.success("Impuesto eliminado"); },
    onError: () => toast.error("Error al eliminar impuesto"),
  });

  function openCreate() {
    setForm({ nombre: "", porcentaje: "", activo: true });
    setOpen("create");
  }

  function openEdit(item: ImpuestoDTO) {
    setEditItem(item);
    setForm({ nombre: item.nombre, porcentaje: String(item.porcentaje), activo: item.activo });
    setOpen("edit");
  }

  function handleSave() {
    if (!form.nombre.trim() || !form.porcentaje) { toast.error("Nombre y porcentaje son obligatorios"); return; }
    const payload = { nombre: form.nombre.trim(), porcentaje: parseFloat(form.porcentaje), activo: form.activo };
    if (open === "create") {
      createMutation.mutate(payload);
    } else if (open === "edit" && editItem) {
      updateMutation.mutate({ id: editItem.id, data: payload });
    }
  }

  const columns: Column<ImpuestoDTO>[] = [
    { key: "nombre", header: "Nombre", sortable: true,
      render: (r) => (
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
            <Percent className="h-4 w-4" />
          </div>
          <span className="font-semibold text-ink-900">{r.nombre}</span>
        </div>
      ),
    },
    { key: "porcentaje", header: "%", sortable: true,
      render: (r) => <span className="font-mono-tok font-semibold text-flame-600">{r.porcentaje}%</span> },
    { key: "activo", header: "Activo",
      render: (r) => <Badge variant={r.activo ? "success" : "secondary"}>{r.activo ? "Sí" : "No"}</Badge> },
    { key: "acciones", header: "Acciones",
      render: (r) => (
        <div className="flex items-center gap-1">
          <HpButton variant="ghost" size="icon" icon={Pencil} onClick={() => openEdit(r)} aria-label="Editar" />
          <HpButton variant="ghost" size="icon" icon={Trash2} className="text-hp-error hover:bg-red-50" onClick={() => setDeleteTarget(r)} aria-label="Eliminar" />
        </div>
      ),
    },
  ];

  return (
    <>
      <SectionCard
        title="Impuestos"
        description={`${lista.length} tasas registradas`}
        action={<HpButton variant="primary" size="sm" icon={Plus} onClick={openCreate}>Nuevo Impuesto</HpButton>}
      >
        <DataTable columns={columns} data={lista} />
      </SectionCard>

      <Dialog open={open !== null} onOpenChange={(o) => { if (!o) { setOpen(null); setEditItem(null); } }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{open === "edit" ? "Editar impuesto" : "Nuevo impuesto"}</DialogTitle>
            <DialogDescription>{open === "edit" ? "Modifica la tasa de impuesto." : "Registra una nueva tasa (IGV, IVa, etc.)."}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Field label="Nombre">
              <Input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} placeholder="IGV" />
            </Field>
            <Field label="Porcentaje (%)">
              <NumberInput step="0.01" decimal value={Number(form.porcentaje) || 0} onChange={(v) => setForm({ ...form, porcentaje: String(v) })} placeholder="18" className="font-mono-tok" />
            </Field>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="impuesto-activo" checked={form.activo} onChange={(e) => setForm({ ...form, activo: e.target.checked })} className="h-4 w-4 rounded border-slate-300" />
              <label htmlFor="impuesto-activo" className="text-sm text-slate-600">Activo</label>
            </div>
          </div>
          <DialogFooter>
            <HpButton variant="ghost" onClick={() => { setOpen(null); setEditItem(null); }}>Cancelar</HpButton>
            <HpButton variant="primary" icon={Check} onClick={handleSave}>{open === "edit" ? "Guardar cambios" : "Crear impuesto"}</HpButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar impuesto?</AlertDialogTitle>
            <AlertDialogDescription>Se eliminará <strong>{deleteTarget?.nombre}</strong> ({deleteTarget?.porcentaje}%).</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction className="bg-hp-error text-white hover:bg-red-700" onClick={() => { if (deleteTarget) deleteMutation.mutate(deleteTarget.id); setDeleteTarget(null); }}>Eliminar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Comprobantes tab                                                    */
/* ------------------------------------------------------------------ */

function ComprobantesTab() {
  const qc = useQueryClient();
  const [open, setOpen] = React.useState<"create" | "edit" | null>(null);
  const [editItem, setEditItem] = React.useState<ComprobanteDTO | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<ComprobanteDTO | null>(null);
  const [form, setForm] = React.useState({ codigo: "", nombre: "", serie: "", numeracion: "1", activo: true });

  const { data: lista = [] } = useQuery({
    queryKey: ["comprobantes"],
    queryFn: getComprobantes,
  });

  const createMutation = useMutation({
    mutationFn: createComprobante,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["comprobantes"] }); setOpen(null); toast.success("Comprobante creado"); },
    onError: () => toast.error("Error al crear comprobante"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ComprobanteDTO> }) => updateComprobante(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["comprobantes"] }); setOpen(null); setEditItem(null); toast.success("Comprobante actualizado"); },
    onError: () => toast.error("Error al actualizar comprobante"),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteComprobante,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["comprobantes"] }); toast.success("Comprobante eliminado"); },
    onError: () => toast.error("Error al eliminar comprobante"),
  });

  function openCreate() {
    setForm({ codigo: "", nombre: "", serie: "", numeracion: "1", activo: true });
    setOpen("create");
  }

  function openEdit(item: ComprobanteDTO) {
    setEditItem(item);
    setForm({ codigo: item.codigo, nombre: item.nombre, serie: item.serie, numeracion: String(item.numeracion), activo: item.activo });
    setOpen("edit");
  }

  function handleSave() {
    if (!form.codigo.trim() || !form.nombre.trim() || !form.serie.trim()) { toast.error("Código, nombre y serie son obligatorios"); return; }
    const payload = { codigo: form.codigo.trim(), nombre: form.nombre.trim(), serie: form.serie.trim(), numeracion: parseInt(form.numeracion) || 1, activo: form.activo };
    if (open === "create") {
      createMutation.mutate(payload);
    } else if (open === "edit" && editItem) {
      updateMutation.mutate({ id: editItem.id, data: payload });
    }
  }

  const columns: Column<ComprobanteDTO>[] = [
    { key: "codigo", header: "Código",
      render: (r) => <Badge variant="outline" className="border-slate-300 font-mono-tok">{r.codigo}</Badge> },
    { key: "nombre", header: "Nombre", sortable: true,
      render: (r) => (
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
            <FileText className="h-4 w-4" />
          </div>
          <span className="font-semibold text-ink-900">{r.nombre}</span>
        </div>
      ),
    },
    { key: "serie", header: "Serie",
      render: (r) => <span className="font-mono-tok text-sm text-slate-600">{r.serie}</span> },
    { key: "numeracion", header: "Numeración",
      render: (r) => <span className="font-mono-tok text-sm text-slate-600">{r.numeracion}</span> },
    { key: "activo", header: "Activo",
      render: (r) => <Badge variant={r.activo ? "success" : "secondary"}>{r.activo ? "Sí" : "No"}</Badge> },
    { key: "acciones", header: "Acciones",
      render: (r) => (
        <div className="flex items-center gap-1">
          <HpButton variant="ghost" size="icon" icon={Pencil} onClick={() => openEdit(r)} aria-label="Editar" />
          <HpButton variant="ghost" size="icon" icon={Trash2} className="text-hp-error hover:bg-red-50" onClick={() => setDeleteTarget(r)} aria-label="Eliminar" />
        </div>
      ),
    },
  ];

  return (
    <>
      <SectionCard
        title="Tipos de Comprobante"
        description={`${lista.length} comprobantes registrados`}
        action={<HpButton variant="primary" size="sm" icon={Plus} onClick={openCreate}>Nuevo Comprobante</HpButton>}
      >
        <DataTable columns={columns} data={lista} />
      </SectionCard>

      <Dialog open={open !== null} onOpenChange={(o) => { if (!o) { setOpen(null); setEditItem(null); } }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{open === "edit" ? "Editar comprobante" : "Nuevo comprobante"}</DialogTitle>
            <DialogDescription>{open === "edit" ? "Modifica los datos del comprobante." : "Registra un nuevo tipo de comprobante (Factura, Boleta, etc.)."}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Código SUNAT">
              <Input value={form.codigo} onChange={(e) => setForm({ ...form, codigo: e.target.value })} placeholder="01" className="font-mono-tok" />
            </Field>
            <Field label="Nombre">
              <Input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} placeholder="Factura" />
            </Field>
            <Field label="Serie">
              <Input value={form.serie} onChange={(e) => setForm({ ...form, serie: e.target.value })} placeholder="F001" className="font-mono-tok" />
            </Field>
            <Field label="Numeración inicial">
              <NumberInput value={Number(form.numeracion) || 1} onChange={(v) => setForm({ ...form, numeracion: String(v) })} placeholder="1" className="font-mono-tok" />
            </Field>
            <div className="flex items-center gap-2 sm:col-span-2">
              <input type="checkbox" id="comprobante-activo" checked={form.activo} onChange={(e) => setForm({ ...form, activo: e.target.checked })} className="h-4 w-4 rounded border-slate-300" />
              <label htmlFor="comprobante-activo" className="text-sm text-slate-600">Activo</label>
            </div>
          </div>
          <DialogFooter>
            <HpButton variant="ghost" onClick={() => { setOpen(null); setEditItem(null); }}>Cancelar</HpButton>
            <HpButton variant="primary" icon={Check} onClick={handleSave}>{open === "edit" ? "Guardar cambios" : "Crear comprobante"}</HpButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar comprobante?</AlertDialogTitle>
            <AlertDialogDescription>Se eliminará <strong>{deleteTarget?.nombre}</strong> ({deleteTarget?.codigo}).</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction className="bg-hp-error text-white hover:bg-red-700" onClick={() => { if (deleteTarget) deleteMutation.mutate(deleteTarget.id); setDeleteTarget(null); }}>Eliminar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Configuración general tab                                           */
/* ------------------------------------------------------------------ */

function ConfiguracionGeneralTab() {
  const qc = useQueryClient();
  const [form, setForm] = React.useState({
    moneda: "PEN", impuestoId: "", checkIn: "14:00", checkOut: "12:00",
    cancelacionDias: "1", cancelacionPenalidad: "50",
    formatoFecha: "DD/MM/YYYY", zonaHoraria: "America/Lima",
  });
  const [loaded, setLoaded] = React.useState(false);

  const { data: config } = useQuery({
    queryKey: ["configuracion"],
    queryFn: getConfig,
  });

  const { data: impuestos = [] } = useQuery({
    queryKey: ["impuestos"],
    queryFn: getImpuestos,
  });

  React.useEffect(() => {
    if (config && !loaded) {
      setForm({
        moneda: config.moneda,
        impuestoId: config.impuestoId ?? "",
        checkIn: config.checkIn,
        checkOut: config.checkOut,
        cancelacionDias: String(config.cancelacionDias),
        cancelacionPenalidad: String(config.cancelacionPenalidad),
        formatoFecha: config.formatoFecha,
        zonaHoraria: config.zonaHoraria,
      });
      setLoaded(true);
    }
  }, [config, loaded]);

  const updateMutation = useMutation({
    mutationFn: updateConfig,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["configuracion"] }); toast.success("Configuración guardada"); },
    onError: () => toast.error("Error al guardar configuración"),
  });

  function handleSave() {
    const payload = {
      moneda: form.moneda,
      impuestoId: form.impuestoId || null,
      checkIn: form.checkIn,
      checkOut: form.checkOut,
      cancelacionDias: parseInt(form.cancelacionDias) || 1,
      cancelacionPenalidad: parseFloat(form.cancelacionPenalidad) || 0,
      formatoFecha: form.formatoFecha,
      zonaHoraria: form.zonaHoraria,
    };
    updateMutation.mutate(payload);
  }

  return (
    <SectionCard
      title="Configuración General"
      description="Valores por defecto del sistema"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Moneda predeterminada">
          <Select value={form.moneda} onValueChange={(v) => setForm({ ...form, moneda: v })}>
            <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="PEN">PEN (Soles)</SelectItem>
              <SelectItem value="USD">USD (Dólares)</SelectItem>
              <SelectItem value="EUR">EUR (Euros)</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field label="Impuesto por defecto">
          <Select value={form.impuestoId} onValueChange={(v) => setForm({ ...form, impuestoId: v })}>
            <SelectTrigger className="w-full"><SelectValue placeholder="Seleccionar impuesto" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="">— Sin impuesto —</SelectItem>
              {impuestos.map((i) => (<SelectItem key={i.id} value={i.id}>{i.nombre} ({i.porcentaje}%)</SelectItem>))}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Hora check-in">
          <Input type="time" value={form.checkIn} onChange={(e) => setForm({ ...form, checkIn: e.target.value })} className="font-mono-tok" />
        </Field>
        <Field label="Hora check-out">
          <Input type="time" value={form.checkOut} onChange={(e) => setForm({ ...form, checkOut: e.target.value })} className="font-mono-tok" />
        </Field>
        <Field label="Días cancelación sin cargo">
          <NumberInput value={Number(form.cancelacionDias) || 0} onChange={(v) => setForm({ ...form, cancelacionDias: String(v) })} className="font-mono-tok" />
        </Field>
        <Field label="Penalidad cancelación (%)">
          <NumberInput step="0.01" decimal value={Number(form.cancelacionPenalidad) || 0} onChange={(v) => setForm({ ...form, cancelacionPenalidad: String(v) })} className="font-mono-tok" />
        </Field>
        <Field label="Formato de fecha">
          <Select value={form.formatoFecha} onValueChange={(v) => setForm({ ...form, formatoFecha: v })}>
            <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
              <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
              <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field label="Zona horaria">
          <Select value={form.zonaHoraria} onValueChange={(v) => setForm({ ...form, zonaHoraria: v })}>
            <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="America/Lima">America/Lima (UTC-5)</SelectItem>
              <SelectItem value="America/Bogota">America/Bogota (UTC-5)</SelectItem>
              <SelectItem value="America/Mexico_City">America/Mexico City (UTC-6)</SelectItem>
              <SelectItem value="America/Argentina/Buenos_Aires">America/Buenos Aires (UTC-3)</SelectItem>
              <SelectItem value="America/Santiago">America/Santiago (UTC-4)</SelectItem>
              <SelectItem value="America/New_York">America/New York (UTC-5)</SelectItem>
              <SelectItem value="Europe/Madrid">Europe/Madrid (UTC+1)</SelectItem>
              <SelectItem value="UTC">UTC</SelectItem>
            </SelectContent>
          </Select>
        </Field>
      </div>
      <div className="mt-6 flex justify-end gap-2 border-t border-slate-100 pt-4">
        <HpButton variant="primary" icon={Save} onClick={handleSave}>Guardar cambios</HpButton>
      </div>
    </SectionCard>
  );
}

/* ------------------------------------------------------------------ */
/* Main view                                                           */
/* ------------------------------------------------------------------ */

export function ConfiguracionView() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader
        title="Configuración"
        breadcrumb={["App", "Configuración"]}
        description="Ajustes generales del sistema"
      />

      <Tabs defaultValue="servicios" className="w-full">
        <TabsList className="h-auto flex-wrap gap-1 bg-slate-100 p-1.5">
          <TabsTrigger value="servicios" className="gap-1.5">
            <CreditCard className="h-4 w-4" /> Servicios
          </TabsTrigger>
          <TabsTrigger value="pagos" className="gap-1.5">
            <CreditCard className="h-4 w-4" /> Métodos de pago
          </TabsTrigger>
          <TabsTrigger value="impuestos" className="gap-1.5">
            <Percent className="h-4 w-4" /> Impuestos
          </TabsTrigger>
          <TabsTrigger value="comprobantes" className="gap-1.5">
            <FileText className="h-4 w-4" /> Comprobantes
          </TabsTrigger>
          <TabsTrigger value="general" className="gap-1.5">
            <SlidersHorizontal className="h-4 w-4" /> General
          </TabsTrigger>
        </TabsList>

        <TabsContent value="servicios" className="mt-4">
          <ServiciosTab />
        </TabsContent>
        <TabsContent value="pagos" className="mt-4">
          <MetodosPagoTab />
        </TabsContent>
        <TabsContent value="impuestos" className="mt-4">
          <ImpuestosTab />
        </TabsContent>
        <TabsContent value="comprobantes" className="mt-4">
          <ComprobantesTab />
        </TabsContent>
        <TabsContent value="general" className="mt-4">
          <ConfiguracionGeneralTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default ConfiguracionView;
