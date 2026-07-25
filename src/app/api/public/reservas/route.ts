import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { huesped, documento, habitacionId, tipo, ingreso, salida, adultos, menores, total, sucursalId, clienteId } = body;

    if (!huesped || !documento || !habitacionId || !ingreso || !salida) {
      return NextResponse.json({ error: "Campos obligatorios faltantes" }, { status: 400 });
    }

    const habitacion = await db.habitacion.findUnique({ where: { id: habitacionId } });
    if (!habitacion) {
      return NextResponse.json({ error: "Habitación no encontrada" }, { status: 404 });
    }
    if (habitacion.estado !== "DISPONIBLE") {
      return NextResponse.json({ error: "La habitación no está disponible" }, { status: 409 });
    }

    const reserva = await db.reserva.create({
      data: {
        huesped,
        documento,
        habitacion: habitacion.numero,
        tipo,
        ingreso,
        salida,
        adultos,
        menores,
        total,
        estado: "PENDIENTE",
        sucursalId: sucursalId || null,
        clienteId: clienteId || null,
      },
    });

    await db.habitacion.update({
      where: { id: habitacionId },
      data: { estado: "RESERVADA" },
    });

    return NextResponse.json(reserva, { status: 201 });
  } catch (err) {
    console.error("Error creating reserva:", err);
    return NextResponse.json({ error: "Error al crear reserva" }, { status: 500 });
  }
}
