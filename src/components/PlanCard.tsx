import Link from "next/link";

function progressTone(rate: number) {
  if (rate >= 80) return "from-emerald-500 to-green-400";
  if (rate >= 40) return "from-violet-500 to-fuchsia-500";
  return "from-slate-300 to-slate-200";
}

type PlanCardProps = {
  plan: {
    _id: string;
    title: string;
    goal: string;
    updatedAt: string;
    stats?: {
      completionRate?: number;
      replansCount?: number;
    };
    tasks?: Array<unknown>;
    outcome?: string;
  };
};

export function PlanCard({ plan }: PlanCardProps) {
  const completion = plan.stats?.completionRate ?? 0;
  const taskCount = plan.tasks?.length ?? 0;

  return (
    <Link
      href={`/plan/${plan._id}`}
      className="glass-card block overflow-hidden rounded-[28px] border border-white/60 p-5 shadow-[0_16px_50px_rgba(111,63,245,0.10)] transition hover:-translate-y-1 hover:shadow-[0_20px_60px_rgba(111,63,245,0.16)]"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <span className="inline-flex rounded-full bg-violet-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-violet-700">
            Saved plan
          </span>
          <h3 className="text-xl font-semibold text-slate-950">{plan.title}</h3>
          <p className="line-clamp-2 text-sm leading-6 text-slate-600">{plan.goal}</p>
        </div>
        <div className="rounded-2xl border border-white/70 bg-white/80 px-3 py-2 text-right shadow-sm">
          <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500">Completion</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{completion}%</p>
        </div>
      </div>

      <div className="mt-5 h-2 overflow-hidden rounded-full bg-violet-100/80">
        <div className={`h-full rounded-full bg-gradient-to-r ${progressTone(completion)}`} style={{ width: `${completion}%` }} />
      </div>

      {plan.outcome ? <p className="mt-4 line-clamp-2 text-sm text-slate-500">Outcome: {plan.outcome}</p> : null}

      <div className="mt-5 flex items-center justify-between text-xs text-slate-500">
        <span>{taskCount} tasks</span>
        <span>{plan.stats?.replansCount ?? 0} replans</span>
        <span>Updated {new Date(plan.updatedAt).toLocaleDateString()}</span>
      </div>
    </Link>
  );
}
