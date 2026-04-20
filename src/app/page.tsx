import { DashboardTabs } from "@/components/dashboard-tabs";

export default function Home() {
  return (
    <main className="min-h-screen bg-zinc-950 px-4 py-10 text-zinc-100 md:px-8">
      <div className="mx-auto w-full max-w-6xl space-y-6">
        <section className="space-y-3">
          <p className="inline-flex rounded-full border border-cyan-400/40 bg-cyan-500/10 px-3 py-1 text-xs font-semibold tracking-wide text-cyan-200">
            AI Content Generator
          </p>
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
            Generate platform-ready social content at scale
          </h1>
          <p className="max-w-3xl text-sm text-zinc-300 md:text-base">
            Build persona-driven content with brand-safe outputs, then schedule
            and auto-publish across TikTok, Instagram, Facebook, and more.
          </p>
        </section>
        <DashboardTabs />
      </div>
    </main>
  );
}
