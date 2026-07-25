import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function PUT(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const now = new Date().toISOString();

  const tarea = await db.tareaHabitacion.update({
    where: { id },
    data: {
      estado: "COMPLETADA",
      fechaCompletada: now,
    },
  });

  await db.habitacion.update({
    where: { id: tarea.habitacionId },
    data: { estado: "DISPONIBLE" },
  });

  return NextResponse.json({ ok: true });
}
