import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const items = await db.habitacion.findMany({
    take: 200,
    orderBy: { numero: "asc" },
    include: {
      caracteristicas: {
        include: { caracteristica: { select: { nombre: true } } },
      },
    },
  });
  const mapped = items.map((h) => ({
    ...h,
    caracteristicas: h.caracteristicas.map((hc) => hc.caracteristica.nombre),
  }));
  return NextResponse.json(mapped);
}

export async function POST(req: Request) {
  const { caracteristicas, ...data } = await req.json();
  const item = await db.habitacion.create({
    data: {
      ...data,
      caracteristicas: {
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
  return NextResponse.json(
    { ...item, caracteristicas: item.caracteristicas.map((hc) => hc.caracteristica.nombre) },
    { status: 201 },
  );
}
