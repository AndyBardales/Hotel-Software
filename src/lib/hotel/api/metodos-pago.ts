import type { MetodoPagoDTO } from "@/lib/hotel/types";

const BASE = "/api/metodos-pago";

export async function getMetodosPago(): Promise<MetodoPagoDTO[]> {
  const res = await fetch(BASE);
  if (!res.ok) throw new Error("Error al obtener métodos de pago");
  return res.json();
}

export async function createMetodoPago(
  data: Pick<MetodoPagoDTO, "nombre">
): Promise<MetodoPagoDTO> {
  const res = await fetch(BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al crear método de pago");
  return res.json();
}

export async function updateMetodoPago(
  id: string,
  data: Pick<MetodoPagoDTO, "nombre" | "estado">
): Promise<MetodoPagoDTO> {
  const res = await fetch(`${BASE}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al actualizar método de pago");
  return res.json();
}

export async function deleteMetodoPago(id: string): Promise<void> {
  const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Error al eliminar método de pago");
}
