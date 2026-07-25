import type { ClienteDTO, ClienteRegisterDTO, ClienteLoginDTO } from "@/lib/hotel/types";

export async function registerCliente(data: ClienteRegisterDTO): Promise<{ id: string; nombre: string; email: string }> {
  const res = await fetch("/api/auth/cliente/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error ?? "Error al registrarse");
  }
  return res.json();
}

export async function loginCliente(data: ClienteLoginDTO): Promise<ClienteDTO> {
  const res = await fetch("/api/auth/cliente/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error ?? "Error al iniciar sesión");
  }
  return res.json();
}
