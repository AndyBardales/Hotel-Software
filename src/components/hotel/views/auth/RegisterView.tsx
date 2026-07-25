"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Flame, User, Mail, Lock, Eye, EyeOff, UserPlus, ArrowLeft,
  Phone, IdCard, ShieldCheck, Sparkles, type LucideIcon,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectTrigger, SelectValue, SelectContent, SelectItem,
} from "@/components/ui/select";
import { HpButton } from "@/components/hotel/ui";
import { useNav } from "@/lib/hotel/store";
import { cn } from "@/lib/utils";

const SLIDESHOW_IMAGES = [
  "https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=1200&q=80",
  "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1200&q=80",
  "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=1200&q=80",
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DOC_TYPES = ["DNI", "CE", "PASAPORTE"] as const;
type DocType = (typeof DOC_TYPES)[number];

interface FormState {
  nombre: string;
  apellido: string;
  email: string;
  tipoDoc: DocType;
  documento: string;
  telefono: string;
  password: string;
  confirmPassword: string;
}

type Errors = Partial<Record<keyof FormState, string>>;

function getPasswordStrength(pw: string): { score: 0 | 1 | 2 | 3; label: string } {
  let score = 0;
  if (pw.length >= 6) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score++;
  if (pw.length >= 10) score = Math.min(3, score + 1);
  const map = [
    { label: "Muy débil", color: "bg-hp-error" },
    { label: "Débil", color: "bg-hp-error" },
    { label: "Media", color: "bg-hp-warning" },
    { label: "Fuerte", color: "bg-hp-success" },
  ] as const;
  const idx = (pw ? score : 0) as 0 | 1 | 2 | 3;
  return { score: idx, label: map[idx].label };
}

const STRENGTH_BARS = [
  { color: "bg-hp-error" },
  { color: "bg-hp-error" },
  { color: "bg-hp-warning" },
  { color: "bg-hp-success" },
];

interface FloatingChipProps {
  icon: LucideIcon;
  label: string;
  className?: string;
  delay?: number;
}

function FloatingChip({ icon: Icon, label, className, delay = 0 }: FloatingChipProps) {
  return (
    <div
      className={cn(
        "glass animate-float flex items-center gap-2 rounded-full px-4 py-2 text-white shadow-lg",
        className
      )}
      style={{ animationDelay: `${delay}s` }}
    >
      <Icon className="h-4 w-4 text-flame-400" />
      <span className="text-xs font-semibold">{label}</span>
    </div>
  );
}

export function RegisterView() {
  const { goApp, goAuth, goPublic } = useNav();
  const [form, setForm] = React.useState<FormState>({
    nombre: "",
    apellido: "",
    email: "",
    tipoDoc: "DNI",
    documento: "",
    telefono: "",
    password: "",
    confirmPassword: "",
  });
  const [showPwd, setShowPwd] = React.useState(false);
  const [showConfirm, setShowConfirm] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [touched, setTouched] = React.useState<Record<keyof FormState, boolean>>({
    nombre: false, apellido: false, email: false, tipoDoc: false,
    documento: false, telefono: false, password: false, confirmPassword: false,
  });
  const [slideIdx, setSlideIdx] = React.useState(0);

  React.useEffect(() => {
    const t = setInterval(() => setSlideIdx((i) => (i + 1) % SLIDESHOW_IMAGES.length), 4000);
    return () => clearInterval(t);
  }, []);

  const setField = (key: keyof FormState, value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  const markTouched = (key: keyof FormState) =>
    setTouched((t) => ({ ...t, [key]: true }));

  const errors: Errors = React.useMemo(() => {
    const e: Errors = {};
    if (touched.nombre && !form.nombre.trim()) e.nombre = "Requerido";
    if (touched.apellido && !form.apellido.trim()) e.apellido = "Requerido";
    if (touched.email && !form.email) e.email = "Requerido";
    else if (touched.email && !EMAIL_RE.test(form.email)) e.email = "Correo inválido";
    if (touched.documento && !form.documento.trim()) e.documento = "Requerido";
    if (touched.telefono && form.telefono && form.telefono.replace(/\D/g, "").length < 6)
      e.telefono = "Teléfono inválido";
    if (touched.password && !form.password) e.password = "Requerido";
    else if (touched.password && form.password.length < 6) e.password = "Mínimo 6 caracteres";
    if (touched.confirmPassword && !form.confirmPassword) e.confirmPassword = "Requerido";
    else if (touched.confirmPassword && form.password !== form.confirmPassword)
      e.confirmPassword = "Las contraseñas no coinciden";
    return e;
  }, [form, touched]);

  const isValid =
    form.nombre.trim() &&
    form.apellido.trim() &&
    EMAIL_RE.test(form.email) &&
    form.documento.trim() &&
    form.password.length >= 6 &&
    form.password === form.confirmPassword;

  const strength = getPasswordStrength(form.password);

  const onSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setTouched({
      nombre: true, apellido: true, email: true, tipoDoc: true,
      documento: true, telefono: true, password: true, confirmPassword: true,
    });
    if (!isValid) return;
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 1400));
    setSubmitting(false);
    goApp("dashboard");
  };

  return (
    <div className="flex min-h-screen w-full bg-white">
      {/* Form panel (left on desktop) */}
      <div className="relative flex w-full flex-col justify-center px-6 py-10 sm:px-10 lg:w-[55%]">
        {/* Top "Volver al inicio" link */}
        <button
          onClick={() => goPublic("home")}
          className="absolute left-6 top-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-flame-600 sm:left-10"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al inicio
        </button>

        <div className="mx-auto w-full max-w-lg animate-fade-up">
          {/* Mobile logo */}
          <div className="mb-6 flex items-center gap-2 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-flame-600">
              <Flame className="h-5 w-5 text-white" />
            </div>
            <p className="font-display text-lg font-bold text-ink-900">Hotel PE</p>
          </div>

          {/* Heading */}
          <div className="mb-6">
            <h1 className="font-display text-3xl font-bold tracking-tight text-ink-900">
              Crear cuenta
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Completa tus datos para registrarte en la plataforma.
            </p>
          </div>

          {/* Form — scrollable if tall */}
          <form
            onSubmit={onSubmit}
            className="max-h-[calc(100vh-220px)] space-y-4 overflow-y-auto pr-1 scrollbar-thin sm:max-h-[calc(100vh-180px)]"
            noValidate
          >
            {/* Nombre + Apellido */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label className="text-ink-900">Nombre</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    placeholder="María"
                    value={form.nombre}
                    onChange={(e) => setField("nombre", e.target.value)}
                    onBlur={() => markTouched("nombre")}
                    className={cn(
                      "h-11 pl-10 text-ink-900",
                      errors.nombre && "border-hp-error focus-visible:ring-hp-error/30"
                    )}
                  />
                </div>
                {errors.nombre && <p className="text-xs font-medium text-hp-error">{errors.nombre}</p>}
              </div>
              <div className="space-y-1.5">
                <Label className="text-ink-900">Apellido</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    placeholder="González"
                    value={form.apellido}
                    onChange={(e) => setField("apellido", e.target.value)}
                    onBlur={() => markTouched("apellido")}
                    className={cn(
                      "h-11 pl-10 text-ink-900",
                      errors.apellido && "border-hp-error focus-visible:ring-hp-error/30"
                    )}
                  />
                </div>
                {errors.apellido && <p className="text-xs font-medium text-hp-error">{errors.apellido}</p>}
              </div>
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <Label className="text-ink-900">Correo electrónico</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  type="email"
                  placeholder="maria@correo.com"
                  value={form.email}
                  onChange={(e) => setField("email", e.target.value)}
                  onBlur={() => markTouched("email")}
                  className={cn(
                    "h-11 pl-10 text-ink-900",
                    errors.email && "border-hp-error focus-visible:ring-hp-error/30"
                  )}
                />
              </div>
              {errors.email && <p className="text-xs font-medium text-hp-error">{errors.email}</p>}
            </div>

            {/* Tipo Doc + Documento */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label className="text-ink-900">Tipo de documento</Label>
                <Select
                  value={form.tipoDoc}
                  onValueChange={(v) => setField("tipoDoc", v as DocType)}
                >
                  <SelectTrigger className="h-11 w-full text-ink-900">
                    <SelectValue placeholder="Selecciona" />
                  </SelectTrigger>
                  <SelectContent>
                    {DOC_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-ink-900">N° de documento</Label>
                <div className="relative">
                  <IdCard className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    placeholder="12345678"
                    value={form.documento}
                    onChange={(e) => setField("documento", e.target.value)}
                    onBlur={() => markTouched("documento")}
                    className={cn(
                      "h-11 pl-10 text-ink-900",
                      errors.documento && "border-hp-error focus-visible:ring-hp-error/30"
                    )}
                  />
                </div>
                {errors.documento && <p className="text-xs font-medium text-hp-error">{errors.documento}</p>}
              </div>
            </div>

            {/* Teléfono */}
            <div className="space-y-1.5">
              <Label className="text-ink-900">Teléfono</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  type="tel"
                  placeholder="+51 987 654 321"
                  value={form.telefono}
                  onChange={(e) => setField("telefono", e.target.value)}
                  onBlur={() => markTouched("telefono")}
                  className={cn(
                    "h-11 pl-10 text-ink-900",
                    errors.telefono && "border-hp-error focus-visible:ring-hp-error/30"
                  )}
                />
              </div>
              {errors.telefono && <p className="text-xs font-medium text-hp-error">{errors.telefono}</p>}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <Label className="text-ink-900">Contraseña</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  type={showPwd ? "text" : "password"}
                  placeholder="Mínimo 6 caracteres"
                  value={form.password}
                  onChange={(e) => setField("password", e.target.value)}
                  onBlur={() => markTouched("password")}
                  className={cn(
                    "h-11 pl-10 pr-10 text-ink-900",
                    errors.password && "border-hp-error focus-visible:ring-hp-error/30"
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 transition-colors hover:text-slate-700"
                  aria-label={showPwd ? "Ocultar contraseña" : "Mostrar contraseña"}
                >
                  {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {/* Strength meter */}
              {form.password && (
                <div className="flex items-center gap-2 pt-1">
                  <div className="flex flex-1 gap-1">
                    {STRENGTH_BARS.map((bar, i) => (
                      <div
                        key={i}
                        className={cn(
                          "h-1.5 flex-1 rounded-full transition-colors",
                          i < strength.score ? bar.color : "bg-slate-200"
                        )}
                      />
                    ))}
                  </div>
                  <span
                    className={cn(
                      "text-xs font-semibold",
                      strength.score <= 1 && "text-hp-error",
                      strength.score === 2 && "text-hp-warning",
                      strength.score === 3 && "text-hp-success"
                    )}
                  >
                    {strength.label}
                  </span>
                </div>
              )}
              {errors.password && <p className="text-xs font-medium text-hp-error">{errors.password}</p>}
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <Label className="text-ink-900">Confirmar contraseña</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  type={showConfirm ? "text" : "password"}
                  placeholder="Repite tu contraseña"
                  value={form.confirmPassword}
                  onChange={(e) => setField("confirmPassword", e.target.value)}
                  onBlur={() => markTouched("confirmPassword")}
                  className={cn(
                    "h-11 pl-10 pr-10 text-ink-900",
                    errors.confirmPassword && "border-hp-error focus-visible:ring-hp-error/30"
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 transition-colors hover:text-slate-700"
                  aria-label={showConfirm ? "Ocultar contraseña" : "Mostrar contraseña"}
                >
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-xs font-medium text-hp-error">{errors.confirmPassword}</p>
              )}
            </div>

            {/* Submit */}
            <HpButton
              type="submit"
              variant="primary"
              size="lg"
              icon={UserPlus}
              loading={submitting}
              className="w-full"
            >
              {submitting ? "Registrando..." : "Registrarme"}
            </HpButton>
          </form>

          {/* Footer */}
          <p className="mt-6 text-center text-sm text-slate-600">
            ¿Ya tienes cuenta?{" "}
            <button
              onClick={() => goAuth("login")}
              className="font-semibold text-flame-600 transition-colors hover:text-flame-500"
            >
              Inicia sesión
            </button>
          </p>
        </div>
      </div>

      {/* Image panel (right on desktop) — hidden on mobile */}
      <div className="relative hidden w-[45%] overflow-hidden bg-ink-950 lg:block">
        <div className="absolute inset-0 bg-grid opacity-60" />
        <div className="absolute inset-0">
          <AnimatePresence mode="sync">
            <motion.img
              key={slideIdx}
              src={SLIDESHOW_IMAGES[slideIdx]}
              alt="Hotel PE"
              className="absolute inset-0 h-full w-full object-cover"
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2, ease: "easeOut" }}
            />
          </AnimatePresence>
        </div>
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(225deg, rgba(234,88,12,0.85) 0%, rgba(10,15,28,0.55) 45%, rgba(10,15,28,0.95) 100%)",
          }}
        />

        {/* Top-right logo mark */}
        <div className="absolute right-8 top-8 z-10 flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-flame-600 shadow-lg shadow-flame-600/40">
            <Flame className="h-5 w-5 text-white" />
          </div>
          <div className="leading-none">
            <p className="font-display text-lg font-bold text-white">Hotel PE</p>
            <p className="text-[10px] uppercase tracking-[0.2em] text-flame-200">Suites & Resorts</p>
          </div>
        </div>

        {/* Floating chips */}
        <FloatingChip
          icon={Sparkles}
          label="Beneficios exclusivos"
          className="left-[8%] top-[30%]"
          delay={0}
        />
        <FloatingChip
          icon={ShieldCheck}
          label="Datos cifrados"
          className="right-[12%] top-[44%]"
          delay={1.4}
        />

        {/* Bottom tagline */}
        <div className="absolute inset-x-0 bottom-0 z-10 px-12 pb-14">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="max-w-xl"
          >
            <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-flame-200 backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-flame-400" />
              Únete a más de 1,200 hoteles
            </p>
            <h2 className="font-display text-4xl font-bold leading-tight text-white xl:text-5xl">
              Únete a Hotel PE
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
              Crea tu cuenta y empieza a gestionar tu hotel con herramientas
              diseñadas para potenciar tu ocupación, ingresos y experiencia del huésped.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
