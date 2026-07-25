import type { ProveedorDTO } from "@/lib/hotel/types";

const BASE = "/api/proveedores";

export async function getProveedores(): Promise<ProveedorDTO[]> {
  const res = await fetch(BASE);
  if (!res.ok) throw new Error("Error al obtener proveedores");
  return res.json();
}

export async function getProveedor(id: string): Promise<ProveedorDTO> {
  const res = await fetch(`${BASE}/${id}`);
  if (!res.ok) throw new Error("Error al obtener proveedor");
  return res.json();
}

export async function createProveedor(
  data: Omit<ProveedorDTO, "id" | "createdAt">
): Promise<ProveedorDTO> {
  const res = await fetch(BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al crear proveedor");
  return res.json();
}

export async function updateProveedor(
  id: string,
  data: Partial<ProveedorDTO>
): Promise<ProveedorDTO> {
  const res = await fetch(`${BASE}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al actualizar proveedor");
  return res.json();
}

export async function deleteProveedor(id: string): Promise<void> {
  const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Error al eliminar proveedor");
}
