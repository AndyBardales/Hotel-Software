import type { EmpresaDTO } from "@/lib/hotel/types";

const BASE = "/api/empresas";

export async function getEmpresas(): Promise<EmpresaDTO[]> {
  const res = await fetch(BASE);
  if (!res.ok) throw new Error("Error al obtener empresas");
  return res.json();
}

export async function getEmpresa(id: string): Promise<EmpresaDTO> {
  const res = await fetch(`${BASE}/${id}`);
  if (!res.ok) throw new Error("Error al obtener empresa");
  return res.json();
}

export async function createEmpresa(
  data: Omit<EmpresaDTO, "id" | "createdAt" | "updatedAt">
): Promise<EmpresaDTO> {
  const res = await fetch(BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al crear empresa");
  return res.json();
}

export async function updateEmpresa(
  id: string,
  data: Partial<EmpresaDTO>
): Promise<EmpresaDTO> {
  const res = await fetch(`${BASE}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al actualizar empresa");
  return res.json();
}

export async function deleteEmpresa(id: string): Promise<void> {
  const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Error al eliminar empresa");
}
