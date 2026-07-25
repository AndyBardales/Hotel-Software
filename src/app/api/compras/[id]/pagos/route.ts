import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const pagos = await db.pagoCompra.findMany({
    take: 200,
    where: { compraId: id },
    include: { metodoPago: { select: { nombre: true } } },
    orderBy: { createdAt: "desc" },
  });
  const mapped = pagos.map((p) => ({ ...p, metodoPagoNombre: p.metodoPago.nombre }));
  return NextResponse.json(mapped);
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const data = await req.json();
  const { referencia, tarjetaMarca, tarjetaUltimos, codigoAut, voucher, cuotas, ...rest } = data;

  const compra = await db.compra.findUnique({ where: { id } });
  if (!compra) return NextResponse.json({ error: "Compra no encontrada" }, { status: 404 });

  const pago = await db.pagoCompra.create({
    data: {
      compraId: id,
      fecha: new Date().toISOString().split("T")[0],
      ...rest,
      referencia: referencia ?? null,
      tarjetaMarca: tarjetaMarca ?? null,
      tarjetaUltimos: tarjetaUltimos ?? null,
      codigoAut: codigoAut ?? null,
      voucher: voucher ?? null,
      cuotas: cuotas ?? null,
    },
    include: { metodoPago: { select: { nombre: true } } },
  });

  const totalPagado = (await db.pagoCompra.findMany({
    take: 200,
    where: { compraId: id },
    select: { monto: true },
  })).reduce((s, p) => s + p.monto, 0);

  const newSaldo = Math.max(0, compra.total - totalPagado);
  const newEstado = newSaldo <= 0 ? "PAGADA" : totalPagado > 0 ? "PARCIAL" : compra.estado;

  await db.compra.update({
    where: { id },
    data: { saldo: newSaldo, estado: newEstado },
  });

  const mapped = { ...pago, metodoPagoNombre: pago.metodoPago.nombre };
  return NextResponse.json(mapped, { status: 201 });
}
