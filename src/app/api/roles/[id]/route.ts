import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthSession, unauthorized } from "@/lib/auth";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getAuthSession();
  if (!session) return unauthorized();
  const { id } = await params;
  const data = await req.json();
  const item = await db.rol.update({ where: { id }, data });
  return NextResponse.json(item);
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getAuthSession();
  if (!session) return unauthorized();
  const { id } = await params;
  const count = await db.usuario.count({ where: { rolId: id } });
  if (count > 0) {
    return NextResponse.json({ error: "Rol tiene usuarios asignados" }, { status: 400 });
  }
  await db.rol.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
