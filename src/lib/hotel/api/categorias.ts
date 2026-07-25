import type { CategoriaDTO } from "@/lib/hotel/types";

const BASE = "/api/categorias";

export async function getCategorias(): Promise<CategoriaDTO[]> {
  const res = await fetch(BASE);
  if (!res.ok) throw new Error("Error al obtener categorías");
  return res.json();
}

export async function createCategoria(
  data: Pick<CategoriaDTO, "nombre">
): Promise<CategoriaDTO> {
  const res = await fetch(BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al crear categoría");
  return res.json();
}

export async function updateCategoria(
  id: string,
  data: Pick<CategoriaDTO, "nombre">
): Promise<CategoriaDTO> {
  const res = await fetch(`${BASE}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al actualizar categoría");
  return res.json();
}

export async function deleteCategoria(id: string): Promise<void> {
  const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Error al eliminar categoría");
}
