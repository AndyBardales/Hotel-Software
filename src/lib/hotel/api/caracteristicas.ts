import type { CaracteristicaDTO } from "@/lib/hotel/types";

const BASE = "/api/caracteristicas";

export async function getCaracteristicas(): Promise<CaracteristicaDTO[]> {
  const res = await fetch(BASE);
  if (!res.ok) throw new Error("Error al obtener características");
  return res.json();
}

export async function createCaracteristica(
  data: Pick<CaracteristicaDTO, "nombre" | "estado">
): Promise<CaracteristicaDTO> {
  const res = await fetch(BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al crear característica");
  return res.json();
}

export async function updateCaracteristica(
  id: string,
  data: Pick<CaracteristicaDTO, "nombre" | "estado">
): Promise<CaracteristicaDTO> {
  const res = await fetch(`${BASE}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al actualizar característica");
  return res.json();
}

export async function deleteCaracteristica(id: string): Promise<void> {
  const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Error al eliminar característica");
}
