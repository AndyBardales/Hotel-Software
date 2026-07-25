import type { MovimientoCajaDTO } from "@/lib/hotel/types";

const BASE = "/api/movimientos-caja";

export async function getMovimientosCaja(): Promise<MovimientoCajaDTO[]> {
  const res = await fetch(BASE);
  if (!res.ok) throw new Error("Error al obtener movimientos de caja");
  return res.json();
}

export async function createMovimientoCaja(data: Omit<MovimientoCajaDTO, "id" | "createdAt">): Promise<MovimientoCajaDTO> {
  const res = await fetch(BASE, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al crear movimiento de caja");
  return res.json();
}

export async function updateMovimientoCaja(id: string, data: Partial<MovimientoCajaDTO>): Promise<MovimientoCajaDTO> {
  const res = await fetch(`${BASE}/${id}`, {
    method: "PUT", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al actualizar movimiento de caja");
  return res.json();
}

export async function deleteMovimientoCaja(id: string): Promise<void> {
  const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Error al eliminar movimiento de caja");
}
