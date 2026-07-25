import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const data = await req.json();
  const { tipo, ruc, razonSocial } = data;

  const compra = await db.compra.findUnique({ where: { id }, include: { documentos: true } });
  if (!compra) return NextResponse.json({ error: "Compra no encontrada" }, { status: 404 });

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
      compraId: id,
      tipo: tipo.toUpperCase(),
      serie,
      numero,
      ruc: ruc ?? null,
      razonSocial: razonSocial ?? null,
      total: compra.total,
    },
  });

  return NextResponse.json(doc, { status: 201 });
}
