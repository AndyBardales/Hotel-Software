import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Email y contraseña son obligatorios" }, { status: 400 });
    }

    const cliente = await db.cliente.findUnique({ where: { email } });
    if (!cliente) {
      return NextResponse.json({ error: "Credenciales inválidas" }, { status: 401 });
    }
    if (cliente.estado !== "Activo") {
      return NextResponse.json({ error: "Cuenta desactivada" }, { status: 401 });
    }

    const valid = await bcrypt.compare(password, cliente.password);
    if (!valid) {
      return NextResponse.json({ error: "Credenciales inválidas" }, { status: 401 });
    }

    return NextResponse.json({
      id: cliente.id,
      nombre: cliente.nombre,
      email: cliente.email,
      telefono: cliente.telefono,
      tipoDoc: cliente.tipoDoc,
      documento: cliente.documento,
    });
  } catch {
    return NextResponse.json({ error: "Error al iniciar sesión" }, { status: 500 });
  }
}
