import type { ArqueoDTO } from "@/lib/hotel/types";

const BASE = "/api/arqueos";

export async function getArqueos(): Promise<ArqueoDTO[]> {
  const res = await fetch(BASE);
  if (!res.ok) throw new Error("Error al obtener arqueos");
  return res.json();
}

export async function createArqueo(data: {
  caja: string;
  montoInicial: number;
  usuarioId?: string;
  usuarioNombre?: string;
}): Promise<ArqueoDTO> {
  const res = await fetch(BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al crear arqueo");
  return res.json();
}

export async function updateArqueo(
  id: string,
  data: Partial<ArqueoDTO>,
): Promise<ArqueoDTO> {
  const res = await fetch(`${BASE}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al actualizar arqueo");
  return res.json();
}

export async function deleteArqueo(id: string): Promise<void> {
  const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Error al eliminar arqueo");
}
