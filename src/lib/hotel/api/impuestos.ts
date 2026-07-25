import type { ImpuestoDTO } from "@/lib/hotel/types";

const BASE = "/api/impuestos";

export async function getImpuestos(): Promise<ImpuestoDTO[]> {
  const res = await fetch(BASE);
  if (!res.ok) throw new Error("Error al obtener impuestos");
  return res.json();
}

export async function createImpuesto(
  data: Omit<ImpuestoDTO, "id" | "createdAt">
): Promise<ImpuestoDTO> {
  const res = await fetch(BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al crear impuesto");
  return res.json();
}

export async function updateImpuesto(
  id: string,
  data: Partial<ImpuestoDTO>
): Promise<ImpuestoDTO> {
  const res = await fetch(`${BASE}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al actualizar impuesto");
  return res.json();
}

export async function deleteImpuesto(id: string): Promise<void> {
  const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Error al eliminar impuesto");
}
