"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Flame, Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import { useNav } from "@/lib/hotel/store";
import { HpButton } from "@/components/hotel/ui";
import { loginCliente } from "@/lib/hotel/api/cliente";
import { useClienteSession } from "@/lib/hotel/use-cliente-session";
import { toast } from "sonner";

export default function ClienteIngreso() {
  const { goPublic } = useNav();
  const { login } = useClienteSession();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPwd, setShowPwd] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast.error("Ingresa tu email y contraseña");
      return;
    }
    setLoading(true);
    try {
      const cliente = await loginCliente({ email: email.trim(), password });
      login(cliente);
      toast.success(`¡Bienvenido, ${cliente.nombre}!`);
      goPublic("home");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-ink-900 via-ink-800 to-ink-900 p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl"
      >
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-flame-100">
            <Flame className="h-6 w-6 text-flame-600" />
          </div>
          <h1 className="text-xl font-bold text-ink-900">Iniciar Sesión</h1>
          <p className="mt-1 text-sm text-slate-500">Accede para gestionar tus reservas</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-800">Correo electrónico</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm focus:border-flame-500 focus:outline-none focus:ring-2 focus:ring-flame-500/20"
                placeholder="correo@ejemplo.com" />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-800">Contraseña</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input type={showPwd ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-10 text-sm focus:border-flame-500 focus:outline-none focus:ring-2 focus:ring-flame-500/20"
                placeholder="Tu contraseña" />
              <button type="button" onClick={() => setShowPwd((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                aria-label={showPwd ? "Ocultar contraseña" : "Mostrar contraseña"}>
                {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <HpButton variant="primary" type="submit" loading={loading} className="w-full" icon={ArrowRight}>
            Ingresar
          </HpButton>
        </form>

        <p className="mt-4 text-center text-sm text-slate-500">
          ¿No tienes cuenta?{" "}
          <button onClick={() => goPublic("registro-cliente")} className="font-semibold text-flame-600 hover:text-flame-500">
            Regístrate aquí
          </button>
        </p>

        <p className="mt-2 text-center text-xs text-slate-400">
          <button onClick={() => goPublic("home")} className="hover:text-flame-500">
            Volver al inicio
          </button>
        </p>
      </motion.div>
    </div>
  );
}
