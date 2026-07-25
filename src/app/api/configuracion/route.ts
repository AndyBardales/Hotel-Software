import { NextResponse } from "next/server";
import { db } from "@/lib/db";

const DEFAULTS = {
  moneda: "PEN",
  impuestoId: null,
  checkIn: "14:00",
  checkOut: "12:00",
  cancelacionDias: 1,
  cancelacionPenalidad: 50,
  formatoFecha: "DD/MM/YYYY",
  zonaHoraria: "America/Lima",
};

export async function GET() {
  let config = await db.configuracion.findFirst({ include: { impuesto: true } });
  if (!config) {
    config = await db.configuracion.create({ data: DEFAULTS, include: { impuesto: true } });
  }
  return NextResponse.json(config);
}

export async function PUT(req: Request) {
  const data = await req.json();
  let config = await db.configuracion.findFirst();
  if (config) {
    config = await db.configuracion.update({ where: { id: config.id }, data, include: { impuesto: true } });
  } else {
    config = await db.configuracion.create({ data: { ...DEFAULTS, ...data }, include: { impuesto: true } });
  }
  return NextResponse.json(config);
}
