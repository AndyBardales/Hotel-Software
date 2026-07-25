"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Flame, Mail, Lock, User, Phone, ArrowRight, CheckCircle } from "lucide-react";
import { useNav } from "@/lib/hotel/store";
import { HpButton } from "@/components/hotel/ui";
import { registerCliente } from "@/lib/hotel/api/cliente";
import { useClienteSession } from "@/lib/hotel/use-cliente-session";
import { toast } from "sonner";

export default function ClienteRegistro() {
  const { goPublic } = useNav();
  const { login } = useClienteSession();
  const [nombre, setNombre] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [telefono, setTelefono] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [success, setSuccess] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !email.trim() || !password.trim()) {
      toast.error("Nombre, email y contraseña son obligatorios");
      return;
    }
    if (password.length < 6) {
      toast.error("La contraseña debe tener al menos 6 caracteres");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Las contraseñas no coinciden");
      return;
    }

    setLoading(true);
    try {
      const result = await registerCliente({
        nombre: nombre.trim(),
        email: email.trim(),
        password,
        telefono: telefono.trim() || undefined,
      });
      login({
        id: result.id,
        nombre: result.nombre,
        email: result.email,
        telefono: null,
        tipoDoc: "DNI",
        documento: null,
        createdAt: "",
        estado: "Activo",
      });
      setSuccess(true);
      toast.success("Registro exitoso. ¡Bienvenido!");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-ink-900 via-ink-800 to-ink-900 p-4">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-2xl"
        >
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
            <CheckCircle className="h-8 w-8 text-emerald-600" />
          </div>
          <h2 className="mb-2 text-xl font-bold text-ink-900">¡Registro exitoso!</h2>
          <p className="mb-6 text-sm text-slate-500">Tu cuenta ha sido creada correctamente.</p>
          <HpButton variant="primary" onClick={() => goPublic("home")} className="w-full">
            Ir al inicio
          </HpButton>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-ink-900 via-ink-800 to-ink-900 p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl"
      >
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-flame-100">
            <Flame className="h-6 w-6 text-flame-600" />
          </div>
          <h1 className="text-xl font-bold text-ink-900">Crear cuenta</h1>
          <p className="mt-1 text-sm text-slate-500">Regístrate para hacer tus reservas</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-800">Nombre completo *</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={nombre} onChange={(e) => setNombre(e.target.value)}
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm focus:border-flame-500 focus:outline-none focus:ring-2 focus:ring-flame-500/20"
                placeholder="Tu nombre" />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-800">Correo electrónico *</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm focus:border-flame-500 focus:outline-none focus:ring-2 focus:ring-flame-500/20"
                placeholder="correo@ejemplo.com" />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-800">Teléfono (opcional)</label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={telefono} onChange={(e) => setTelefono(e.target.value)}
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm focus:border-flame-500 focus:outline-none focus:ring-2 focus:ring-flame-500/20"
                placeholder="999 888 777" />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-800">Contraseña *</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm focus:border-flame-500 focus:outline-none focus:ring-2 focus:ring-flame-500/20"
                placeholder="Mínimo 6 caracteres" />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-800">Confirmar contraseña *</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm focus:border-flame-500 focus:outline-none focus:ring-2 focus:ring-flame-500/20"
                placeholder="Repite la contraseña" />
            </div>
          </div>

          <HpButton variant="primary" type="submit" loading={loading} className="w-full" icon={ArrowRight}>
            Crear cuenta
          </HpButton>
        </form>

        <p className="mt-4 text-center text-sm text-slate-500">
          ¿Ya tienes cuenta?{" "}
          <button onClick={() => goPublic("ingreso-cliente")} className="font-semibold text-flame-600 hover:text-flame-500">
            Inicia sesión
          </button>
        </p>
      </motion.div>
    </div>
  );
}
