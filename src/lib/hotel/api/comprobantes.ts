import type { ComprobanteDTO } from "@/lib/hotel/types";

const BASE = "/api/comprobantes";

export async function getComprobantes(): Promise<ComprobanteDTO[]> {
  const res = await fetch(BASE);
  if (!res.ok) throw new Error("Error al obtener comprobantes");
  return res.json();
}

export async function createComprobante(
  data: Omit<ComprobanteDTO, "id" | "createdAt">
): Promise<ComprobanteDTO> {
  const res = await fetch(BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al crear comprobante");
  return res.json();
}

export async function updateComprobante(
  id: string,
  data: Partial<ComprobanteDTO>
): Promise<ComprobanteDTO> {
  const res = await fetch(`${BASE}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al actualizar comprobante");
  return res.json();
}

export async function deleteComprobante(id: string): Promise<void> {
  const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Error al eliminar comprobante");
}
