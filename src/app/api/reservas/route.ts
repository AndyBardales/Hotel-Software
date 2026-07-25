import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const items = await db.reserva.findMany({ take: 200, orderBy: { createdAt: "desc" } });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const data = await req.json();
  const item = await db.reserva.create({ data });
  const room = await db.habitacion.findFirst({ where: { numero: data.habitacion } });
  if (room) {
    await db.habitacion.update({ where: { id: room.id }, data: { estado: "RESERVADA" } });
  }
  return NextResponse.json(item, { status: 201 });
}
