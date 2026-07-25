import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const items = await db.proveedor.findMany({ take: 200, orderBy: { razonSocial: "asc" } });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const data = await req.json();
  const item = await db.proveedor.create({ data });
  return NextResponse.json(item, { status: 201 });
}
