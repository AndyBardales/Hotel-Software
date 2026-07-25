import type { VentaDTO, VentaItemDTO } from "@/lib/hotel/types";

const BASE = "/api/ventas";

export async function getVentas(): Promise<VentaDTO[]> {
  const res = await fetch(BASE);
  if (!res.ok) throw new Error("Error al obtener ventas");
  return res.json();
}

export async function getVenta(id: string): Promise<VentaDTO> {
  const res = await fetch(`${BASE}/${id}`);
  if (!res.ok) throw new Error("Error al obtener venta");
  return res.json();
}

export async function createVenta(data: {
  metodoPagoId: string;
  huespedId?: string | null;
  reservaId?: string | null;
  cliente?: string | null;
  documento?: string | null;
  caja?: string | null;
  items: {
    tipo: string;
    itemId?: string;
    nombre: string;
    cantidad: number;
    precioUnitario: number;
  }[];
}): Promise<VentaDTO> {
  const res = await fetch(BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al crear venta");
  return res.json();
}

export async function anularVenta(id: string): Promise<VentaDTO> {
  const res = await fetch(`${BASE}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ estado: "ANULADA" }),
  });
  if (!res.ok) throw new Error("Error al anular venta");
  return res.json();
}

export async function createComprobanteVenta(
  id: string,
  data: { tipo: string; ruc?: string; razonSocial?: string },
): Promise<{ id: string; serie: string; numero: string; tipo: string }> {
  const res = await fetch(`${BASE}/${id}/comprobante`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al generar comprobante");
  return res.json();
}
