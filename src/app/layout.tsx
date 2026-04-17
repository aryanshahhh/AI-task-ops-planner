import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Task & Ops Planner",
  description: "Turn messy goals into adaptive, actionable execution plans with Groq + MongoDB.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
