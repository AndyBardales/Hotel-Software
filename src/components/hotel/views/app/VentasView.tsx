"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  Plus, Check, Banknote, Receipt, TrendingUp, CreditCard,
  Trash2, Eye, XCircle, Printer, FileText,
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend,
} from "recharts";

import { cn } from "@/lib/utils";
import { useNav } from "@/lib/hotel/store";
import { getVentas, createVenta, anularVenta, createComprobanteVenta } from "@/lib/hotel/api/ventas";
import { getServicios } from "@/lib/hotel/api/servicios";
import { getProductos } from "@/lib/hotel/api/productos";
import { getHuespedes } from "@/lib/hotel/api/huespedes";
import { getMetodosPago } from "@/lib/hotel/api/metodos-pago";
import { getReservas } from "@/lib/hotel/api/reservas";
import { getConfig } from "@/lib/hotel/api/configuracion";
import type { VentaDTO, VentaItemDTO, ServicioDTO, ProductoDTO, HuespedDTO, MetodoPagoDTO, ReservaDTO, ConfiguracionDTO } from "@/lib/hotel/types";
import {
  PageHeader, HpButton, DataTable, StatCard, SearchBar, StatusBadge, EmptyState,
  type Column,
} from "@/components/hotel/ui";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
  DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { NumberInput } from "@/components/ui/number-input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

