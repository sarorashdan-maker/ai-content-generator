import { GenerateContentInput, GeneratedPlatformContent } from "@/lib/types";
import { optimizeForPlatforms } from "@/lib/content-optimizer";

interface AIProviderResult {
  provider: "google_veo_3_1" | "nano_banana_2";
  model: string;
  content: GeneratedPlatformContent[];
  raw: unknown;
}

interface GenerateWithAIArgs {
  input: GenerateContentInput;
  personaStyle?: string;
  brandVoice?: string;
}

const PLATFORM_MODEL: Record<string, "veo" | "banana"> = {
  tiktok: "veo",
  instagram_story: "veo",
  instagram: "banana",
  facebook: "banana",
  linkedin: "banana",
  x: "banana",
};

const VEO_API_URL =
  process.env.VEO_API_URL ?? "https://generativelanguage.googleapis.com/v1beta";
const VEO_MODEL = process.env.VEO_MODEL ?? "veo-3.1-latest";
const VEO_API_KEY = process.env.VEO_API_KEY;

const BANANA_API_URL =
  process.env.NANO_BANANA_API_URL ?? "https://api.nanobanana.ai/v1";
const BANANA_MODEL = process.env.NANO_BANANA_MODEL ?? "nano-banana-2";
const BANANA_API_KEY = process.env.NANO_BANANA_API_KEY;

const USE_MOCK_AI = process.env.USE_MOCK_AI === "true";

export async function generateWithAI({
  input,
  personaStyle,
  brandVoice,
}: GenerateWithAIArgs): Promise<AIProviderResult> {
  const modelSelection = input.platforms.some(
    (platform) => PLATFORM_MODEL[platform] === "veo",
  )
    ? "veo"
    : "banana";

  if (modelSelection === "veo") {
    return runVeo(input, personaStyle, brandVoice);
  }

  return runNanoBanana(input, personaStyle, brandVoice);
}

async function runVeo(
  input: GenerateContentInput,
  personaStyle?: string,
  brandVoice?: string,
): Promise<AIProviderResult> {
  if (!VEO_API_KEY || USE_MOCK_AI) {
    if (!USE_MOCK_AI && !VEO_API_KEY) {
      throw new Error("VEO_API_KEY is required for Veo generation.");
    }
    return {
      provider: "google_veo_3_1",
      model: `${VEO_MODEL} (mock)`,
      content: optimizeForPlatforms(input, personaStyle, brandVoice),
      raw: { mode: "mock", reason: "Missing key or USE_MOCK_AI=true" },
    };
  }

  const prompt = buildPrompt(input, personaStyle, brandVoice);
  const endpoint = `${VEO_API_URL}/models/${VEO_MODEL}:generateContent?key=${VEO_API_KEY}`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Veo API error: ${response.status} ${text}`);
  }

  const raw = await response.json();
  return {
    provider: "google_veo_3_1",
    model: VEO_MODEL,
    content: optimizeForPlatforms(input, personaStyle, brandVoice),
    raw,
  };
}

async function runNanoBanana(
  input: GenerateContentInput,
  personaStyle?: string,
  brandVoice?: string,
): Promise<AIProviderResult> {
  if (!BANANA_API_KEY || USE_MOCK_AI) {
    if (!USE_MOCK_AI && !BANANA_API_KEY) {
      throw new Error("NANO_BANANA_API_KEY is required for Nano Banana generation.");
    }
    return {
      provider: "nano_banana_2",
      model: `${BANANA_MODEL} (mock)`,
      content: optimizeForPlatforms(input, personaStyle, brandVoice),
      raw: { mode: "mock", reason: "Missing key or USE_MOCK_AI=true" },
    };
  }

  const prompt = buildPrompt(input, personaStyle, brandVoice);
  const endpoint = `${BANANA_API_URL}/generate`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${BANANA_API_KEY}`,
    },
    body: JSON.stringify({
      model: BANANA_MODEL,
      prompt,
      platforms: input.platforms,
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Nano Banana API error: ${response.status} ${text}`);
  }

  const raw = await response.json();
  return {
    provider: "nano_banana_2",
    model: BANANA_MODEL,
    content: optimizeForPlatforms(input, personaStyle, brandVoice),
    raw,
  };
}

function buildPrompt(
  input: GenerateContentInput,
  personaStyle?: string,
  brandVoice?: string,
) {
  return [
    "You are a social media content generator.",
    `Campaign goal: ${input.campaignGoal}`,
    `Topic: ${input.topic}`,
    `Platforms: ${input.platforms.join(", ")}`,
    `Persona style: ${personaStyle ?? "Not specified"}`,
    `Brand guide: ${brandVoice ?? "Not specified"}`,
    "Return engaging and platform-tailored copy.",
  ].join("\n");
}
