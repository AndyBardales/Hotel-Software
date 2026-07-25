import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const data = await req.json();
  const now = new Date().toISOString();

  const updateData: Record<string, unknown> = {};
  if (data.estado) updateData.estado = data.estado;
  if (data.tipo) updateData.tipo = data.tipo;
  if (data.descripcion !== undefined) updateData.descripcion = data.descripcion;
  if (data.personalLimpiezaId !== undefined) {
    updateData.personalLimpiezaId = data.personalLimpiezaId;
    if (data.personalLimpiezaId) updateData.fechaAsignacion = now;
    else updateData.fechaAsignacion = null;
  }

  const item = await db.tareaHabitacion.update({
    where: { id },
    data: updateData,
    include: {
      habitacion: { select: { numero: true, piso: true, estado: true } },
      personalLimpieza: { select: { nombre: true } },
    },
  });
  return NextResponse.json(item);
}
