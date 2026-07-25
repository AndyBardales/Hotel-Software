import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const items = await db.tipoHabitacion.findMany({
      where: { estado: "Activo" },
      orderBy: { nombre: "asc" },
    });
    return NextResponse.json(items);
  } catch {
    return NextResponse.json({ error: "Error al obtener tipos de habitación" }, { status: 500 });
  }
}
