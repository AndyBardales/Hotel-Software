"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Bed, Users, Calendar, Building2, MapPin, ChevronRight, Check, ArrowLeft, PartyPopper, Mail, Lock, User, Phone } from "lucide-react";
import { useNav } from "@/lib/hotel/store";
import { useQuery } from "@tanstack/react-query";
import { getTiposHabitacion } from "@/lib/hotel/api/tipos-habitacion";
import { getEmpresasPublic, getHabitacionesPublic, createReservaPublic } from "@/lib/hotel/api/public";
import { loginCliente, registerCliente } from "@/lib/hotel/api/cliente";
import { useClienteSession } from "@/lib/hotel/use-cliente-session";
import { HpButton, StatusBadge } from "@/components/hotel/ui";
import { toast } from "sonner";

function formatSol(n: number) {
  return `S/ ${n.toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

type Step = "empresa" | "sucursal" | "fechas" | "habitacion" | "confirmar" | "exito";

  /* ── Componente inline: login o registro antes de confirmar ── */
function LoginOrRegisterPrompt({ onLogin, onSkip, onCancel }: {
  onLogin: (c: any) => void;
  onSkip: (nombre: string, doc: string) => void;
  onCancel: () => void;
}) {
  const [mode, setMode] = React.useState<"login" | "register">("login");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [nombre, setNombre] = React.useState("");
  const [telefono, setTelefono] = React.useState("");
  const [doc, setDoc] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) { toast.error("Completa todos los campos"); return; }
    setLoading(true);
    try {
      const c = await loginCliente({ email: email.trim(), password });
      onLogin(c);
    } catch (err: any) { toast.error(err.message); }
    finally { setLoading(false); }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !email.trim() || !password.trim()) { toast.error("Completa todos los campos"); return; }
    if (password.length < 6) { toast.error("La contraseña debe tener al menos 6 caracteres"); return; }
    setLoading(true);
    try {
      const result = await registerCliente({ nombre: nombre.trim(), email: email.trim(), password, telefono: telefono.trim() || undefined });
      onLogin({ id: result.id, nombre: result.nombre, email: result.email, telefono: null, tipoDoc: "DNI", documento: null, createdAt: "", estado: "Activo" });
      toast.success("Cuenta creada exitosamente");
    } catch (err: any) { toast.error(err.message); }
    finally { setLoading(false); }
  };

  return (
    <div>
      <div className="mb-4 flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3">
        <User className="h-5 w-5 text-amber-600" />
        <p className="text-sm text-amber-800">
          Inicia sesión o regístrate para gestionar tu reserva. También puedes continuar como invitado.
        </p>
      </div>

      {/* Tabs */}
      <div className="mb-4 flex gap-2">
        <button onClick={() => setMode("login")}
          className={`flex-1 rounded-lg py-2 text-sm font-semibold transition-colors ${mode === "login" ? "bg-flame-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
          Iniciar Sesión
        </button>
        <button onClick={() => setMode("register")}
          className={`flex-1 rounded-lg py-2 text-sm font-semibold transition-colors ${mode === "register" ? "bg-flame-600 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}>
          Registrarse
        </button>
      </div>

      {/* Login form */}
      {mode === "login" && (
        <form onSubmit={handleLogin} className="space-y-3">
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-200 py-2 pl-10 pr-3 text-sm focus:border-flame-500 focus:outline-none focus:ring-2 focus:ring-flame-500/20"
              placeholder="correo@ejemplo.com" />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-200 py-2 pl-10 pr-3 text-sm focus:border-flame-500 focus:outline-none focus:ring-2 focus:ring-flame-500/20"
              placeholder="Contraseña" />
          </div>
          <HpButton type="submit" variant="primary" loading={loading} className="w-full">
            Ingresar
          </HpButton>
        </form>
      )}

      {/* Register form */}
      {mode === "register" && (
        <form onSubmit={handleRegister} className="space-y-3">
          <div className="relative">
            <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={nombre} onChange={(e) => setNombre(e.target.value)}
              className="w-full rounded-lg border border-slate-200 py-2 pl-10 pr-3 text-sm focus:border-flame-500 focus:outline-none focus:ring-2 focus:ring-flame-500/20"
              placeholder="Nombre completo" />
          </div>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-200 py-2 pl-10 pr-3 text-sm focus:border-flame-500 focus:outline-none focus:ring-2 focus:ring-flame-500/20"
              placeholder="correo@ejemplo.com" />
          </div>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={telefono} onChange={(e) => setTelefono(e.target.value)}
              className="w-full rounded-lg border border-slate-200 py-2 pl-10 pr-3 text-sm focus:border-flame-500 focus:outline-none focus:ring-2 focus:ring-flame-500/20"
              placeholder="Teléfono (opcional)" />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-slate-200 py-2 pl-10 pr-3 text-sm focus:border-flame-500 focus:outline-none focus:ring-2 focus:ring-flame-500/20"
              placeholder="Contraseña (mín. 6 caracteres)" />
          </div>
          <HpButton type="submit" variant="primary" loading={loading} className="w-full">
            Crear cuenta
          </HpButton>
        </form>
      )}

      {/* Skip as guest */}
      <div className="mt-4 border-t border-slate-100 pt-4">
        <p className="mb-2 text-xs font-semibold text-slate-500">O continúa como invitado</p>
        <div className="grid grid-cols-2 gap-3">
          <input value={nombre} onChange={(e) => setNombre(e.target.value)}
            className="rounded-lg border border-slate-200 py-2 px-3 text-sm focus:border-flame-500 focus:outline-none focus:ring-2 focus:ring-flame-500/20"
            placeholder="Nombre" />
          <input value={doc} onChange={(e) => setDoc(e.target.value)}
            className="rounded-lg border border-slate-200 py-2 px-3 text-sm focus:border-flame-500 focus:outline-none focus:ring-2 focus:ring-flame-500/20"
            placeholder="Documento" />
        </div>
        <HpButton variant="outline" className="mt-3 w-full" onClick={() => {
          if (!nombre.trim() || !doc.trim()) { toast.error("Ingresa nombre y documento"); return; }
          onSkip(nombre.trim(), doc.trim());
        }}>
          Continuar como invitado
        </HpButton>
        <button onClick={onCancel} className="mt-3 w-full text-center text-sm text-slate-400 hover:text-flame-600">
          Cancelar
        </button>
      </div>
    </div>
  );
}

export default function ReservaForm() {
  const { goPublic, selectedRoom, setSelectedRoom } = useNav();
  const { cliente, login } = useClienteSession();

  const [step, setStep] = React.useState<Step>("empresa");
  const [empresaId, setEmpresaId] = React.useState("");
  const [sucursalId, setSucursalId] = React.useState("");
  const [sucursalNombre, setSucursalNombre] = React.useState("");
  const [tipoId, setTipoId] = React.useState("");
  const [habitacionId, setHabitacionId] = React.useState(selectedRoom ?? "");
  const [ingreso, setIngreso] = React.useState("");
  const [salida, setSalida] = React.useState("");
  const [adultos, setAdultos] = React.useState(2);
  const [menores, setMenores] = React.useState(0);
  const [huesped, setHuesped] = React.useState("");
  const [documento, setDocumento] = React.useState("");
  const [guestMode, setGuestMode] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [codigoReserva, setCodigoReserva] = React.useState("");

  const { data: empresas = [] } = useQuery({ queryKey: ["public-empresas"], queryFn: getEmpresasPublic });
  const { data: tipos = [] } = useQuery({ queryKey: ["tipos-habitacion"], queryFn: getTiposHabitacion });
  const { data: habitaciones = [] } = useQuery({
    queryKey: ["public-habitaciones", tipoId],
    queryFn: () => getHabitacionesPublic(tipoId || undefined),
  });

  const empresa = empresas.find((e) => e.id === empresaId);
  const sucursales = empresa?.sucursales ?? [];
  const tipoSelected = tipos.find((t) => t.id === tipoId);
  const habitacionSelected = habitaciones.find((h) => h.id === habitacionId);

  const nights = ingreso && salida
    ? Math.max(1, Math.ceil((new Date(salida).getTime() - new Date(ingreso).getTime()) / (1000 * 60 * 60 * 24)))
    : 0;

  const precioNoche = tipoSelected?.precioBase ?? 0;
  const total = nights * precioNoche;

  // If selectedRoom was set from the detail page, skip to fechas step
  React.useEffect(() => {
    if (selectedRoom && step === "empresa" && habitaciones.length > 0) {
      const h = habitaciones.find((r) => r.id === selectedRoom);
      if (h) {
        setTipoId(h.tipoId);
        setHabitacionId(selectedRoom);
        setStep("fechas");
      }
    }
  }, [selectedRoom, habitaciones, step]);

  const handleSubmit = async () => {
    const finalHuesped = huesped.trim() || cliente?.nombre || "";
    const finalDocumento = documento.trim() || cliente?.documento || "";
    if (!finalHuesped || !finalDocumento || !ingreso || !salida || !habitacionId) {
      toast.error("Completa todos los campos obligatorios");
      return;
    }
    setSubmitting(true);
    try {
      const reserva = await createReservaPublic({
        huesped: finalHuesped,
        documento: finalDocumento,
        habitacionId,
        tipo: tipoSelected?.nombre ?? "",
        ingreso,
        salida,
        adultos,
        menores,
        total,
        sucursalId,
      });
      setCodigoReserva(reserva.id.slice(-8).toUpperCase());
      setStep("exito");
      toast.success("Reserva creada exitosamente");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const back = () => {
    const order: Step[] = ["empresa", "sucursal", "fechas", "habitacion", "confirmar"];
    const idx = order.indexOf(step);
    if (idx > 0) setStep(order[idx - 1]);
  };

  if (step === "exito") {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-bg-light p-4">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xl"
        >
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100">
            <PartyPopper className="h-10 w-10 text-emerald-600" />
          </div>
          <h2 className="text-xl font-bold text-ink-900">¡Reserva confirmada!</h2>
          <p className="mt-2 text-sm text-slate-500">Tu solicitud ha sido registrada.</p>
          <div className="my-6 rounded-xl bg-slate-50 p-4">
            <p className="text-xs text-slate-400">Código de reserva</p>
            <p className="font-mono-tok text-2xl font-bold text-flame-600">{codigoReserva}</p>
          </div>
          <div className="space-y-2 text-left text-sm text-slate-600">
            <div className="flex justify-between"><span>Huésped</span><span className="font-semibold text-ink-900">{huesped || cliente?.nombre}</span></div>
            <div className="flex justify-between"><span>Habitación</span><span className="font-semibold text-ink-900">{habitacionSelected?.numero ?? ""}</span></div>
            <div className="flex justify-between"><span>Ingreso</span><span className="font-semibold text-ink-900">{ingreso}</span></div>
            <div className="flex justify-between"><span>Salida</span><span className="font-semibold text-ink-900">{salida}</span></div>
            <div className="flex justify-between border-t border-slate-200 pt-2"><span>Total</span><span className="font-mono-tok font-bold text-flame-600">{formatSol(total)}</span></div>
          </div>
          <div className="mt-6 space-y-2">
            <HpButton variant="primary" className="w-full" onClick={() => goPublic("home")}>
              Volver al inicio
            </HpButton>
            <p className="text-xs text-slate-400">Te hemos enviado un resumen a tu correo electrónico.</p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="bg-bg-light min-h-screen">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-slate-400">
          <button onClick={() => goPublic("home")} className="hover:text-flame-400">Inicio</button>
          <span>/</span>
          <span className="text-ink-700">Nueva Reserva</span>
        </nav>

        <div className="mt-4 flex items-center gap-3">
          {step !== "empresa" && (
            <button onClick={back} className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white hover:bg-slate-50">
              <ArrowLeft className="h-4 w-4 text-slate-600" />
            </button>
          )}
          <h1 className="font-display text-2xl font-bold text-ink-900">Nueva Reserva</h1>
          <button onClick={() => goPublic("home")} className="ml-auto text-sm text-slate-400 hover:text-flame-600">
            Cancelar
          </button>
        </div>

        {/* Steps indicator */}
        <div className="mt-4 flex items-center gap-2 text-xs">
          {(["empresa", "sucursal", "fechas", "habitacion", "confirmar"] as Step[]).map((s, i) => (
            <React.Fragment key={s}>
              <div className={`flex items-center gap-1.5 ${step === s ? "text-flame-600 font-semibold" : step === "exito" || (["empresa", "sucursal", "fechas", "habitacion", "confirmar"].indexOf(step) > i) ? "text-emerald-600" : "text-slate-400"}`}>
                <div className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold ${step === s ? "bg-flame-600 text-white" : step === "exito" || (["empresa", "sucursal", "fechas", "habitacion", "confirmar"].indexOf(step) > i) ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-500"}`}>
                  {["empresa", "sucursal", "fechas", "habitacion", "confirmar"].indexOf(step) > i || step === "exito" ? <Check className="h-3 w-3" /> : i + 1}
                </div>
                <span className="hidden sm:inline">{s.charAt(0).toUpperCase() + s.slice(1)}</span>
              </div>
              {i < 4 && <div className="h-px flex-1 bg-slate-200" />}
            </React.Fragment>
          ))}
        </div>

        <div className="mt-6 grid gap-8 lg:grid-cols-3">
          {/* Main form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Step 1: Empresa */}
            {step === "empresa" && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <h2 className="font-semibold text-ink-900">Selecciona una empresa</h2>
                <p className="mt-0.5 text-sm text-slate-400">Elige la empresa donde deseas hospedarte</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {empresas.map((e) => (
                    <button key={e.id} onClick={() => { setEmpresaId(e.id); setSucursalId(""); setStep("sucursal"); }}
                      className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-all hover:shadow-md ${empresaId === e.id ? "border-flame-500 bg-flame-50 ring-2 ring-flame-500/20" : "border-slate-200 bg-white hover:border-flame-300"}`}
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-flame-100 text-flame-600">
                        <Building2 className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-ink-900">{e.nombreComercial}</p>
                        <p className="text-xs text-slate-400">{e.razonSocial}</p>
                        <p className="mt-1 text-xs text-slate-400">{e.sucursales?.length ?? 0} sucursal(es)</p>
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Step 2: Sucursal */}
            {step === "sucursal" && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <h2 className="font-semibold text-ink-900">Selecciona una sucursal</h2>
                <p className="mt-0.5 text-sm text-slate-400">{empresa?.nombreComercial}</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {sucursales.map((s) => (
                    <button key={s.id} onClick={() => { setSucursalId(s.id); setSucursalNombre(s.nombre); setStep("fechas"); }}
                      className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-all hover:shadow-md ${sucursalId === s.id ? "border-flame-500 bg-flame-50 ring-2 ring-flame-500/20" : "border-slate-200 bg-white hover:border-flame-300"}`}
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                        <MapPin className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-ink-900">{s.nombre}</p>
                        <p className="text-xs text-slate-400">{s.ciudad} · {s.direccion}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Step 3: Fechas + huéspedes */}
            {step === "fechas" && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <h2 className="font-semibold text-ink-900">Fechas y huéspedes</h2>
                <p className="mt-0.5 text-sm text-slate-400">{sucursalNombre}</p>

                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-ink-800">Fecha de ingreso</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input type="date" value={ingreso} onChange={(e) => setIngreso(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm focus:border-flame-500 focus:outline-none focus:ring-2 focus:ring-flame-500/20" />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-ink-800">Fecha de salida</label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input type="date" value={salida} onChange={(e) => setSalida(e.target.value)}
                        min={ingreso}
                        className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm focus:border-flame-500 focus:outline-none focus:ring-2 focus:ring-flame-500/20" />
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-ink-800">Adultos</label>
                    <div className="flex items-center gap-2">
                      <button onClick={() => setAdultos(Math.max(1, adultos - 1))}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-50">-</button>
                      <span className="w-8 text-center font-semibold">{adultos}</span>
                      <button onClick={() => setAdultos(Math.min(10, adultos + 1))}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-50">+</button>
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-ink-800">Menores</label>
                    <div className="flex items-center gap-2">
                      <button onClick={() => setMenores(Math.max(0, menores - 1))}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-50">-</button>
                      <span className="w-8 text-center font-semibold">{menores}</span>
                      <button onClick={() => setMenores(Math.min(5, menores + 1))}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-50">+</button>
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  <HpButton variant="primary" onClick={() => {
                    if (!ingreso || !salida) { toast.error("Selecciona las fechas"); return; }
                    if (new Date(salida) <= new Date(ingreso)) { toast.error("La salida debe ser posterior al ingreso"); return; }
                    setStep("habitacion");
                  }} icon={ChevronRight}>
                    Elegir habitación
                  </HpButton>
                </div>
              </motion.div>
            )}

            {/* Step 4: Tipo de habitación + selección de habitación específica */}
            {step === "habitacion" && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <h2 className="font-semibold text-ink-900">Elige tu habitación</h2>
                <p className="mt-0.5 text-sm text-slate-400">{nights} noche(s) · {adultos} adulto(s) · {menores} menor(es)</p>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {tipos.map((t) => {
                    const disponibles = habitaciones.filter((h) => h.tipoId === t.id && h.estado === "DISPONIBLE").length;
                    return (
                      <button key={t.id} onClick={() => { setTipoId(t.id); setHabitacionId(""); }}
                        className={`rounded-xl border p-4 text-left transition-all hover:shadow-md ${tipoId === t.id ? "border-flame-500 bg-flame-50 ring-2 ring-flame-500/20" : "border-slate-200 bg-white hover:border-flame-300"}`}
                      >
                        <div className="flex items-center gap-3">
                          <Bed className="h-8 w-8 text-flame-600" />
                          <div>
                            <p className="font-semibold text-ink-900">{t.nombre}</p>
                            <p className="text-xs text-slate-400">{t.capacidadAdultos} adultos · {t.numCamas} camas</p>
                          </div>
                        </div>
                        <div className="mt-3 flex items-center justify-between">
                          <p className="font-mono-tok text-lg font-bold text-ink-900">{formatSol(t.precioBase)}<span className="text-xs font-medium text-slate-400">/noche</span></p>
                          <StatusBadge tone={disponibles > 0 ? "success" : "error"}>{disponibles} disp.</StatusBadge>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {tipoId && (
                  <>
                    <div className="mt-6 border-t border-slate-100 pt-6">
                      <h3 className="mb-3 text-sm font-semibold text-ink-800">Selecciona una habitación disponible</h3>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {habitaciones.filter((h) => h.tipoId === tipoId && h.estado === "DISPONIBLE").length === 0 ? (
                          <p className="col-span-2 text-sm text-slate-400">No hay habitaciones disponibles de este tipo.</p>
                        ) : (
                          habitaciones.filter((h) => h.tipoId === tipoId && h.estado === "DISPONIBLE").map((h) => (
                            <button key={h.id} onClick={() => setHabitacionId(h.id)}
                              className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all hover:shadow-md ${habitacionId === h.id ? "border-flame-500 bg-flame-50 ring-2 ring-flame-500/20" : "border-slate-200 bg-white hover:border-flame-300"}`}
                            >
                              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                                <Bed className="h-5 w-5" />
                              </div>
                              <div>
                                <p className="font-semibold text-ink-900">N° {h.numero}</p>
                                <p className="text-xs text-slate-400">Piso {h.piso}</p>
                              </div>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                    <div className="mt-6">
                      <HpButton variant="primary" onClick={() => {
                        if (!habitacionId) { toast.error("Selecciona una habitación específica"); return; }
                        setStep("confirmar");
                      }} icon={ChevronRight}>
                        Revisar y confirmar
                      </HpButton>
                    </div>
                  </>
                )}
              </motion.div>
            )}

            {/* Step 5: Confirmar — requiere login o datos del huésped */}
            {step === "confirmar" && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                {!cliente && !guestMode ? (
                  /* ── NO LOGUEADO: prompt para iniciar sesión o registrarse ── */
                  <LoginOrRegisterPrompt
                    onLogin={(c) => { login(c); toast.success(`¡Bienvenido, ${c.nombre}!`); }}
                    onSkip={(nombre, doc) => { setHuesped(nombre); setDocumento(doc); setGuestMode(true); }}
                    onCancel={() => goPublic("home")}
                  />
                ) : (
                  /* ── LOGUEADO o invitado: formulario de confirmación ── */
                  <>
                    <h2 className="font-semibold text-ink-900">Confirmar reserva</h2>
                    <p className="mt-0.5 text-sm text-slate-400">
                      {cliente
                        ? `Has iniciado sesión como ${cliente.nombre}`
                        : "Estás reservando como invitado"}
                    </p>

                    <div className="mt-4 grid grid-cols-2 gap-4">
                      <div className="col-span-2 sm:col-span-1">
                        <label className="mb-1 block text-xs font-semibold text-ink-800">Nombre completo *</label>
                        <input value={(huesped || cliente?.nombre) ?? ""} onChange={(e) => setHuesped(e.target.value)}
                          readOnly={!!cliente}
                          className={`w-full rounded-lg border border-slate-200 py-2.5 px-3 text-sm focus:border-flame-500 focus:outline-none focus:ring-2 focus:ring-flame-500/20 ${cliente ? "bg-slate-50 text-slate-600 cursor-not-allowed" : ""}`}
                          placeholder="Ej: Juan Pérez" />
                      </div>
                      <div className="col-span-2 sm:col-span-1">
                        <label className="mb-1 block text-xs font-semibold text-ink-800">Documento *</label>
                        <input value={documento || (cliente?.documento ?? "")} onChange={(e) => setDocumento(e.target.value)}
                          readOnly={!!cliente?.documento}
                          className={`w-full rounded-lg border border-slate-200 py-2.5 px-3 text-sm focus:border-flame-500 focus:outline-none focus:ring-2 focus:ring-flame-500/20 ${cliente?.documento ? "bg-slate-50 text-slate-600 cursor-not-allowed" : ""}`}
                          placeholder="00000000" />
                      </div>
                    </div>

                    {guestMode && (
                      <p className="mt-2 text-xs text-slate-400">
                        Puedes <button onClick={() => setGuestMode(false)} className="text-flame-600 hover:underline">iniciar sesión</button> para gestionar tu reserva más fácilmente.
                      </p>
                    )}

                    <div className="mt-6 flex gap-3">
                      <HpButton variant="primary" loading={submitting} onClick={handleSubmit}>
                        Confirmar reserva
                      </HpButton>
                      <HpButton variant="outline" onClick={back}>
                        Atrás
                      </HpButton>
                    </div>
                  </>
                )}
              </motion.div>
            )}
          </div>

          {/* Sidebar — summary */}
          <div className="space-y-4">
            <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h3 className="font-semibold text-ink-900">Resumen</h3>

              <div className="mt-4 space-y-3 text-sm">
                {sucursalNombre && (
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    <span className="text-slate-600">{sucursalNombre}</span>
                  </div>
                )}
                {tipoSelected && (
                  <div className="flex items-center gap-2">
                    <Bed className="h-4 w-4 text-slate-400" />
                    <span className="text-slate-600">{tipoSelected.nombre}</span>
                  </div>
                )}
                {habitacionSelected && (
                  <div className="flex items-center gap-2">
                    <Bed className="h-4 w-4 text-slate-400" />
                    <span className="text-slate-600">N° {habitacionSelected.numero}</span>
                  </div>
                )}
                {ingreso && (
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-slate-400" />
                    <span className="text-slate-600">{ingreso} → {salida}</span>
                  </div>
                )}
                {nights > 0 && (
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-slate-400" />
                    <span className="text-slate-600">{adultos} adulto(s) · {menores} menor(es) · {nights} noche(s)</span>
                  </div>
                )}
              </div>

              {nights > 0 && tipoSelected && (
                <div className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">{formatSol(precioNoche)} x {nights} noche(s)</span>
                    <span className="font-mono-tok text-ink-900">{formatSol(precioNoche * nights)}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-2">
                    <span className="font-semibold text-ink-900">Total</span>
                    <span className="font-mono-tok text-lg font-bold text-flame-600">{formatSol(total)}</span>
                  </div>
                </div>
              )}

              {step !== "exito" && !["empresa", "sucursal"].includes(step) && (
                <div className="mt-4 text-xs text-slate-400">
                  * Impuestos incluidos
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
