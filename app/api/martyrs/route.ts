import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseMartyrInput } from "@/lib/martyr-validation";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const martyrs = await prisma.martyr.findMany({ orderBy: { date: "desc" } });
    return NextResponse.json(martyrs);
  } catch {
    return NextResponse.json({ error: "Unable to load martyrs." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const authError = requireAdmin();
  if (authError) return authError;

  try {
    const data = await parseMartyrInput(request);
    const martyr = await prisma.martyr.create({ data });
    return NextResponse.json(martyr, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to create martyr." }, { status: 400 });
  }
}
