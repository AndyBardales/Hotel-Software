import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const items = await db.temporada.findMany({ take: 200, orderBy: { inicio: "desc" } });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const data = await req.json();
  const item = await db.temporada.create({ data });
  return NextResponse.json(item, { status: 201 });
}
