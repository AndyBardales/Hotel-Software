import type { PersonalLimpiezaDTO } from "@/lib/hotel/types";

const BASE = "/api/personal-limpieza";

export async function getPersonalLimpieza(): Promise<PersonalLimpiezaDTO[]> {
  const res = await fetch(BASE);
  if (!res.ok) throw new Error("Error al obtener personal");
  return res.json();
}

export async function createPersonalLimpieza(
  data: Omit<PersonalLimpiezaDTO, "id">,
): Promise<PersonalLimpiezaDTO> {
  const res = await fetch(BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al crear personal");
  return res.json();
}

export async function updatePersonalLimpieza(
  id: string,
  data: Partial<PersonalLimpiezaDTO>,
): Promise<PersonalLimpiezaDTO> {
  const res = await fetch(`${BASE}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al actualizar personal");
  return res.json();
}

export async function deletePersonalLimpieza(id: string): Promise<void> {
  const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Error al eliminar personal");
}
