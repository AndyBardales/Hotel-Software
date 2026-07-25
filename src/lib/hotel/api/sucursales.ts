import type { SucursalDTO } from "@/lib/hotel/types";

const BASE = "/api/sucursales";

export async function getSucursales(): Promise<SucursalDTO[]> {
  const res = await fetch(BASE);
  if (!res.ok) throw new Error("Error al obtener sucursales");
  return res.json();
}

export async function getSucursal(id: string): Promise<SucursalDTO> {
  const res = await fetch(`${BASE}/${id}`);
  if (!res.ok) throw new Error("Error al obtener sucursal");
  return res.json();
}

export async function createSucursal(
  data: Omit<SucursalDTO, "id" | "createdAt" | "updatedAt">
): Promise<SucursalDTO> {
  const res = await fetch(BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al crear sucursal");
  return res.json();
}

export async function updateSucursal(
  id: string,
  data: Partial<SucursalDTO>
): Promise<SucursalDTO> {
  const res = await fetch(`${BASE}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al actualizar sucursal");
  return res.json();
}

export async function deleteSucursal(id: string): Promise<void> {
  const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Error al eliminar sucursal");
}
