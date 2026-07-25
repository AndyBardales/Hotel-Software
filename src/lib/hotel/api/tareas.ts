import type { TareaHabitacionDTO } from "@/lib/hotel/types";

const BASE = "/api/habitaciones/tareas";

export async function getTareas(params?: {
  tipo?: string;
  estado?: string;
}): Promise<TareaHabitacionDTO[]> {
  const search = new URLSearchParams();
  if (params?.tipo) search.set("tipo", params.tipo);
  if (params?.estado) search.set("estado", params.estado);
  const qs = search.toString();
  const res = await fetch(`${BASE}${qs ? "?" + qs : ""}`);
  if (!res.ok) throw new Error("Error al obtener tareas");
  return res.json();
}

export async function createTarea(
  data: Omit<TareaHabitacionDTO, "id" | "fechaCreacion" | "fechaAsignacion" | "fechaCompletada" | "estado" | "habitacion" | "personalLimpieza">,
): Promise<TareaHabitacionDTO> {
  const res = await fetch(BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al crear tarea");
  return res.json();
}

export async function updateTarea(
  id: string,
  data: Partial<TareaHabitacionDTO>,
): Promise<TareaHabitacionDTO> {
  const res = await fetch(`${BASE}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al actualizar tarea");
  return res.json();
}
