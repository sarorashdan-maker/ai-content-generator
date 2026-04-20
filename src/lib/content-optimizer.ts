import {
  GenerateContentInput,
  GeneratedPlatformContent,
  Platform,
} from "@/lib/types";

const platformRules: Record<
  Platform,
  { label: string; styleHint: string; hashtagCount: number; cta: string }
> = {
  tiktok: {
    label: "TikTok",
    styleHint: "Hook in first sentence, concise and energetic.",
    hashtagCount: 5,
    cta: "Follow for the next drop.",
  },
  instagram: {
    label: "Instagram Feed",
    styleHint: "Visual-first storytelling with short paragraphs.",
    hashtagCount: 8,
    cta: "Save this post for later.",
  },
  instagram_story: {
    label: "Instagram Story",
    styleHint: "Very short lines, swipe/DM interaction prompts.",
    hashtagCount: 3,
    cta: "Reply to this story with your pick.",
  },
  facebook: {
    label: "Facebook",
    styleHint: "Community-first tone with clear value proposition.",
    hashtagCount: 3,
    cta: "Comment your thoughts below.",
  },
  linkedin: {
    label: "LinkedIn",
    styleHint: "Professional, insights-driven framing and outcomes.",
    hashtagCount: 4,
    cta: "Share this with your team.",
  },
  x: {
    label: "X",
    styleHint: "Sharp, punchy, and conversational one-liner style.",
    hashtagCount: 2,
    cta: "Repost if this resonates.",
  },
};

export const optimizeForPlatforms = (
  input: GenerateContentInput,
  personaStyle?: string,
  brandVoice?: string,
): GeneratedPlatformContent[] => {
  return input.platforms.map((platform) => {
    const rules = platformRules[platform];
    const hashtags = Array.from({ length: rules.hashtagCount }).map(
      (_, index) => `#${input.topic.replace(/\s+/g, "")}${index + 1}`,
    );

    return {
      platform,
      headline: `${rules.label}: ${input.campaignGoal}`,
      caption: [
        `Topic: ${input.topic}`,
        `Persona direction: ${personaStyle ?? "Default creator persona."}`,
        `Brand guide: ${brandVoice ?? "No brand guide selected."}`,
        `Optimization: ${rules.styleHint}`,
      ].join(" "),
      hashtags,
      callToAction: rules.cta,
    };
  });
};
