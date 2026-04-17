import mongoose, { model, models, Schema } from "mongoose";

const MemorySchema = new Schema(
  {
    timestamp: { type: String, required: true },
    type: { type: String, enum: ["generated", "replanned", "task_update"], required: true },
    note: { type: String, required: true },
  },
  { _id: false }
);

const TaskSchema = new Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    priority: { type: String, enum: ["P0", "P1", "P2"], required: true },
    status: { type: String, enum: ["todo", "doing", "done"], required: true, default: "todo" },
    estimatedMinutes: { type: Number, required: true },
    dueDate: { type: String, default: null },
    dependsOn: { type: [String], default: [] },
    howTo: { type: [String], default: [] },
    successCriteria: { type: String, default: "Complete this task to unlock the next step." },
  },
  { _id: false }
);

const PlanSchema = new Schema(
  {
    title: { type: String, required: true },
    goal: { type: String, required: true },
    outcome: { type: String, default: "" },
    strategy: { type: [String], default: [] },
    nextBestAction: { type: String, default: "" },
    stats: {
      replansCount: { type: Number, default: 0 },
      completionRate: { type: Number, default: 0 },
    },
    tasks: { type: [TaskSchema], default: [] },
    memories: { type: [MemorySchema], default: [] },
  },
  { timestamps: true }
);

export type PlanDocument = mongoose.InferSchemaType<typeof PlanSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Plan = models.Plan || model("Plan", PlanSchema);
