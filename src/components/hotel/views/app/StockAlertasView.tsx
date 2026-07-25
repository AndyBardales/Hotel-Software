"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { AlertTriangle, Package, ShoppingCart, ArrowRight, Search as SearchIcon, Building2 } from "lucide-react";

import { useQuery } from "@tanstack/react-query";
import { getProductos } from "@/lib/hotel/api/productos";
import { getCategorias } from "@/lib/hotel/api/categorias";
import { getUnidadesMedida } from "@/lib/hotel/api/unidades-medida";
import type { ProductoDTO } from "@/lib/hotel/types";
import { cn } from "@/lib/utils";
import { HpButton, PageHeader, SectionCard, DataTable, SearchBar, type Column } from "@/components/hotel/ui";
import { useNav } from "@/lib/hotel/store";

export default function StockAlertasView() {
  const { goApp } = useNav();

  const { data: productos = [] } = useQuery({ queryKey: ["productos"], queryFn: getProductos });
  const { data: categorias = [] } = useQuery({ queryKey: ["categorias"], queryFn: getCategorias });
  const { data: unidades = [] } = useQuery({ queryKey: ["unidades-medida"], queryFn: getUnidadesMedida });

  const [search, setSearch] = React.useState("");

  const catMap = React.useMemo(() => new Map(categorias.map((c) => [c.id, c.nombre])), [categorias]);
  const undMap = React.useMemo(() => new Map(unidades.map((u) => [u.id, u.nombre])), [unidades]);

  const lowStock = React.useMemo(() =>
    productos.filter((p) => p.stock <= p.stockMinimo),
    [productos]
  );

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return lowStock;
    return lowStock.filter((p) =>
      p.nombre.toLowerCase().includes(q) ||
      (p.codigo && p.codigo.toLowerCase().includes(q)) ||
      (p.descripcion && p.descripcion.toLowerCase().includes(q))
    );
  }, [lowStock, search]);

  const criticallyLow = React.useMemo(() =>
    filtered.filter((p) => p.stock === 0),
    [filtered]
  );

  const deficitTotal = React.useMemo(() =>
    filtered.reduce((acc, p) => acc + Math.max(0, p.stockMinimo - p.stock), 0),
    [filtered]
  );

  const columns: Column<ProductoDTO>[] = [
    { key: "nombre", header: "Producto", sortable: true,
      render: (r) => (
        <div className="flex items-center gap-2">
          <div className={cn(
            "flex h-8 w-8 items-center justify-center rounded-lg",
            r.stock === 0 ? "bg-red-100 text-red-600" : "bg-amber-100 text-amber-600"
          )}>
            <Package className="h-4 w-4" />
          </div>
          <div>
            <p className="font-semibold text-ink-900">{r.nombre}</p>
            {r.codigo && <p className="text-xs text-slate-400 font-mono-tok">{r.codigo}</p>}
          </div>
        </div>
      ),
    },
    { key: "stock", header: "Stock Actual", sortable: true,
      render: (r) => (
        <span className={cn(
          "font-mono-tok font-bold text-lg",
          r.stock === 0 ? "text-red-600" : "text-amber-600"
        )}>
          {r.stock}
        </span>
      ),
    },
    { key: "stockMinimo", header: "Stock Mínimo",
      render: (r) => (
        <span className="font-mono-tok text-slate-500">{r.stockMinimo}</span>
      ),
    },
    { key: "deficit", header: "Déficit",
      render: (r) => (
        <span className="font-mono-tok font-semibold text-red-500">
          -{Math.max(0, r.stockMinimo - r.stock)}
        </span>
      ),
    },
    { key: "unidadId", header: "Unidad",
      render: (r) => (
        <span className="text-sm text-slate-500">{undMap.get(r.unidadId) ?? r.unidadId}</span>
      ),
    },
    { key: "categoriaId", header: "Categoría",
      render: (r) => (
        <span className="inline-flex items-center gap-1 rounded-md bg-purple-50 px-2 py-0.5 text-xs font-medium text-purple-700">
          <Building2 className="h-3 w-3" /> {catMap.get(r.categoriaId) ?? r.categoriaId}
        </span>
      ),
    },
    { key: "acciones", header: "Acciones",
      render: (r) => (
        <div className="flex items-center gap-1">
          <HpButton variant="ghost" size="sm" icon={ArrowRight}
            onClick={() => goApp("inventario-productos")}>
            Ir
          </HpButton>
          <HpButton variant="ghost" size="sm" icon={ShoppingCart}
            onClick={() => goApp("compras")}>
            Comprar
          </HpButton>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Alertas de Stock"
        breadcrumb={["App", "Inventario", "Alertas de Stock"]}
        description="Productos con stock por debajo del mínimo"
      />

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-red-200 bg-red-50 p-4"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-500 text-white">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-red-700">{lowStock.length}</p>
              <p className="text-xs font-medium text-red-600">Productos con alerta</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="rounded-xl border border-red-200 bg-red-50 p-4"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-600 text-white">
              <Package className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-red-700">{criticallyLow.length}</p>
              <p className="text-xs font-medium text-red-600">Sin stock (0 unidades)</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="rounded-xl border border-amber-200 bg-amber-50 p-4"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500 text-white">
              <ShoppingCart className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold text-amber-700">{deficitTotal}</p>
              <p className="text-xs font-medium text-amber-600">Unidades por reponer</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Main alert list */}
      <SectionCard
        title="Productos con stock bajo"
        description={`${filtered.length} de ${productos.length} productos requieren atención`}
      >
        {lowStock.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-12 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-500">
              <Package className="h-8 w-8" />
            </div>
            <p className="text-lg font-semibold text-emerald-700">Todo en orden</p>
            <p className="text-sm text-slate-400">No hay productos con stock bajo en este momento</p>
          </div>
        ) : (
          <>
            <div className="mb-4">
              <SearchBar value={search} onChange={setSearch}
                placeholder="Buscar producto con alerta..." className="max-w-md" />
            </div>
            <DataTable columns={columns} data={filtered} />
          </>
        )}
      </SectionCard>
    </div>
  );
}
