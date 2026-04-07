import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.FREE_LLM_API_KEY,
  baseURL: process.env.FREE_LLM_BASE_URL,
});

export async function POST(req: NextRequest) {
  try {
    const { context } = await req.json();

    if (!context || context.trim().length < 50) {
      return NextResponse.json({ questions: [] });
    }

    const prompt = `You are a study assistant. Based on the following notes, suggest exactly 3 short, insightful questions a student could ask to test their knowledge.
    
Notes:
${context.slice(0, 2000)}

Output only a valid JSON array of 3 strings (e.g. ["What is X?", "How does Y work?", "Why is Z important?"]). Nothing else.`;

    const completion = await client.chat.completions.create({
      model: process.env.FREE_LLM_MODEL ?? "llama-3.1-8b-instant",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 150,
      temperature: 0.5,
    });

    const raw = completion.choices[0]?.message?.content ?? "[]";
    const jsonMatch = raw.match(/\[[\s\S]*\]/);
    
    let questions = [];
    if (jsonMatch) {
      questions = JSON.parse(jsonMatch[0]);
    }
    
    return NextResponse.json({ questions: questions.slice(0, 3) });
  } catch (err) {
    console.error("Suggest questions error:", err);
    return NextResponse.json({ questions: [] });
  }
}
