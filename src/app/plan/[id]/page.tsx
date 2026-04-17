import { notFound } from "next/navigation";
import { PlanDetailClient } from "@/components/PlanDetailClient";
import { dbConnect } from "@/lib/db";
import { Plan } from "@/models/Plan";

export default async function PlanPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  await dbConnect();

  const plan = await Plan.findById(id).lean();
  if (!plan) return notFound();

  const serializedPlan = JSON.parse(JSON.stringify(plan));

  return <PlanDetailClient initialPlan={serializedPlan} />;
}