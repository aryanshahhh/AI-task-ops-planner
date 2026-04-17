import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { Plan } from "@/models/Plan";

export async function GET() {
  try {
    await dbConnect();
    const plans = await Plan.find({}).sort({ updatedAt: -1 }).lean();
    return NextResponse.json({ plans });
  } catch (error) {
    console.error("List plans error:", error);
    return NextResponse.json({ error: "Failed to fetch plans." }, { status: 500 });
  }
}
