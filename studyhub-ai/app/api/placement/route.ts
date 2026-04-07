import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { getDomainForTopic, getStatsForDomain } from "@/lib/placement-lookup";
import { buildPlacementPrompt } from "@/lib/prompts";

const client = new OpenAI({
  apiKey: process.env.FREE_LLM_API_KEY,
  baseURL: process.env.FREE_LLM_BASE_URL,
});

export async function POST(req: NextRequest) {
  try {
    const { topic, summary } = await req.json();

    const effectiveTopic = topic?.trim() || summary?.split(" ").slice(0, 5).join(" ") || "Computer Science";

    const domain = getDomainForTopic(effectiveTopic);
    const stats = getStatsForDomain(domain);
    const prompt = buildPlacementPrompt(effectiveTopic, stats);

    const completion = await client.chat.completions.create({
      model: process.env.FREE_LLM_MODEL ?? "llama-3.1-8b-instant",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 300,
      temperature: 0.5,
    });

    const tip = completion.choices[0]?.message?.content ?? "Could not generate placement tip.";

    return NextResponse.json({ tip, domain, stats });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Placement suggestion failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
