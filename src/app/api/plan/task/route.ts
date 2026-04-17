import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { PatchTaskInputSchema } from "@/lib/validation";
import { calculateCompletionRate, makeMemoryNote } from "@/lib/helpers";
import { Plan } from "@/models/Plan";

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const parsed = PatchTaskInputSchema.parse(body);

    await dbConnect();
    const plan = await Plan.findById(parsed.planId);

    if (!plan) {
      return NextResponse.json({ error: "Plan not found." }, { status: 404 });
    }

    const task = plan.tasks.find((item: any) => item.id === parsed.taskId);
    if (!task) {
      return NextResponse.json({ error: "Task not found." }, { status: 404 });
    }

    task.status = parsed.status;
    plan.stats.completionRate = calculateCompletionRate(plan.tasks);
    plan.nextBestAction = parsed.status === "done"
      ? "Review the next highest-priority unfinished task."
      : plan.nextBestAction;
    plan.memories = [
      makeMemoryNote(`Task "${task.title}" moved to ${parsed.status}.`, "task_update"),
      ...(plan.memories || []),
    ].slice(0, 20);

    await plan.save();

    return NextResponse.json({ plan });
  } catch (error) {
    console.error("Patch task error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update task." },
      { status: 500 }
    );
  }
}
