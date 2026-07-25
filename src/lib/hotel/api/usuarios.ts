import type { UsuarioDTO, UsuarioCreateDTO } from "@/lib/hotel/types";

const BASE = "/api/usuarios";

export async function getUsuarios(): Promise<UsuarioDTO[]> {
  const res = await fetch(BASE);
  if (!res.ok) throw new Error("Error al obtener usuarios");
  return res.json();
}

export async function createUsuario(data: UsuarioCreateDTO): Promise<UsuarioDTO> {
  const res = await fetch(BASE, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al crear usuario");
  return res.json();
}

export async function updateUsuario(id: string, data: Partial<UsuarioDTO & { password?: string }>): Promise<UsuarioDTO> {
  const res = await fetch(`${BASE}/${id}`, {
    method: "PUT", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al actualizar usuario");
  return res.json();
}

export async function deleteUsuario(id: string): Promise<void> {
  const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Error al eliminar usuario");
}
