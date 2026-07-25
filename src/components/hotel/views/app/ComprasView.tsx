"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  Plus, Eye, Check, X, ShoppingCart, Clock, CheckCircle2,
  Trash2, Package, Loader2, CreditCard, FileText, Printer,
} from "lucide-react";
import { motion } from "framer-motion";

import { cn } from "@/lib/utils";
import { useNav } from "@/lib/hotel/store";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getCompras, createCompra, updateCompra, createPagoCompra, createDocumentoPago } from "@/lib/hotel/api/compras";
import { getProductos } from "@/lib/hotel/api/productos";
import { getUnidadesMedida } from "@/lib/hotel/api/unidades-medida";
import { getProveedores } from "@/lib/hotel/api/proveedores";
import { getSucursales } from "@/lib/hotel/api/sucursales";
import { getMetodosPago } from "@/lib/hotel/api/metodos-pago";
import {
  PageHeader, HpButton, DataTable, EstadoBadge, StatCard, SearchBar,
  type Column,
} from "@/components/hotel/ui";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
  DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle,
  AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { NumberInput } from "@/components/ui/number-input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
} from "@/components/ui/select";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type CompraEstado = "PAGADA" | "PENDIENTE" | "PARCIAL" | "CANCELADA";

interface LineItem {
  id: string;
  productoId: string;
  cantidad: number;
  precio: number;
}

interface Compra {
  id: string;
  fecha: string;
  proveedor: string;
  total: number;
  saldo: number;
  estado: CompraEstado;
  items: { productoId?: string; nombre: string; cantidad: number; precio: number }[];
  sucursal?: string;
  pagos: { id: string; metodoPagoId: string; monto: number; referencia?: string | null; tarjetaMarca?: string | null; tarjetaUltimos?: string | null; codigoAut?: string | null; voucher?: string | null; cuotas?: number | null; fecha: string; metodoPagoNombre?: string }[];
  documentos: { id: string; tipo: string; serie: string; numero: string; ruc?: string | null; razonSocial?: string | null; total: number; createdAt: string }[];
}

