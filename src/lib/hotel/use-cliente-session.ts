"use client";

import { useEffect } from "react";
import { useNav, type ClientInfo } from "@/lib/hotel/store";

export function useClienteSession() {
  const cliente = useNav((s) => s.cliente);
  const setCliente = useNav((s) => s.setCliente);
  const logoutCliente = useNav((s) => s.logoutCliente);

  useEffect(() => {
    if (cliente) return;
    const raw = sessionStorage.getItem("cliente");
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as ClientInfo;
        setCliente(parsed);
      } catch {
        sessionStorage.removeItem("cliente");
      }
    }
  }, [cliente, setCliente]);

  return {
    cliente,
    login: (c: ClientInfo) => setCliente(c),
    logout: () => logoutCliente(),
  };
}
