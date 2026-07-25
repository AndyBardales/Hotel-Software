"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  UserPlus, Pencil, Trash2, Mail, Shield, KeyRound, Building2,
} from "lucide-react";
import { toast } from "sonner";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { getUsuarios, createUsuario, updateUsuario, deleteUsuario } from "@/lib/hotel/api/usuarios";
import { getRoles } from "@/lib/hotel/api/roles";
import { getSucursales } from "@/lib/hotel/api/sucursales";
import { getEmpresas } from "@/lib/hotel/api/empresas";
import type { UsuarioDTO } from "@/lib/hotel/types";
import { rolLabels, rolColors, useNav } from "@/lib/hotel/store";
import {
  HpButton, PageHeader, SearchBar, DataTable, RolBadge, EstadoBadge,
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
import { Switch } from "@/components/ui/switch";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

function formatDate(iso: string) {
  const [y, m, d] = iso.split("T")[0].split("-");
  return `${d}/${m}/${y}`;
}

function initials(nombre: string) {
  return nombre.split(" ").slice(0, 2).map((s) => s[0]).join("").toUpperCase();
}

export default function PersonalView() {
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
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.correo.trim())) {
      toast.error("Correo electrónico inválido");
      return;
    }
    if (!editing && !form.password) {
      toast.error("La contraseña es obligatoria para nuevos usuarios");
      return;
    }
    if (!editing && form.password.length < 6) {
      toast.error("La contraseña debe tener al menos 6 caracteres");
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
    <div className="space-y-6">
      <PageHeader title="Personal" breadcrumb={["App", "Personal"]} description="Gestión de usuarios y roles"
        actions={<HpButton icon={UserPlus} onClick={openCreate}>Nuevo Usuario</HpButton>}
      />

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
                <Label htmlFor="nombre" className="text-xs font-semibold text-ink-800">Nombre completo <span className="text-hp-error">*</span></Label>
                <Input id="nombre" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} placeholder="Ej. Carlos Mendoza" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="correo" className="text-xs font-semibold text-ink-800">Correo <span className="text-hp-error">*</span></Label>
                <Input id="correo" type="email" value={form.correo} onChange={(e) => setForm({ ...form, correo: e.target.value })} placeholder="usuario@hotelpe.com" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-xs font-semibold text-ink-800">
                  Contraseña {editing && <span className="text-slate-400">(dejar vacío para no cambiar)</span>}{!editing && <span className="text-hp-error">*</span>}
                </Label>
                <Input id="password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="rol" className="text-xs font-semibold text-ink-800">Rol <span className="text-hp-error">*</span></Label>
                <Select value={form.rolId} onValueChange={(v) => setForm({ ...form, rolId: v })}>
                  <SelectTrigger id="rol" className="w-full"><SelectValue placeholder="Seleccionar rol" /></SelectTrigger>
                  <SelectContent>
                    {roles.map((r) => (<SelectItem key={r.id} value={r.id}>{rolLabels[r.nombre] ?? r.nombre}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="empresa" className="text-xs font-semibold text-ink-800">Empresa</Label>
                <Select value={form.empresaId} onValueChange={(v) => setForm({ ...form, empresaId: v, sucursalId: "" })}>
                  <SelectTrigger id="empresa" className="w-full"><SelectValue placeholder="Sin empresa (SUPER_ADMIN)" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">— Sin empresa —</SelectItem>
                    {empresas.map((e) => (<SelectItem key={e.id} value={e.id}>{e.nombreComercial}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="sucursal" className="text-xs font-semibold text-ink-800">Sucursal</Label>
                <Select value={form.sucursalId} onValueChange={(v) => setForm({ ...form, sucursalId: v })}>
                  <SelectTrigger id="sucursal" className="w-full"><SelectValue placeholder="Todas las sucursales" /></SelectTrigger>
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
                  <Label htmlFor="estado" className="text-xs font-semibold text-ink-800">Estado del usuario</Label>
                  <p className="text-xs text-slate-500">{form.estado ? "Activo — puede iniciar sesión" : "Inactivo — acceso bloqueado"}</p>
                </div>
                <Switch id="estado" checked={form.estado} onCheckedChange={(c) => setForm({ ...form, estado: c })} />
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
