import type { EmpresaDTO, ReservaDTO, ReservaPublicCreateDTO } from "@/lib/hotel/types";

export async function getEmpresasPublic(): Promise<EmpresaDTO[]> {
  const res = await fetch("/api/public/empresas");
  if (!res.ok) throw new Error("Error al obtener empresas");
  return res.json();
}

export async function getHabitacionesPublic(tipoId?: string): Promise<any[]> {
  const params = new URLSearchParams();
  if (tipoId) params.set("tipoId", tipoId);
  const res = await fetch(`/api/public/habitaciones?${params}`);
  if (!res.ok) throw new Error("Error al obtener habitaciones");
  return res.json();
}

export async function createReservaPublic(data: ReservaPublicCreateDTO): Promise<ReservaDTO> {
  const res = await fetch("/api/public/reservas", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error ?? "Error al crear reserva");
  }
  return res.json();
}
