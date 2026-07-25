import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const items = await db.consumo.findMany({
    take: 200,
    where: { reservaId: id },
    orderBy: { fecha: "desc" },
  });
  return NextResponse.json(items);
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const data = await req.json();
  const item = await db.consumo.create({
    data: {
      reservaId: id,
      tipo: data.tipo,
      itemId: data.itemId ?? null,
      nombre: data.nombre,
      cantidad: data.cantidad,
      precio: data.precio,
      fecha: new Date().toISOString(),
      usuarioId: data.usuarioId ?? null,
    },
  });
  return NextResponse.json(item, { status: 201 });
}
