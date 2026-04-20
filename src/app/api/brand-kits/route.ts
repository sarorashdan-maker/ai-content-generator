import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  const brandKits = await prisma.brandKit.findMany({
    include: { palette: { orderBy: { orderIndex: "asc" } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    data: brandKits.map((kit) => ({
      ...kit,
      colorPalette: kit.palette.map((item) => item.value),
    })),
  });
}

export async function POST(request: Request) {
  const body = await request.json();

  if (!body?.name || !Array.isArray(body?.colorPalette)) {
    return NextResponse.json(
      { error: "name and colorPalette (array) are required." },
      { status: 400 },
    );
  }

  const palette: string[] = body.colorPalette.map((value: unknown) =>
    String(value),
  );
  const brandKit = await prisma.brandKit.create({
    data: {
      name: String(body.name),
      logoUrl: body.logoUrl ? String(body.logoUrl) : undefined,
      fontFamily: body.fontFamily ? String(body.fontFamily) : undefined,
      guidelines: body.guidelines ? String(body.guidelines) : undefined,
      palette: {
        create: palette.map((value, index) => ({
          value,
          orderIndex: index,
        })),
      },
    },
    include: { palette: { orderBy: { orderIndex: "asc" } } },
  });

  return NextResponse.json(
    {
      data: {
        ...brandKit,
        colorPalette: brandKit.palette.map((item) => item.value),
      },
    },
    { status: 201 },
  );
}
