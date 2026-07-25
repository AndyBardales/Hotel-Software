import type { CajaDTO } from "@/lib/hotel/types";

const BASE = "/api/cajas";

export async function getCajas(): Promise<CajaDTO[]> {
  const res = await fetch(BASE);
  if (!res.ok) throw new Error("Error al obtener cajas");
  return res.json();
}

export async function createCaja(
  data: Pick<CajaDTO, "nombre" | "sucursal" | "tipo">
): Promise<CajaDTO> {
  const res = await fetch(BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al crear caja");
  return res.json();
}

export async function updateCaja(
  id: string,
  data: Pick<CajaDTO, "nombre" | "sucursal" | "tipo" | "estado">
): Promise<CajaDTO> {
  const res = await fetch(`${BASE}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al actualizar caja");
  return res.json();
}

export async function deleteCaja(id: string): Promise<void> {
  const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Error al eliminar caja");
}
