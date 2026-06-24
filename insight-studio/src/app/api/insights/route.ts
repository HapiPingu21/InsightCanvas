import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const { metrics, context } = await request.json();
  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({
      mode: "demo",
      insight: `Your dataset contains ${metrics?.periods ?? "several"} periods. Add OPENAI_API_KEY in Vercel to enable a model-generated executive narrative.`,
      context,
    });
  }
  // Kept intentionally provider-agnostic for now: add the OpenAI SDK call here once a project key is configured.
  return NextResponse.json({ mode: "configured", insight: "AI provider is configured. Connect your preferred model in this route." });
}
