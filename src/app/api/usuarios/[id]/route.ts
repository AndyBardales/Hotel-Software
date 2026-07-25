import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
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
  const { password, ...rest } = data;
  const updateData: any = { ...rest };
  if (password) {
    updateData.password = await bcrypt.hash(password, 10);
  }
  const item = await db.usuario.update({
    where: { id },
    data: updateData,
    include: { rol: true, empresa: true, sucursal: true },
  });
  const { password: _, ...safe } = item;
  return NextResponse.json(safe);
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getAuthSession();
  if (!session) return unauthorized();
  const { id } = await params;
  await db.usuario.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
