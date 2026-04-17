"use client";

import { useState } from "react";

type Props = {
  planId: string;
  onReplanned?: (nextPlan: any) => void;
};

const suggestions = [
  "I only have 90 minutes today. Compress the plan.",
  "Deadline moved earlier by 3 days. Reprioritize aggressively.",
  "Add networking to this plan without deleting finished work.",
  "I want a version optimized for evenings after class.",
];

export function ReplanForm({ planId, onReplanned }: Props) {
  const [update, setUpdate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!update.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/plan/replan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId, update }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to replan");

      setUpdate("");
      onReplanned?.(data.plan);
    } catch (error) {
      console.error(error);
      setError(error instanceof Error ? error.message : "Replan failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="glass-card rounded-[28px] border border-white/60 p-5 shadow-[0_16px_50px_rgba(111,63,245,0.10)]">
      <div className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-950">Update & Replan</h2>
        <p className="text-sm leading-6 text-slate-500">
          Groq acts like the reasoning brain here: it interprets new constraints, updates the schedule, and keeps finished work fixed.
        </p>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {suggestions.map((suggestion) => (
          <button
            type="button"
            key={suggestion}
            onClick={() => setUpdate(suggestion)}
            className="rounded-full border border-violet-200 bg-white/90 px-3 py-1.5 text-xs font-medium text-violet-700 shadow-sm hover:border-violet-300"
          >
            {suggestion}
          </button>
        ))}
      </div>

      <textarea
        value={update}
        onChange={(e) => setUpdate(e.target.value)}
        placeholder="Describe the new constraint, for example: add one networking task and move lower-value tasks to next week."
        className="mt-4 min-h-[150px] w-full rounded-2xl border border-violet-200 bg-white/90 px-4 py-3 outline-none ring-0 placeholder:text-slate-400 focus:border-violet-500"
      />

      {error ? <p className="mt-3 text-sm text-fuchsia-700">{error}</p> : null}

      <button
        type="submit"
        disabled={loading || update.trim().length < 2}
        className="mt-4 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_14px_30px_rgba(111,63,245,0.28)] disabled:opacity-50"
      >
        {loading ? "Replanning with Groq..." : "Run Replan"}
      </button>
    </form>
  );
}
