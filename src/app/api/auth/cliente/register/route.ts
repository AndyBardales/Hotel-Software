import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { nombre, email, password, telefono, tipoDoc, documento } = await req.json();

    if (!nombre || !email || !password) {
      return NextResponse.json({ error: "Nombre, email y contraseña son obligatorios" }, { status: 400 });
    }

    const exists = await db.cliente.findUnique({ where: { email } });
    if (exists) {
      return NextResponse.json({ error: "El email ya está registrado" }, { status: 409 });
    }

    const hashed = await bcrypt.hash(password, 10);

    const cliente = await db.cliente.create({
      data: {
        nombre,
        email,
        password: hashed,
        telefono: telefono ?? null,
        tipoDoc: tipoDoc ?? "DNI",
        documento: documento ?? null,
      },
    });

    return NextResponse.json({
      id: cliente.id,
      nombre: cliente.nombre,
      email: cliente.email,
    }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Error al registrar cliente" }, { status: 500 });
  }
}
