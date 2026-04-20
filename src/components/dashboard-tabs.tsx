"use client";

import { useMemo, useState } from "react";

type TabId = "personas" | "brand" | "generate" | "schedule";

const tabs: { id: TabId; label: string }[] = [
  { id: "personas", label: "Persona Settings" },
  { id: "brand", label: "Brand Guide" },
  { id: "generate", label: "Generate Content" },
  { id: "schedule", label: "Auto Scheduling" },
];

const platformOptions = [
  "tiktok",
  "instagram",
  "instagram_story",
  "facebook",
  "linkedin",
  "x",
] as const;

export function DashboardTabs() {
  const [activeTab, setActiveTab] = useState<TabId>("personas");
  const [status, setStatus] = useState("Ready.");

  const [personaName, setPersonaName] = useState("");
  const [personaStylePrompt, setPersonaStylePrompt] = useState("");

  const [brandName, setBrandName] = useState("");
  const [brandFont, setBrandFont] = useState("");
  const [brandLogo, setBrandLogo] = useState("");
  const [brandPalette, setBrandPalette] = useState("#111827,#06b6d4,#f8fafc");

  const [campaignGoal, setCampaignGoal] = useState("");
  const [topic, setTopic] = useState("");
  const [platforms, setPlatforms] = useState<string[]>(["tiktok", "instagram"]);
  const [personaId, setPersonaId] = useState("");
  const [brandKitId, setBrandKitId] = useState("");
  const [personaOptions, setPersonaOptions] = useState<
    { id: string; name: string }[]
  >([]);
  const [brandOptions, setBrandOptions] = useState<
    { id: string; name: string }[]
  >([]);
  const [generatedContentId, setGeneratedContentId] = useState("");
  const [cron, setCron] = useState("0 9 * * *");
  const [timezone, setTimezone] = useState("UTC");

  const canGenerate = useMemo(
    () => campaignGoal.trim() && topic.trim() && platforms.length > 0,
    [campaignGoal, topic, platforms],
  );

  const togglePlatform = (platform: string) => {
    setPlatforms((current) =>
      current.includes(platform)
        ? current.filter((item) => item !== platform)
        : [...current, platform],
    );
  };

  const submitPersona = async () => {
    const response = await fetch("/api/personas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: personaName,
        stylePrompt: personaStylePrompt,
      }),
    });
    if (!response.ok) {
      setStatus("Could not save persona. Check required fields.");
      return;
    }

    const payload = await response.json();
    setStatus("Persona saved.");
    if (payload?.data?.id) {
      setPersonaId(payload.data.id);
      setPersonaOptions((current) => [
        { id: payload.data.id, name: payload.data.name },
        ...current.filter((item) => item.id !== payload.data.id),
      ]);
    }
  };

  const submitBrand = async () => {
    const response = await fetch("/api/brand-kits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: brandName,
        fontFamily: brandFont,
        logoUrl: brandLogo,
        colorPalette: brandPalette
          .split(",")
          .map((value) => value.trim())
          .filter(Boolean),
      }),
    });
    if (!response.ok) {
      setStatus("Could not save brand guide. Verify name and color palette.");
      return;
    }

    const payload = await response.json();
    setStatus("Brand guide saved.");
    if (payload?.data?.id) {
      setBrandKitId(payload.data.id);
      setBrandOptions((current) => [
        { id: payload.data.id, name: payload.data.name },
        ...current.filter((item) => item.id !== payload.data.id),
      ]);
    }
  };

  const submitGenerate = async () => {
    const response = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        campaignGoal,
        topic,
        platforms,
        personaId: personaId || undefined,
        brandKitId: brandKitId || undefined,
      }),
    });

    if (!response.ok) {
      setStatus("Generation failed. Verify required fields.");
      return;
    }

    const payload = await response.json();
    setGeneratedContentId(payload?.data?.id ?? "");
    setStatus(
      `Content generated with ${payload?.provider ?? "AI"} (${payload?.model ?? "default"}).`,
    );
  };

  const submitSchedule = async () => {
    const response = await fetch("/api/schedule", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        generatedContentId,
        platforms,
        cron,
        timezone,
      }),
    });
    setStatus(
      response.ok
        ? "Auto scheduling job created (stub)."
        : "Scheduling failed. Check generated content ID and cron fields.",
    );
  };

  const syncReferences = async () => {
    const [personasResponse, brandsResponse] = await Promise.all([
      fetch("/api/personas"),
      fetch("/api/brand-kits"),
    ]);

    if (personasResponse.ok) {
      const payload = await personasResponse.json();
      setPersonaOptions(
        (payload?.data ?? []).map((item: { id: string; name: string }) => ({
          id: item.id,
          name: item.name,
        })),
      );
    }

    if (brandsResponse.ok) {
      const payload = await brandsResponse.json();
      setBrandOptions(
        (payload?.data ?? []).map((item: { id: string; name: string }) => ({
          id: item.id,
          name: item.name,
        })),
      );
    }
  };

  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 md:p-6">
      <div className="mb-6 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              activeTab === tab.id
                ? "bg-cyan-500 text-zinc-950"
                : "bg-zinc-800 text-zinc-200 hover:bg-zinc-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "personas" && (
        <div className="grid gap-3">
          <Input
            label="Persona Name"
            placeholder="Example: Bold Storyteller"
            value={personaName}
            onChange={setPersonaName}
          />
          <TextArea
            label="Style / Persona Prompt"
            placeholder="Describe tone, personality, and writing style."
            value={personaStylePrompt}
            onChange={setPersonaStylePrompt}
          />
          <ActionButton onClick={submitPersona} label="Save Persona" />
        </div>
      )}

      {activeTab === "brand" && (
        <div className="grid gap-3">
          <Input
            label="Brand Kit Name"
            placeholder="Example: Nova Fitness"
            value={brandName}
            onChange={setBrandName}
          />
          <Input
            label="Logo URL"
            placeholder="https://..."
            value={brandLogo}
            onChange={setBrandLogo}
          />
          <Input
            label="Font Family"
            placeholder="Inter, Poppins, ..."
            value={brandFont}
            onChange={setBrandFont}
          />
          <Input
            label="Color Palette (comma separated)"
            placeholder="#111827,#06b6d4,#f8fafc"
            value={brandPalette}
            onChange={setBrandPalette}
          />
          <ActionButton onClick={submitBrand} label="Save Brand Guide" />
        </div>
      )}

      {activeTab === "generate" && (
        <div className="grid gap-3">
          <Input
            label="Campaign Goal"
            placeholder="Drive webinar signups"
            value={campaignGoal}
            onChange={setCampaignGoal}
          />
          <Input
            label="Topic"
            placeholder="AI productivity tips for busy founders"
            value={topic}
            onChange={setTopic}
          />
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm text-zinc-300">Optional Persona and Brand</p>
              <button
                type="button"
                onClick={syncReferences}
                className="rounded-md border border-zinc-700 px-2 py-1 text-xs text-zinc-200 hover:bg-zinc-800"
              >
                Refresh Lists
              </button>
            </div>
            <div className="grid gap-2 md:grid-cols-2">
              <Select
                label="Persona"
                value={personaId}
                onChange={setPersonaId}
                options={personaOptions}
              />
              <Select
                label="Brand Kit"
                value={brandKitId}
                onChange={setBrandKitId}
                options={brandOptions}
              />
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-sm text-zinc-300">Target Platforms</p>
            <div className="flex flex-wrap gap-2">
              {platformOptions.map((platform) => (
                <button
                  key={platform}
                  type="button"
                  className={`rounded-full border px-3 py-1 text-xs ${
                    platforms.includes(platform)
                      ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                      : "border-zinc-700 text-zinc-300"
                  }`}
                  onClick={() => togglePlatform(platform)}
                >
                  {platform}
                </button>
              ))}
            </div>
          </div>
          <ActionButton
            onClick={submitGenerate}
            label="Generate Platform-Optimized Content"
            disabled={!canGenerate}
          />
        </div>
      )}

      {activeTab === "schedule" && (
        <div className="grid gap-3">
          <Input
            label="Generated Content ID"
            placeholder="Auto-filled after generation"
            value={generatedContentId}
            onChange={setGeneratedContentId}
          />
          <Input
            label="Cron Expression"
            placeholder="0 9 * * *"
            value={cron}
            onChange={setCron}
          />
          <Input
            label="Timezone"
            placeholder="UTC"
            value={timezone}
            onChange={setTimezone}
          />
          <ActionButton
            onClick={submitSchedule}
            label="Create Auto-Posting Schedule"
          />
          <p className="text-xs text-zinc-400">
            Scheduler is currently a stub. Next step is Google Cloud Scheduler
            + social media API integrations.
          </p>
        </div>
      )}

      <p className="mt-6 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-300">
        {status}
      </p>
    </section>
  );
}

function Input({
  label,
  placeholder,
  value,
  onChange,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (next: string) => void;
}) {
  return (
    <label className="space-y-1">
      <span className="text-sm text-zinc-300">{label}</span>
      <input
        className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm outline-none ring-cyan-400 focus:ring-2"
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function TextArea({
  label,
  placeholder,
  value,
  onChange,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (next: string) => void;
}) {
  return (
    <label className="space-y-1">
      <span className="text-sm text-zinc-300">{label}</span>
      <textarea
        className="min-h-28 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm outline-none ring-cyan-400 focus:ring-2"
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function ActionButton({
  label,
  onClick,
  disabled,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="inline-flex w-fit rounded-lg bg-cyan-500 px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-300"
    >
      {label}
    </button>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  options: { id: string; name: string }[];
}) {
  return (
    <label className="space-y-1">
      <span className="text-sm text-zinc-300">{label}</span>
      <select
        className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm outline-none ring-cyan-400 focus:ring-2"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">None</option>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.name}
          </option>
        ))}
      </select>
    </label>
  );
}