const formatSol = (n: number) =>
  `S/ ${n.toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const COLORS = ["#059669", "#2563eb", "#7c3aed", "#d97706", "#9333ea", "#0891b2", "#1d4ed8", "#64748b"];

/* ------------------------------------------------------------------ */
/* Detalle Venta Dialog                                                */
/* ------------------------------------------------------------------ */
function DetalleVentaDialog({
  open, onOpenChange, venta,
  onGenerarComprobante,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  venta: VentaDTO | null;
  onGenerarComprobante: (v: VentaDTO) => void;
}) {
  if (!venta) return null;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Venta #{venta.id.slice(0, 8)}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between border-b pb-2">
            <span className="text-slate-500">Fecha</span>
            <span>{new Date(venta.fecha).toLocaleString("es-PE")}</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-slate-500">Cliente</span>
            <span className="font-semibold">
              {venta.huesped
                ? `${venta.huesped.nombre} ${venta.huesped.apellido}`
                : venta.cliente ?? "—"}
            </span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-slate-500">Método de pago</span>
            <span>{venta.metodoPago?.nombre}</span>
          </div>
          <div className="flex justify-between border-b pb-2">
            <span className="text-slate-500">Estado</span>
            <StatusBadge tone={venta.estado === "COMPLETADA" ? "success" : "error"}>
              {venta.estado === "COMPLETADA" ? "Completada" : "Anulada"}
            </StatusBadge>
          </div>

          <div className="pt-2">
            <p className="mb-2 text-xs font-semibold uppercase text-slate-500">Items</p>
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b text-slate-400">
                  <th className="pb-1 text-left">Producto / Servicio</th>
                  <th className="pb-1 text-right">Cant.</th>
                  <th className="pb-1 text-right">P.Unit</th>
                  <th className="pb-1 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {venta.items?.map((item) => (
                  <tr key={item.id} className="border-b border-dashed">
                    <td className="py-1 text-ink-900">{item.nombre}</td>
                    <td className="py-1 text-right">{item.cantidad}</td>
                    <td className="py-1 text-right">{formatSol(item.precioUnitario)}</td>
                    <td className="py-1 text-right font-medium">{formatSol(item.subtotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-1 border-t pt-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Subtotal</span>
              <span>{formatSol(venta.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">IGV</span>
              <span>{formatSol(venta.igv)}</span>
            </div>
            <div className="flex justify-between border-t pt-1 text-base font-bold">
              <span>Total</span>
              <span className="text-flame-600">{formatSol(venta.total)}</span>
            </div>
          </div>
        </div>
        <DialogFooter className="gap-2">
          <HpButton variant="ghost" onClick={() => onOpenChange(false)}>Cerrar</HpButton>
          {venta.estado === "COMPLETADA" && (
            <HpButton variant="soft" icon={FileText} onClick={() => { onGenerarComprobante(venta); onOpenChange(false); }}>
              Comprobante
            </HpButton>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/* Comprobante Dialog                                                  */
/* ------------------------------------------------------------------ */
function ComprobanteDialog({
  open, onOpenChange, venta,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  venta: VentaDTO | null;
}) {
  const [tipo, setTipo] = React.useState<"BOLETA" | "FACTURA">("BOLETA");
  const [ruc, setRuc] = React.useState("");
  const [razonSocial, setRazonSocial] = React.useState("");
  const [doc, setDoc] = React.useState<{ serie: string; numero: string; tipo: string } | null>(null);
  const queryClient = useQueryClient();

  React.useEffect(() => {
    if (open) { setDoc(null); setTipo("BOLETA"); setRuc(""); setRazonSocial(""); }
  }, [open]);

  const genMut = useMutation({
    mutationFn: () => {
      if (!venta) throw new Error("No venta");
      return createComprobanteVenta(venta.id, {
        tipo,
        ...(tipo === "FACTURA" ? { ruc, razonSocial } : {}),
      });
    },
    onSuccess: (data) => {
      setDoc(data);
      queryClient.invalidateQueries({ queryKey: ["ventas"] });
      toast.success("Comprobante generado");
    },
    onError: () => toast.error("Error al generar comprobante"),
  });

  if (!venta) return null;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Generar Comprobante</DialogTitle>
        </DialogHeader>
        {!doc ? (
          <div className="space-y-4 py-2">
            <RadioGroup value={tipo} onValueChange={(v) => setTipo(v as typeof tipo)}>
              <div className="flex items-center gap-2 rounded-lg border p-3">
                <RadioGroupItem value="BOLETA" id="boleta" />
                <Label htmlFor="boleta" className="cursor-pointer">Boleta (consumidor final)</Label>
              </div>
              <div className="flex items-center gap-2 rounded-lg border p-3">
                <RadioGroupItem value="FACTURA" id="factura" />
                <Label htmlFor="factura" className="cursor-pointer">Factura (con RUC)</Label>
              </div>
            </RadioGroup>
            {tipo === "FACTURA" && (
              <div className="space-y-3 pl-2">
                <div>
                  <Label>RUC</Label>
                  <Input value={ruc} onChange={(e) => setRuc(e.target.value)} placeholder="20123456789" />
                </div>
                <div>
                  <Label>Razón Social</Label>
                  <Input value={razonSocial} onChange={(e) => setRazonSocial(e.target.value)} placeholder="Nombre de empresa" />
                </div>
              </div>
            )}
            <p className="text-sm text-slate-500">
              Total: <strong>{formatSol(venta.total)}</strong>
            </p>
          </div>
        ) : (
          <div className="space-y-3 py-4 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <Check className="h-8 w-8" />
            </div>
            <p className="text-lg font-semibold text-ink-900">Comprobante generado</p>
            <p className="text-sm text-slate-500">
              {doc.tipo}: <strong>{doc.serie}-{doc.numero}</strong>
            </p>
            <HpButton icon={Printer} onClick={() => window.print()}>Imprimir</HpButton>
          </div>
        )}
        <DialogFooter>
          <HpButton variant="ghost" onClick={() => onOpenChange(false)}>Cerrar</HpButton>
          {!doc && (
            <HpButton onClick={() => genMut.mutate()} loading={genMut.isPending} disabled={tipo === "FACTURA" && (!ruc || !razonSocial)}>
              Generar
            </HpButton>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/* Nueva Venta Dialog                                                  */
/* ------------------------------------------------------------------ */
interface LineItem {
  id: string;
  tipo: "PRODUCTO" | "SERVICIO";
  itemId: string;
  nombre: string;
  cantidad: number;
  precioUnitario: number;
}

let lineItemId = 0;
const newLineItem = (): LineItem => ({
  id: String(++lineItemId),
  tipo: "PRODUCTO",
  itemId: "",
  nombre: "",
  cantidad: 1,
  precioUnitario: 0,
});

function NuevaVentaDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const queryClient = useQueryClient();
  const [metodoPagoId, setMetodoPagoId] = React.useState("");
  const [huespedId, setHuespedId] = React.useState("");
  const [reservaId, setReservaId] = React.useState("");
  const [clienteNombre, setClienteNombre] = React.useState("");
  const [clienteDoc, setClienteDoc] = React.useState("");
  const [servicioIds, setServicioIds] = React.useState<string[]>([]);
  const [lineItems, setLineItems] = React.useState<LineItem[]>([]);
  const [caja] = React.useState("Caja Principal");

  const { data: metodos = [] } = useQuery({ queryKey: ["metodos-pago"], queryFn: getMetodosPago });
  const { data: huespedes = [] } = useQuery({ queryKey: ["huespedes"], queryFn: getHuespedes });
  const { data: reservas = [] } = useQuery({ queryKey: ["reservas"], queryFn: getReservas });
  const { data: servicios = [] } = useQuery({ queryKey: ["servicios"], queryFn: getServicios });
  const { data: productos = [] } = useQuery({ queryKey: ["productos"], queryFn: getProductos });
  const { data: configData } = useQuery({ queryKey: ["configuracion"], queryFn: getConfig });
  const taxRate = ((configData as ConfiguracionDTO & { impuesto?: { porcentaje: number } })?.impuesto?.porcentaje ?? 0) / 100;

  const reservasActivas = reservas.filter((r) => r.estado === "CHECK_IN" || r.estado === "CONFIRMADA");
  const serviciosActivos = servicios.filter((s) => s.estado === "Activo");
  const productosActivos = productos.filter((p) => p.estado === "Activo");

  React.useEffect(() => {
    if (open) {
      setMetodoPagoId(""); setHuespedId(""); setReservaId("");
      setClienteNombre(""); setClienteDoc(""); setServicioIds([]); setLineItems([]);
    }
  }, [open]);

  const subtotal = React.useMemo(() => {
    let s = 0;
    for (const sid of servicioIds) {
      const sv = serviciosActivos.find((x) => x.id === sid);
      if (sv) s += sv.precio;
    }
    for (const item of lineItems) {
      s += item.cantidad * item.precioUnitario;
    }
    return Math.round(s * 100) / 100;
  }, [servicioIds, lineItems, serviciosActivos]);
  const igv = Math.round(subtotal * taxRate * 100) / 100;
  const total = Math.round((subtotal + igv) * 100) / 100;

  const toggleServicio = (id: string) => {
    setServicioIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const addLineItem = () => setLineItems((prev) => [...prev, newLineItem()]);
  const removeLineItem = (id: string) => setLineItems((prev) => prev.filter((x) => x.id !== id));
  const updateLineItem = (id: string, field: keyof LineItem, value: unknown) => {
    setLineItems((prev) => prev.map((item) => {
      if (item.id !== id) return item;
      const updated = { ...item, [field]: value };
      if (field === "itemId") {
        const prod = productosActivos.find((p) => p.id === value);
        if (prod) {
          updated.nombre = prod.nombre;
          updated.precioUnitario = prod.precio;
          updated.tipo = "PRODUCTO";
        }
      }
      return updated;
    }));
  };

  const createMut = useMutation({
    mutationFn: createVenta,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ventas"] });
      toast.success("Venta registrada correctamente");
      onOpenChange(false);
    },
    onError: () => toast.error("Error al registrar venta"),
  });

  const guardar = () => {
    if (!metodoPagoId) { toast.error("Selecciona un método de pago"); return; }
    if (servicioIds.length === 0 && lineItems.length === 0) {
      toast.error("Agrega al menos un servicio o producto"); return;
    }
    const items: { tipo: string; itemId?: string; nombre: string; cantidad: number; precioUnitario: number }[] = [];
    for (const sid of servicioIds) {
      const sv = serviciosActivos.find((x) => x.id === sid);
      if (sv) items.push({ tipo: "SERVICIO", itemId: sid, nombre: sv.nombre, cantidad: 1, precioUnitario: sv.precio });
    }
    for (const li of lineItems) {
      if (!li.nombre) continue;
      items.push({ tipo: li.tipo, itemId: li.itemId || undefined, nombre: li.nombre, cantidad: li.cantidad, precioUnitario: li.precioUnitario });
    }
    createMut.mutate({
      metodoPagoId,
      huespedId: huespedId || null,
      reservaId: reservaId || null,
      cliente: clienteNombre || null,
      documento: clienteDoc || null,
      caja,
      items,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Nueva Venta</DialogTitle>
          <DialogDescription>Registra una venta en el punto de venta</DialogDescription>
        </DialogHeader>
        <div className="space-y-5 py-2">
          {/* Método de pago */}
          <div>
            <Label>Método de pago *</Label>
            <Select value={metodoPagoId} onValueChange={setMetodoPagoId}>
              <SelectTrigger><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
              <SelectContent>
                {metodos.map((m) => <SelectItem key={m.id} value={m.id}>{m.nombre}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {/* Cliente row */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label>Huésped (opcional)</Label>
              <Select value={huespedId} onValueChange={setHuespedId}>
                <SelectTrigger><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
                <SelectContent>
                  {huespedes.map((h) => (
                    <SelectItem key={h.id} value={h.id}>{h.nombre} {h.apellido} — {h.documento}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Reserva (opcional)</Label>
              <Select value={reservaId} onValueChange={setReservaId}>
                <SelectTrigger><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
                <SelectContent>
                  {reservasActivas.map((r) => (
                    <SelectItem key={r.id} value={r.id}>#{r.id.slice(0, 6)} — {r.huesped}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Walk-in client */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label>Cliente (walk-in)</Label>
              <Input value={clienteNombre} onChange={(e) => setClienteNombre(e.target.value)} placeholder="Nombre" />
            </div>
            <div>
              <Label>Documento</Label>
              <Input value={clienteDoc} onChange={(e) => setClienteDoc(e.target.value)} placeholder="DNI o RUC" />
            </div>
          </div>

          {/* Servicios */}
          <div>
            <Label>Servicios</Label>
            <div className="mt-1 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {serviciosActivos.map((sv) => (
                <button
                  key={sv.id}
                  type="button"
                  onClick={() => toggleServicio(sv.id)}
                  className={cn(
                    "flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors",
                    servicioIds.includes(sv.id)
                      ? "border-flame-600 bg-flame-50 text-flame-600"
                      : "border-slate-200 text-slate-600 hover:border-slate-300",
                  )}
                >
                  <div className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded border",
                    servicioIds.includes(sv.id) ? "border-flame-600 bg-flame-600 text-white" : "border-slate-300",
                  )}>
                    {servicioIds.includes(sv.id) && <Check className="h-3 w-3" strokeWidth={3} />}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium truncate">{sv.nombre}</p>
                    <p className="text-slate-400">{formatSol(sv.precio)}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Productos line items */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <Label>Productos</Label>
              <HpButton variant="ghost" size="sm" icon={Plus} onClick={addLineItem}>Agregar producto</HpButton>
            </div>
            {lineItems.length === 0 && (
              <p className="text-xs text-slate-400">Agrega productos a la venta</p>
            )}
            {lineItems.map((item) => (
              <div key={item.id} className="grid grid-cols-[1fr_70px_90px_100px_32px] items-end gap-2 rounded-lg border p-3 mb-2">
                <div className="min-w-0">
                  <Label className="text-xs">Producto</Label>
                  <Select value={item.itemId} onValueChange={(v) => updateLineItem(item.id, "itemId", v)}>
                    <SelectTrigger className="h-9 w-full"><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
                    <SelectContent>
                      {productosActivos.map((p) => (
                        <SelectItem key={p.id} value={p.id}>{p.nombre} (stock: {p.stock})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs">Cant.</Label>
                  <NumberInput value={item.cantidad} onChange={(v) => updateLineItem(item.id, "cantidad", v)} min={1} className="h-9 text-center font-mono-tok" />
                </div>
                <div>
                  <Label className="text-xs">P.Unit</Label>
                  <NumberInput value={item.precioUnitario} onChange={(v) => updateLineItem(item.id, "precioUnitario", v)} min={0} decimal step={0.5} className="h-9 text-right font-mono-tok" />
                </div>
                <div className="pt-5 text-right font-mono-tok font-semibold text-flame-600">
                  {formatSol(item.cantidad * item.precioUnitario)}
                </div>
                <button
                  onClick={() => removeLineItem(item.id)}
                  disabled={lineItems.length === 1}
                  className="flex h-9 w-8 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-red-50 hover:text-hp-error disabled:opacity-30"
                  aria-label="Quitar línea"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="rounded-lg bg-slate-50 p-4 space-y-1 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatSol(subtotal)}</span></div>
            <div className="flex justify-between"><span>IGV ({Math.round(taxRate * 100)}%)</span><span>{formatSol(igv)}</span></div>
            <div className="flex justify-between border-t pt-1 text-base font-bold">
              <span>Total</span>
              <span className="text-flame-600">{formatSol(total)}</span>
            </div>
          </div>
        </div>
        <DialogFooter>
          <HpButton variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</HpButton>
          <HpButton onClick={guardar} loading={createMut.isPending} disabled={total <= 0}>Registrar Venta</HpButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/* Main VentasView                                                     */
/* ------------------------------------------------------------------ */
export default function VentasView() {
  const queryClient = useQueryClient();
  const [search, setSearch] = React.useState("");
  const [metodoFilter, setMetodoFilter] = React.useState<string | null>(null);
  const [nuevaOpen, setNuevaOpen] = React.useState(false);
  const [detalleVenta, setDetalleVenta] = React.useState<VentaDTO | null>(null);
  const [comprobanteVenta, setComprobanteVenta] = React.useState<VentaDTO | null>(null);
  const [anularTarget, setAnularTarget] = React.useState<VentaDTO | null>(null);

  const { data: ventas = [], isLoading } = useQuery({
    queryKey: ["ventas"],
    queryFn: getVentas,
  });

  const anularMut = useMutation({
    mutationFn: anularVenta,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ventas"] });
      toast.success("Venta anulada");
      setAnularTarget(null);
    },
    onError: () => toast.error("Error al anular venta"),
  });

  const hoy = new Date().toISOString().slice(0, 10);
  const completadas = ventas.filter((v) => v.estado === "COMPLETADA");
  const completadasHoy = completadas.filter((v) => v.fecha.startsWith(hoy));

  const totalHoy = completadasHoy.reduce((s, v) => s + v.total, 0);
  const transaccionesHoy = completadasHoy.length;
  const ticketPromedio = transaccionesHoy > 0 ? totalHoy / transaccionesHoy : 0;

  const metodoCount: Record<string, number> = {};
  for (const v of completadas) {
    const nombre = v.metodoPago?.nombre ?? "Otro";
    metodoCount[nombre] = (metodoCount[nombre] ?? 0) + v.total;
  }
  const topMetodo = Object.entries(metodoCount).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—";
  const pieData = Object.entries(metodoCount).map(([name, value], i) => ({
    name, value, color: COLORS[i % COLORS.length],
  }));

  const filtered = ventas.filter((v) => {
    if (search) {
      const q = search.toLowerCase();
      const cliente = v.huesped
        ? `${v.huesped.nombre} ${v.huesped.apellido}`
        : v.cliente ?? "";
      if (!cliente.toLowerCase().includes(q) && !v.id.toLowerCase().includes(q)) return false;
    }
    if (metodoFilter && v.metodoPago?.nombre !== metodoFilter) return false;
    return true;
  });

  const columns: Column<VentaDTO>[] = [
    {
      key: "fecha",
      header: "Fecha",
      sortable: true,
      render: (r) => <span className="text-xs">{new Date(r.fecha).toLocaleString("es-PE")}</span>,
    },
    {
      key: "cliente",
      header: "Cliente",
      sortable: true,
      render: (r) => (
        <span className="font-medium text-ink-900">
          {r.huesped ? `${r.huesped.nombre} ${r.huesped.apellido}` : r.cliente ?? "—"}
        </span>
      ),
    },
    {
      key: "metodoPagoId",
      header: "Método",
      render: (r) => <span className="text-sm">{r.metodoPago?.nombre}</span>,
    },
    {
      key: "items",
      header: "Items",
      render: (r) => <span className="text-sm">{r.items?.length ?? 0}</span>,
    },
    {
      key: "total",
      header: "Total",
      sortable: true,
      render: (r) => <span className="font-semibold text-ink-900">{formatSol(r.total)}</span>,
    },
    {
      key: "estado",
      header: "Estado",
      sortable: true,
      render: (r) => (
        <StatusBadge tone={r.estado === "COMPLETADA" ? "success" : "error"}>
          {r.estado === "COMPLETADA" ? "Completada" : "Anulada"}
        </StatusBadge>
      ),
    },
    {
      key: "acciones",
      header: "Acciones",
      className: "text-right",
      render: (r) => (
        <div className="flex items-center justify-end gap-1">
          <HpButton variant="ghost" size="sm" icon={Eye} onClick={() => setDetalleVenta(r)}>Ver</HpButton>
          {r.estado === "COMPLETADA" && (
            <HpButton variant="danger" size="sm" icon={XCircle} onClick={() => setAnularTarget(r)}>Anular</HpButton>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Ventas"
        breadcrumb={["App", "Ventas"]}
        description="Punto de venta — registra y gestiona ventas"
        actions={
          <HpButton icon={Plus} onClick={() => setNuevaOpen(true)}>Nueva Venta</HpButton>
        }
      />

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard icon={Banknote} label="Total Hoy" value={formatSol(totalHoy)} tone="flame" />
        <StatCard icon={CreditCard} label="Transacciones" value={String(transaccionesHoy)} tone="info" />
        <StatCard icon={TrendingUp} label="Ticket Promedio" value={formatSol(ticketPromedio)} tone="success" />
        <StatCard icon={Receipt} label="Método Top" value={topMetodo} tone="purple" />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {/* Filter chips by payment method */}
        <div className="flex flex-wrap items-center gap-1.5">
          {pieData.map((d) => (
            <button
              key={d.name}
              onClick={() => setMetodoFilter(metodoFilter === d.name ? null : d.name)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors",
                metodoFilter === d.name
                  ? "bg-flame-100 text-flame-700 ring-1 ring-flame-400"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200",
              )}
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.color }} />
              {d.name}
            </button>
          ))}
          {metodoFilter && (
            <button onClick={() => setMetodoFilter(null)} className="text-xs text-slate-400 hover:text-slate-600">
              Limpiar
            </button>
          )}
        </div>
        <SearchBar value={search} onChange={setSearch} placeholder="Buscar cliente o ID..." className="flex-1 max-w-sm" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <DataTable columns={columns} data={filtered} emptyMessage="No hay ventas registradas" pageSize={10} />
        </div>
        {/* Pie chart */}
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h3 className="mb-3 text-sm font-semibold text-ink-900">Ventas por Método de Pago</h3>
          {pieData.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-400">Sin datos</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" strokeWidth={0}>
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: number) => formatSol(v)} />
              </PieChart>
            </ResponsiveContainer>
          )}
          <div className="mt-3 space-y-1">
            {pieData.map((d) => (
              <div key={d.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.color }} />
                  {d.name}
                </span>
                <span className="font-medium">{formatSol(d.value)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <NuevaVentaDialog open={nuevaOpen} onOpenChange={setNuevaOpen} />
      <DetalleVentaDialog
        open={!!detalleVenta}
        onOpenChange={(v) => { if (!v) setDetalleVenta(null); }}
        venta={detalleVenta}
        onGenerarComprobante={(v) => { setComprobanteVenta(v); }}
      />
      <ComprobanteDialog
        open={!!comprobanteVenta}
        onOpenChange={(v) => { if (!v) setComprobanteVenta(null); }}
        venta={comprobanteVenta}
      />
      <Dialog open={!!anularTarget} onOpenChange={(v) => { if (!v) setAnularTarget(null); }}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Anular Venta</DialogTitle>
            <DialogDescription>
              ¿Estás seguro de anular esta venta por <strong>{formatSol(anularTarget?.total ?? 0)}</strong>?
              Se revertirá el stock de los productos y se registrará un egreso en caja.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <HpButton variant="ghost" onClick={() => setAnularTarget(null)}>Cancelar</HpButton>
            <HpButton variant="danger" onClick={() => anularTarget && anularMut.mutate(anularTarget.id)} loading={anularMut.isPending}>
              Anular Venta
            </HpButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
