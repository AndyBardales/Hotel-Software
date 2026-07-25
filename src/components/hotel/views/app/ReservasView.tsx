"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  Plus, Download, Check, X, LogIn, LogOut, Eye, Search as SearchIcon, ShoppingCart, Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getReservas, updateReserva } from "@/lib/hotel/api/reservas";
import { getHabitaciones, updateHabitacion } from "@/lib/hotel/api/habitaciones";
import { createMovimientoCaja } from "@/lib/hotel/api/movimientos-caja";
import { createVenta } from "@/lib/hotel/api/ventas";
import { getMetodosPago } from "@/lib/hotel/api/metodos-pago";
import { getConsumos, createConsumo, deleteConsumo } from "@/lib/hotel/api/consumos";
import { getServicios } from "@/lib/hotel/api/servicios";
import { getProductos } from "@/lib/hotel/api/productos";
import type { ReservaEstado, ReservaDTO, ConsumoDTO, MetodoPagoDTO, ServicioDTO, ProductoDTO } from "@/lib/hotel/types";
import { useNav } from "@/lib/hotel/store";

const formatSol = (n: number) =>
  `S/ ${n.toLocaleString("es-PE", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
import {
  HpButton, PageHeader, SearchBar, DataTable, EmptyState,
  ReservaEstadoBadge, StatusBadge, type Column,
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
/* Types & constants                                                */
/* --------------------------------------------------------------- */

const ESTADO_CHIPS: { value: ReservaEstado | "TODOS"; label: string }[] = [
  { value: "TODOS", label: "Todos" },
  { value: "PENDIENTE", label: "Pendiente" },
  { value: "CONFIRMADA", label: "Confirmada" },
  { value: "CHECK_IN", label: "Check-In" },
  { value: "CHECK_OUT", label: "Check-Out" },
  { value: "CANCELADA", label: "Cancelada" },
  { value: "NO_SHOW", label: "No-Show" },
];

function formatDM(iso: string) {
  if (!iso) return "—";
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  const [y, m, d] = parts;
  return `${d}/${m}`;
}

function formatFecha(iso: string) {
  if (!iso) return "—";
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  const [y, m, d] = parts;
  return `${d}/${m}/${y}`;
}

/* --------------------------------------------------------------- */
/* Detail dialog                                                    */
/* --------------------------------------------------------------- */

function ReservaDetailDialog({
  reserva, open, onOpenChange,
}: {
  reserva: ReservaDTO | null;
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  if (!reserva) return null;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Detalle de Reserva</DialogTitle>
          <DialogDescription>Información completa de la reserva</DialogDescription>
        </DialogHeader>
        <div className="space-y-3 text-sm">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Huésped</p>
              <p className="font-medium text-ink-900">{reserva.huesped}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Documento</p>
              <p className="font-mono-tok text-ink-900">{reserva.documento}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Habitación</p>
              <p className="font-mono-tok font-semibold text-ink-900">{reserva.habitacion}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Tipo</p>
              <p className="text-ink-900">{reserva.tipo}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Ingreso</p>
              <p className="font-mono-tok text-ink-900">{formatFecha(reserva.ingreso)}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Salida</p>
              <p className="font-mono-tok text-ink-900">{formatFecha(reserva.salida)}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Adultos</p>
              <p className="text-ink-900">{reserva.adultos}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Menores</p>
              <p className="text-ink-900">{reserva.menores}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Total</p>
              <p className="font-mono-tok font-bold text-flame-600">{formatSol(reserva.total)}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Estado</p>
              <ReservaEstadoBadge estado={reserva.estado} />
            </div>
          </div>
        </div>
        <DialogFooter>
          <HpButton variant="ghost" onClick={() => onOpenChange(false)}>Cerrar</HpButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* --------------------------------------------------------------- */
/* View                                                             */
/* --------------------------------------------------------------- */
/* ------------------------------------------------------------------ */
/* Check-Out Dialog                                                    */
/* ------------------------------------------------------------------ */
function CheckOutDialog({
  reserva, open, onOpenChange, metodosPago, onConfirm,
}: {
  reserva: ReservaDTO | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  metodosPago: MetodoPagoDTO[];
  onConfirm: (metodoPagoId: string) => void;
}) {
  const [metodoPagoId, setMetodoPagoId] = React.useState("");
  const [consumos, setConsumos] = React.useState<ConsumoDTO[]>([]);

  React.useEffect(() => {
    if (open && reserva) {
      const ef = metodosPago.find((m) => m.nombre === "Efectivo");
      setMetodoPagoId(ef?.id ?? metodosPago[0]?.id ?? "");
      setConsumos([]);
      getConsumos(reserva.id).then(setConsumos).catch(() => {});
    }
  }, [open, reserva, metodosPago]);

  if (!reserva) return null;

  const totalConsumos = consumos.reduce((s, c) => s + c.precio * c.cantidad, 0);
  const total = reserva.total + totalConsumos;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Check-Out</DialogTitle>
          <DialogDescription>
            {reserva.huesped} · Hab {reserva.habitacion} · {reserva.tipo}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="rounded-lg border bg-slate-50 p-3 text-sm space-y-2">
            <div className="flex justify-between items-center">
              <span className="font-medium">Hospedaje · Hab {reserva.habitacion}</span>
              <span className="font-semibold font-mono-tok">{formatSol(reserva.total)}</span>
            </div>
            {consumos.map((c) => (
              <div key={c.id} className="flex justify-between text-slate-600 text-xs pl-2">
                <span>{c.cantidad}x {c.nombre}</span>
                <span className="font-mono-tok">{formatSol(c.precio * c.cantidad)}</span>
              </div>
            ))}
            <div className="flex justify-between border-t pt-2 font-bold text-flame-600">
              <span>Total a pagar</span>
              <span className="font-mono-tok">{formatSol(total)}</span>
            </div>
          </div>
          <div>
            <Label className="text-xs font-medium text-slate-500">Método de pago</Label>
            <Select value={metodoPagoId} onValueChange={setMetodoPagoId}>
              <SelectTrigger><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
              <SelectContent>
                {metodosPago.map((mp) => (
                  <SelectItem key={mp.id} value={mp.id}>{mp.nombre}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <HpButton variant="ghost" onClick={() => onOpenChange(false)}>Cancelar</HpButton>
          <HpButton
            variant="dark"
            onClick={() => { onConfirm(metodoPagoId); onOpenChange(false); }}
            disabled={!metodoPagoId}
          >
            Confirmar Check-Out
          </HpButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/* Consumos Dialog                                                     */
/* ------------------------------------------------------------------ */
function ConsumosDialog({
  open, onOpenChange, reservaId,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  reservaId: string | null;
}) {
  const queryClient = useQueryClient();
  const [tipoItem, setTipoItem] = React.useState<"SERVICIO" | "PRODUCTO">("SERVICIO");
  const [itemId, setItemId] = React.useState("");
  const [nombre, setNombre] = React.useState("");
  const [cantidad, setCantidad] = React.useState(1);
  const [precio, setPrecio] = React.useState(0);

  const { data: servicios = [] } = useQuery({ queryKey: ["servicios"], queryFn: getServicios });
  const { data: productos = [] } = useQuery({ queryKey: ["productos"], queryFn: getProductos });
  const { data: consumos = [] } = useQuery({
    queryKey: ["consumos", reservaId],
    queryFn: () => reservaId ? getConsumos(reservaId) : Promise.resolve([]),
    enabled: open && !!reservaId,
  });

  const serviciosActivos = servicios.filter((s) => s.estado === "Activo");
  const productosActivos = productos.filter((p) => p.estado === "Activo");

  React.useEffect(() => {
    if (!open) { setTipoItem("SERVICIO"); setItemId(""); setNombre(""); setCantidad(1); setPrecio(0); }
  }, [open]);

  const addMut = useMutation({
    mutationFn: () => {
      if (!reservaId) throw new Error("No reserva");
      return createConsumo(reservaId, { tipo: tipoItem, itemId: itemId || undefined, nombre, cantidad, precio });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["consumos", reservaId] });
      toast.success("Consumo registrado");
      setItemId(""); setNombre(""); setCantidad(1); setPrecio(0);
    },
    onError: () => toast.error("Error al registrar consumo"),
  });

  const delMut = useMutation({
    mutationFn: (consumoId: string) => {
      if (!reservaId) throw new Error("No reserva");
      return deleteConsumo(reservaId, consumoId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["consumos", reservaId] });
      toast.success("Consumo eliminado");
    },
    onError: () => toast.error("Error al eliminar consumo"),
  });

  const selectItem = (tipo: "SERVICIO" | "PRODUCTO", id: string) => {
    setTipoItem(tipo);
    setItemId(id);
    if (tipo === "SERVICIO") {
      const s = serviciosActivos.find((x) => x.id === id);
      if (s) { setNombre(s.nombre); setPrecio(s.precio); setCantidad(1); }
    } else {
      const p = productosActivos.find((x) => x.id === id);
      if (p) { setNombre(p.nombre); setPrecio(p.precio); setCantidad(1); }
    }
  };

  const totalConsumos = consumos.reduce((s, c) => s + c.precio * c.cantidad, 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Consumos de Habitación</DialogTitle>
          <DialogDescription>Registra servicios o productos consumidos durante la estadía</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {/* List existing consumos */}
          {consumos.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase text-slate-500">Consumos registrados</p>
              <table className="w-full text-xs">
                <thead><tr className="border-b text-slate-400">
                  <th className="pb-1 text-left">Item</th><th className="pb-1 text-right">Cant</th>
                  <th className="pb-1 text-right">Precio</th><th className="pb-1 text-right">Subtotal</th><th />
                </tr></thead>
                <tbody>
                  {consumos.map((c) => (
                    <tr key={c.id} className="border-b border-dashed">
                      <td className="py-1 text-ink-900">{c.nombre}</td>
                      <td className="py-1 text-right">{c.cantidad}</td>
                      <td className="py-1 text-right">{formatSol(c.precio)}</td>
                      <td className="py-1 text-right font-medium">{formatSol(c.precio * c.cantidad)}</td>
                      <td className="py-1 text-right">
                        <HpButton variant="ghost" size="icon" icon={Trash2} className="h-6 w-6 text-red-400"
                          onClick={() => delMut.mutate(c.id)} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-2 text-right text-sm font-semibold">Total: {formatSol(totalConsumos)}</p>
            </div>
          )}

          {/* Add new consumo */}
          <div className="border-t pt-4">
            <p className="mb-2 text-xs font-semibold uppercase text-slate-500">Agregar Consumo</p>
            <div className="space-y-3">
              <div className="flex gap-2">
                <HpButton variant={tipoItem === "SERVICIO" ? "primary" : "outline"} size="sm" onClick={() => setTipoItem("SERVICIO")}>Servicio</HpButton>
                <HpButton variant={tipoItem === "PRODUCTO" ? "primary" : "outline"} size="sm" onClick={() => setTipoItem("PRODUCTO")}>Producto</HpButton>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <div>
                  <Label className="text-xs">{tipoItem === "SERVICIO" ? "Servicio" : "Producto"}</Label>
                  <Select value={itemId} onValueChange={(v) => selectItem(tipoItem, v)}>
                    <SelectTrigger><SelectValue placeholder="Seleccionar..." /></SelectTrigger>
                    <SelectContent>
                      {(tipoItem === "SERVICIO" ? serviciosActivos : productosActivos).map((x) => (
                        <SelectItem key={x.id} value={x.id}>
                          {x.nombre} — {formatSol("precio" in x ? (x as ServicioDTO).precio : (x as ProductoDTO).precio)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex gap-2">
                  <div className="w-20">
                    <Label className="text-xs">Cant.</Label>
                    <Input type="number" value={cantidad} onChange={(e) => setCantidad(Math.max(1, Number(e.target.value)))} min={1} />
                  </div>
                  <div className="flex-1">
                    <Label className="text-xs">Precio</Label>
                    <Input type="number" value={precio} onChange={(e) => setPrecio(Number(e.target.value))} min={0} step={0.5} />
                  </div>
                </div>
              </div>
              <HpButton size="sm" icon={Plus} onClick={() => addMut.mutate()} loading={addMut.isPending} disabled={!nombre || precio <= 0}>
                Agregar
              </HpButton>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function ReservasView() {
  const { goApp } = useNav();
  const queryClient = useQueryClient();
  const [detailTarget, setDetailTarget] = React.useState<ReservaDTO | null>(null);
  const [consumosTarget, setConsumosTarget] = React.useState<string | null>(null);
  const [checkOutTarget, setCheckOutTarget] = React.useState<ReservaDTO | null>(null);

  const { data: reservasData = [], isLoading } = useQuery({
    queryKey: ["reservas"],
    queryFn: getReservas,
  });

  const { data: habitacionesData = [] } = useQuery({
    queryKey: ["habitaciones"],
    queryFn: getHabitaciones,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, estado }: { id: string; estado: ReservaEstado }) =>
      updateReserva(id, { estado }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["reservas"] }),
  });

  const roomMutation = useMutation({
    mutationFn: ({ numero, estado }: { numero: string; estado: string }) => {
      const room = habitacionesData.find((h) => h.numero === numero);
      if (!room) throw new Error(`Habitación ${numero} no encontrada`);
      return updateHabitacion(room.id, { estado });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["habitaciones"] }),
  });

  const cajaMutation = useMutation({
    mutationFn: createMovimientoCaja,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["movimientosCaja"] }),
  });

  const { data: metodosPago = [] } = useQuery({
    queryKey: ["metodos-pago"],
    queryFn: getMetodosPago,
  });

  const ventaMutation = useMutation({
    mutationFn: createVenta,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["ventas"] }),
  });

  // Filters
  const [search, setSearch] = React.useState("");
  const [estadosActivos, setEstadosActivos] = React.useState<Set<ReservaEstado>>(new Set());
  const [desde, setDesde] = React.useState("");
  const [hasta, setHasta] = React.useState("");
  const [habitacionFilter, setHabitacionFilter] = React.useState("");

  // Cancel dialog target
  const [cancelTarget, setCancelTarget] = React.useState<string | null>(null);

  const toggleEstado = (v: ReservaEstado) => {
    setEstadosActivos((prev) => {
      const next = new Set(prev);
      if (next.has(v)) next.delete(v);
      else next.add(v);
      return next;
    });
  };
  const limpiarEstados = () => setEstadosActivos(new Set());

  const filtered = React.useMemo(() => {
    return reservasData.filter((r) => {
      if (search) {
        const q = search.toLowerCase();
        if (
          !r.huesped.toLowerCase().includes(q) &&
          !r.documento.toLowerCase().includes(q)
        )
          return false;
      }
      if (estadosActivos.size > 0 && !estadosActivos.has(r.estado as ReservaEstado)) return false;
      if (desde && r.ingreso < desde) return false;
      if (hasta && r.ingreso > hasta) return false;
      if (habitacionFilter && !r.habitacion.includes(habitacionFilter)) return false;
      return true;
    });
  }, [reservasData, search, estadosActivos, desde, hasta, habitacionFilter]);

  /* ----- state-machine mutations ----- */
  const mutate = (id: string, nuevo: ReservaEstado, msg: string) => {
    updateMutation.mutate({ id, estado: nuevo });
    toast.success(msg);
  };
  const confirmar = (id: string) => {
    const reserva = reservasData.find((r) => r.id === id);
    if (!reserva) return;
    updateMutation.mutate({ id, estado: "CONFIRMADA" });
    roomMutation.mutate({ numero: reserva.habitacion, estado: "RESERVADA" });
    toast.success("Reserva confirmada");
  };

  const checkIn = (id: string) => {
    const reserva = reservasData.find((r) => r.id === id);
    if (!reserva) return;
    updateMutation.mutate({ id, estado: "CHECK_IN" });
    roomMutation.mutate({ numero: reserva.habitacion, estado: "OCUPADA" });
    toast.success(`Check-In realizado · Hab. ${reserva.habitacion}`);
  };

  const handleCheckOutConfirm = (metodoPagoId: string) => {
    const reserva = checkOutTarget;
    if (!reserva) return;
    const arqueo = typeof window !== "undefined" ? localStorage.getItem("arqueoActivo") : null;
    updateMutation.mutate({ id: reserva.id, estado: "CHECK_OUT" });
    roomMutation.mutate({ numero: reserva.habitacion, estado: "DISPONIBLE" });
    cajaMutation.mutate({
      fecha: new Date().toISOString().slice(0, 16).replace("T", " "),
      monto: reserva.total,
      tipo: "ingreso",
      concepto: `Check-Out · ${reserva.huesped} · Hab ${reserva.habitacion}`,
      caja: "Caja Principal",
      arqueo,
    });
    (async () => {
      let consumos: ConsumoDTO[] = [];
      try { consumos = await getConsumos(reserva.id); } catch {}
      const items: { tipo: string; nombre: string; cantidad: number; precioUnitario: number }[] = [{
        tipo: "SERVICIO",
        nombre: `Hospedaje · Hab ${reserva.habitacion}`,
        cantidad: 1,
        precioUnitario: reserva.total,
      }];
      for (const c of consumos) {
        items.push({ tipo: c.tipo, nombre: c.nombre, cantidad: c.cantidad, precioUnitario: c.precio });
      }
      ventaMutation.mutate({
        metodoPagoId,
        reservaId: reserva.id,
        cliente: reserva.huesped,
        documento: reserva.documento,
        caja: "Caja Principal",
        items,
      });
    })();
    toast.success(`Check-Out realizado · Hab. ${reserva.habitacion}`);
  };

  const confirmarCancelacion = () => {
    if (!cancelTarget) return;
    const reserva = reservasData.find((r) => r.id === cancelTarget);
    updateMutation.mutate({ id: cancelTarget, estado: "CANCELADA" });
    if (reserva) {
      roomMutation.mutate({ numero: reserva.habitacion, estado: "DISPONIBLE" });
    }
    toast.success("Reserva cancelada");
    setCancelTarget(null);
  };

  const totalSum = filtered.reduce((acc, r) => acc + r.total, 0);

  const columns: Column<ReservaDTO>[] = [
    {
      key: "id",
      header: "ID Reserva",
      sortable: true,
      render: (r) => (
        <span className="font-mono-tok text-xs font-semibold text-flame-600">{r.id.slice(0, 8)}</span>
      ),
    },
    {
      key: "huesped",
      header: "Huésped",
      sortable: true,
      render: (r) => <span className="font-medium text-ink-900">{r.huesped}</span>,
    },
    {
      key: "documento",
      header: "Documento",
      sortable: true,
      render: (r) => (
        <span className="font-mono-tok text-xs text-slate-600">{r.documento}</span>
      ),
    },
    {
      key: "habitacion",
      header: "Habitación",
      sortable: true,
      render: (r) => (
        <div className="flex items-center gap-2">
          <span className="font-mono-tok font-semibold text-ink-900">{r.habitacion}</span>
          <StatusBadge tone="neutral" className="text-[10px] px-2 py-0">
            {r.tipo}
          </StatusBadge>
        </div>
      ),
    },
    {
      key: "fechas",
      header: "Fechas",
      render: (r) => (
        <span className="font-mono-tok text-xs text-slate-600">
          {formatDM(r.ingreso)} <span className="text-slate-400">→</span> {formatDM(r.salida)}
        </span>
      ),
    },
    {
      key: "pax",
      header: "Ad / Men",
      render: (r) => (
        <span className="font-mono-tok text-xs">
          <span className="font-semibold text-ink-900">{r.adultos}</span>
          <span className="text-slate-400"> / </span>
          <span className="text-slate-600">{r.menores}</span>
        </span>
      ),
    },
    {
      key: "total",
      header: "Total",
      sortable: true,
      render: (r) => (
        <span className="font-mono-tok font-semibold text-ink-900">{formatSol(r.total)}</span>
      ),
    },
    {
      key: "estado",
      header: "Estado",
      sortable: true,
      render: (r) => <ReservaEstadoBadge estado={r.estado} />,
    },
    {
      key: "acciones",
      header: "Acciones",
      render: (r) => (
        <div className="flex items-center gap-1">
          {r.estado === "PENDIENTE" && (
            <>
              <HpButton
                variant="ghost" size="icon" icon={Check}
                className="text-hp-success hover:bg-emerald-50"
                onClick={() => confirmar(r.id)}
                aria-label="Confirmar reserva"
              />
              <HpButton
                variant="ghost" size="icon" icon={X}
                className="text-hp-error hover:bg-red-50"
                onClick={() => setCancelTarget(r.id)}
                aria-label="Cancelar reserva"
              />
            </>
          )}
          {r.estado === "CONFIRMADA" && (
            <>
              <HpButton
                variant="success" size="icon" icon={LogIn}
                onClick={() => checkIn(r.id)}
                aria-label="Check-In"
              />
              <HpButton
                variant="ghost" size="icon" icon={X}
                className="text-hp-error hover:bg-red-50"
                onClick={() => setCancelTarget(r.id)}
                aria-label="Cancelar reserva"
              />
            </>
          )}
          {r.estado === "CHECK_IN" && (
            <>
              <HpButton
                variant="ghost" size="icon" icon={ShoppingCart}
                className="text-flame-600 hover:bg-flame-50"
                onClick={() => setConsumosTarget(r.id)}
                aria-label="Consumos"
              />
              <HpButton
                variant="dark" size="icon" icon={LogOut}
                onClick={() => setCheckOutTarget(r)}
                aria-label="Check-Out"
              />
            </>
          )}
          {(r.estado === "CHECK_OUT" || r.estado === "CANCELADA" || r.estado === "NO_SHOW") && (
            <HpButton
              variant="ghost" size="icon" icon={Eye}
              onClick={() => setDetailTarget(r)}
              aria-label="Ver reserva"
            />
          )}
        </div>
      ),
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-5"
    >
      <PageHeader
        title="Reservas"
        breadcrumb={["App", "Reservas"]}
        description="Gestiona todas las reservas de la sucursal"
        actions={
          <>
            <HpButton
              variant="outline" icon={Download}
              onClick={() => toast.info("Exportando reservas a CSV...")}
            >
              Exportar
            </HpButton>
            <HpButton
              variant="primary" icon={Plus}
              onClick={() => goApp("reservas-nueva")}
            >
              Nueva Reserva
            </HpButton>
          </>
        }
      />

      {/* ----- Filters toolbar ----- */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="md:col-span-5">
            <label className="mb-1 block text-xs font-medium text-slate-500">
              Buscar huésped / documento
            </label>
            <SearchBar
              value={search}
              onChange={setSearch}
              placeholder="Nombre o documento..."
            />
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-500">
              Ingreso desde
            </label>
            <Input
              type="date"
              value={desde}
              onChange={(e) => setDesde(e.target.value)}
              className="h-10"
            />
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-500">
              Ingreso hasta
            </label>
            <Input
              type="date"
              value={hasta}
              onChange={(e) => setHasta(e.target.value)}
              className="h-10"
            />
          </div>
          <div className="md:col-span-3">
            <label className="mb-1 block text-xs font-medium text-slate-500">
              N° habitación
            </label>
            <Input
              value={habitacionFilter}
              onChange={(e) => setHabitacionFilter(e.target.value)}
              placeholder="Ej. 101"
              className="h-10"
            />
          </div>
        </div>

        {/* Estado chips */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {ESTADO_CHIPS.map((chip) => {
            const active = chip.value === "TODOS"
              ? estadosActivos.size === 0
              : estadosActivos.has(chip.value);
            return (
              <button
                key={chip.value}
                onClick={() => chip.value === "TODOS" ? limpiarEstados() : toggleEstado(chip.value)}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  active
                    ? "border-flame-600 bg-flame-600 text-white"
                    : "border-slate-300 text-slate-600 hover:border-slate-400"
                )}
              >
                {chip.label}
              </button>
            );
          })}
          {estadosActivos.size > 0 && (
            <button
              onClick={limpiarEstados}
              className="text-xs text-slate-400 hover:text-slate-600"
            >
              Limpiar
            </button>
          )}
        </div>
      </div>

      {/* ----- Summary bar ----- */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm">
        <span className="text-slate-500">
          <span className="font-mono-tok font-bold text-ink-900">{filtered.length}</span> reservas
        </span>
        <span className="text-slate-300">·</span>
        <span className="text-slate-500">
          Total <span className="font-mono-tok font-bold text-ink-900">{formatSol(totalSum)}</span>
        </span>
        {isLoading && (
          <span className="ml-auto text-xs text-slate-400">Cargando...</span>
        )}
      </div>

      {/* ----- Table ----- */}
      {filtered.length === 0 && !isLoading ? (
        <EmptyState
          icon={SearchIcon}
          title="Sin resultados"
          description="No se encontraron reservas con los filtros actuales."
        />
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          <DataTable columns={columns} data={filtered} pageSize={10} />
        </motion.div>
      )}

      {/* ----- Cancel confirmation ----- */}
      <AlertDialog open={!!cancelTarget} onOpenChange={(o) => !o && setCancelTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Cancelar reserva?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. La reserva quedará marcada como cancelada.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Volver</AlertDialogCancel>
            <AlertDialogAction
              className="bg-hp-error text-white hover:bg-red-700"
              onClick={confirmarCancelacion}
            >
              Sí, cancelar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ----- Check-Out dialog ----- */}
      <CheckOutDialog
        reserva={checkOutTarget}
        open={!!checkOutTarget}
        onOpenChange={(o) => { if (!o) setCheckOutTarget(null); }}
        metodosPago={metodosPago}
        onConfirm={handleCheckOutConfirm}
      />

      {/* ----- Consumos dialog ----- */}
      <ConsumosDialog
        open={!!consumosTarget}
        onOpenChange={(o) => { if (!o) setConsumosTarget(null); }}
        reservaId={consumosTarget}
      />

      {/* ----- Detail dialog ----- */}
      <ReservaDetailDialog
        reserva={detailTarget}
        open={!!detailTarget}
        onOpenChange={(o) => { if (!o) setDetailTarget(null); }}
      />
    </motion.div>
  );
}
