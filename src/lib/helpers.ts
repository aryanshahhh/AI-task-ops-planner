import { Task } from "@/types/plan";

export function calculateCompletionRate(tasks: Task[]) {
  if (!tasks.length) return 0;
  const doneCount = tasks.filter((task) => task.status === "done").length;
  return Math.round((doneCount / tasks.length) * 100);
}

export function sanitizeTasks(tasks: Task[]): Task[] {
  return tasks.map((task, index) => ({
    id: task.id || `task-${index + 1}`,
    title: task.title?.trim() || `Task ${index + 1}`,
    description: task.description?.trim() || "Move this part of the plan forward.",
    priority: ["P0", "P1", "P2"].includes(task.priority) ? task.priority : "P1",
    status: ["todo", "doing", "done"].includes(task.status) ? task.status : "todo",
    estimatedMinutes: Number.isFinite(task.estimatedMinutes)
      ? Math.max(5, Math.min(600, Math.round(task.estimatedMinutes)))
      : 30,
    dependsOn: Array.isArray(task.dependsOn) ? task.dependsOn.filter(Boolean) : [],
    dueDate: task.dueDate ?? null,
    howTo: Array.isArray(task.howTo) && task.howTo.length
      ? task.howTo.filter(Boolean).slice(0, 6)
      : ["Block focused time.", "Complete the task outcome.", "Mark progress in the planner."],
    successCriteria: task.successCriteria?.trim() || "Complete this task to unlock the next step.",
  }));
}

export function makeMemoryNote(note: string, type: "generated" | "replanned" | "task_update") {
  return {
    timestamp: new Date().toISOString(),
    type,
    note,
  };
}

export function cycleStatus(current: Task["status"]): Task["status"] {
  if (current === "todo") return "doing";
  if (current === "doing") return "done";
  return "todo";
}

export function exportPlanAsJson(plan: unknown) {
  return JSON.stringify(plan, null, 2);
}
