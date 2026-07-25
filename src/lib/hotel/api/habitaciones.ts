import type { HabitacionDTO } from "@/lib/hotel/types";

const BASE = "/api/habitaciones";

export async function getHabitaciones(): Promise<HabitacionDTO[]> {
  const res = await fetch(BASE);
  if (!res.ok) throw new Error("Error al obtener habitaciones");
  return res.json();
}

export async function createHabitacion(data: Omit<HabitacionDTO, "id">): Promise<HabitacionDTO> {
  const res = await fetch(BASE, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al crear habitación");
  return res.json();
}

export async function updateHabitacion(id: string, data: Partial<HabitacionDTO>): Promise<HabitacionDTO> {
  const res = await fetch(`${BASE}/${id}`, {
    method: "PUT", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al actualizar habitación");
  return res.json();
}

export async function deleteHabitacion(id: string): Promise<void> {
  const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Error al eliminar habitación");
}
