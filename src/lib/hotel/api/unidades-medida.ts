import type { UnidadMedidaDTO } from "@/lib/hotel/types";

const BASE = "/api/unidades-medida";

export async function getUnidadesMedida(): Promise<UnidadMedidaDTO[]> {
  const res = await fetch(BASE);
  if (!res.ok) throw new Error("Error al obtener unidades de medida");
  return res.json();
}

export async function createUnidadMedida(
  data: Pick<UnidadMedidaDTO, "nombre" | "abreviatura">
): Promise<UnidadMedidaDTO> {
  const res = await fetch(BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al crear unidad de medida");
  return res.json();
}

export async function updateUnidadMedida(
  id: string,
  data: Pick<UnidadMedidaDTO, "nombre" | "abreviatura">
): Promise<UnidadMedidaDTO> {
  const res = await fetch(`${BASE}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al actualizar unidad de medida");
  return res.json();
}

export async function deleteUnidadMedida(id: string): Promise<void> {
  const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Error al eliminar unidad de medida");
}
