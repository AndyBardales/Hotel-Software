import type { ProductoDTO } from "@/lib/hotel/types";

const BASE = "/api/productos";

export async function getProductos(): Promise<ProductoDTO[]> {
  const res = await fetch(BASE);
  if (!res.ok) throw new Error("Error al obtener productos");
  return res.json();
}

export async function createProducto(data: Omit<ProductoDTO, "id" | "createdAt">): Promise<ProductoDTO> {
  const res = await fetch(BASE, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al crear producto");
  return res.json();
}

export async function updateProducto(id: string, data: Partial<ProductoDTO>): Promise<ProductoDTO> {
  const res = await fetch(`${BASE}/${id}`, {
    method: "PUT", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al actualizar producto");
  return res.json();
}

export async function deleteProducto(id: string): Promise<void> {
  const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Error al eliminar producto");
}
