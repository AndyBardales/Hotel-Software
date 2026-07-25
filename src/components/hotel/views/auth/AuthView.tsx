"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { useNav } from "@/lib/hotel/store";
import { LoginView } from "./LoginView";
import { RegisterView } from "./RegisterView";
import { TokenView } from "./TokenView";

export function AuthView() {
  const { authPage, goPublic } = useNav();

  return (
    <div className="relative min-h-screen w-full">
      {/* Top-right "Volver al sitio" link for all auth pages */}
      {authPage !== "token" && (
        <button
          onClick={() => goPublic("home")}
          className="fixed right-6 top-6 z-50 inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-1.5 text-sm font-medium text-slate-600 shadow-sm backdrop-blur transition-colors hover:bg-white hover:text-flame-600 lg:right-8 lg:top-8"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al sitio
        </button>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={authPage}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="min-h-screen"
        >
          {authPage === "login" && <LoginView />}
          {authPage === "register" && <RegisterView />}
          {authPage === "token" && <TokenView />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
