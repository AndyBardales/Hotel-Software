import type { RolDTO } from "@/lib/hotel/types";

const BASE = "/api/roles";

export async function getRoles(): Promise<RolDTO[]> {
  const res = await fetch(BASE);
  if (!res.ok) throw new Error("Error al obtener roles");
  return res.json();
}

export async function createRol(
  data: { nombre: string; descripcion?: string }
): Promise<RolDTO> {
  const res = await fetch(BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al crear rol");
  return res.json();
}

export async function updateRol(
  id: string,
  data: { nombre: string; descripcion?: string }
): Promise<RolDTO> {
  const res = await fetch(`${BASE}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al actualizar rol");
  return res.json();
}

export async function deleteRol(id: string): Promise<void> {
  const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Error al eliminar rol");
}
