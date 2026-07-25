import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const empresas = await db.empresa.findMany({
      take: 200,
      orderBy: { nombreComercial: "asc" },
      include: {
        sucursales: {
          orderBy: { nombre: "asc" },
        },
      },
    });
    return NextResponse.json(empresas);
  } catch {
    return NextResponse.json({ error: "Error al obtener empresas" }, { status: 500 });
  }
}
