import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const items = await db.compra.findMany({
    take: 200,
    orderBy: { fecha: "desc" },
    include: { items: true, pagos: { include: { metodoPago: { select: { nombre: true } } } }, documentos: true },
  });
  const mapped = items.map((c) => ({
    ...c,
    pagos: c.pagos.map((p) => ({ ...p, metodoPagoNombre: p.metodoPago.nombre })),
  }));
  return NextResponse.json(mapped);
}

export async function POST(req: Request) {
  const data = await req.json();
  const { items: compraItems, total: rawTotal, ...rest } = data;

  const config = await db.configuracion.findFirst({ include: { impuesto: true } });
  const taxRate = (config?.impuesto?.porcentaje ?? 0) / 100;

  let subtotal = 0;
  for (const it of compraItems ?? []) {
    subtotal += it.cantidad * it.precio;
  }
  const igv = Math.round(subtotal * taxRate * 100) / 100;
  const total = Math.round((subtotal + igv) * 100) / 100;

  const item = await db.compra.create({
    data: {
      ...rest,
      subtotal,
      igv,
      total,
      saldo: total,
      items: { create: (compraItems ?? []).map((it: { productoId: string; nombre: string; cantidad: number; precio: number }) => it) },
    },
    include: { items: true },
  });
  return NextResponse.json(item, { status: 201 });
}
