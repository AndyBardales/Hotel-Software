import type { ReservaDTO } from "@/lib/hotel/types";

const BASE = "/api/reservas";

export async function getReservas(): Promise<ReservaDTO[]> {
  const res = await fetch(BASE);
  if (!res.ok) throw new Error("Error al obtener reservas");
  return res.json();
}

export async function createReserva(data: Omit<ReservaDTO, "id" | "createdAt">): Promise<ReservaDTO> {
  const res = await fetch(BASE, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al crear reserva");
  return res.json();
}

export async function updateReserva(id: string, data: Partial<ReservaDTO>): Promise<ReservaDTO> {
  const res = await fetch(`${BASE}/${id}`, {
    method: "PUT", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al actualizar reserva");
  return res.json();
}

export async function deleteReserva(id: string): Promise<void> {
  const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Error al eliminar reserva");
}
