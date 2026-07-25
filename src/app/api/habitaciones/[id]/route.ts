import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const item = await db.habitacion.findUnique({
    where: { id },
    include: {
      caracteristicas: {
        include: { caracteristica: { select: { nombre: true } } },
      },
    },
  });
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({
    ...item,
    caracteristicas: item.caracteristicas.map((hc) => hc.caracteristica.nombre),
  });
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const { caracteristicas, ...data } = await req.json();

  const current = await db.habitacion.findUnique({ where: { id }, select: { estado: true } });
  const newEstado = data.estado as string | undefined;

  const item = await db.habitacion.update({
    where: { id },
    data: {
      ...data,
      caracteristicas: {
        deleteMany: {},
        create: (caracteristicas as string[] ?? []).map((nombre) => ({
          caracteristica: { connect: { nombre } },
        })),
      },
    },
    include: {
      caracteristicas: {
        include: { caracteristica: { select: { nombre: true } } },
      },
    },
  });

  const estadoLimpieza = newEstado && (newEstado === "LIMPIEZA" || newEstado === "MANTENIMIENTO");
  if (estadoLimpieza && current?.estado !== newEstado) {
    const tipo = newEstado === "LIMPIEZA" ? "LIMPIEZA" : "MANTENIMIENTO";
    const existente = await db.tareaHabitacion.findFirst({
      where: { habitacionId: id, tipo, estado: { in: ["PENDIENTE", "EN_PROGRESO"] } },
    });
    if (!existente) {
      const now = new Date().toISOString();
      await db.tareaHabitacion.create({
        data: {
          habitacionId: id,
          tipo,
          estado: "PENDIENTE",
          fechaCreacion: now,
        },
      });
    }
  }

  return NextResponse.json({
    ...item,
    caracteristicas: item.caracteristicas.map((hc) => hc.caracteristica.nombre),
  });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  await db.habitacion.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
