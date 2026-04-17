import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { replanFromUpdate } from "@/lib/grok";
import { ReplanInputSchema } from "@/lib/validation";
import { calculateCompletionRate, makeMemoryNote, sanitizeTasks } from "@/lib/helpers";
import { Plan } from "@/models/Plan";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = ReplanInputSchema.parse(body);

    await dbConnect();
    const existingPlan = await Plan.findById(parsed.planId);

    if (!existingPlan) {
      return NextResponse.json({ error: "Plan not found." }, { status: 404 });
    }

    const currentTasks = sanitizeTasks(
      existingPlan.tasks.map((task: any) => ({
        id: task.id,
        title: task.title,
        description: task.description,
        priority: task.priority,
        status: task.status,
        estimatedMinutes: task.estimatedMinutes,
        dueDate: task.dueDate ?? null,
        dependsOn: task.dependsOn ?? [],
        howTo: task.howTo ?? [],
        successCriteria: task.successCriteria ?? "",
      }))
    );

    const doneTaskMap = new Map(
      currentTasks.filter((task) => task.status === "done").map((task) => [task.id, task])
    );

    const replanned = await replanFromUpdate({
      title: existingPlan.title,
      goal: existingPlan.goal,
      outcome: existingPlan.outcome,
      strategy: existingPlan.strategy,
      nextBestAction: existingPlan.nextBestAction,
      update: parsed.update,
      tasks: currentTasks,
    });

    const mergedTasks = sanitizeTasks(
      replanned.tasks.map((task) => {
        const completedTask = doneTaskMap.get(task.id);
        return completedTask ? completedTask : task;
      })
    );

    for (const doneTask of Array.from(doneTaskMap.values())) {
      if (!mergedTasks.some((task) => task.id === doneTask.id)) {
        mergedTasks.unshift(doneTask);
      }
    }

    existingPlan.title = replanned.title;
    existingPlan.outcome = replanned.outcome;
    existingPlan.strategy = replanned.strategy;
    existingPlan.nextBestAction = replanned.nextBestAction;
    existingPlan.tasks = mergedTasks;
    existingPlan.stats.replansCount += 1;
    existingPlan.stats.completionRate = calculateCompletionRate(mergedTasks);
    existingPlan.memories = [
      makeMemoryNote(`Replanned after update: ${parsed.update}`, "replanned"),
      ...(existingPlan.memories || []),
    ].slice(0, 20);

    await existingPlan.save();

    return NextResponse.json({ plan: existingPlan });
  } catch (error) {
    console.error("Replan error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to replan." },
      { status: 500 }
    );
  }
}
