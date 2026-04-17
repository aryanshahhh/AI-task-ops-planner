"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnalyticsPanel } from "@/components/AnalyticsPanel";
import { ReplanForm } from "@/components/ReplanForm";
import { TaskList } from "@/components/TaskList";
import { exportPlanAsJson } from "@/lib/helpers";
import { PlanMemory, Task } from "@/types/plan";

type PlanShape = {
  _id: string;
  title: string;
  goal: string;
  outcome?: string;
  strategy?: string[];
  nextBestAction?: string;
  tasks: Task[];
  memories?: PlanMemory[];
  stats: {
    completionRate: number;
    replansCount: number;
  };
};

export function PlanDetailClient({ initialPlan }: { initialPlan: PlanShape }) {
  const [plan, setPlan] = useState(initialPlan);

  const tasksCompleted = useMemo(() => plan.tasks.filter((task) => task.status === "done").length, [plan.tasks]);

  function handlePlanChanged(nextPlan?: any) {
    if (nextPlan) setPlan(nextPlan);
  }

  function downloadJson() {
    const blob = new Blob([exportPlanAsJson(plan)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${plan.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-5 py-6 md:px-8">
      <div className="glass-card overflow-hidden rounded-[34px] border border-white/70 p-7 shadow-[0_24px_80px_rgba(111,63,245,0.14)]">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-4xl space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-violet-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-violet-700">
                AI Task & Ops Planner
              </span>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-700">
                Groq brain + Mongo memory
              </span>
            </div>
            <h1 className="text-4xl font-semibold tracking-tight text-slate-950">{plan.title}</h1>
            <p className="max-w-3xl text-base leading-7 text-slate-600">{plan.goal}</p>
            {plan.outcome ? (
              <div className="rounded-3xl border border-violet-100 bg-white/80 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-700">Target outcome</p>
                <p className="mt-2 text-sm leading-6 text-slate-700">{plan.outcome}</p>
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/" className="rounded-2xl border border-violet-200 bg-white/90 px-4 py-3 text-sm font-semibold text-violet-700 shadow-sm">
              Back home
            </Link>
            <button
              type="button"
              onClick={downloadJson}
              className="rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-3 text-sm font-semibold text-white shadow-[0_12px_24px_rgba(111,63,245,0.24)]"
            >
              Export JSON
            </button>
          </div>
        </div>
      </div>

      <AnalyticsPanel
        completionRate={plan.stats.completionRate}
        replansCount={plan.stats.replansCount}
        tasksCompleted={tasksCompleted}
        totalTasks={plan.tasks.length}
      />

      <div className="grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
        <section className="space-y-5">
          <div className="glass-card rounded-[28px] border border-white/60 p-5 shadow-[0_16px_50px_rgba(111,63,245,0.10)]">
            <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-violet-700">Execution strategy</p>
                <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-600">
                  {(plan.strategy?.length ? plan.strategy : ["Break the goal into focused steps.", "Track progress and adjust quickly."]).map((item, index) => (
                    <li key={index} className="flex gap-3">
                      <span className="mt-1 h-2.5 w-2.5 rounded-full bg-violet-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-3xl border border-violet-100 bg-violet-50/70 p-4">
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-violet-700">Next best action</p>
                <p className="mt-3 text-sm leading-6 text-slate-700">{plan.nextBestAction || "Open the first high-priority task and start execution."}</p>
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-semibold text-slate-950">Tasks</h2>
            <p className="mt-2 text-sm text-slate-500">
              This planner explains both what to do and how to do it so the goal feels achievable, not vague.
            </p>
          </div>

          <TaskList planId={plan._id} initialTasks={plan.tasks} onTaskUpdated={handlePlanChanged} />
        </section>

        <aside className="space-y-5">
          <ReplanForm planId={plan._id} onReplanned={(nextPlan) => setPlan(nextPlan)} />

          <div className="glass-card rounded-[28px] border border-white/60 p-5 shadow-[0_16px_50px_rgba(111,63,245,0.10)]">
            <h2 className="text-xl font-semibold text-slate-950">Planner memory</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              MongoDB stores your plan, updates, and task history so the app behaves like it remembers your workflow over time.
            </p>
            <div className="mt-4 space-y-3">
              {(plan.memories?.length ? plan.memories : []).slice(0, 6).map((memory, index) => (
                <div key={`${memory.timestamp}-${index}`} className="rounded-2xl border border-violet-100 bg-white/90 p-3">
                  <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
                    <span className="rounded-full bg-violet-100 px-2.5 py-1 font-semibold uppercase tracking-[0.16em] text-violet-700">
                      {memory.type}
                    </span>
                    <span>{new Date(memory.timestamp).toLocaleString()}</span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-700">{memory.note}</p>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
