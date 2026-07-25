import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const tipoId = searchParams.get("tipoId");

    const habitaciones = await db.habitacion.findMany({
      take: 200,
      where: {
        estado: "DISPONIBLE",
        ...(tipoId && { tipoId }),
      },
      include: {
        caracteristicas: {
          include: { caracteristica: true },
        },
      },
      orderBy: { numero: "asc" },
    });

    return NextResponse.json(habitaciones);
  } catch {
    return NextResponse.json({ error: "Error al obtener habitaciones" }, { status: 500 });
  }
}
