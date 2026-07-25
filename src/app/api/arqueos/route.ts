import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const items = await db.arqueo.findMany({ take: 200, orderBy: { createdAt: "desc" } });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const data = await req.json();
  const item = await db.arqueo.create({
    data: {
      caja: data.caja,
      montoInicial: data.montoInicial,
      fechaApertura: new Date().toISOString().slice(0, 16).replace("T", " "),
      usuarioId: data.usuarioId ?? null,
      usuarioNombre: data.usuarioNombre ?? null,
    },
  });
  return NextResponse.json(item, { status: 201 });
}
