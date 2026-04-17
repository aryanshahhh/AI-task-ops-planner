type Props = {
  completionRate: number;
  replansCount: number;
  tasksCompleted: number;
  totalTasks: number;
};

export function AnalyticsPanel({ completionRate, replansCount, tasksCompleted, totalTasks }: Props) {
  const cards = [
    {
      label: "Completion rate",
      value: `${completionRate}%`,
      tone: "from-violet-500/15 to-fuchsia-500/10 border-violet-100 text-violet-700",
    },
    {
      label: "Replans",
      value: `${replansCount}`,
      tone: "from-amber-500/15 to-orange-500/10 border-amber-100 text-amber-700",
    },
    {
      label: "Tasks done",
      value: `${tasksCompleted}/${totalTasks}`,
      tone: "from-emerald-500/15 to-green-500/10 border-emerald-100 text-emerald-700",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`glass-card rounded-[26px] border bg-gradient-to-br p-5 shadow-[0_12px_40px_rgba(111,63,245,0.08)] ${card.tone}`}
        >
          <p className="text-sm font-medium text-slate-500">{card.label}</p>
          <p className="mt-3 text-3xl font-semibold text-slate-950">{card.value}</p>
        </div>
      ))}
    </div>
  );
}
