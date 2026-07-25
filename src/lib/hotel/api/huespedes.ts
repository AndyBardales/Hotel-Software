import type { HuespedDTO } from "@/lib/hotel/types";

const BASE = "/api/huespedes";

export async function getHuespedes(): Promise<HuespedDTO[]> {
  const res = await fetch(BASE);
  if (!res.ok) throw new Error("Error al obtener huéspedes");
  return res.json();
}

export async function createHuesped(
  data: Omit<HuespedDTO, "id" | "createdAt">
): Promise<HuespedDTO> {
  const res = await fetch(BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al crear huésped");
  return res.json();
}

export async function updateHuesped(id: string, data: Partial<HuespedDTO>): Promise<HuespedDTO> {
  const res = await fetch(`${BASE}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al actualizar huésped");
  return res.json();
}

export async function deleteHuesped(id: string): Promise<void> {
  const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Error al eliminar huésped");
}
