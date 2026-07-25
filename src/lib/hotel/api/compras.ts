import type { CompraDTO, PagoCompraDTO, DocumentoPagoDTO } from "@/lib/hotel/types";

const BASE = "/api/compras";

export async function getCompras(): Promise<CompraDTO[]> {
  const res = await fetch(BASE);
  if (!res.ok) throw new Error("Error al obtener compras");
  return res.json();
}

export async function getCompra(id: string): Promise<CompraDTO> {
  const res = await fetch(`${BASE}/${id}`);
  if (!res.ok) throw new Error("Error al obtener compra");
  return res.json();
}

export async function createCompra(data: Omit<CompraDTO, "id" | "createdAt">): Promise<CompraDTO> {
  const res = await fetch(BASE, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al crear compra");
  return res.json();
}

export async function updateCompra(id: string, data: Partial<CompraDTO>): Promise<CompraDTO> {
  const res = await fetch(`${BASE}/${id}`, {
    method: "PUT", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al actualizar compra");
  return res.json();
}

export async function deleteCompra(id: string): Promise<void> {
  const res = await fetch(`${BASE}/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error("Error al eliminar compra");
}

export async function createPagoCompra(
  compraId: string,
  data: {
    metodoPagoId: string;
    monto: number;
    referencia?: string;
    tarjetaMarca?: string;
    tarjetaUltimos?: string;
    codigoAut?: string;
    voucher?: string;
    cuotas?: number;
  }
): Promise<PagoCompraDTO> {
  const res = await fetch(`${BASE}/${compraId}/pagos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al registrar pago");
  return res.json();
}

export async function getPagosCompra(compraId: string): Promise<PagoCompraDTO[]> {
  const res = await fetch(`${BASE}/${compraId}/pagos`);
  if (!res.ok) throw new Error("Error al obtener pagos");
  return res.json();
}

export async function createDocumentoPago(
  compraId: string,
  data: { tipo: string; ruc?: string; razonSocial?: string }
): Promise<DocumentoPagoDTO> {
  const res = await fetch(`${BASE}/${compraId}/documentos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Error al generar documento");
  return res.json();
}
