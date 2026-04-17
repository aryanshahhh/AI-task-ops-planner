"use client";

import { useEffect, useState } from "react";
import { TaskStatus } from "@/types/plan";

type Task = {
  id: string;
  title: string;
  description: string;
  priority: "P0" | "P1" | "P2";
  status: TaskStatus;
  estimatedMinutes: number;
  dueDate?: string | null;
  dependsOn?: string[];
  howTo?: string[];
  successCriteria?: string;
};

type TaskListProps = {
  planId: string;
  initialTasks: Task[];
  onTaskUpdated?: (nextPlan?: any) => void;
};

const statusOrder: TaskStatus[] = ["todo", "doing", "done"];

function nextStatus(status: TaskStatus): TaskStatus {
  const index = statusOrder.indexOf(status);
  return statusOrder[(index + 1) % statusOrder.length];
}

function priorityClasses(priority: string) {
  if (priority === "P0") return "bg-rose-100 text-rose-700 border-rose-200";
  if (priority === "P1") return "bg-amber-100 text-amber-700 border-amber-200";
  return "bg-slate-100 text-slate-700 border-slate-200";
}

function statusClasses(status: TaskStatus) {
  if (status === "done") return "bg-emerald-100 text-emerald-700 border-emerald-200";
  if (status === "doing") return "bg-violet-100 text-violet-700 border-violet-200";
  return "bg-slate-100 text-slate-700 border-slate-200";
}

function buttonText(status: TaskStatus) {
  if (status === "todo") return "Start";
  if (status === "doing") return "Complete";
  return "Reset";
}

export function TaskList({ planId, initialTasks, onTaskUpdated }: TaskListProps) {
  const [tasks, setTasks] = useState(initialTasks);
  const [loadingTaskId, setLoadingTaskId] = useState<string | null>(null);
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(initialTasks[0]?.id ?? null);

  useEffect(() => {
    setTasks(initialTasks);
  }, [initialTasks]);

  async function handleStatusChange(taskId: string, currentStatus: TaskStatus) {
    const updatedStatus = nextStatus(currentStatus);
    setLoadingTaskId(taskId);

    try {
      const res = await fetch("/api/plan/task", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId, taskId, status: updatedStatus }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update task");

      setTasks(data.plan.tasks);
      onTaskUpdated?.(data.plan);
    } catch (error) {
      console.error(error);
      alert(error instanceof Error ? error.message : "Task update failed");
    } finally {
      setLoadingTaskId(null);
    }
  }

  return (
    <div className="space-y-4">
      {tasks.map((task, index) => {
        const isExpanded = expandedTaskId === task.id;
        const isDone = task.status === "done";

        return (
          <div
            key={task.id}
            className={`glass-card overflow-hidden rounded-[28px] border border-white/60 p-5 shadow-[0_12px_40px_rgba(111,63,245,0.08)] ${
              isDone ? "opacity-90" : ""
            }`}
          >
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-violet-100 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-violet-700">
                    Step {index + 1}
                  </span>
                  <span className={`rounded-full border px-2.5 py-1 text-xs font-medium ${priorityClasses(task.priority)}`}>
                    {task.priority}
                  </span>
                  <span className={`rounded-full border px-2.5 py-1 text-xs font-medium ${statusClasses(task.status)}`}>
                    {task.status}
                  </span>
                </div>

                <div>
                  <h3 className={`text-lg font-semibold text-slate-950 ${isDone ? "line-through decoration-2" : ""}`}>{task.title}</h3>
                  <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">{task.description}</p>
                </div>

                <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                  <span>Est: {task.estimatedMinutes} min</span>
                  <span>Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "Flexible"}</span>
                  <span>Depends on: {task.dependsOn?.length ? task.dependsOn.join(", ") : "None"}</span>
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
                <button
                  onClick={() => handleStatusChange(task.id, task.status)}
                  disabled={loadingTaskId === task.id}
                  className="rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-3 text-sm font-semibold text-white shadow-[0_12px_24px_rgba(111,63,245,0.26)] disabled:opacity-50"
                >
                  {loadingTaskId === task.id ? "Updating..." : buttonText(task.status)}
                </button>
                <button
                  type="button"
                  onClick={() => setExpandedTaskId(isExpanded ? null : task.id)}
                  className="rounded-2xl border border-violet-200 bg-white/90 px-4 py-3 text-sm font-semibold text-violet-700"
                >
                  {isExpanded ? "Hide how" : "How to do it"}
                </button>
              </div>
            </div>

            {isExpanded ? (
              <div className="mt-5 grid gap-4 border-t border-violet-100 pt-5 lg:grid-cols-[1fr_0.9fr]">
                <div>
                  <p className="text-sm font-semibold text-slate-900">How to achieve this task</p>
                  <ol className="mt-3 space-y-2 text-sm leading-6 text-slate-600">
                    {(task.howTo?.length ? task.howTo : ["Create a focused block.", "Execute the core work.", "Mark progress in the planner."]).map((step, stepIndex) => (
                      <li key={stepIndex} className="flex gap-3">
                        <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-100 text-xs font-semibold text-violet-700">
                          {stepIndex + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
                <div className="rounded-2xl border border-violet-100 bg-violet-50/70 p-4">
                  <p className="text-sm font-semibold text-slate-900">Success criteria</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{task.successCriteria || "Complete this task to unlock the next step."}</p>
                </div>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
