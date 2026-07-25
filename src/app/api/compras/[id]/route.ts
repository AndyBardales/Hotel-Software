import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const item = await db.compra.findUnique({
    where: { id },
    include: { items: true, pagos: { include: { metodoPago: { select: { nombre: true } } } }, documentos: true },
  });
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const mapped = {
    ...item,
    pagos: item.pagos.map((p) => ({ ...p, metodoPagoNombre: p.metodoPago.nombre })),
  };
  return NextResponse.json(mapped);
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const data = await req.json();
  const { items: compraItems, ...rest } = data;
  const item = await db.compra.update({
    where: { id },
    data: rest,
    include: { items: true },
  });
  return NextResponse.json(item);
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await db.compra.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
