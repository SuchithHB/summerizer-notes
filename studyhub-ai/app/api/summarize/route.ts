import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { buildSummarizePrompt } from "@/lib/prompts";

const client = new OpenAI({
  apiKey: process.env.FREE_LLM_API_KEY,
  baseURL: process.env.FREE_LLM_BASE_URL,
});

function parseResponse(raw: string): { summary: string; bullets: string[] } {
  const summaryMatch = raw.match(/SUMMARY:\s*(.+?)(?=KEY POINTS:|$)/s);
  const keyPointsMatch = raw.match(/KEY POINTS:\s*([\s\S]+)/);

  const summary = summaryMatch?.[1]?.trim() ?? raw.trim();

  const bullets: string[] = [];
  if (keyPointsMatch) {
    const lines = keyPointsMatch[1].split("\n");
    for (const line of lines) {
      const cleaned = line.replace(/^\d+\.\s*/, "").trim();
      if (cleaned.length > 10) bullets.push(cleaned);
    }
  }

  return { summary, bullets: bullets.slice(0, 5) };
}

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();

    if (!text || text.trim().length < 20) {
      return NextResponse.json(
        { error: "Please provide at least 20 characters of notes." },
        { status: 400 }
      );
    }

    const prompt = buildSummarizePrompt(text);

    const completion = await client.chat.completions.create({
      model: process.env.FREE_LLM_MODEL ?? "llama-3.1-8b-instant",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 700,
      temperature: 0.4,
    });

    const raw = completion.choices[0]?.message?.content ?? "";
    if (!raw.trim()) {
      throw new Error("Empty response from AI model.");
    }

    const { summary, bullets } = parseResponse(raw);
    return NextResponse.json({ summary, bullets });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Summarization failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

