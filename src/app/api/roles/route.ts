import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getAuthSession, unauthorized } from "@/lib/auth";

export async function GET() {
  const session = await getAuthSession();
  if (!session) return unauthorized();
  const items = await db.rol.findMany({ orderBy: { nombre: "asc" } });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const session = await getAuthSession();
  if (!session) return unauthorized();
  const data = await req.json();
  const item = await db.rol.create({ data });
  return NextResponse.json(item, { status: 201 });
}
