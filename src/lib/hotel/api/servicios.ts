import type { ServicioDTO } from "@/lib/hotel/types";

const BASE = "/api/servicios";

export async function getServicios(): Promise<ServicioDTO[]> {
  const res = await fetch(BASE);
  if (!res.ok) throw new Error("Error al obtener servicios");
  return res.json();
}

export async function createServicio(
  data: Pick<ServicioDTO, "nombre" | "descripcion" | "precio" | "estado">
): Promise<ServicioDTO> {
  const res = await fetch(BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al crear servicio");
  return res.json();
}

export async function updateServicio(
  id: string,
  data: Partial<ServicioDTO>
): Promise<ServicioDTO> {
  const res = await fetch(`${BASE}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al actualizar servicio");
  return res.json();
}

export async function deleteServicio(id: string): Promise<void> {
  const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Error al eliminar servicio");
}
