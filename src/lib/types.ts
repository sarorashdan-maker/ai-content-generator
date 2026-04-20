export type Platform =
  | "tiktok"
  | "instagram"
  | "instagram_story"
  | "facebook"
  | "linkedin"
  | "x";

export interface Persona {
  id: string;
  name: string;
  stylePrompt: string;
  audience?: string;
  tone?: string;
  createdAt: string;
}

export interface BrandKit {
  id: string;
  name: string;
  logoUrl?: string;
  fontFamily?: string;
  colorPalette: string[];
  guidelines?: string;
  createdAt: string;
}

export interface GenerateContentInput {
  campaignGoal: string;
  topic: string;
  platforms: Platform[];
  personaId?: string;
  brandKitId?: string;
}

export interface GeneratedPlatformContent {
  platform: Platform;
  headline: string;
  caption: string;
  hashtags: string[];
  callToAction: string;
}

export interface ScheduleRequest {
  generatedContentId: string;
  platforms: Platform[];
  cron: string;
  timezone: string;
}
