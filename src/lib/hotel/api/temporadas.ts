import type { TemporadaDTO } from "@/lib/hotel/types";

const BASE = "/api/temporadas";

export async function getTemporadas(): Promise<TemporadaDTO[]> {
  const res = await fetch(BASE);
  if (!res.ok) throw new Error("Error al obtener temporadas");
  return res.json();
}

export async function createTemporada(data: Omit<TemporadaDTO, "id">): Promise<TemporadaDTO> {
  const res = await fetch(BASE, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al crear temporada");
  return res.json();
}

export async function updateTemporada(id: string, data: Partial<TemporadaDTO>): Promise<TemporadaDTO> {
  const res = await fetch(`${BASE}/${id}`, {
    method: "PUT", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al actualizar temporada");
  return res.json();
}

export async function deleteTemporada(id: string): Promise<void> {
  const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Error al eliminar temporada");
}
