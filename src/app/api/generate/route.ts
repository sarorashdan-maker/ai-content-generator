import { generateWithAI } from "@/lib/ai-providers";
import { prisma } from "@/lib/prisma";
import { Platform } from "@/lib/types";
import { NextResponse } from "next/server";

const allowedPlatforms: Platform[] = [
  "tiktok",
  "instagram",
  "instagram_story",
  "facebook",
  "linkedin",
  "x",
];

export async function GET() {
  const records = await prisma.generatedContent.findMany({
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    data: records.map((record) => ({
      ...record,
      items: record.items.map((item) => ({
        ...item,
        hashtags: item.hashtags
          .split(",")
          .map((value) => value.trim())
          .filter(Boolean),
      })),
    })),
  });
}

export async function POST(request: Request) {
  const body = await request.json();
  const platforms: Platform[] = Array.isArray(body?.platforms)
    ? body.platforms.filter((item: unknown): item is Platform =>
        allowedPlatforms.includes(item as Platform),
      )
    : [];

  if (!body?.campaignGoal || !body?.topic || platforms.length === 0) {
    return NextResponse.json(
      { error: "campaignGoal, topic, and at least one platform are required." },
      { status: 400 },
    );
  }

  const persona =
    typeof body.personaId === "string"
      ? await prisma.persona.findUnique({ where: { id: body.personaId } })
      : undefined;
  const brandKit =
    typeof body.brandKitId === "string"
      ? await prisma.brandKit.findUnique({ where: { id: body.brandKitId } })
      : undefined;

  let generatedResult: Awaited<ReturnType<typeof generateWithAI>>;
  try {
    generatedResult = await generateWithAI({
      input: {
        campaignGoal: String(body.campaignGoal),
        topic: String(body.topic),
        platforms,
        personaId: body.personaId,
        brandKitId: body.brandKitId,
      },
      personaStyle: persona?.stylePrompt ?? undefined,
      brandVoice: brandKit?.guidelines ?? undefined,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "AI provider request failed.",
      },
      { status: 502 },
    );
  }

  const promptSummary = [
    `Goal: ${body.campaignGoal}`,
    `Topic: ${body.topic}`,
    persona ? `Persona: ${persona.name}` : "Persona: default",
    brandKit ? `Brand Kit: ${brandKit.name}` : "Brand Kit: none",
    `Provider: ${generatedResult.provider}`,
  ].join(" | ");

  const record = await prisma.generatedContent.create({
    data: {
      prompt: promptSummary,
      personaId: persona?.id,
      brandKitId: brandKit?.id,
      provider: generatedResult.provider,
      modelUsed: generatedResult.model,
      rawResponse:
        generatedResult.raw && typeof generatedResult.raw === "object"
          ? (generatedResult.raw as object)
          : undefined,
      items: {
        create: generatedResult.content.map((item) => ({
          platform: item.platform,
          headline: item.headline,
          caption: item.caption,
          hashtags: item.hashtags.join(","),
          callToAction: item.callToAction,
        })),
      },
    },
    include: {
      items: true,
    },
  });

  return NextResponse.json(
    {
      data: {
        ...record,
        items: record.items.map((item) => ({
          ...item,
          hashtags: item.hashtags
            .split(",")
            .map((value) => value.trim())
            .filter(Boolean),
        })),
      },
      provider: generatedResult.provider,
      model: generatedResult.model,
    },
    { status: 201 },
  );
}
