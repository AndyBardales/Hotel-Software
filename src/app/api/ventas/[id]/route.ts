import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const item = await db.venta.findUnique({
    where: { id },
    include: {
      metodoPago: { select: { nombre: true } },
      huesped: { select: { nombre: true, apellido: true } },
      items: true,
    },
  });
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(item);
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const data = await req.json();

  if (data.estado === "ANULADA") {
    const venta = await db.venta.findUnique({
      where: { id },
      include: { items: true },
    });
    if (!venta) return NextResponse.json({ error: "Not found" }, { status: 404 });

    for (const item of venta.items) {
      if (item.tipo === "PRODUCTO" && item.itemId) {
        await db.producto.update({
          where: { id: item.itemId },
          data: { stock: { increment: item.cantidad } },
        });
      }
    }

    await db.movimientoCaja.create({
      data: {
        fecha: new Date().toISOString().slice(0, 16).replace("T", " "),
        monto: venta.total,
        tipo: "egreso",
        concepto: `Anulación de venta · ${venta.id.slice(0, 8)}`,
        caja: venta.caja ?? "Caja Principal",
        arqueo: null,
      },
    });
  }

  const item = await db.venta.update({
    where: { id },
    data,
    include: {
      metodoPago: { select: { nombre: true } },
      huesped: { select: { nombre: true, apellido: true } },
      items: true,
    },
  });
  return NextResponse.json(item);
}
