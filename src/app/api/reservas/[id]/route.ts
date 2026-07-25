import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const item = await db.reserva.findUnique({ where: { id } });
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(item);
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const data = await req.json();
  const item = await db.reserva.update({ where: { id }, data });

  const nuevoEstado = data.estado as string | undefined;
  if (nuevoEstado) {
    const room = await db.habitacion.findFirst({ where: { numero: item.habitacion } });
    if (room) {
      const roomEstado =
        nuevoEstado === "CANCELADA" || nuevoEstado === "NO_SHOW" ? "DISPONIBLE"
        : nuevoEstado === "CHECK_IN" ? "OCUPADA"
        : nuevoEstado === "CHECK_OUT" ? "DISPONIBLE"
        : nuevoEstado === "CONFIRMADA" ? "RESERVADA"
        : undefined;
      if (roomEstado) {
        await db.habitacion.update({ where: { id: room.id }, data: { estado: roomEstado } });
      }
    }
  }

  return NextResponse.json(item);
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await db.reserva.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
