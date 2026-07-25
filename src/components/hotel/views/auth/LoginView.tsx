"use client";

import * as React from "react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import {
  Flame, Mail, Lock, Eye, EyeOff, LogIn, ArrowLeft, ShieldCheck,
  Building2, Star, type LucideIcon,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { HpButton } from "@/components/hotel/ui";
import { useNav } from "@/lib/hotel/store";
import { cn } from "@/lib/utils";
import { signIn } from "next-auth/react";

const SLIDESHOW_IMAGES = [
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80",
  "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1200&q=80",
  "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=1200&q=80",
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

interface FieldErrors {
  email?: string;
  password?: string;
}

export function LoginView() {
  const { goApp, goAuth, goPublic } = useNav();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [remember, setRemember] = React.useState(true);
  const [showPwd, setShowPwd] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [touched, setTouched] = React.useState<{ email: boolean; password: boolean }>({
    email: false,
    password: false,
  });
  const [slideIdx, setSlideIdx] = React.useState(0);

  React.useEffect(() => {
    const t = setInterval(() => setSlideIdx((i) => (i + 1) % SLIDESHOW_IMAGES.length), 4000);
    return () => clearInterval(t);
  }, []);

  const errors: FieldErrors = React.useMemo(() => {
    const e: FieldErrors = {};
    if (touched.email && !email) e.email = "El correo es obligatorio";
    else if (touched.email && !EMAIL_RE.test(email)) e.email = "Correo electrónico inválido";
    if (touched.password && !password) e.password = "La contraseña es obligatoria";
    else if (touched.password && password.length < 6) e.password = "Mínimo 6 caracteres";
    return e;
  }, [email, password, touched]);

  const isValid = EMAIL_RE.test(email) && password.length >= 6;

  const onSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setTouched({ email: true, password: true });
    if (!isValid) return;
    setSubmitting(true);
    const result = await signIn("credentials", {
      correo: email,
      password,
      redirect: false,
    });
    setSubmitting(false);
    if (result?.error) {
      toast.error("Credenciales inválidas");
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-white">
      {/* Left visual panel — hidden on mobile */}
      <div className="relative hidden w-[55%] overflow-hidden bg-ink-950 lg:block">
        <div className="absolute inset-0 bg-grid opacity-60" />
        {/* Image slideshow */}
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
        {/* Overlay gradient */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(135deg, rgba(234,88,12,0.85) 0%, rgba(10,15,28,0.55) 45%, rgba(10,15,28,0.95) 100%)",
          }}
        />

        {/* Top-left logo mark */}
        <div className="absolute left-8 top-8 z-10 flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-flame-600 shadow-lg shadow-flame-600/40">
            <Flame className="h-5 w-5 text-white" />
          </div>
          <div className="leading-none">
            <p className="font-display text-lg font-bold text-white">Hotel PE</p>
            <p className="text-[10px] uppercase tracking-[0.2em] text-flame-200">Suites & Resorts</p>
          </div>
        </div>

        {/* Floating stat chips */}
        <FloatingChip
          icon={ShieldCheck}
          label="Concierge 24/7"
          className="left-[8%] top-[28%]"
          delay={0}
        />
        <FloatingChip
          icon={Building2}
          label="3 Sucursales"
          className="right-[10%] top-[42%]"
          delay={1.2}
        />
        <FloatingChip
          icon={Star}
          label="Rating 4.9"
          className="left-[14%] bottom-[28%]"
          delay={2.4}
        />

        {/* Centered/bottom tagline */}
        <div className="absolute inset-x-0 bottom-0 z-10 px-12 pb-14">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="max-w-xl"
          >
            <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-flame-200 backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-flame-400" />
              Bienvenido a la red hotelera №1 del Perú
            </p>
            <h2 className="font-display text-4xl font-bold leading-tight text-white xl:text-5xl">
              Tu hogar lejos de casa
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
              Gestiona reservas, habitaciones, caja y reportes desde un solo panel.
              Diseñado para hoteles modernos que exigen excelencia operativa.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="relative flex w-full flex-col justify-center px-6 py-10 sm:px-12 lg:w-[45%]">
        {/* Top "Volver al inicio" link */}
        <button
          onClick={() => goPublic("home")}
          className="absolute left-6 top-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-flame-600 sm:left-12"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al inicio
        </button>

        <div className="mx-auto w-full max-w-md animate-fade-up">
          {/* Mobile logo */}
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-flame-600">
              <Flame className="h-5 w-5 text-white" />
            </div>
            <p className="font-display text-lg font-bold text-ink-900">Hotel PE</p>
          </div>

          {/* Heading */}
          <div className="mb-8">
            <h1 className="font-display text-3xl font-bold tracking-tight text-ink-900">
              Bienvenido de nuevo
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Ingresa tus credenciales para continuar.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={onSubmit} className="space-y-5" noValidate>
            {/* Email */}
            <div className="space-y-1.5">
              <Label htmlFor="login-email" className="text-ink-900">
                Correo electrónico
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="admin@hotelpe.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                  className={cn(
                    "h-11 pl-10 text-ink-900",
                    errors.email && "border-hp-error focus-visible:ring-hp-error/30"
                  )}
                />
              </div>
              {errors.email && (
                <p className="text-xs font-medium text-hp-error">{errors.email}</p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="login-password" className="text-ink-900">
                  Contraseña
                </Label>
                <button
                  type="button"
                  onClick={() => {}}
                  className="text-xs font-semibold text-flame-600 transition-colors hover:text-flame-500"
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  id="login-password"
                  type={showPwd ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onBlur={() => setTouched((t) => ({ ...t, password: true }))}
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
              {errors.password && (
                <p className="text-xs font-medium text-hp-error">{errors.password}</p>
              )}
            </div>

            {/* Remember me */}
            <div className="flex items-center gap-2">
              <Checkbox
                id="remember"
                checked={remember}
                onCheckedChange={(v) => setRemember(Boolean(v))}
              />
              <Label htmlFor="remember" className="cursor-pointer text-sm text-slate-600">
                Recuérdame en este dispositivo
              </Label>
            </div>

            {/* Submit */}
            <HpButton
              type="submit"
              variant="primary"
              size="lg"
              icon={LogIn}
              loading={submitting}
              className="w-full"
            >
              {submitting ? "Ingresando..." : "Ingresar"}
            </HpButton>
          </form>

          {/* Divider */}
          <div className="my-6 flex items-center gap-4">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              o continúa con
            </span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          {/* Social buttons */}
          <div className="grid grid-cols-2 gap-3">
            <HpButton type="button" variant="outline" size="lg" className="w-full">
              <GoogleIcon className="h-4 w-4" />
              Google
            </HpButton>
            <HpButton type="button" variant="outline" size="lg" className="w-full">
              <FacebookIcon className="h-4 w-4 text-[#1877F2]" />
              Facebook
            </HpButton>
          </div>

          {/* Footer */}
          <p className="mt-8 text-center text-sm text-slate-600">
            ¿No tienes cuenta?{" "}
            <button
              onClick={() => goAuth("register")}
              className="font-semibold text-flame-600 transition-colors hover:text-flame-500"
            >
              Regístrate
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

/* Google & Facebook brand-ish icons (inline SVG) */
function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.24 1.4-1.7 4.1-5.5 4.1-3.31 0-6-2.74-6-6.1S8.69 5.9 12 5.9c1.88 0 3.14.8 3.86 1.49l2.64-2.55C16.86 3.3 14.66 2.4 12 2.4 6.86 2.4 2.7 6.56 2.7 11.7S6.86 21 12 21c5.66 0 9.4-3.97 9.4-9.56 0-.64-.07-1.13-.16-1.62H12z"
      />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5 3.66 9.15 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.5 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.44 2.91h-2.34V22c4.78-.79 8.43-4.94 8.43-9.94z" />
    </svg>
  );
}
