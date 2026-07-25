"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { differenceInCalendarDays } from "date-fns";
import {
  ArrowLeft, Bed, Calendar, Check, Minus, Plus, UserCheck, Users, Wallet,
} from "lucide-react";
import { toast } from "sonner";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getHabitaciones, updateHabitacion } from "@/lib/hotel/api/habitaciones";
import { getTiposHabitacion } from "@/lib/hotel/api/tipos-habitacion";
import { getHuespedes } from "@/lib/hotel/api/huespedes";
import { createReserva } from "@/lib/hotel/api/reservas";
import { useNav } from "@/lib/hotel/store";

const formatSol = (n: number) =>
  `S/ ${n.toLocaleString("es-PE", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
import {
  HpButton, PageHeader, Stepper, SectionCard, HabitacionEstadoBadge,
} from "@/components/hotel/ui";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

/* --------------------------------------------------------------- */
/* Types & constants                                                */
/* --------------------------------------------------------------- */
type TipoDoc = "DNI" | "CE" | "PASAPORTE";
type Origen = "Web" | "Teléfono" | "Walk-in" | "Agencia";

interface FormState {
  habitacionId: string;
  tipoDoc: TipoDoc;
  documento: string;
  nombre: string;
  apellido: string;
  telefono: string;
  email: string;
  ingreso: string;
  salida: string;
  adultos: number;
  menores: number;
  comentarios: string;
  origen: Origen;
  huespedExistenteId: string | null;
}

const EMPTY_FORM: FormState = {
  habitacionId: "",
  tipoDoc: "DNI",
  documento: "",
  nombre: "",
  apellido: "",
  telefono: "",
  email: "",
  ingreso: "",
  salida: "",
  adultos: 2,
  menores: 0,
  comentarios: "",
  origen: "Web",
  huespedExistenteId: null,
};

const STEPS = ["Seleccionar habitación", "Datos del huésped", "Confirmar"];

const ORIGENES: Origen[] = ["Web", "Teléfono", "Walk-in", "Agencia"];

/* --------------------------------------------------------------- */
/* InputNumber — small inline stepper                               */
/* --------------------------------------------------------------- */
function InputNumber({
  value,
  onChange,
  min = 0,
  max = 99,
}: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
}) {
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        className="flex h-9 w-9 items-center justify-center rounded-md border border-slate-300 text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-40"
        aria-label="Decrementar"
      >
        <Minus className="h-4 w-4" />
      </button>
      <input
        type="text"
        inputMode="numeric"
        value={value}
        onChange={(e) => {
          const cleaned = e.target.value.replace(/\D/g, "");
          const n = cleaned === "" ? min : parseInt(cleaned, 10);
          onChange(Math.min(max, Math.max(min, n)));
        }}
        className="h-9 w-14 rounded-md border border-slate-300 text-center text-sm font-semibold text-ink-900 focus:border-flame-600 focus:outline-none focus:ring-2 focus:ring-flame-600/20"
      />
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        className="flex h-9 w-9 items-center justify-center rounded-md border border-slate-300 text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-40"
        aria-label="Incrementar"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}

/* --------------------------------------------------------------- */
/* Helpers                                                          */
/* --------------------------------------------------------------- */
function formatDM(iso: string) {
  if (!iso) return "—";
  const parts = iso.split("-");
  if (parts.length !== 3) return iso;
  const [y, m, d] = parts;
  return `${d}/${m}/${y}`;
}

function validateStep1(form: FormState): Record<string, string> {
  const errs: Record<string, string> = {};
  if (!form.documento.trim()) errs.documento = "Requerido";
  else if (form.tipoDoc === "DNI" && !/^\d{8}$/.test(form.documento))
    errs.documento = "DNI: 8 dígitos";
  else if (form.tipoDoc === "CE" && !/^[A-Za-z0-9]{9,12}$/.test(form.documento))
    errs.documento = "CE inválido";
  else if (form.tipoDoc === "PASAPORTE" && !/^[A-Z0-9]{6,12}$/i.test(form.documento))
    errs.documento = "Pasaporte inválido";

  if (!form.nombre?.trim()) errs.nombre = "Requerido";
  if (!form.apellido?.trim()) errs.apellido = "Requerido";

  if (form.telefono?.trim() && !/^\d{7,9}$/.test(form.telefono)) errs.telefono = "Teléfono inválido";

  if (form.email?.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
    errs.email = "Email inválido";

  if (!form.ingreso) errs.ingreso = "Requerido";
  if (!form.salida) errs.salida = "Requerido";
  else if (form.ingreso && form.salida <= form.ingreso)
    errs.salida = "Debe ser posterior al ingreso";

  if (form.adultos < 1) errs.adultos = "Mínimo 1 adulto";

  return errs;
}

/* --------------------------------------------------------------- */
/* Section header helper                                            */
/* --------------------------------------------------------------- */
function SummaryHeader({
  icon: Icon,
  label,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  return (
    <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
      <Icon className="h-3.5 w-3.5" /> {label}
    </h4>
  );
}

/* --------------------------------------------------------------- */
/* View                                                             */
/* --------------------------------------------------------------- */
export default function NuevaReservaView() {
  const { goApp } = useNav();
  const queryClient = useQueryClient();

  const { data: habitacionesData = [] } = useQuery({
    queryKey: ["habitaciones"],
    queryFn: getHabitaciones,
  });

  const { data: tiposHabitacionData = [] } = useQuery({
    queryKey: ["tiposHabitacion"],
    queryFn: getTiposHabitacion,
  });

  const { data: huespedesData = [] } = useQuery({
    queryKey: ["huespedes"],
    queryFn: getHuespedes,
  });

  const createMutation = useMutation({
    mutationFn: createReserva,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reservas"] });
      queryClient.invalidateQueries({ queryKey: ["habitaciones"] });
      toast.success("Reserva creada exitosamente");
      goApp("reservas");
    },
  });

  const creating = createMutation.isPending;

  const [step, setStep] = React.useState(0);
  const [form, setForm] = React.useState<FormState>(EMPTY_FORM);
  const [dropdownOpen, setDropdownOpen] = React.useState(false);
  const [submitAttempted, setSubmitAttempted] = React.useState(false);

  // Step 0 filters
  const [tipoFilter, setTipoFilter] = React.useState<string>("todos");
  const [pisoFilter, setPisoFilter] = React.useState<string>("todos");

  const today = new Date().toISOString().split("T")[0];

  const selectedRoom = React.useMemo(
    () => habitacionesData.find((h) => h.id === form.habitacionId),
    [form.habitacionId, habitacionesData]
  );
  const selectedTipo = React.useMemo(
    () => (selectedRoom ? tiposHabitacionData.find((t) => t.id === selectedRoom.tipoId) : null),
    [selectedRoom, tiposHabitacionData]
  );

  const filteredRooms = React.useMemo(() => {
    return habitacionesData.filter((h) => {
      if (h.estado !== "DISPONIBLE") return false;
      if (tipoFilter !== "todos" && h.tipoId !== tipoFilter) return false;
      if (pisoFilter !== "todos" && String(h.piso) !== pisoFilter) return false;
      return true;
    });
  }, [habitacionesData, tipoFilter, pisoFilter]);

  const huespedMatches = React.useMemo(() => {
    if (!form.documento || form.huespedExistenteId) return [];
    const q = form.documento.toLowerCase();
    return huespedesData
      .filter(
        (h) =>
          h.documento.toLowerCase().includes(q) ||
          `${h.nombre} ${h.apellido}`.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [form.documento, form.huespedExistenteId, huespedesData]);

  const noches = React.useMemo(() => {
    if (!form.ingreso || !form.salida || form.salida <= form.ingreso) return 0;
    return differenceInCalendarDays(new Date(form.salida), new Date(form.ingreso));
  }, [form.ingreso, form.salida]);

  const precioNoche = selectedTipo?.precioBase ?? 0;
  const subtotal = noches * precioNoche;

  const errors = React.useMemo(() => validateStep1(form), [form]);
  const step1Valid = Object.keys(errors).length === 0 && !!form.habitacionId;

  /* ----- handlers ----- */
  const selectRoom = (roomId: string) => {
    setForm((prev) => ({ ...prev, habitacionId: roomId }));
    setStep(1);
    toast.success("Habitación seleccionada");
  };

  const selectHuesped = (h: (typeof huespedesData)[number]) => {
    setForm((prev) => ({
      ...prev,
      huespedExistenteId: h.id,
      tipoDoc: h.tipoDoc as TipoDoc,
      documento: h.documento,
      nombre: h.nombre,
      apellido: h.apellido,
      telefono: h.telefono,
      email: h.email,
    }));
    setDropdownOpen(false);
    toast.success(`Huésped cargado: ${h.nombre} ${h.apellido}`);
  };

  const clearHuesped = () => {
    setForm((prev) => ({
      ...prev,
      huespedExistenteId: null,
      tipoDoc: "DNI",
      documento: "",
      nombre: "",
      apellido: "",
      telefono: "",
      email: "",
    }));
    toast.info("Ingresa un nuevo huésped");
  };

  const onDocChange = (v: string) => {
    setForm((prev) => ({ ...prev, documento: v, huespedExistenteId: null }));
    setDropdownOpen(true);
  };

  const onNextFromStep1 = () => {
    if (step1Valid) {
      setStep(2);
    } else {
      setSubmitAttempted(true);
      toast.error("Completa los campos requeridos");
    }
  };

  const onCreate = () => {
    const habitacion = habitacionesData.find((h) => h.id === form.habitacionId);
    const tipo = habitacion ? tiposHabitacionData.find((t) => t.id === habitacion.tipoId) : null;
    const total = noches * (tipo?.precioBase ?? 0);

    createMutation.mutate({
      huesped: `${form.nombre} ${form.apellido}`,
      documento: form.documento,
      habitacion: habitacion?.numero ?? "",
      tipo: tipo?.nombre ?? "",
      ingreso: form.ingreso,
      salida: form.salida,
      adultos: form.adultos,
      menores: form.menores,
      total,
      estado: "PENDIENTE",
    });
  };

  /* ----- helpers for field errors ----- */
  const showErr = (k: string) => submitAttempted && errors[k];
  const setField = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setForm((prev) => ({ ...prev, [k]: v }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <PageHeader
        title="Nueva Reserva"
        breadcrumb={["App", "Reservas", "Nueva"]}
        description="Crea una reserva en tres pasos sencillos"
        actions={
          <HpButton variant="ghost" icon={ArrowLeft} onClick={() => goApp("reservas")}>
            Volver
          </HpButton>
        }
      />

      {/* Stepper */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <Stepper steps={STEPS} current={step} />
      </div>

      <AnimatePresence mode="wait">
        {/* ====================================================== */}
        {/* STEP 0 — Seleccionar habitación                         */}
        {/* ====================================================== */}
        {step === 0 && (
          <motion.div
            key="step0"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
          >
            <SectionCard
              title="Habitaciones disponibles"
              description="Filtra y selecciona una habitación para continuar"
              action={
                <div className="flex flex-wrap items-center gap-2">
                  <Select value={tipoFilter} onValueChange={setTipoFilter}>
                    <SelectTrigger className="h-9 w-[180px]">
                      <SelectValue placeholder="Tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="todos">Todos los tipos</SelectItem>
                      {tiposHabitacionData.map((t) => (
                        <SelectItem key={t.id} value={t.id}>
                          {t.nombre}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={pisoFilter} onValueChange={setPisoFilter}>
                    <SelectTrigger className="h-9 w-[120px]">
                      <SelectValue placeholder="Piso" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="todos">Todos</SelectItem>
                      {[1, 2, 3, 4].map((p) => (
                        <SelectItem key={p} value={String(p)}>
                          Piso {p}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              }
            >
              {filteredRooms.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-400">
                  No hay habitaciones disponibles con los filtros seleccionados.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                  {filteredRooms.map((room) => {
                    const tipo = tiposHabitacionData.find((t) => t.id === room.tipoId);
                    if (!tipo) return null;
                    const isSelected = form.habitacionId === room.id;
                    return (
                      <div
                        key={room.id}
                        className={cn(
                          "flex flex-col rounded-xl border bg-white p-4 shadow-sm transition-all",
                          isSelected
                            ? "border-flame-600 ring-2 ring-flame-600/30"
                            : "border-slate-200 hover:border-flame-300 hover:shadow-md"
                        )}
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-mono-tok text-2xl font-bold text-ink-900">
                              {room.numero}
                            </p>
                            <p className="text-xs text-slate-500">Piso {room.piso}</p>
                          </div>
                          <HabitacionEstadoBadge estado={room.estado} />
                        </div>
                        <div className="mt-3">
                          <p className="font-display text-sm font-semibold text-ink-900">
                            {tipo.nombre}
                          </p>
                          <p className="text-xs text-slate-500">
                            Cap. {tipo.capacidadAdultos + tipo.capacidadMenores} pax ·{" "}
                            {tipo.numCamas} {tipo.numCamas === 1 ? "cama" : "camas"}
                          </p>
                        </div>
                        <div className="mt-3 flex items-end justify-between">
                          <div>
                            <p className="font-mono-tok text-lg font-bold text-flame-600">
                              {formatSol(tipo.precioBase)}
                            </p>
                            <p className="text-xs text-slate-400">/ noche</p>
                          </div>
                          <HpButton
                            variant={isSelected ? "dark" : "primary"}
                            size="sm"
                            icon={isSelected ? Check : undefined}
                            onClick={() => selectRoom(room.id)}
                          >
                            {isSelected ? "Seleccionada" : "Seleccionar"}
                          </HpButton>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </SectionCard>
          </motion.div>
        )}

        {/* ====================================================== */}
        {/* STEP 1 — Datos del huésped                              */}
        {/* ====================================================== */}
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
            className="space-y-4"
          >
            {form.huespedExistenteId && (
              <div className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm">
                <UserCheck className="h-4 w-4 text-emerald-600" />
                <span className="font-medium text-emerald-700">
                  Huésped existente cargado
                </span>
                <button
                  type="button"
                  onClick={clearHuesped}
                  className="ml-auto text-xs font-semibold text-emerald-700 underline hover:text-emerald-800"
                >
                  Nuevo huésped
                </button>
              </div>
            )}

            <SectionCard
              title="Datos del huésped"
              description="Busca un huésped existente por documento o ingresa uno nuevo"
            >
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* Documento + autocomplete */}
                <div className="space-y-1.5">
                  <Label>N° documento</Label>
                  <div className="relative">
                    <Input
                      value={form.documento}
                      onChange={(e) => onDocChange(e.target.value)}
                      onFocus={() => setDropdownOpen(true)}
                      onBlur={() =>
                        setTimeout(() => setDropdownOpen(false), 150)
                      }
                      placeholder="Buscar por documento o nombre..."
                    />
                    {dropdownOpen && huespedMatches.length > 0 && (
                      <div className="absolute z-20 mt-1 max-h-72 w-full overflow-auto rounded-md border border-slate-200 bg-white shadow-lg scrollbar-thin">
                        {huespedMatches.map((h) => (
                          <button
                            key={h.id}
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              selectHuesped(h);
                            }}
                            className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm hover:bg-flame-50"
                          >
                            <div>
                              <p className="font-medium text-ink-900">
                                {h.nombre} {h.apellido}
                              </p>
                              <p className="text-xs text-slate-500">
                                {h.documento} · {h.email}
                              </p>
                            </div>
                            <span className="text-xs font-semibold text-flame-600">
                              Usar
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  {showErr("documento") && (
                    <p className="text-xs text-hp-error">{errors.documento}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label>Tipo de documento</Label>
                  <Select
                    value={form.tipoDoc}
                    onValueChange={(v) => setField("tipoDoc", v as TipoDoc)}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="DNI">DNI</SelectItem>
                      <SelectItem value="CE">Carnet de Extranjería</SelectItem>
                      <SelectItem value="PASAPORTE">Pasaporte</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label>Nombre</Label>
                  <Input
                    value={form.nombre}
                    onChange={(e) => setField("nombre", e.target.value)}
                    placeholder="Nombre del huésped"
                    disabled={!!form.huespedExistenteId}
                  />
                  {showErr("nombre") && (
                    <p className="text-xs text-hp-error">{errors.nombre}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label>Apellido</Label>
                  <Input
                    value={form.apellido}
                    onChange={(e) => setField("apellido", e.target.value)}
                    placeholder="Apellido del huésped"
                    disabled={!!form.huespedExistenteId}
                  />
                  {showErr("apellido") && (
                    <p className="text-xs text-hp-error">{errors.apellido}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label>Teléfono</Label>
                  <Input
                    value={form.telefono}
                    onChange={(e) => setField("telefono", e.target.value)}
                    placeholder="987654321"
                    disabled={!!form.huespedExistenteId}
                  />
                  {showErr("telefono") && (
                    <p className="text-xs text-hp-error">{errors.telefono}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label>Email</Label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={(e) => setField("email", e.target.value)}
                    placeholder="huesped@email.com"
                    disabled={!!form.huespedExistenteId}
                  />
                  {showErr("email") && (
                    <p className="text-xs text-hp-error">{errors.email}</p>
                  )}
                </div>
              </div>
            </SectionCard>

            <SectionCard
              title="Estadía y huéspedes"
              description="Fechas de hospedaje y cantidad de personas"
            >
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Fecha de ingreso</Label>
                  <Input
                    type="date"
                    min={today}
                    value={form.ingreso}
                    onChange={(e) => setField("ingreso", e.target.value)}
                  />
                  {showErr("ingreso") && (
                    <p className="text-xs text-hp-error">{errors.ingreso}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label>Fecha de salida</Label>
                  <Input
                    type="date"
                    min={form.ingreso || today}
                    value={form.salida}
                    onChange={(e) => setField("salida", e.target.value)}
                  />
                  {showErr("salida") && (
                    <p className="text-xs text-hp-error">{errors.salida}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label>
                    Adultos
                    {selectedTipo && (
                      <span className="ml-2 text-xs font-normal text-slate-400">
                        (máx. {selectedTipo.capacidadAdultos})
                      </span>
                    )}
                  </Label>
                  <InputNumber
                    value={form.adultos}
                    min={1}
                    max={selectedTipo?.capacidadAdultos ?? 10}
                    onChange={(n) => setField("adultos", n)}
                  />
                  {showErr("adultos") && (
                    <p className="text-xs text-hp-error">{errors.adultos}</p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label>
                    Menores
                    {selectedTipo && (
                      <span className="ml-2 text-xs font-normal text-slate-400">
                        (máx. {selectedTipo.capacidadMenores})
                      </span>
                    )}
                  </Label>
                  <InputNumber
                    value={form.menores}
                    min={0}
                    max={selectedTipo?.capacidadMenores ?? 10}
                    onChange={(n) => setField("menores", n)}
                  />
                </div>
              </div>

              {/* Live price summary */}
              {selectedTipo && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-flame-50 p-3">
                  <div className="text-sm">
                    <p className="font-medium text-ink-900">
                      {noches > 0
                        ? `${noches} ${noches === 1 ? "noche" : "noches"}`
                        : "Selecciona fechas válidas"}
                      <span className="mx-2 text-slate-400">×</span>
                      <span className="font-mono-tok font-semibold text-flame-600">
                        {formatSol(precioNoche)}
                      </span>
                      <span className="ml-1 text-slate-500">/ noche</span>
                    </p>
                    <p className="text-xs text-slate-500">
                      {selectedTipo.nombre} · Habitación N° {selectedRoom?.numero}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Subtotal</p>
                    <p className="font-mono-tok text-xl font-bold text-flame-600">
                      {formatSol(subtotal)}
                    </p>
                  </div>
                </div>
              )}
            </SectionCard>

            <div className="flex items-center justify-between gap-2">
              <HpButton variant="ghost" icon={ArrowLeft} onClick={() => setStep(0)}>
                Anterior
              </HpButton>
              <HpButton
                variant="primary"
                icon={Check}
                onClick={onNextFromStep1}
              >
                Siguiente
              </HpButton>
            </div>
          </motion.div>
        )}

        {/* ====================================================== */}
        {/* STEP 2 — Confirmar                                      */}
        {/* ====================================================== */}
        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
            className="space-y-4"
          >
            <SectionCard
              title="Resumen de la reserva"
              description="Verifica todos los datos antes de confirmar"
            >
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* Habitación */}
                <div>
                  <SummaryHeader icon={Bed} label="Habitación" />
                  <div className="rounded-lg border border-slate-200 p-3 text-sm">
                    <p className="font-mono-tok text-lg font-bold text-ink-900">
                      N° {selectedRoom?.numero}
                    </p>
                    <p className="text-slate-700">{selectedTipo?.nombre}</p>
                    <p className="text-xs text-slate-500">
                      Piso {selectedRoom?.piso} ·{" "}
                      {selectedTipo?.numCamas}{" "}
                      {selectedTipo?.numCamas === 1 ? "cama" : "camas"}
                    </p>
                  </div>
                </div>

                {/* Huésped */}
                <div>
                  <SummaryHeader icon={Users} label="Huésped" />
                  <div className="rounded-lg border border-slate-200 p-3 text-sm">
                    <p className="font-medium text-ink-900">
                      {form.nombre} {form.apellido}
                    </p>
                    <p className="text-xs text-slate-600">
                      {form.tipoDoc}:{" "}
                      <span className="font-mono-tok">{form.documento}</span>
                    </p>
                    <p className="text-xs text-slate-500">
                      {form.email} · {form.telefono}
                    </p>
                  </div>
                </div>

                {/* Estadía */}
                <div>
                  <SummaryHeader icon={Calendar} label="Estadía" />
                  <div className="rounded-lg border border-slate-200 p-3 text-sm">
                    <p className="font-mono-tok text-ink-900">
                      {formatDM(form.ingreso)}{" "}
                      <span className="text-slate-400">→</span> {formatDM(form.salida)}
                    </p>
                    <p className="text-xs text-slate-500">
                      {noches} {noches === 1 ? "noche" : "noches"} · {form.adultos}{" "}
                      {form.adultos === 1 ? "adulto" : "adultos"} · {form.menores}{" "}
                      {form.menores === 1 ? "menor" : "menores"}
                    </p>
                  </div>
                </div>

                {/* Precio */}
                <div>
                  <SummaryHeader icon={Wallet} label="Precio" />
                  <div className="rounded-lg border border-slate-200 p-3 text-sm">
                    <div className="flex justify-between text-xs text-slate-600">
                      <span>
                        {formatSol(precioNoche)} × {noches}{" "}
                        {noches === 1 ? "noche" : "noches"}
                      </span>
                      <span className="font-mono-tok">{formatSol(subtotal)}</span>
                    </div>
                    <div className="mt-2 flex justify-between border-t border-slate-200 pt-2">
                      <span className="font-semibold text-ink-900">Total</span>
                      <span className="font-mono-tok text-lg font-bold text-flame-600">
                        {formatSol(subtotal)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Origen + comentarios */}
              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="space-y-1.5">
                  <Label>Origen de la reserva</Label>
                  <Select
                    value={form.origen}
                    onValueChange={(v) => setField("origen", v as Origen)}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ORIGENES.map((o) => (
                        <SelectItem key={o} value={o}>
                          {o}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5 md:col-span-2">
                  <Label>Comentarios</Label>
                  <Textarea
                    value={form.comentarios}
                    onChange={(e) => setField("comentarios", e.target.value)}
                    placeholder="Peticiones especiales, observaciones, notas internas..."
                    rows={3}
                  />
                </div>
              </div>
            </SectionCard>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <HpButton
                variant="ghost"
                icon={ArrowLeft}
                onClick={() => setStep(1)}
              >
                Anterior
              </HpButton>
              <HpButton
                variant="success"
                icon={Check}
                loading={creating}
                onClick={onCreate}
                className="w-full sm:w-auto"
              >
                Crear Reserva
              </HpButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
