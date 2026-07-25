import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const { tipo, ruc, razonSocial } = await req.json();

  const venta = await db.venta.findUnique({ where: { id } });
  if (!venta) return NextResponse.json({ error: "Venta no encontrada" }, { status: 404 });

  const comprobante = await db.comprobante.findFirst({
    where: { codigo: tipo.toUpperCase(), activo: true },
  });
  if (!comprobante) return NextResponse.json({ error: `Tipo de comprobante ${tipo} no configurado` }, { status: 400 });

  const serie = comprobante.serie;
  const numero = String(comprobante.numeracion).padStart(7, "0");

  await db.comprobante.update({
    where: { id: comprobante.id },
    data: { numeracion: { increment: 1 } },
  });

  const doc = await db.documentoPago.create({
    data: {
      ventaId: id,
      tipo: tipo.toUpperCase(),
      serie,
      numero,
      ruc: ruc ?? null,
      razonSocial: razonSocial ?? null,
      total: venta.total,
    },
  });

  return NextResponse.json(doc, { status: 201 });
}
