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
  const jobs = await prisma.scheduledJob.findMany({
    include: { platforms: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    data: jobs.map((job) => ({
      ...job,
      platforms: job.platforms.map((item) => item.platform),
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

  if (
    !body?.generatedContentId ||
    !body?.cron ||
    !body?.timezone ||
    platforms.length === 0
  ) {
    return NextResponse.json(
      {
        error:
          "generatedContentId, cron, timezone, and at least one platform are required.",
      },
      { status: 400 },
    );
  }

  const contentExists = await prisma.generatedContent.findUnique({
    where: { id: String(body.generatedContentId) },
  });

  if (!contentExists) {
    return NextResponse.json(
      { error: "generatedContentId not found." },
      { status: 404 },
    );
  }

  // Integration point: replace with Google Cloud Scheduler API and persist returned id.
  const job = await prisma.scheduledJob.create({
    data: {
      generatedContentId: String(body.generatedContentId),
      cron: String(body.cron),
      timezone: String(body.timezone),
      status: "pending",
      provider: "google_cloud_scheduler_stub",
      platforms: {
        create: platforms.map((platform) => ({ platform })),
      },
    },
    include: { platforms: true },
  });

  return NextResponse.json(
    {
      data: {
        ...job,
        platforms: job.platforms.map((item) => item.platform),
      },
      note: "Stub scheduler active. Replace with Google Cloud Scheduler integration.",
    },
    { status: 201 },
  );
}
