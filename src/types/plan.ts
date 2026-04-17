export type TaskPriority = "P0" | "P1" | "P2";
export type TaskStatus = "todo" | "doing" | "done";

export type Task = {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  estimatedMinutes: number;
  dueDate?: string | null;
  dependsOn?: string[];
  howTo?: string[];
  successCriteria?: string;
};

export type PlanStats = {
  replansCount: number;
  completionRate: number;
};

export type PlanMemory = {
  timestamp: string;
  type: "generated" | "replanned" | "task_update";
  note: string;
};

export type PlanPayload = {
  title: string;
  goal: string;
  outcome: string;
  strategy: string[];
  nextBestAction: string;
  tasks: Task[];
  stats: PlanStats;
  memories?: PlanMemory[];
};
