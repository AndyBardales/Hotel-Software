import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

export async function getAuthSession() {
  return getServerSession();
}

export function unauthorized() {
  return NextResponse.json({ error: "No autorizado" }, { status: 401 });
}
