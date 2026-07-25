"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Check, Package, AlertTriangle, Building2 } from "lucide-react";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getProductos, createProducto, updateProducto, deleteProducto } from "@/lib/hotel/api/productos";
import { getCategorias } from "@/lib/hotel/api/categorias";
import { getUnidadesMedida } from "@/lib/hotel/api/unidades-medida";
import type { ProductoDTO } from "@/lib/hotel/types";
import { cn } from "@/lib/utils";
import {
  HpButton, PageHeader, SectionCard, DataTable, SearchBar,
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
import { NumberInput } from "@/components/ui/number-input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

const formatSol = (n: number) =>
  `S/ ${n.toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

interface FormState {
  codigo: string;
  nombre: string;
  descripcion: string;
  categoriaId: string;
  unidadId: string;
  stock: string;
  stockMinimo: string;
  precioCompra: string;
  precio: string;
  estado: string;
}

const EMPTY_FORM: FormState = {
  codigo: "", nombre: "", descripcion: "", categoriaId: "", unidadId: "",
  stock: "0", stockMinimo: "10", precioCompra: "0", precio: "", estado: "Activo",
};

export default function ProductosCrudView() {
  const qc = useQueryClient();

  const { data: productos = [] } = useQuery({
    queryKey: ["productos"],
    queryFn: getProductos,
  });

  const { data: categorias = [] } = useQuery({
    queryKey: ["categorias"],
    queryFn: getCategorias,
  });

  const { data: unidades = [] } = useQuery({
    queryKey: ["unidadesMedida"],
    queryFn: getUnidadesMedida,
  });

  const catMap = React.useMemo(() => {
    const m = new Map<string, string>();
    categorias.forEach((c) => m.set(c.id, c.nombre));
    return m;
  }, [categorias]);

  const undMap = React.useMemo(() => {
    const m = new Map<string, string>();
    unidades.forEach((u) => m.set(u.id, u.abreviatura));
    return m;
  }, [unidades]);

  const createMutation = useMutation({
    mutationFn: (data: Omit<ProductoDTO, "id" | "createdAt">) => createProducto(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["productos"] });
      setOpen(false);
      toast.success("Producto creado");
    },
    onError: () => toast.error("Error al crear producto"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<ProductoDTO> }) => updateProducto(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["productos"] });
      setOpen(false);
      toast.success("Producto actualizado");
    },
    onError: () => toast.error("Error al actualizar producto"),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteProducto,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["productos"] }),
    onError: () => toast.error("Error al eliminar producto"),
  });

  const [open, setOpen] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<ProductoDTO | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<ProductoDTO | null>(null);
  const [form, setForm] = React.useState<FormState>(EMPTY_FORM);
  const [search, setSearch] = React.useState("");

  const submitting = createMutation.isPending || updateMutation.isPending;

  const lowStock = productos.filter((p) => p.stock <= p.stockMinimo);

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return productos;
    return productos.filter((p) =>
      p.nombre.toLowerCase().includes(q) ||
      (p.codigo && p.codigo.toLowerCase().includes(q)) ||
      (p.descripcion && p.descripcion.toLowerCase().includes(q))
    );
  }, [productos, search]);

  const openCreate = () => {
    setEditTarget(null);
    setForm(EMPTY_FORM);
    setOpen(true);
  };

  const openEdit = (p: ProductoDTO) => {
    setEditTarget(p);
    setForm({
      codigo: p.codigo ?? "",
      nombre: p.nombre,
      descripcion: p.descripcion ?? "",
      categoriaId: p.categoriaId,
      unidadId: p.unidadId,
      stock: String(p.stock),
      stockMinimo: String(p.stockMinimo),
      precioCompra: String(p.precioCompra),
      precio: String(p.precio),
      estado: p.estado,
    });
    setOpen(true);
  };

  const handleSubmit = () => {
    if (!form.nombre.trim()) { toast.error("El nombre es obligatorio"); return; }
    if (!form.categoriaId) { toast.error("Selecciona una categoría"); return; }
    if (!form.unidadId) { toast.error("Selecciona una unidad de medida"); return; }
    if (!form.precio || isNaN(Number(form.precio)) || Number(form.precio) <= 0) {
      toast.error("Ingresa un precio de venta válido");
      return;
    }
    const payload = {
      codigo: form.codigo.trim() || null,
      nombre: form.nombre.trim(),
      descripcion: form.descripcion.trim() || null,
      categoriaId: form.categoriaId,
      unidadId: form.unidadId,
      stock: parseInt(form.stock) || 0,
      stockMinimo: parseInt(form.stockMinimo) || 10,
      precioCompra: parseFloat(form.precioCompra) || 0,
      precio: parseFloat(form.precio),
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
        toast.success(`Producto "${deleteTarget.nombre}" eliminado`);
        setDeleteTarget(null);
      },
    });
  };

  const columns: Column<ProductoDTO>[] = [
    { key: "nombre", header: "Producto", sortable: true,
      render: (r) => (
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-flame-50 text-flame-600">
            <Package className="h-4 w-4" />
          </div>
          <div>
            <p className="font-semibold text-ink-900">{r.nombre}</p>
            {r.codigo && <p className="text-xs text-slate-400 font-mono-tok">{r.codigo}</p>}
          </div>
        </div>
      ),
    },
    { key: "categoriaId", header: "Categoría",
      render: (r) => (
        <span className="inline-flex items-center gap-1 rounded-md bg-purple-50 px-2 py-0.5 text-xs font-medium text-purple-700">
          <Building2 className="h-3 w-3" /> {catMap.get(r.categoriaId) ?? r.categoriaId}
        </span>
      ),
    },
    { key: "stock", header: "Stock", sortable: true,
      render: (r) => (
        <span className={cn(
          "font-mono-tok font-semibold",
          r.stock <= r.stockMinimo ? "text-hp-error" : "text-ink-900"
        )}>
          {r.stock} {undMap.get(r.unidadId) ?? ""}
        </span>
      ),
    },
    { key: "precioCompra", header: "Costo", sortable: true,
      render: (r) => (
        <span className="font-mono-tok text-sm text-slate-500">{formatSol(r.precioCompra)}</span>
      ),
    },
    { key: "precio", header: "Precio Venta", sortable: true,
      render: (r) => (
        <span className="font-mono-tok font-semibold text-flame-600">{formatSol(r.precio)}</span>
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
        title="Productos"
        breadcrumb={["App", "Inventario", "Productos"]}
        description="Catálogo de productos e inventario"
        actions={
          <HpButton variant="primary" icon={Plus} onClick={openCreate}>
            Nuevo producto
          </HpButton>
        }
      />

      {lowStock.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-hp-error text-white">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="flex-1 text-sm">
            <p className="font-semibold text-red-800">
              Alerta de stock bajo ({lowStock.length} producto{lowStock.length > 1 ? "s" : ""})
            </p>
            <p className="text-red-700">
              {lowStock.map((p) => `${p.nombre} (${p.stock} ${undMap.get(p.unidadId) ?? ""})`).join(" · ")}
            </p>
          </div>
        </motion.div>
      )}

      <div className="mb-4">
        <SearchBar value={search} onChange={setSearch} placeholder="Buscar por nombre, código o descripción..." className="max-w-md" />
      </div>

      <SectionCard
        title="Inventario"
        description={`${productos.length} productos registrados`}
      >
        <DataTable columns={columns} data={filtered} />
      </SectionCard>

      <Dialog open={open} onOpenChange={(o) => { if (!o) { setOpen(false); setEditTarget(null); } }}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editTarget ? "Editar producto" : "Nuevo producto"}</DialogTitle>
            <DialogDescription>
              {editTarget ? "Actualiza los datos del producto." : "Registra un nuevo producto en el inventario."}
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-x-4 gap-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="prod-codigo" className="text-xs font-semibold text-ink-800">Código (SKU)</Label>
              <Input id="prod-codigo" value={form.codigo} className="font-mono-tok"
                onChange={(e) => setForm((f) => ({ ...f, codigo: e.target.value }))}
                placeholder="Ej: PROD-001" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prod-estado" className="text-xs font-semibold text-ink-800">Estado</Label>
              <Select value={form.estado} onValueChange={(v) => setForm((f) => ({ ...f, estado: v }))}>
                <SelectTrigger id="prod-estado"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Activo">Activo</SelectItem>
                  <SelectItem value="Inactivo">Inactivo</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5 col-span-2">
              <Label htmlFor="prod-nombre" className="text-xs font-semibold text-ink-800">Nombre <span className="text-hp-error">*</span></Label>
              <Input id="prod-nombre" value={form.nombre}
                onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
                placeholder="Ej: Agua mineral 500ml" />
            </div>
            <div className="space-y-1.5 col-span-2">
              <Label htmlFor="prod-desc" className="text-xs font-semibold text-ink-800">Descripción</Label>
              <Input id="prod-desc" value={form.descripcion}
                onChange={(e) => setForm((f) => ({ ...f, descripcion: e.target.value }))}
                placeholder="Ej: Botella de agua mineral sin gas 500ml" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prod-cat" className="text-xs font-semibold text-ink-800">Categoría <span className="text-hp-error">*</span></Label>
              <Select value={form.categoriaId} onValueChange={(v) => setForm((f) => ({ ...f, categoriaId: v }))}>
                <SelectTrigger id="prod-cat"><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
                <SelectContent>
                  {categorias.map((c) => (<SelectItem key={c.id} value={c.id}>{c.nombre}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prod-und" className="text-xs font-semibold text-ink-800">Unidad <span className="text-hp-error">*</span></Label>
              <Select value={form.unidadId} onValueChange={(v) => setForm((f) => ({ ...f, unidadId: v }))}>
                <SelectTrigger id="prod-und"><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
                <SelectContent>
                  {unidades.map((u) => (<SelectItem key={u.id} value={u.id}>{u.nombre} ({u.abreviatura})</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prod-stock" className="text-xs font-semibold text-ink-800">Stock actual</Label>
              <NumberInput id="prod-stock" min="0" value={Number(form.stock) || 0} className="font-mono-tok"
                onChange={(v) => setForm((f) => ({ ...f, stock: String(v) }))} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prod-stockmin" className="text-xs font-semibold text-ink-800">Stock mínimo</Label>
              <NumberInput id="prod-stockmin" min="0" value={Number(form.stockMinimo) || 0} className="font-mono-tok"
                onChange={(v) => setForm((f) => ({ ...f, stockMinimo: String(v) }))} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prod-pcompra" className="text-xs font-semibold text-ink-800">Precio de compra (S/)</Label>
              <NumberInput id="prod-pcompra" min="0" step="0.01" decimal value={Number(form.precioCompra) || 0} className="font-mono-tok"
                onChange={(v) => setForm((f) => ({ ...f, precioCompra: String(v) }))} placeholder="0.00" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prod-precio" className="text-xs font-semibold text-ink-800">Precio de venta (S/) <span className="text-hp-error">*</span></Label>
              <NumberInput id="prod-precio" min="0" step="0.01" decimal value={Number(form.precio) || 0} className="font-mono-tok"
                onChange={(v) => setForm((f) => ({ ...f, precio: String(v) }))} placeholder="0.00" />
            </div>
          </div>
          <DialogFooter>
            <HpButton variant="ghost" onClick={() => { setOpen(false); setEditTarget(null); }}>Cancelar</HpButton>
            <HpButton variant="primary" icon={Check} onClick={handleSubmit} loading={submitting}>
              {editTarget ? "Guardar cambios" : "Crear producto"}
            </HpButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar producto?</AlertDialogTitle>
            <AlertDialogDescription>
              ¿Eliminar el producto <strong>{deleteTarget?.nombre}</strong>? Esta acción no se puede deshacer.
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
