import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI !;

if (!MONGODB_URI) {
  throw new Error("Missing MONGODB_URI in environment variables.");
}

declare global {
  var mongooseCache:
    | {
        conn: typeof mongoose | null;
        promise: Promise<typeof mongoose> | null;
      }
    | undefined;
}

const cached = global.mongooseCache ?? { conn: null, promise: null };
global.mongooseCache = cached;

export async function dbConnect() {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, {
      dbName: "ai_task_ops_planner",
    });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
