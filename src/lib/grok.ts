import Groq from "groq-sdk";
import { AIPlanSchema } from "@/lib/validation";
import { sanitizeTasks } from "@/lib/helpers";

const client = new Groq({ apiKey: process.env.GROQ_API_KEY });
console.log("GROQ KEY:", process.env.GROQ_API_KEY?.slice(0, 10));
function extractJson(text: string) {
  const fenced = text.match(/```json\s*([\s\S]*?)```/i);
  const raw = fenced?.[1] || text;
  const firstBrace = raw.indexOf("{");
  const lastBrace = raw.lastIndexOf("}");
  if (firstBrace === -1 || lastBrace === -1) {
    throw new Error("AI did not return JSON.");
  }

  let jsonString = raw.slice(firstBrace, lastBrace + 1);
  jsonString = jsonString
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/,\s*([}\]])/g, "$1")
    .replace(/([{,]\s*)([A-Za-z0-9_]+)\s*:/g, '$1"$2":');

  try {
    return JSON.parse(jsonString);
  } catch {
    console.error("BROKEN_JSON_FROM_GROQ", jsonString);
    throw new Error("AI returned invalid JSON. Try re-running once.");
  }
}

async function callGroq(prompt: string) {
  const response = await client.chat.completions.create({
    model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
    temperature: 0.3,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content:
          "You are a trustworthy planning agent. Return strict JSON only. Make tasks actionable, realistic, and concise. Every task must explain how to do it.",
      },
      { role: "user", content: prompt },
    ],
    max_tokens: 1800,
  });

  const text = response.choices[0]?.message?.content || "";
  const parsed = extractJson(text);
  const validated = AIPlanSchema.parse(parsed);
  return {
    ...validated,
    tasks: sanitizeTasks(validated.tasks),
  };
}

export async function generatePlanFromGoal(goal: string, fallbackTitle?: string) {
  const prompt = `Create a structured execution plan for this goal.

Goal: ${goal}
${fallbackTitle ? `Preferred title: ${fallbackTitle}` : ""}

The plan must help the user understand both WHAT to do and HOW to do it.

Return strict JSON only with this exact shape:
{
  "title": "string",
  "outcome": "One sentence describing the final result",
  "strategy": ["2-6 short bullets describing the approach"],
  "nextBestAction": "The single best thing to do first",
  "tasks": [
    {
      "id": "short-kebab-id",
      "title": "string",
      "description": "what this task is",
      "priority": "P0" | "P1" | "P2",
      "status": "todo",
      "estimatedMinutes": 15-240,
      "dueDate": null,
      "dependsOn": ["task-id"],
      "howTo": ["3-5 concrete steps for how to execute this task"],
      "successCriteria": "How the user knows this task is complete"
    }
  ]
}

Rules:
- Generate 5 to 8 tasks.
- Make the tasks practical and recruiter-friendly.
- Use dependencies logically.
- Keep tasks grounded in real execution, not vague advice.
- Strategy should feel like an addictive but trustworthy assistant: clear, calm, and action-oriented.
- nextBestAction should match the first high-leverage step.
`;

  const plan = await callGroq(prompt);
  if (fallbackTitle?.trim()) {
    plan.title = fallbackTitle.trim();
  }
  return plan;
}

export async function replanFromUpdate(input: {
  title: string;
  goal: string;
  outcome?: string;
  strategy?: string[];
  nextBestAction?: string;
  update: string;
  tasks: Array<{
    id: string;
    title: string;
    description: string;
    priority: "P0" | "P1" | "P2";
    status: "todo" | "doing" | "done";
    estimatedMinutes: number;
    dueDate?: string | null;
    dependsOn?: string[];
    howTo?: string[];
    successCriteria?: string;
  }>;
}) {
  const prompt = `You are replanning an existing execution plan.

Title: ${input.title}
Goal: ${input.goal}
Outcome: ${input.outcome || ""}
Current strategy: ${JSON.stringify(input.strategy || [])}
Current nextBestAction: ${input.nextBestAction || ""}

User update:
${input.update}

Current tasks:
${JSON.stringify(input.tasks, null, 2)}

Return strict JSON only with this exact shape:
{
  "title": "string",
  "outcome": "string",
  "strategy": ["string"],
  "nextBestAction": "string",
  "tasks": [
    {
      "id": "short-kebab-id",
      "title": "string",
      "description": "string",
      "priority": "P0" | "P1" | "P2",
      "status": "todo",
      "estimatedMinutes": 15-240,
      "dueDate": null,
      "dependsOn": ["task-id"],
      "howTo": ["3-5 concrete steps"],
      "successCriteria": "string"
    }
  ]
}

Rules:
- Keep tasks with status "done" conceptually intact. Do not delete completed work.
- You may add new tasks if the user asks for something new.
- You may remove obsolete unfinished tasks if the update clearly makes them unnecessary.
- Reorder priorities and dependencies intelligently.
- The output must still explain how to execute each task.
- Generate 5 to 10 tasks total.
`;

  return callGroq(prompt);
}
