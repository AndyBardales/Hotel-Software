"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  Building2, Plus, Pencil, Trash2, ShieldAlert, Check, Mail,
  UserPlus, KeyRound, Shield,
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { rolLabels, rolColors, useNav } from "@/lib/hotel/store";
import {
  getEmpresas, createEmpresa, updateEmpresa, deleteEmpresa,
} from "@/lib/hotel/api/empresas";
import {
  getSucursales, createSucursal, updateSucursal, deleteSucursal,
} from "@/lib/hotel/api/sucursales";
import {
  getUsuarios, createUsuario, updateUsuario, deleteUsuario,
} from "@/lib/hotel/api/usuarios";
import { getRoles } from "@/lib/hotel/api/roles";
import type {
  EmpresaDTO, SucursalDTO, UsuarioDTO,
} from "@/lib/hotel/types";
import {
  PageHeader, SectionCard, HpButton, DataTable, SearchBar,
  RolBadge, EstadoBadge, type Column,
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
} from "@/components/ui/select";

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</Label>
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

function formatDate(iso: string) {
  const [y, m, d] = iso.split("T")[0].split("-");
  return `${d}/${m}/${y}`;
}

function initials(nombre: string) {
  return nombre.split(" ").slice(0, 2).map((s) => s[0]).join("").toUpperCase();
}

/* ------------------------------------------------------------------ */
/* Empresas tab                                                        */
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
          <HpButton variant="ghost" size="icon" icon={Pencil} onClick={() => openEdit(r)} aria-label="Editar" />
          <HpButton variant="ghost" size="icon" icon={Trash2} className="text-hp-error hover:bg-red-50" onClick={() => setDeleteTarget(r)} aria-label="Eliminar" />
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
          <HpButton variant="primary" size="sm" icon={Plus} onClick={openCreate}>Nueva Empresa</HpButton>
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
            <AlertDialogAction className="bg-hp-error text-white hover:bg-red-700" onClick={() => { if (deleteTarget) deleteMutation.mutate(deleteTarget.id); setDeleteTarget(null); }}>Eliminar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Sucursales tab                                                      */
/* ------------------------------------------------------------------ */

