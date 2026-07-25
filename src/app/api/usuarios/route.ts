import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { getAuthSession, unauthorized } from "@/lib/auth";

export async function GET() {
  const session = await getAuthSession();
  if (!session) return unauthorized();
  const items = await db.usuario.findMany({
    take: 200,
    orderBy: { nombre: "asc" },
    include: { rol: true, empresa: true, sucursal: true },
  });
  const mapped = items.map((u) => ({
    id: u.id,
    nombre: u.nombre,
    correo: u.correo,
    rolId: u.rolId,
    empresaId: u.empresaId,
    sucursalId: u.sucursalId,
    estado: u.estado,
    fecha: u.fecha,
    createdAt: u.createdAt.toISOString(),
    rolNombre: u.rol.nombre,
    empresaNombre: u.empresa?.nombreComercial ?? null,
    sucursalNombre: u.sucursal?.nombre ?? null,
  }));
  return NextResponse.json(mapped);
}

export async function POST(req: Request) {
  const session = await getAuthSession();
  if (!session) return unauthorized();
  const data = await req.json();
  const { password, ...rest } = data;
  const hashedPassword = await bcrypt.hash(password, 10);
  const item = await db.usuario.create({
    data: { ...rest, password: hashedPassword },
    include: { rol: true, empresa: true, sucursal: true },
  });
  const { password: _, ...safe } = item;
  return NextResponse.json(safe, { status: 201 });
}
