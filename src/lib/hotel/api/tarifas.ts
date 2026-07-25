import type { TarifaDTO } from "@/lib/hotel/types";

const BASE = "/api/tarifas";

export async function getTarifas(): Promise<TarifaDTO[]> {
  const res = await fetch(BASE);
  if (!res.ok) throw new Error("Error al obtener tarifas");
  return res.json();
}

export async function createTarifa(data: Omit<TarifaDTO, "id">): Promise<TarifaDTO> {
  const res = await fetch(BASE, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al crear tarifa");
  return res.json();
}

export async function updateTarifa(id: string, data: Partial<TarifaDTO>): Promise<TarifaDTO> {
  const res = await fetch(`${BASE}/${id}`, {
    method: "PUT", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al actualizar tarifa");
  return res.json();
}

export async function deleteTarifa(id: string): Promise<void> {
  const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Error al eliminar tarifa");
}
