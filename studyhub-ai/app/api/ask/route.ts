import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { buildAskPrompt } from "@/lib/prompts";

const client = new OpenAI({
  apiKey: process.env.FREE_LLM_API_KEY,
  baseURL: process.env.FREE_LLM_BASE_URL,
});

export async function POST(req: NextRequest) {
  try {
    const { question, context } = await req.json();

    if (!question || !context) {
      return NextResponse.json(
        { error: "Both question and context (notes) are required." },
        { status: 400 }
      );
    }

    const prompt = buildAskPrompt(question, context);

    const completion = await client.chat.completions.create({
      model: process.env.FREE_LLM_MODEL ?? "llama-3.1-8b-instant",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 300,
      temperature: 0.3,
    });

    const answer = completion.choices[0]?.message?.content ?? "Could not find an answer.";

    return NextResponse.json({ answer, score: 1.0 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "QA failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

