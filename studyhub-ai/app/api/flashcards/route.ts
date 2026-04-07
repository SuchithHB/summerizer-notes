import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { buildFlashcardPrompt } from "@/lib/prompts";

const client = new OpenAI({
  apiKey: process.env.FREE_LLM_API_KEY,
  baseURL: process.env.FREE_LLM_BASE_URL,
});

export async function POST(req: NextRequest) {
  try {
    const { summary } = await req.json();

    if (!summary || summary.trim().length < 20) {
      return NextResponse.json(
        { error: "Please summarize your notes first." },
        { status: 400 }
      );
    }

    const prompt = buildFlashcardPrompt(summary);

    const completion = await client.chat.completions.create({
      model: process.env.FREE_LLM_MODEL ?? "llama-3.1-8b-instant",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 600,
      temperature: 0.7,
    });

    const raw = completion.choices[0]?.message?.content ?? "[]";

    // Extract JSON from the response
    const jsonMatch = raw.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error("Could not parse flashcards from LLM response.");
    }

    const cards = JSON.parse(jsonMatch[0]) as { question: string; answer: string }[];
    return NextResponse.json({ cards: cards.slice(0, 5) });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Flashcard generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
