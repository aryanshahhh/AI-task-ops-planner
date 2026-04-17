"use client";

import { useEffect, useMemo, useState } from "react";
import { PlanCard } from "@/components/PlanCard";

const templates = [
  {
    label: "Internship Sprint",
    title: "Applying to internships",
    goal: "Apply to 30 software internships in 30 days and build a repeatable application system.",
  },
  {
    label: "Study Sprint",
    title: "Exam prep system",
    goal: "Prepare for a difficult exam in 10 days by breaking content into daily deep-work blocks, review sessions, and practice tests.",
  },
  {
    label: "Event Planning",
    title: "Launch campus event",
    goal: "Plan and execute a campus event with marketing, logistics, sponsorship outreach, and day-of coordination.",
  },
];

type Plan = {
  _id: string;
  title: string;
  goal: string;
  outcome?: string;
  updatedAt: string;
  stats?: {
    completionRate?: number;
    replansCount?: number;
  };
  tasks?: Array<unknown>;
};

export default function HomePage() {
  const [title, setTitle] = useState("");
  const [goal, setGoal] = useState("");
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function fetchPlans() {
    const res = await fetch("/api/plan", { cache: "no-store" });
    const data = await res.json();
    setPlans(data.plans || []);
  }

  useEffect(() => {
    fetchPlans();
  }, []);

  async function handleGenerate() {
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/plan/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title || undefined, goal }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate plan");

      setTitle("");
      setGoal("");
      await fetchPlans();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const stats = useMemo(() => {
    const total = plans.length;
    const avgCompletion = total
      ? Math.round(plans.reduce((sum, plan) => sum + (plan.stats?.completionRate ?? 0), 0) / total)
      : 0;
    return { total, avgCompletion };
  }, [plans]);

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-5 py-6 md:px-8">
      <section className="glass-card overflow-hidden rounded-[38px] border border-white/70 p-8 shadow-[0_28px_100px_rgba(111,63,245,0.14)]">
        <div className="grid gap-8 xl:grid-cols-[1.1fr_0.9fr] xl:items-center">
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-violet-100 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-violet-700">
                Addictive + trustworthy planning
              </span>
              <span className="rounded-full bg-white/90 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-600 shadow-sm">
                MongoDB memory + Groq reasoning
              </span>
            </div>
            <h1 className="max-w-4xl text-4xl font-semibold tracking-tight text-slate-950 md:text-5xl">
              AI Task & Ops Planner that turns goals into an execution system you can actually follow.
            </h1>
            <p className="max-w-3xl text-base leading-7 text-slate-600">
              Groq serves as the smart planning brain. MongoDB acts as the planner&apos;s long-term memory layer, storing tasks,
              progress, replans, and execution history so your plans stay consistent over time.
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-3xl border border-violet-100 bg-white/90 p-4 shadow-sm">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Saved plans</p>
                <p className="mt-2 text-3xl font-semibold text-slate-950">{stats.total}</p>
              </div>
              <div className="rounded-3xl border border-violet-100 bg-white/90 p-4 shadow-sm">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Avg progress</p>
                <p className="mt-2 text-3xl font-semibold text-slate-950">{stats.avgCompletion}%</p>
              </div>
              <div className="rounded-3xl border border-violet-100 bg-white/90 p-4 shadow-sm">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Planner mode</p>
                <p className="mt-2 text-lg font-semibold text-violet-700">Execution first</p>
              </div>
            </div>
          </div>

          <div className="rounded-[32px] border border-white/70 bg-white/90 p-6 shadow-[0_16px_60px_rgba(111,63,245,0.10)]">
            <h2 className="text-2xl font-semibold text-slate-950">Create a new plan</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              The planner now explains both what to do and how to do it, so each task comes with clear execution steps.
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {templates.map((template) => (
                <button
                  key={template.label}
                  type="button"
                  onClick={() => {
                    setTitle(template.title);
                    setGoal(template.goal);
                  }}
                  className="rounded-full border border-violet-200 bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700"
                >
                  {template.label}
                </button>
              ))}
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Title (optional)</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Internship Sprint"
                  className="w-full rounded-2xl border border-violet-200 bg-white px-4 py-3 outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Goal</label>
                <textarea
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  placeholder="Apply to 30 internships in 30 days and build a repeatable application system."
                  className="min-h-[170px] w-full rounded-2xl border border-violet-200 bg-white px-4 py-3 outline-none focus:border-violet-500"
                />
              </div>

              {error ? <p className="text-sm text-fuchsia-700">{error}</p> : null}

              <button
                onClick={handleGenerate}
                disabled={loading || goal.trim().length < 3}
                className="w-full rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_16px_30px_rgba(111,63,245,0.28)] disabled:opacity-50"
              >
                {loading ? "Generating plan with Groq..." : "Generate plan"}
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
        <div className="glass-card rounded-[32px] border border-white/70 p-6 shadow-[0_18px_60px_rgba(111,63,245,0.10)]">
          <h2 className="text-2xl font-semibold text-slate-950">Why this feels smarter</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <div className="rounded-3xl border border-violet-100 bg-white/90 p-4">
              <p className="text-sm font-semibold text-violet-700">MongoDB memory</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Flexible plan documents store tasks, how-to steps, dependencies, replans, and history in one place.
              </p>
            </div>
            <div className="rounded-3xl border border-violet-100 bg-white/90 p-4">
              <p className="text-sm font-semibold text-violet-700">Grok reasoning</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                The LLM breaks projects into practical steps and adjusts them when time, deadlines, or priorities change.
              </p>
            </div>
            <div className="rounded-3xl border border-violet-100 bg-white/90 p-4">
              <p className="text-sm font-semibold text-violet-700">Trustworthy output</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Plans include explicit execution steps so the app tells you how to achieve the goal, not just what to do.
              </p>
            </div>
          </div>
        </div>

        <div className="glass-card rounded-[32px] border border-white/70 p-6 shadow-[0_18px_60px_rgba(111,63,245,0.10)]">
          <h2 className="text-2xl font-semibold text-slate-950">How it works</h2>
          <div className="mt-5 space-y-4 text-sm leading-6 text-slate-600">
            <div>
              <p className="font-semibold text-slate-900">1. Project creation</p>
              <p>Groq drafts the first plan, proposes sub-tasks, and explains how to execute them step by step.</p>
            </div>
            <div>
              <p className="font-semibold text-slate-900">2. Perfect memory</p>
              <p>MongoDB stores plans, updates, and execution history so your workflow stays consistent over time.</p>
            </div>
            <div>
              <p className="font-semibold text-slate-900">3. Agentic replanning</p>
              <p>When constraints change, the planner preserves completed work and intelligently reprioritizes the rest.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-slate-950">Saved plans</h2>
          <span className="rounded-full bg-white/90 px-4 py-1.5 text-sm font-medium text-slate-500 shadow-sm">{plans.length} total</span>
        </div>

        {plans.length === 0 ? (
          <div className="glass-card rounded-[28px] border border-dashed border-violet-200 p-10 text-center text-slate-500 shadow-sm">
            No plans yet. Create your first one above.
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {plans.map((plan) => (
              <PlanCard key={plan._id} plan={plan} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
