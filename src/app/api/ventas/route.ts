import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const items = await db.venta.findMany({
    take: 200,
    orderBy: { createdAt: "desc" },
    include: {
      metodoPago: { select: { nombre: true } },
      huesped: { select: { nombre: true, apellido: true } },
      items: true,
    },
  });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const { items, ...data } = await req.json();
  const now = new Date().toISOString();

  const config = await db.configuracion.findFirst({ include: { impuesto: true } });
  const taxRate = (config?.impuesto?.porcentaje ?? 0) / 100;

  let subtotal = 0;
  for (const item of items) {
    subtotal += item.cantidad * item.precioUnitario;
  }
  const igv = Math.round(subtotal * taxRate * 100) / 100;
  const total = Math.round((subtotal + igv) * 100) / 100;

  const venta = await db.venta.create({
    data: {
      fecha: now,
      subtotal,
      igv,
      total,
      metodoPagoId: data.metodoPagoId,
      huespedId: data.huespedId ?? null,
      reservaId: data.reservaId ?? null,
      cliente: data.cliente ?? null,
      documento: data.documento ?? null,
      estado: "COMPLETADA",
      caja: data.caja ?? null,
      items: {
        create: items.map((item: { tipo: string; itemId?: string; nombre: string; cantidad: number; precioUnitario: number }) => ({
          tipo: item.tipo,
          itemId: item.itemId ?? null,
          nombre: item.nombre,
          cantidad: item.cantidad,
          precioUnitario: item.precioUnitario,
          subtotal: item.cantidad * item.precioUnitario,
        })),
      },
    },
    include: {
      metodoPago: { select: { nombre: true } },
      huesped: { select: { nombre: true, apellido: true } },
      items: true,
    },
  });

  for (const item of items) {
    if (item.tipo === "PRODUCTO" && item.itemId) {
      await db.producto.update({
        where: { id: item.itemId },
        data: { stock: { decrement: item.cantidad } },
      });
    }
  }

  await db.movimientoCaja.create({
    data: {
      fecha: now.slice(0, 16).replace("T", " "),
      monto: total,
      tipo: "ingreso",
      concepto: `Venta · ${items.length} ítem(s)${data.cliente ? ` · ${data.cliente}` : ""}`,
      caja: data.caja ?? "Caja Principal",
      arqueo: null,
    },
  });

  return NextResponse.json(venta, { status: 201 });
}