const formatSol = (n: number) =>
  `S/ ${n.toLocaleString("es-PE", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

/* ------------------------------------------------------------------ */
/* Filter chips                                                        */
/* ------------------------------------------------------------------ */

const ESTADOS: { value: "Todas" | CompraEstado; label: string }[] = [
  { value: "Todas", label: "Todas" },
  { value: "PENDIENTE", label: "Pendiente" },
  { value: "PARCIAL", label: "Pago Parcial" },
  { value: "PAGADA", label: "Pagada" },
  { value: "CANCELADA", label: "Cancelada" },
];

function FilterChips({
  value, onChange,
}: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {ESTADOS.map((e) => (
        <button
          key={e.value}
          onClick={() => onChange(e.value)}
          className={cn(
            "h-9 rounded-full border px-4 text-sm font-medium transition-colors",
            value === e.value
              ? "border-flame-600 bg-flame-600 text-white shadow-sm"
              : "border-slate-300 bg-white text-slate-600 hover:border-slate-400 hover:bg-slate-50"
          )}
        >
          {e.label}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* New compra dialog with line items editor                            */
/* ------------------------------------------------------------------ */

function NuevaCompraDialog({
  open, onOpenChange, onCreate, productos, sucursales, proveedores, hideSucursal,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onCreate: (c: Compra) => void;
  productos: { id: string; nombre: string; precio: number; unidad: string }[];
  sucursales: { id: string; ciudad: string }[];
  proveedores: { id: string; razonSocial: string; ruc: string }[];
  hideSucursal?: boolean;
}) {
  const [proveedor, setProveedor] = React.useState("");
  const [proveedorCustom, setProveedorCustom] = React.useState(false);
  const [proveedorText, setProveedorText] = React.useState("");
  const [sucursal, setSucursal] = React.useState("Miraflores");
  const [fecha, setFecha] = React.useState(new Date().toISOString().slice(0, 10));
  const [items, setItems] = React.useState<LineItem[]>([
    { id: "li-1", productoId: productos[0]?.id ?? "", cantidad: 1, precio: productos[0]?.precio ?? 0 },
  ]);

  const getProveedorName = () => {
    if (proveedorCustom) return proveedorText;
    const found = proveedores.find((p) => p.id === proveedor);
    return found ? found.razonSocial : proveedorText;
  };

  const total = items.reduce((s, it) => s + it.cantidad * it.precio, 0);

  const addItem = () => {
    setItems((arr) => [
      ...arr,
      { id: `li-${Date.now()}`, productoId: "p1", cantidad: 1, precio: 4.5 },
    ]);
  };
  const removeItem = (id: string) =>
    setItems((arr) => arr.filter((i) => i.id !== id));
  const updateItem = (id: string, patch: Partial<LineItem>) =>
    setItems((arr) => arr.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  const reset = () => {
    setProveedor("");
    setProveedorCustom(false);
    setProveedorText("");
    setSucursal("Miraflores");
    setFecha(new Date().toISOString().slice(0, 10));
    setItems([{ id: "li-1", productoId: productos[0]?.id ?? "", cantidad: 1, precio: productos[0]?.precio ?? 0 }]);
  };

  const submit = () => {
    const proveedorName = getProveedorName();
    if (!proveedorName.trim()) {
      toast.error("Selecciona o ingresa un proveedor");
      return;
    }
    const next: Compra = {
      id: `CMP-2025-${String(100 + Math.floor(Math.random() * 900))}`,
      fecha, proveedor: proveedorName, sucursal,
      total, saldo: total,
      estado: "PENDIENTE",
      items: items.map((it) => {
        const p = productos.find((x) => x.id === it.productoId);
        return { productoId: it.productoId, nombre: p?.nombre ?? "Producto", cantidad: it.cantidad, precio: it.precio };
      }),
      pagos: [],
      documentos: [],
    };
    onCreate(next);
    reset();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Nueva orden de compra</DialogTitle>
          <DialogDescription>
            Registra una compra a proveedor. El total se calcula automáticamente.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Proveedor
            </Label>
            {proveedorCustom ? (
              <div className="flex gap-2">
                <Input
                  value={proveedorText}
                  onChange={(e) => setProveedorText(e.target.value)}
                  placeholder="Ingresa el nombre del proveedor"
                  className="flex-1"
                />
                <HpButton variant="ghost" size="sm" onClick={() => { setProveedorCustom(false); setProveedorText(""); }}>
                  Cancelar
                </HpButton>
              </div>
            ) : (
              <div className="flex gap-2">
                <Select value={proveedor} onValueChange={setProveedor}>
                  <SelectTrigger className="flex-1"><SelectValue placeholder="Seleccionar proveedor..." /></SelectTrigger>
                  <SelectContent>
                    {proveedores.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.razonSocial} ({p.ruc})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <HpButton variant="soft" size="sm" onClick={() => setProveedorCustom(true)}>
                  Otro
                </HpButton>
              </div>
            )}
          </div>
          {!hideSucursal && (
            <div>
              <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Sucursal
              </Label>
              <Select value={sucursal} onValueChange={setSucursal}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {sucursales.map((b) => (
                    <SelectItem key={b.id} value={b.ciudad}>{b.ciudad}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <div>
            <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Fecha
            </Label>
            <Input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} />
          </div>
        </div>

        {/* Line items editor */}
        <div className="rounded-xl border border-slate-200">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5">
            <p className="text-sm font-semibold text-ink-900">Detalle de productos</p>
            <HpButton variant="soft" size="sm" icon={Plus} onClick={addItem}>
              Agregar línea
            </HpButton>
          </div>
          <div className="max-h-60 overflow-y-auto scrollbar-thin">
            {items.map((it) => {
              const prod = productos.find((p) => p.id === it.productoId);
              const subtotal = it.cantidad * it.precio;
              return (
                <div
                  key={it.id}
                  className="grid grid-cols-[1fr_70px_90px_100px_32px] items-center gap-2 border-b border-slate-50 px-4 py-2 last:border-0"
                >
                  <Select
                    value={it.productoId}
                    onValueChange={(v) => updateItem(it.id, {
                      productoId: v,
                      precio: productos.find((p) => p.id === v)?.precio ?? 0,
                    })}
                  >
                    <SelectTrigger className="h-9 w-full"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {productos.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.nombre} · {formatSol(p.precio)}/{p.unidad}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <NumberInput
                    value={it.cantidad}
                    onChange={(v) => updateItem(it.id, { cantidad: v })}
                    min={1} className="h-9 text-center font-mono-tok"
                  />
                  <NumberInput
                    value={it.precio} decimal
                    onChange={(v) => updateItem(it.id, { precio: Math.max(0, v) })}
                    min={0} step="0.01" className="h-9 text-right font-mono-tok"
                  />
                  <div className="text-right font-mono-tok font-semibold text-flame-600">
                    {formatSol(subtotal)}
                  </div>
                  <button
                    onClick={() => removeItem(it.id)}
                    disabled={items.length === 1}
                    className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-red-50 hover:text-hp-error disabled:opacity-30"
                    aria-label="Quitar línea"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/60 px-4 py-2.5">
            <span className="text-xs uppercase tracking-wide text-slate-500">
              {items.length} línea(s)
            </span>
            <div className="text-right">
              <span className="mr-2 text-xs text-slate-500">Total</span>
              <span className="font-mono-tok text-lg font-bold text-flame-600">
                {formatSol(total)}
              </span>
            </div>
          </div>
        </div>

        <DialogFooter>
          <HpButton variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</HpButton>
          <HpButton variant="primary" icon={Check} onClick={submit}>
            Crear compra
          </HpButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/* Pagar dialog — multi-step wizard                                    */
/* ------------------------------------------------------------------ */

const MARCAS_TARJETA = ["Visa", "Mastercard", "American Express", "Diners Club"];

function PagarCompraDialog({
  compra, open, onOpenChange, onPagoOk,
}: {
  compra: Compra | null;
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onPagoOk?: () => void;
}) {
  const queryClient = useQueryClient();
  const { data: metodosPago = [] } = useQuery({
    queryKey: ["metodosPago"],
    queryFn: getMetodosPago,
  });

  type Step = "select" | "card-form" | "processing" | "success";
  const [step, setStep] = React.useState<Step>("select");
  const [selectedMetodoId, setSelectedMetodoId] = React.useState("");
  const [selectedMetodoNombre, setSelectedMetodoNombre] = React.useState("");
  const [monto, setMonto] = React.useState(0);
  const [referencia, setReferencia] = React.useState("");
  const [tarjetaMarca, setTarjetaMarca] = React.useState("");
  const [tarjetaUltimos, setTarjetaUltimos] = React.useState("");
  const [codigoAut, setCodigoAut] = React.useState("");
  const [voucher, setVoucher] = React.useState("");
  const [cuotas, setCuotas] = React.useState(1);
  const [pagoCreado, setPagoCreado] = React.useState<any>(null);

  const isCard = selectedMetodoNombre === "Tarjeta Débito" || selectedMetodoNombre === "Tarjeta Crédito";

  React.useEffect(() => {
    if (open && compra) {
      setStep("select");
      setSelectedMetodoId("");
      setSelectedMetodoNombre("");
      setMonto(compra.saldo > 0 ? compra.saldo : compra.total);
      setReferencia("");
      setTarjetaMarca("");
      setTarjetaUltimos("");
      setCodigoAut("");
      setVoucher("");
      setCuotas(1);
      setPagoCreado(null);
    }
  }, [open, compra]);

  const pagarMutation = useMutation({
    mutationFn: () => createPagoCompra(compra!.id, {
      metodoPagoId: selectedMetodoId,
      monto,
      referencia: referencia || undefined,
      tarjetaMarca: isCard ? tarjetaMarca : undefined,
      tarjetaUltimos: isCard ? tarjetaUltimos : undefined,
      codigoAut: isCard ? codigoAut : undefined,
      voucher: isCard ? voucher : undefined,
      cuotas: selectedMetodoNombre === "Tarjeta Crédito" ? cuotas : undefined,
    }),
    onSuccess: (data) => {
      setPagoCreado(data);
      setStep("success");
      queryClient.invalidateQueries({ queryKey: ["compras"] });
    },
  });

  const handleFinalizar = () => {
    onOpenChange(false);
    onPagoOk?.();
  };

  const handleContinue = () => {
    if (!selectedMetodoId) return;
    if (isCard) {
      setVoucher(`V-${Date.now().toString(36).toUpperCase()}`);
      setCodigoAut(String(Math.floor(100000 + Math.random() * 900000)));
      setStep("card-form");
    } else {
      setStep("processing");
      setTimeout(() => pagarMutation.mutate(), 800);
    }
  };

  if (!compra) return null;

  return (
    <Dialog open={open} onOpenChange={(o) => { if (step !== "processing") onOpenChange(o); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {step === "success" ? <CheckCircle2 className="h-5 w-5 text-emerald-500" /> : null}
            {step === "success" ? "Pago registrado" : "Registrar pago"}
          </DialogTitle>
          <DialogDescription>
            {compra.id} · {compra.proveedor} · Total <strong>{formatSol(compra.total)}</strong>
            {compra.saldo > 0 && compra.saldo < compra.total && (
              <span className="ml-2 text-amber-600">Saldo: {formatSol(compra.saldo)}</span>
            )}
          </DialogDescription>
        </DialogHeader>

        {/* Step: select method */}
        {step === "select" && (
          <div className="space-y-4">
            <div>
              <Label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Método de pago
              </Label>
              <RadioGroup value={selectedMetodoId} onValueChange={(v) => {
                setSelectedMetodoId(v);
                const mp = metodosPago.find((m) => m.id === v);
                setSelectedMetodoNombre(mp?.nombre ?? "");
              }}>
                {metodosPago.map((mp) => (
                  <label
                    key={mp.id}
                    className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 px-4 py-3 transition-colors hover:border-flame-300 has-[:checked]:border-flame-500 has-[:checked]:bg-flame-50/50"
                  >
                    <RadioGroupItem value={mp.id} />
                    <span className="text-sm font-medium text-ink-900">{mp.nombre}</span>
                  </label>
                ))}
              </RadioGroup>
            </div>
            <div>
              <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Monto a pagar
              </Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">S/</span>
                <NumberInput
                  value={monto} decimal
                  onChange={setMonto}
                  step="0.01" min={0.01}
                  max={compra.saldo > 0 ? compra.saldo : compra.total}
                  className="h-10 pl-9 font-mono-tok"
                />
              </div>
            </div>
            <div>
              <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Referencia (opcional)
              </Label>
              <Input value={referencia} onChange={(e) => setReferencia(e.target.value)} placeholder="N° de voucher, recibo, etc." />
            </div>
          </div>
        )}

        {/* Step: card form */}
        {step === "card-form" && (
          <div className="space-y-4">
            <div className="rounded-lg border border-sky-200 bg-sky-50/50 p-3 text-sm text-sky-700">
              <CreditCard className="mr-1.5 inline h-4 w-4" />
              Ingresa los datos de la tarjeta para procesar el pago
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">Marca</Label>
                <Select value={tarjetaMarca} onValueChange={setTarjetaMarca}>
                  <SelectTrigger><SelectValue placeholder="Seleccionar" /></SelectTrigger>
                  <SelectContent>
                    {MARCAS_TARJETA.map((m) => (
                      <SelectItem key={m} value={m}>{m}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">Últimos 4 dígitos</Label>
                <Input
                  value={tarjetaUltimos} maxLength={4}
                  onChange={(e) => setTarjetaUltimos(e.target.value.replace(/\D/g, ""))}
                  placeholder="4567" className="font-mono-tok"
                />
              </div>
              <div>
                <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">Código autorización</Label>
                <Input value={codigoAut} readOnly className="font-mono-tok text-emerald-600 bg-emerald-50" />
              </div>
              <div>
                <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">Voucher</Label>
                <Input value={voucher} readOnly className="font-mono-tok text-slate-600 bg-slate-50" />
              </div>
              {selectedMetodoNombre === "Tarjeta Crédito" && (
                <div>
                  <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">N° cuotas</Label>
                  <Select value={String(cuotas)} onValueChange={(v) => setCuotas(Number(v))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
                        <SelectItem key={n} value={String(n)}>{n} cuota{n > 1 ? "s" : ""}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
            <div className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
              <span className="text-sm text-slate-600">Total a cobrar</span>
              <span className="font-mono-tok font-bold text-flame-600">{formatSol(monto)}</span>
            </div>
            {selectedMetodoNombre === "Tarjeta Crédito" && cuotas > 1 && (
              <div className="rounded-lg border border-slate-200 bg-white px-4 py-3">
                <p className="text-xs text-slate-500">Simulación de cuotas</p>
                <p className="font-mono-tok text-sm font-semibold text-ink-900">
                  {cuotas} cuotas de {formatSol(monto / cuotas)}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Step: processing */}
        {step === "processing" && (
          <div className="flex flex-col items-center py-12">
            <Loader2 className="h-12 w-12 animate-spin text-flame-500" />
            <p className="mt-4 text-sm font-medium text-ink-900">Procesando pago...</p>
            <p className="mt-1 text-xs text-slate-500">Comunicándose con el POS</p>
          </div>
        )}

        {/* Step: success */}
        {step === "success" && pagoCreado && (
          <div className="space-y-4">
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-center">
              <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500" />
              <p className="mt-2 text-lg font-bold text-emerald-700">Pago exitoso</p>
              <p className="text-sm text-emerald-600">{formatSol(pagoCreado.monto)}</p>
            </div>
            <div className="rounded-lg border border-dashed border-slate-300 bg-white p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Voucher de pago</span>
                <Printer className="h-4 w-4 text-slate-400" />
              </div>
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Compra</span>
                  <span className="font-mono-tok font-medium">{compra.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Método</span>
                  <span className="font-medium">{selectedMetodoNombre}</span>
                </div>
                {isCard && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Tarjeta</span>
                      <span className="font-medium">{tarjetaMarca} **** {tarjetaUltimos}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Autorización</span>
                      <span className="font-mono-tok font-medium">{codigoAut}</span>
                    </div>
                    {selectedMetodoNombre === "Tarjeta Crédito" && cuotas > 1 && (
                      <div className="flex justify-between">
                        <span className="text-slate-500">Cuotas</span>
                        <span className="font-medium">{cuotas} x {formatSol(monto / cuotas)}</span>
                      </div>
                    )}
                  </>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-500">Voucher</span>
                  <span className="font-mono-tok font-medium">{voucher}</span>
                </div>
                <div className="border-t border-dashed border-slate-200 pt-1.5">
                  <div className="flex justify-between font-bold text-ink-900">
                    <span>Total pagado</span>
                    <span className="font-mono-tok">{formatSol(pagoCreado.monto)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <DialogFooter className={step === "processing" ? "hidden" : ""}>
          {step === "select" && (
            <>
              <HpButton variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</HpButton>
              <HpButton variant="primary" icon={CreditCard} disabled={!selectedMetodoId || monto <= 0} onClick={handleContinue}>
                Continuar
              </HpButton>
            </>
          )}
          {step === "card-form" && (
            <>
              <HpButton variant="ghost" onClick={() => setStep("select")}>Atrás</HpButton>
              <HpButton variant="primary" icon={Check} disabled={!tarjetaMarca || tarjetaUltimos.length < 4} onClick={() => { setStep("processing"); setTimeout(() => pagarMutation.mutate(), 1500); }}>
                Procesar pago POS
              </HpButton>
            </>
          )}
          {step === "success" && (
            <HpButton variant="primary" onClick={handleFinalizar}>
              Finalizar
            </HpButton>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/* Generar boleta / factura dialog                                      */
/* ------------------------------------------------------------------ */

function GenerarBoletaDialog({
  compra, open, onOpenChange,
}: {
  compra: Compra | null;
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const queryClient = useQueryClient();
  const [tipo, setTipo] = React.useState<"BOLETA" | "FACTURA">("BOLETA");
  const [ruc, setRuc] = React.useState("");
  const [razonSocial, setRazonSocial] = React.useState("");

  const docMutation = useMutation({
    mutationFn: () => createDocumentoPago(compra!.id, {
      tipo,
      ruc: tipo === "FACTURA" ? ruc : undefined,
      razonSocial: tipo === "FACTURA" ? razonSocial : undefined,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["compras"] });
      toast.success(`${tipo === "BOLETA" ? "Boleta" : "Factura"} generada correctamente`);
      onOpenChange(false);
    },
  });

  if (!compra) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-slate-500" />
            Generar comprobante
          </DialogTitle>
          <DialogDescription>{compra.id} · {formatSol(compra.total)}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">Tipo</Label>
            <RadioGroup value={tipo} onValueChange={(v) => setTipo(v as "BOLETA" | "FACTURA")}>
              <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 px-4 py-3 transition-colors has-[:checked]:border-flame-500 has-[:checked]:bg-flame-50/50">
                <RadioGroupItem value="BOLETA" />
                <div>
                  <p className="text-sm font-medium text-ink-900">Boleta de Venta</p>
                  <p className="text-xs text-slate-500">Para consumidor final</p>
                </div>
              </label>
              <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 px-4 py-3 transition-colors has-[:checked]:border-flame-500 has-[:checked]:bg-flame-50/50">
                <RadioGroupItem value="FACTURA" />
                <div>
                  <p className="text-sm font-medium text-ink-900">Factura</p>
                  <p className="text-xs text-slate-500">Con RUC y razón social</p>
                </div>
              </label>
            </RadioGroup>
          </div>

          {tipo === "FACTURA" && (
            <>
              <div>
                <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">RUC</Label>
                <Input value={ruc} onChange={(e) => setRuc(e.target.value)} placeholder="20123456789" maxLength={11} />
              </div>
              <div>
                <Label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">Razón Social</Label>
                <Input value={razonSocial} onChange={(e) => setRazonSocial(e.target.value)} placeholder="Razón social del cliente" />
              </div>
            </>
          )}
        </div>

        <DialogFooter>
          <HpButton variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</HpButton>
          <HpButton
            variant="primary" icon={FileText}
            disabled={docMutation.isPending || (tipo === "FACTURA" && (!ruc || !razonSocial))}
            onClick={() => docMutation.mutate()}
          >
            {docMutation.isPending ? "Generando..." : `Generar ${tipo === "BOLETA" ? "Boleta" : "Factura"}`}
          </HpButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/* Detail dialog                                                       */
/* ------------------------------------------------------------------ */

function CompraDetailDialog({
  compra, open, onOpenChange, onVerDocumento,
}: { compra: Compra | null; open: boolean; onOpenChange: (o: boolean) => void;   onVerDocumento?: (doc: any, items?: any[]) => void }) {
  if (!compra) return null;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="font-mono-tok text-sm text-slate-400">{compra.id}</span>
            <EstadoBadge estado={compra.estado} />
          </DialogTitle>
          <DialogDescription>
            {compra.proveedor} · {compra.fecha}
            {compra.sucursal ? ` · ${compra.sucursal}` : ""}
          </DialogDescription>
        </DialogHeader>

        <div className="overflow-hidden rounded-lg border border-slate-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Producto</th>
                <th className="px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Cant.</th>
                <th className="px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Precio</th>
                <th className="px-3 py-2 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {compra.items.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-3 py-6 text-center text-sm text-slate-400">Sin detalle de productos</td>
                </tr>
              ) : (
                compra.items.map((it, i) => (
                  <tr key={i}>
                    <td className="px-3 py-2 text-ink-900">{it.nombre}</td>
                    <td className="px-3 py-2 text-right font-mono-tok">{it.cantidad}</td>
                    <td className="px-3 py-2 text-right font-mono-tok">{formatSol(it.precio)}</td>
                    <td className="px-3 py-2 text-right font-mono-tok font-semibold">{formatSol(it.cantidad * it.precio)}</td>
                  </tr>
                ))
              )}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-200 bg-flame-50/50">
                <td colSpan={3} className="px-3 py-2 text-right text-sm font-semibold text-ink-900">Total</td>
                <td className="px-3 py-2 text-right font-mono-tok font-bold text-flame-600">{formatSol(compra.total)}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Payment info — show pagos */}
        {compra.pagos && compra.pagos.length > 0 && (
          <div className="space-y-3">
            {compra.pagos.map((pago, idx) => (
              <div key={pago.id} className="rounded-lg border border-emerald-200 bg-emerald-50/50 px-4 py-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  Pago #{idx + 1} · {pago.metodoPagoNombre ?? "—"}
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-xs text-slate-500">Monto</span>
                    <p className="font-medium text-ink-900">{formatSol(pago.monto)}</p>
                  </div>
                  <div>
                    <span className="text-xs text-slate-500">Fecha</span>
                    <p className="font-medium text-ink-900">{pago.fecha}</p>
                  </div>
                  {pago.tarjetaMarca && (
                    <div>
                      <span className="text-xs text-slate-500">Tarjeta</span>
                      <p className="font-medium text-ink-900">{pago.tarjetaMarca} **** {pago.tarjetaUltimos}</p>
                    </div>
                  )}
                  {pago.codigoAut && (
                    <div>
                      <span className="text-xs text-slate-500">Autorización</span>
                      <p className="font-mono-tok font-medium">{pago.codigoAut}</p>
                    </div>
                  )}
                  {pago.voucher && (
                    <div>
                      <span className="text-xs text-slate-500">Voucher</span>
                      <p className="font-mono-tok font-medium">{pago.voucher}</p>
                    </div>
                  )}
                  {pago.cuotas && pago.cuotas > 1 && (
                    <div>
                      <span className="text-xs text-slate-500">Cuotas</span>
                      <p className="font-medium">{pago.cuotas} x {formatSol(pago.monto / pago.cuotas)}</p>
                    </div>
                  )}
                  {pago.referencia && (
                    <div className="col-span-2">
                      <span className="text-xs text-slate-500">Referencia</span>
                      <p className="font-medium text-ink-900">{pago.referencia}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Documentos emitidos */}
        {compra.documentos && compra.documentos.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Comprobantes emitidos</p>
            {compra.documentos.map((doc) => (
              <div key={doc.id} className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3">
                <FileText className="h-5 w-5 text-slate-400" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-ink-900">
                    {doc.tipo === "BOLETA" ? "Boleta" : "Factura"} {doc.serie}-{doc.numero}
                  </p>
                  {doc.ruc && <p className="text-xs text-slate-500">{doc.ruc} · {doc.razonSocial}</p>}
                </div>
                <span className="font-mono-tok text-sm font-semibold text-flame-600">{formatSol(doc.total)}</span>
                <HpButton variant="ghost" size="icon" icon={Eye} onClick={() => onVerDocumento?.(doc, compra.items)} aria-label="Ver comprobante" />
              </div>
            ))}
          </div>
        )}

        <DialogFooter>
          <HpButton variant="outline" onClick={() => onOpenChange(false)}>Cerrar</HpButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/* Ver documento dialog                                                 */
/* ------------------------------------------------------------------ */

function VerDocumentoDialog({
  documento, items, open, onOpenChange,
}: {
  documento: { tipo: string; serie: string; numero: string; ruc?: string | null; razonSocial?: string | null; total: number; createdAt: string } | null;
  items: { nombre: string; cantidad: number; precio: number }[];
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  if (!documento) return null;
  const esFactura = documento.tipo === "FACTURA";
  const fecha = new Date(documento.createdAt).toLocaleDateString("es-PE");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <div className="rounded-lg border-2 border-dashed border-slate-300 bg-white p-6">
          <p className="text-center text-lg font-bold tracking-tight text-ink-900">HOTEL PE</p>
          <p className="text-center text-xs text-slate-500">RUC 20123456789</p>
          <div className="mx-auto my-4 h-px w-3/4 bg-slate-200" />
          <p className="text-center text-sm font-semibold uppercase text-slate-600">
            {esFactura ? "FACTURA" : "BOLETA DE VENTA"} ELECTRÓNICA
          </p>
          <p className="mt-2 text-center font-mono-tok text-lg font-bold text-ink-900">
            {documento.serie}-{documento.numero}
          </p>
          <div className="mx-auto my-4 h-px w-3/4 bg-slate-200" />
          <div className="space-y-1.5 text-left text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Fecha</span>
              <span className="font-medium">{fecha}</span>
            </div>
            {esFactura ? (
              <>
                <div className="flex justify-between">
                  <span className="text-slate-500">RUC</span>
                  <span className="font-medium">{documento.ruc}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Razón Social</span>
                  <span className="max-w-[180px] text-right font-medium">{documento.razonSocial}</span>
                </div>
              </>
            ) : (
              <div className="flex justify-between">
                <span className="text-slate-500">Cliente</span>
                <span className="font-medium">Consumidor Final</span>
              </div>
            )}
          </div>
          <div className="mx-auto my-4 h-px w-3/4 bg-slate-200" />

          {/* Items table */}
          {items.length > 0 && (
            <>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-xs font-semibold uppercase text-slate-500">
                    <th className="pb-1.5">Producto</th>
                    <th className="pb-1.5 text-right">Cant.</th>
                    <th className="pb-1.5 text-right">Precio</th>
                    <th className="pb-1.5 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((it, i) => (
                    <tr key={i}>
                      <td className="py-1.5 text-ink-900">{it.nombre}</td>
                      <td className="py-1.5 text-right font-mono-tok">{it.cantidad}</td>
                      <td className="py-1.5 text-right font-mono-tok">{formatSol(it.precio)}</td>
                      <td className="py-1.5 text-right font-mono-tok font-semibold">{formatSol(it.cantidad * it.precio)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="mx-auto my-4 h-px w-3/4 bg-slate-200" />
            </>
          )}

          <div className="flex justify-between text-base font-bold text-ink-900">
            <span>TOTAL</span>
            <span className="font-mono-tok">{formatSol(documento.total)}</span>
          </div>
          <div className="mx-auto my-4 h-px w-3/4 bg-slate-200" />
          <p className="text-center text-xs text-slate-400">Representación impresa de comprobante</p>
        </div>
        <DialogFooter>
          <HpButton variant="outline" icon={Printer} onClick={() => window.print()}>Imprimir</HpButton>
          <HpButton variant="primary" onClick={() => onOpenChange(false)}>Cerrar</HpButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/* Main view                                                           */
/* ------------------------------------------------------------------ */

export function ComprasView() {
  const { branchIndex } = useNav();
  const rol = useNav((s) => s.rol);
  const queryClient = useQueryClient();

  const { data: comprasRaw = [] } = useQuery({
    queryKey: ["compras"],
    queryFn: getCompras,
  });

  const { data: productosData = [] } = useQuery({
    queryKey: ["productos"],
    queryFn: getProductos,
  });

  const { data: undData = [] } = useQuery({
    queryKey: ["unidadesMedida"],
    queryFn: getUnidadesMedida,
  });

  const { data: proveedoresData = [] } = useQuery({
    queryKey: ["proveedores"],
    queryFn: getProveedores,
  });

  const undMap = React.useMemo(() => {
    const m = new Map<string, string>();
    undData.forEach((u) => m.set(u.id, u.abreviatura));
    return m;
  }, [undData]);

  const productos = React.useMemo(
    () => productosData.map((p) => ({ id: p.id, nombre: p.nombre, precio: p.precio, unidad: undMap.get(p.unidadId) ?? "" })),
    [productosData, undMap]
  );

  const { data: sucursalesData = [] } = useQuery({
    queryKey: ["sucursales"],
    queryFn: getSucursales,
  });

  const { data: metodosPagoData = [] } = useQuery({
    queryKey: ["metodosPago"],
    queryFn: getMetodosPago,
  });

  const createMutation = useMutation({
    mutationFn: createCompra,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["compras"] }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...data }: { id: string; estado: string }) =>
      updateCompra(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["compras"] }),
  });

  const compras: Compra[] = comprasRaw.map((c: any) => ({
    ...c,
    estado: c.estado as CompraEstado,
    items: c.items ?? [],
    pagos: c.pagos ?? [],
    documentos: c.documentos ?? [],
  }));

  const [filter, setFilter] = React.useState("Todas");
  const [search, setSearch] = React.useState("");
  const [newOpen, setNewOpen] = React.useState(false);
  const [detail, setDetail] = React.useState<Compra | null>(null);
  const [detailOpen, setDetailOpen] = React.useState(false);
  const [pagarTarget, setPagarTarget] = React.useState<Compra | null>(null);
  const [pagarOpen, setPagarOpen] = React.useState(false);
  const [docTarget, setDocTarget] = React.useState<Compra | null>(null);
  const [docOpen, setDocOpen] = React.useState(false);
  const [documentoPreview, setDocumentoPreview] = React.useState<Compra["documentos"][number] | null>(null);
  const [docPreviewItems, setDocPreviewItems] = React.useState<{ nombre: string; cantidad: number; precio: number }[]>([]);
  const [docPreviewOpen, setDocPreviewOpen] = React.useState(false);
  const [cancelTarget, setCancelTarget] = React.useState<Compra | null>(null);

  const filtered = React.useMemo(() => {
    return compras.filter((c) => {
      if (filter !== "Todas" && c.estado !== filter) return false;
      if (search && !c.proveedor.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [compras, filter, search]);

  const totalSum = compras.reduce((s, c) => s + c.total, 0);
  const pendientes = compras.filter((c) => c.estado === "PENDIENTE").length;
  const pagadas = compras.filter((c) => c.estado === "PAGADA").length;

  const handleCreate = (c: Compra) => {
    createMutation.mutate(
      {
        fecha: c.fecha, proveedor: c.proveedor, total: c.total, estado: c.estado,
        sucursal: c.sucursal,
        items: c.items.map((it) => ({
          productoId: it.productoId ?? "", nombre: it.nombre, cantidad: it.cantidad, precio: it.precio,
        })),
      } as any,
      {
        onSuccess: () => {
          setNewOpen(false);
          toast.success(`Compra registrada como PENDIENTE`);
        },
      }
    );
  };

  const handleApprove = (c: Compra) => {
    setPagarTarget(c);
    setPagarOpen(true);
  };

  const handleCancel = () => {
    if (!cancelTarget) return;
    updateMutation.mutate(
      { id: cancelTarget.id, estado: "CANCELADA" },
      {
        onSuccess: () => {
          toast.success(`Compra ${cancelTarget.id} cancelada`);
          setCancelTarget(null);
        },
      }
    );
  };

  const columns: Column<Compra>[] = [
    { key: "id", header: "ID", sortable: true,
      render: (r) => <span className="font-mono-tok text-xs text-slate-500">{r.id}</span> },
    { key: "fecha", header: "Fecha", sortable: true,
      render: (r) => <span className="text-slate-600">{r.fecha}</span> },
    { key: "proveedor", header: "Proveedor", sortable: true,
      render: (r) => <span className="font-medium text-ink-900">{r.proveedor}</span> },
    { key: "total", header: "Total", sortable: true,
      render: (r) => <span className="font-mono-tok font-semibold text-flame-600">{formatSol(r.total)}</span> },
    { key: "estado", header: "Estado", sortable: true,
      render: (r) => <EstadoBadge estado={r.estado} /> },
    { key: "acciones", header: "Acciones",
      render: (r) => (
        <div className="flex items-center gap-1">
          <HpButton
            variant="ghost" size="icon" icon={Eye}
            onClick={() => { setDetail(r); setDetailOpen(true); }}
            aria-label="Ver detalle"
          />
          {(r.estado === "PENDIENTE" || r.estado === "PARCIAL") && (
            <>
              <HpButton
                variant="ghost" size="icon" icon={Check}
                className="text-hp-success hover:bg-emerald-50"
                onClick={() => handleApprove(r)}
                aria-label="Pagar"
              />
              <HpButton
                variant="ghost" size="icon" icon={X}
                className="text-hp-error hover:bg-red-50"
                onClick={() => setCancelTarget(r)}
                aria-label="Cancelar"
              />
            </>
          )}
          {r.estado === "PAGADA" && r.documentos.length === 0 && (
            <HpButton
              variant="ghost" size="icon" icon={FileText}
              className="text-slate-500 hover:bg-slate-100"
              onClick={() => { setDocTarget(r); setDocOpen(true); }}
              aria-label="Generar comprobante"
            />
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader
        title="Compras"
        breadcrumb={["App", "Compras"]}
        description={`Gestión de órdenes de compra · Sucursal ${sucursalesData[branchIndex]?.ciudad ?? "—"}`}
        actions={
          <HpButton variant="primary" icon={Plus} onClick={() => setNewOpen(true)}>
            Nueva Compra
          </HpButton>
        }
      />

      {/* Stats */}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard
          icon={ShoppingCart} tone="flame"
          label="Total compras" value={formatSol(totalSum)}
          subtitle={`${compras.length} órdenes`}
        />
        <StatCard
          icon={Clock} tone="warning"
          label="Pendientes" value={String(pendientes)}
          subtitle="Requieren aprobación"
        />
        <StatCard
          icon={CheckCircle2} tone="success"
          label="Pagadas" value={String(pagadas)}
          subtitle="Conciliadas"
        />
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <FilterChips value={filter} onChange={setFilter} />
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Buscar por proveedor..."
          className="sm:w-72"
        />
      </div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
      >
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center">
            <Package className="h-10 w-10 text-slate-300" />
            <p className="mt-3 text-sm text-slate-500">
              No hay compras que coincidan con los filtros.
            </p>
          </div>
        ) : (
          <DataTable columns={columns} data={filtered} pageSize={8} />
        )}
      </motion.div>

      <NuevaCompraDialog
        open={newOpen} onOpenChange={setNewOpen} onCreate={handleCreate}
        productos={productos} sucursales={sucursalesData}
        proveedores={proveedoresData}
        hideSucursal={rol !== "SUPER_ADMIN" && rol !== "ADMIN_HOTEL"}
      />
      <CompraDetailDialog
        compra={detail} open={detailOpen} onOpenChange={setDetailOpen}
        onVerDocumento={(doc, items) => { setDocumentoPreview(doc); setDocPreviewItems(items ?? []); setDocPreviewOpen(true); }}
      />
      <PagarCompraDialog
        compra={pagarTarget} open={pagarOpen}
        onOpenChange={(o) => { setPagarOpen(o); if (!o) setPagarTarget(null); }}
        onPagoOk={() => {
          if (pagarTarget && pagarTarget.estado !== "PAGADA") {
            setDocTarget(pagarTarget);
            setDocOpen(true);
          }
        }}
      />
      <GenerarBoletaDialog
        compra={docTarget} open={docOpen}
        onOpenChange={(o) => { setDocOpen(o); if (!o) setDocTarget(null); }}
      />
      <VerDocumentoDialog
        documento={documentoPreview} items={docPreviewItems} open={docPreviewOpen}
        onOpenChange={(o) => { setDocPreviewOpen(o); if (!o) { setDocumentoPreview(null); setDocPreviewItems([]); } }}
      />

      <AlertDialog open={!!cancelTarget} onOpenChange={(o) => !o && setCancelTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Cancelar compra {cancelTarget?.id}?</AlertDialogTitle>
            <AlertDialogDescription>
              La orden será marcada como CANCELADA y no podrá revertirse.
              El proveedor <strong>{cancelTarget?.proveedor}</strong> será notificado.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Mantener</AlertDialogCancel>
            <AlertDialogAction
              className="bg-hp-error text-white hover:bg-red-700"
              onClick={handleCancel}
            >
              Sí, cancelar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default ComprasView;
