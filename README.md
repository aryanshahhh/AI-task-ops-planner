# AI Task & Ops Planner

AI Task & Ops Planner is a full-stack Next.js application that turns messy goals into structured, adaptive plans. It uses Groq for reasoning and MongoDB Atlas for long-term storage so plans can be generated, tracked, and replanned without losing context.

## What it does
- Generate a multi-step execution plan from a single goal
- Explain both what to do and how to do it
- Save plans, updates, and memory notes in MongoDB Atlas
- Track task progress across todo, doing, and done states
- Replan intelligently when time, deadlines, or priorities change
- Preserve completed work during replans
- Export any plan as JSON
- Start quickly with built-in templates

## Stack
- Next.js App Router + TypeScript
- Tailwind CSS
- MongoDB Atlas + Mongoose
- Groq API
- Zod validation

## Environment variables
Create a `.env.local` file using `.env.example`:

```env
MONGODB_URI=your_mongodb_atlas_connection_string
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=llama-3.3-70b-versatile
```

## Run locally
```bash
npm install
npm run dev
```

Open `http://localhost:3000`

## Main routes
- `/` Home page
- `/plan/[id]` Plan detail page
- `GET /api/plan`
- `POST /api/plan/generate`
- `POST /api/plan/replan`
- `PATCH /api/plan/task`

## Notes
- Groq responses are validated and repaired before saving.
- MongoDB stores plan history as memory notes for trust and continuity.
- The planner is designed to feel practical, trustworthy, and execution-first.
