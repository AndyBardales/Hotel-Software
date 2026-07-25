"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  KeyRound, Sparkles, Copy, RefreshCw, ArrowLeft, User, Check,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { HpButton } from "@/components/hotel/ui";
import { useNav } from "@/lib/hotel/store";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function randomHex(len: number): string {
  const chars = "0123456789abcdef";
  let out = "";
  for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * 16)];
  return out;
}

interface TokenResult {
  clientId: string;
  accessToken: string;
}

export function TokenView() {
  const { goPublic } = useNav();
  const [nombres, setNombres] = React.useState("");
  const [apellidos, setApellidos] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [touched, setTouched] = React.useState({
    nombres: false, apellidos: false, email: false,
  });
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState<TokenResult | null>(null);
  const [copied, setCopied] = React.useState(false);

  const errors = React.useMemo(() => {
    const e: { nombres?: string; apellidos?: string; email?: string } = {};
    if (touched.nombres && !nombres.trim()) e.nombres = "Requerido";
    if (touched.apellidos && !apellidos.trim()) e.apellidos = "Requerido";
    if (touched.email && !email) e.email = "Requerido";
    else if (touched.email && !EMAIL_RE.test(email)) e.email = "Correo inválido";
    return e;
  }, [nombres, apellidos, email, touched]);

  const isValid =
    nombres.trim() && apellidos.trim() && EMAIL_RE.test(email);

  const onGenerate = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setTouched({ nombres: true, apellidos: true, email: true });
    if (!isValid) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 1500));
    setResult({
      clientId: `hpe_live_${randomHex(32)}`,
      accessToken: `hpe_sk_${randomHex(48)}`,
    });
    setLoading(false);
    toast.success("Token generado correctamente");
  };

  const onCopy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.accessToken);
      setCopied(true);
      toast.success("Token copiado al portapapeles");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("No se pudo copiar el token");
    }
  };

  const onReset = () => {
    setResult(null);
    setCopied(false);
    setNombres("");
    setApellidos("");
    setEmail("");
    setTouched({ nombres: false, apellidos: false, email: false });
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-gradient-to-br from-ink-950 to-ink-700">
      {/* Grid overlay */}
      <div className="absolute inset-0 bg-grid opacity-50" />

      {/* Flame glow blobs */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-flame-600/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-24 h-[28rem] w-[28rem] rounded-full bg-flame-500/15 blur-3xl" />
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 rounded-full bg-flame-400/10 blur-3xl" />

      {/* Top "Volver al sitio" link */}
      <button
        onClick={() => goPublic("home")}
        className="absolute right-6 top-6 z-20 inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 transition-colors hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Volver al sitio
      </button>

      {/* Centered glass card */}
      <div className="relative z-10 flex min-h-screen items-center justify-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="glass w-full max-w-md rounded-2xl p-8 shadow-2xl"
        >
          {/* Header */}
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-flame-500 to-flame-600 shadow-lg shadow-flame-600/40">
              <KeyRound className="h-8 w-8 text-white" />
            </div>
            <h1 className="font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
              Generador de Token de Desarrollador
            </h1>
            <p className="mt-2 text-sm text-slate-300">
              Obtén tus credenciales para integrar la API de Hotel PE
            </p>
          </div>

          <AnimatePresence mode="wait">
            {!result ? (
              <motion.form
                key="form"
                onSubmit={onGenerate}
                className="space-y-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                noValidate
              >
                {/* Nombres */}
                <div className="space-y-1.5">
                  <Label className="text-slate-200">Nombres</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input
                      placeholder="Juan Carlos"
                      value={nombres}
                      onChange={(e) => setNombres(e.target.value)}
                      onBlur={() => setTouched((t) => ({ ...t, nombres: true }))}
                      className={cn(
                        "h-11 border-white/20 bg-white/5 pl-10 text-white placeholder:text-slate-500 focus-visible:border-flame-500 focus-visible:ring-flame-500/30",
                        errors.nombres && "border-hp-error focus-visible:ring-hp-error/30"
                      )}
                    />
                  </div>
                  {errors.nombres && <p className="text-xs font-medium text-hp-error">{errors.nombres}</p>}
                </div>

                {/* Apellidos */}
                <div className="space-y-1.5">
                  <Label className="text-slate-200">Apellidos</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input
                      placeholder="Pérez García"
                      value={apellidos}
                      onChange={(e) => setApellidos(e.target.value)}
                      onBlur={() => setTouched((t) => ({ ...t, apellidos: true }))}
                      className={cn(
                        "h-11 border-white/20 bg-white/5 pl-10 text-white placeholder:text-slate-500 focus-visible:border-flame-500 focus-visible:ring-flame-500/30",
                        errors.apellidos && "border-hp-error focus-visible:ring-hp-error/30"
                      )}
                    />
                  </div>
                  {errors.apellidos && <p className="text-xs font-medium text-hp-error">{errors.apellidos}</p>}
                </div>

                {/* Email */}
                <div className="space-y-1.5">
                  <Label className="text-slate-200">Email</Label>
                  <Input
                    type="email"
                    placeholder="dev@empresa.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                    className={cn(
                      "h-11 border-white/20 bg-white/5 text-white placeholder:text-slate-500 focus-visible:border-flame-500 focus-visible:ring-flame-500/30",
                      errors.email && "border-hp-error focus-visible:ring-hp-error/30"
                    )}
                  />
                  {errors.email && <p className="text-xs font-medium text-hp-error">{errors.email}</p>}
                </div>

                <HpButton
                  type="submit"
                  variant="primary"
                  size="lg"
                  icon={Sparkles}
                  loading={loading}
                  className="w-full"
                >
                  {loading ? "Generando..." : "Generar Token"}
                </HpButton>
              </motion.form>
            ) : (
              <motion.div
                key="terminal"
                className="space-y-4"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                {/* Terminal card */}
                <div className="overflow-hidden rounded-lg bg-black shadow-xl ring-1 ring-white/10">
                  {/* Window header with dots */}
                  <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
                    <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
                    <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
                    <span className="h-3 w-3 rounded-full bg-[#28c840]" />
                    <span className="ml-2 font-mono-tok text-xs text-slate-400">
                      hotelpe-cli — credentials
                    </span>
                  </div>
                  {/* Terminal body */}
                  <div className="p-4 font-mono-tok text-xs leading-relaxed">
                    <div className="mb-2 text-slate-500">
                      <span className="text-flame-400">$</span> hotelpe token create --user="{email}"
                    </div>
                    <div className="space-y-1.5" style={{ color: "#4ade80" }}>
                      <div className="break-all">
                        <span className="text-slate-400">client_id:</span>
                        <span className="ml-2">{result.clientId}</span>
                      </div>
                      <div className="break-all">
                        <span className="text-slate-400">access_token:</span>
                        <span className="ml-2">{result.accessToken}</span>
                      </div>
                    </div>
                    <div className="mt-3 text-slate-500">
                      <span className="text-flame-400">✓</span> Token generado · válido por 365 días
                    </div>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="grid grid-cols-2 gap-3">
                  <HpButton
                    type="button"
                    variant="outline"
                    icon={copied ? Check : Copy}
                    onClick={onCopy}
                    className="border-white/30 bg-white/5 text-white hover:bg-white/10 hover:border-white/50"
                  >
                    {copied ? "Copiado" : "Copiar Token"}
                  </HpButton>
                  <HpButton
                    type="button"
                    variant="ghost"
                    icon={RefreshCw}
                    onClick={onReset}
                    className="text-slate-300 hover:bg-white/10 hover:text-white"
                  >
                    Generar otro
                  </HpButton>
                </div>

                {/* Warning note */}
                <p className="rounded-md bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
                  Guarda tu token en un lugar seguro. No se volverá a mostrar.
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bottom "Volver al inicio" link */}
          <div className="mt-6 text-center">
            <button
              onClick={() => goPublic("home")}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-300 transition-colors hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Volver al inicio
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
