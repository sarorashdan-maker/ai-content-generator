import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  const personas = await prisma.persona.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ data: personas });
}

export async function POST(request: Request) {
  const body = await request.json();

  if (!body?.name || !body?.stylePrompt) {
    return NextResponse.json(
      { error: "name and stylePrompt are required." },
      { status: 400 },
    );
  }

  const persona = await prisma.persona.create({
    data: {
    name: String(body.name),
    stylePrompt: String(body.stylePrompt),
    audience: body.audience ? String(body.audience) : undefined,
    tone: body.tone ? String(body.tone) : undefined,
    },
  });

  return NextResponse.json({ data: persona }, { status: 201 });
}
