import type { ConfiguracionDTO } from "@/lib/hotel/types";

const BASE = "/api/configuracion";

export async function getConfig(): Promise<ConfiguracionDTO> {
  const res = await fetch(BASE);
  if (!res.ok) throw new Error("Error al obtener configuración");
  return res.json();
}

export async function updateConfig(
  data: Partial<ConfiguracionDTO>
): Promise<ConfiguracionDTO> {
  const res = await fetch(BASE, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al actualizar configuración");
  return res.json();
}
