import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const tipo = searchParams.get("tipo");
  const estado = searchParams.get("estado");
  const where: Record<string, unknown> = {};
  if (tipo) where.tipo = tipo;
  if (estado) where.estado = estado;
  const items = await db.tareaHabitacion.findMany({
    take: 200,
    where,
    orderBy: { fechaCreacion: "desc" },
    include: {
      habitacion: { select: { numero: true, piso: true, estado: true } },
      personalLimpieza: { select: { nombre: true } },
    },
  });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const data = await req.json();
  const now = new Date().toISOString();
  const item = await db.tareaHabitacion.create({
    data: {
      habitacionId: data.habitacionId,
      tipo: data.tipo,
      descripcion: data.descripcion ?? null,
      personalLimpiezaId: data.personalLimpiezaId ?? null,
      estado: "PENDIENTE",
      fechaCreacion: now,
      fechaAsignacion: data.personalLimpiezaId ? now : null,
    },
    include: {
      habitacion: { select: { numero: true, piso: true, estado: true } },
      personalLimpieza: { select: { nombre: true } },
    },
  });
  return NextResponse.json(item, { status: 201 });
}
