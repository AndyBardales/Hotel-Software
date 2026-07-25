import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string; consumoId: string }> },
) {
  const { consumoId } = await params;
  await db.consumo.delete({ where: { id: consumoId } });
  return NextResponse.json({ ok: true });
}
