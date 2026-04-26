import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseMartyrInput } from "@/lib/martyr-validation";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

type Params = { params: { id: string } };

export async function GET(_: Request, { params }: Params) {
  try {
    const martyr = await prisma.martyr.findUnique({ where: { id: params.id } });
    if (!martyr) {
      return NextResponse.json({ error: "Martyr not found." }, { status: 404 });
    }
    return NextResponse.json(martyr);
  } catch {
    return NextResponse.json({ error: "Unable to load martyr." }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: Params) {
  const authError = requireAdmin();
  if (authError) return authError;

  try {
    const data = await parseMartyrInput(request);
    const martyr = await prisma.martyr.update({ where: { id: params.id }, data });
    return NextResponse.json(martyr);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to update martyr." }, { status: 400 });
  }
}

export async function DELETE(_: Request, { params }: Params) {
  const authError = requireAdmin();
  if (authError) return authError;

  try {
    await prisma.martyr.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Unable to delete martyr." }, { status: 400 });
  }
}