function SucursalTab() {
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
          <HpButton variant="ghost" size="icon" icon={Pencil} onClick={() => openEdit(r)} aria-label="Editar" />
          <HpButton variant="ghost" size="icon" icon={Trash2} className="text-hp-error hover:bg-red-50" onClick={() => setDeleteId(r.id)} aria-label="Eliminar" />
        </div>
      ),
    },
  ];

  return (
    <>
      <SectionCard
        title="Sucursales"
        description={`${lista.length} sucursales registradas`}
        action={
          <HpButton variant="primary" size="sm" icon={Plus} onClick={openCreate}>Nueva Sucursal</HpButton>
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
              Esta acción no se puede deshacer. La sucursal será removida del listado.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction className="bg-hp-error text-white hover:bg-red-700" onClick={() => { if (deleteId) deleteMutation.mutate(deleteId); setDeleteId(null); }}>Eliminar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Usuarios tab                                                        */
/* ------------------------------------------------------------------ */

function UsuariosTab() {
  const qc = useQueryClient();
  const { data: usuarios = [] } = useQuery({ queryKey: ["usuarios"], queryFn: getUsuarios });
  const { data: roles = [] } = useQuery({ queryKey: ["roles"], queryFn: getRoles });
  const { data: sucursales = [] } = useQuery({ queryKey: ["sucursales"], queryFn: getSucursales });
  const { data: empresas = [] } = useQuery({ queryKey: ["empresas"], queryFn: getEmpresas });

  const createMutation = useMutation({
    mutationFn: createUsuario,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["usuarios"] }); setDialogOpen(false); toast.success("Usuario creado"); },
    onError: () => toast.error("Error al crear usuario"),
  });

  const editMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateUsuario(id, data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["usuarios"] }); setDialogOpen(false); toast.success("Usuario actualizado"); },
    onError: () => toast.error("Error al actualizar usuario"),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteUsuario,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["usuarios"] }); toast.success("Usuario eliminado"); },
    onError: () => toast.error("Error al eliminar usuario"),
  });

  const [search, setSearch] = React.useState("");
  const [filtroRol, setFiltroRol] = React.useState<string>("todos");
  const [filtroSucursal, setFiltroSucursal] = React.useState<string>("todas");
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<UsuarioDTO | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<UsuarioDTO | null>(null);
  const [form, setForm] = React.useState({
    nombre: "", correo: "", password: "", rolId: "", empresaId: "", sucursalId: "", estado: true,
  });

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return usuarios.filter((u) => {
      const matchSearch = !q || u.nombre.toLowerCase().includes(q) || u.correo.toLowerCase().includes(q);
      const matchRol = filtroRol === "todos" || u.rolNombre === filtroRol;
      const matchSuc = filtroSucursal === "todas" || u.sucursalNombre === filtroSucursal || u.sucursalId === filtroSucursal;
      return matchSearch && matchRol && matchSuc;
    });
  }, [usuarios, search, filtroRol, filtroSucursal]);

  const openCreate = () => {
    setEditing(null);
    setForm({ nombre: "", correo: "", password: "", rolId: "", empresaId: "", sucursalId: "", estado: true });
    setDialogOpen(true);
  };

  const openEdit = (u: UsuarioDTO) => {
    setEditing(u);
    setForm({
      nombre: u.nombre,
      correo: u.correo,
      password: "",
      rolId: u.rolId,
      empresaId: u.empresaId ?? "",
      sucursalId: u.sucursalId ?? "",
      estado: u.estado === "Activo",
    });
    setDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nombre.trim() || !form.correo.trim() || !form.rolId) {
      toast.error("Nombre, correo y rol son obligatorios");
      return;
    }
    if (!editing && !form.password) {
      toast.error("La contraseña es obligatoria para nuevos usuarios");
      return;
    }
    const payload: any = {
      nombre: form.nombre.trim(),
      correo: form.correo.trim(),
      rolId: form.rolId,
      empresaId: form.empresaId || null,
      sucursalId: form.sucursalId || null,
      estado: form.estado ? "Activo" : "Inactivo",
      fecha: new Date().toISOString().split("T")[0],
    };
    if (form.password) payload.password = form.password;
    if (editing) {
      editMutation.mutate({ id: editing.id, data: payload });
    } else {
      createMutation.mutate(payload as any);
    }
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id);
    setDeleteTarget(null);
  };

  const columns: Column<UsuarioDTO>[] = [
    { key: "usuario", header: "Usuario", sortable: true,
      render: (u) => (
        <div className="flex items-center gap-3">
          <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white", rolColors[u.rolNombre ?? "SUPER_ADMIN"])}>
            {initials(u.nombre)}
          </div>
          <div className="min-w-0">
            <p className="truncate font-medium text-ink-900">{u.nombre}</p>
            <p className="flex items-center gap-1 truncate text-xs text-slate-500"><Mail className="h-3 w-3" /> {u.correo}</p>
          </div>
        </div>
      ),
    },
    { key: "rol", header: "Rol", sortable: true, render: (u) => <RolBadge rol={u.rolNombre ?? ""} /> },
    { key: "sucursal", header: "Sucursal", sortable: true,
      render: (u) => (
        <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
          <Building2 className="h-3 w-3" />
          {u.sucursalNombre ?? "Todas"}
        </span>
      ),
    },
    { key: "estado", header: "Estado", sortable: true, render: (u) => <EstadoBadge estado={u.estado} /> },
    { key: "fecha", header: "Fecha registro", sortable: true, render: (u) => <span className="font-mono-tok text-xs text-slate-600">{formatDate(u.createdAt)}</span> },
    { key: "acciones", header: "Acciones",
      render: (u) => (
        <div className="flex items-center gap-1">
          <button onClick={() => openEdit(u)} className="flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-flame-50 hover:text-flame-600" aria-label={`Editar ${u.nombre}`}><Pencil className="h-4 w-4" /></button>
          <button onClick={() => setDeleteTarget(u)} className="flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-red-50 hover:text-hp-error" aria-label={`Eliminar ${u.nombre}`}><Trash2 className="h-4 w-4" /></button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{usuarios.length} usuarios registrados</p>
        </div>
        <HpButton icon={UserPlus} onClick={openCreate}>Nuevo Usuario</HpButton>
      </div>

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
        <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400"><Shield className="h-3.5 w-3.5" /> Roles:</span>
        {roles.map((r) => (
          <span key={r.id} className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold", rolColors[r.nombre])}>{rolLabels[r.nombre] ?? r.nombre}</span>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <SearchBar value={search} onChange={setSearch} placeholder="Buscar por nombre o correo..." className="lg:col-span-2" />
        <Select value={filtroRol} onValueChange={setFiltroRol}>
          <SelectTrigger className="w-full"><SelectValue placeholder="Todos los roles" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos los roles</SelectItem>
            {roles.map((r) => (<SelectItem key={r.id} value={r.nombre}>{rolLabels[r.nombre] ?? r.nombre}</SelectItem>))}
          </SelectContent>
        </Select>
        <Select value={filtroSucursal} onValueChange={setFiltroSucursal}>
          <SelectTrigger className="w-full"><SelectValue placeholder="Todas las sucursales" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="todas">Todas las sucursales</SelectItem>
            {sucursales.map((s) => (<SelectItem key={s.id} value={s.nombre}>{s.nombre}</SelectItem>))}
          </SelectContent>
        </Select>
      </div>

      <DataTable columns={columns} data={filtered} pageSize={8} emptyMessage="No se encontraron usuarios" />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[520px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-display">
              {editing ? <><Pencil className="h-5 w-5 text-flame-600" /> Editar Usuario</> : <><UserPlus className="h-5 w-5 text-flame-600" /> Nuevo Usuario</>}
            </DialogTitle>
            <DialogDescription>{editing ? "Actualice los datos del usuario." : "Complete el formulario para crear un nuevo usuario."}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="admin-nombre" className="text-xs font-semibold text-ink-800">Nombre completo <span className="text-hp-error">*</span></Label>
                <Input id="admin-nombre" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} placeholder="Ej. Carlos Mendoza" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="admin-correo" className="text-xs font-semibold text-ink-800">Correo <span className="text-hp-error">*</span></Label>
                <Input id="admin-correo" type="email" value={form.correo} onChange={(e) => setForm({ ...form, correo: e.target.value })} placeholder="usuario@hotelpe.com" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="admin-password" className="text-xs font-semibold text-ink-800">
                  Contraseña {editing && <span className="text-slate-400">(dejar vacío para no cambiar)</span>}{!editing && <span className="text-hp-error">*</span>}
                </Label>
                <Input id="admin-password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="admin-rol" className="text-xs font-semibold text-ink-800">Rol <span className="text-hp-error">*</span></Label>
                <Select value={form.rolId} onValueChange={(v) => setForm({ ...form, rolId: v })}>
                  <SelectTrigger id="admin-rol" className="w-full"><SelectValue placeholder="Seleccionar rol" /></SelectTrigger>
                  <SelectContent>
                    {roles.map((r) => (<SelectItem key={r.id} value={r.id}>{rolLabels[r.nombre] ?? r.nombre}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="admin-empresa" className="text-xs font-semibold text-ink-800">Empresa</Label>
                <Select value={form.empresaId} onValueChange={(v) => setForm({ ...form, empresaId: v, sucursalId: "" })}>
                  <SelectTrigger id="admin-empresa" className="w-full"><SelectValue placeholder="Sin empresa (SUPER_ADMIN)" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">— Sin empresa —</SelectItem>
                    {empresas.map((e) => (<SelectItem key={e.id} value={e.id}>{e.nombreComercial}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="admin-sucursal" className="text-xs font-semibold text-ink-800">Sucursal</Label>
                <Select value={form.sucursalId} onValueChange={(v) => setForm({ ...form, sucursalId: v })}>
                  <SelectTrigger id="admin-sucursal" className="w-full"><SelectValue placeholder="Todas las sucursales" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">— Todas las sucursales —</SelectItem>
                    {sucursales.filter((s) => !form.empresaId || s.empresaId === form.empresaId).map((s) => (
                      <SelectItem key={s.id} value={s.id}>{s.nombre}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-3 py-2.5 sm:col-span-2">
                <div>
                  <Label htmlFor="admin-estado" className="text-xs font-semibold text-ink-800">Estado del usuario</Label>
                  <p className="text-xs text-slate-500">{form.estado ? "Activo — puede iniciar sesión" : "Inactivo — acceso bloqueado"}</p>
                </div>
                <Switch id="admin-estado" checked={form.estado} onCheckedChange={(c) => setForm({ ...form, estado: c })} />
              </div>
            </div>
            <DialogFooter className="pt-2">
              <HpButton type="button" variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</HpButton>
              <HpButton type="submit">{editing ? "Guardar cambios" : "Crear usuario"}</HpButton>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2"><Trash2 className="h-5 w-5 text-hp-error" /> ¿Eliminar usuario?</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminará <strong>{deleteTarget?.nombre}</strong> ({deleteTarget?.correo}).
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-hp-error text-white hover:bg-red-700">Sí, eliminar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Main AdminView                                                      */
/* ------------------------------------------------------------------ */

export default function AdminView() {
  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        title="Administración"
        breadcrumb={["App", "Administración"]}
        description="Gestión centralizada del sistema — solo visible para Super Admin"
      />

      <Tabs defaultValue="empresas" className="w-full">
        <TabsList className="h-auto flex-wrap gap-1 bg-slate-100 p-1.5">
          <TabsTrigger value="empresas" className="gap-1.5">
            <Building2 className="h-4 w-4" /> Empresas
          </TabsTrigger>
          <TabsTrigger value="sucursales" className="gap-1.5">
            <Building2 className="h-4 w-4" /> Sucursales
          </TabsTrigger>
          <TabsTrigger value="usuarios" className="gap-1.5">
            <UserPlus className="h-4 w-4" /> Usuarios
          </TabsTrigger>
        </TabsList>

        <TabsContent value="empresas" className="mt-4">
          <EmpresaTab />
        </TabsContent>
        <TabsContent value="sucursales" className="mt-4">
          <SucursalTab />
        </TabsContent>
        <TabsContent value="usuarios" className="mt-4">
          <UsuariosTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
