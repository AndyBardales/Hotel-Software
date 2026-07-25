import type { ConsumoDTO } from "@/lib/hotel/types";

export async function getConsumos(reservaId: string): Promise<ConsumoDTO[]> {
  const res = await fetch(`/api/reservas/${reservaId}/consumos`);
  if (!res.ok) throw new Error("Error al obtener consumos");
  return res.json();
}

export async function createConsumo(
  reservaId: string,
  data: { tipo: string; itemId?: string; nombre: string; cantidad: number; precio: number },
): Promise<ConsumoDTO> {
  const res = await fetch(`/api/reservas/${reservaId}/consumos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al crear consumo");
  return res.json();
}

export async function deleteConsumo(reservaId: string, consumoId: string): Promise<void> {
  const res = await fetch(`/api/reservas/${reservaId}/consumos/${consumoId}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Error al eliminar consumo");
}
