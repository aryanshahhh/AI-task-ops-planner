import { z } from "zod";

export const TaskSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  priority: z.enum(["P0", "P1", "P2"]),
  status: z.enum(["todo", "doing", "done"]).default("todo"),
  estimatedMinutes: z.number().int().min(5).max(600),
  dueDate: z.string().nullable().optional(),
  dependsOn: z.array(z.string()).default([]),
  howTo: z.array(z.string()).min(1).max(6).default([]),
  successCriteria: z.string().min(1).default("Complete the task to move the plan forward."),
});

export const AIPlanSchema = z.object({
  title: z.string().min(1),
  outcome: z.string().min(1),
  strategy: z.array(z.string()).min(2).max(6),
  nextBestAction: z.string().min(1),
  tasks: z.array(TaskSchema).min(3).max(12),
});

export const CreatePlanInputSchema = z.object({
  goal: z.string().min(3).max(500),
  title: z.string().min(1).max(80).optional(),
});

export const ReplanInputSchema = z.object({
  planId: z.string().min(1),
  update: z.string().min(2).max(500),
});

export const PatchTaskInputSchema = z.object({
  planId: z.string().min(1),
  taskId: z.string().min(1),
  status: z.enum(["todo", "doing", "done"]),
});
