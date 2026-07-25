import type { TipoHabitacionDTO } from "@/lib/hotel/types";

const BASE = "/api/tipos-habitacion";

export async function getTiposHabitacion(): Promise<TipoHabitacionDTO[]> {
  const res = await fetch(BASE);
  if (!res.ok) throw new Error("Error al obtener tipos de habitación");
  return res.json();
}

export async function createTipoHabitacion(data: Omit<TipoHabitacionDTO, "id">): Promise<TipoHabitacionDTO> {
  const res = await fetch(BASE, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al crear tipo de habitación");
  return res.json();
}

export async function updateTipoHabitacion(id: string, data: Partial<TipoHabitacionDTO>): Promise<TipoHabitacionDTO> {
  const res = await fetch(`${BASE}/${id}`, {
    method: "PUT", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al actualizar tipo de habitación");
  return res.json();
}

export async function deleteTipoHabitacion(id: string): Promise<void> {
  const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Error al eliminar tipo de habitación");
}
