import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { generatePlanFromGoal } from "@/lib/grok";
import { CreatePlanInputSchema } from "@/lib/validation";
import { calculateCompletionRate, makeMemoryNote } from "@/lib/helpers";
import { Plan } from "@/models/Plan";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = CreatePlanInputSchema.parse(body);

    await dbConnect();
    const aiPlan = await generatePlanFromGoal(parsed.goal, parsed.title);

    const created = await Plan.create({
      title: aiPlan.title,
      goal: parsed.goal,
      outcome: aiPlan.outcome,
      strategy: aiPlan.strategy,
      nextBestAction: aiPlan.nextBestAction,
      tasks: aiPlan.tasks,
      memories: [makeMemoryNote(`Generated plan for goal: ${parsed.goal}`, "generated")],
      stats: {
        replansCount: 0,
        completionRate: calculateCompletionRate(aiPlan.tasks),
      },
    });

    return NextResponse.json({ plan: created }, { status: 201 });
  } catch (error) {
    console.error("Generate plan error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to generate plan." },
      { status: 500 }
    );
  }
}
