import { DomainStats } from "./placement-lookup";

export function buildSummarizePrompt(text: string): string {
  return `You are a concise study assistant. Summarize the following notes clearly and helpfully.

Notes:
${text.slice(0, 3000)}

Respond in this exact format:
SUMMARY: <2-4 sentence paragraph summarizing the key ideas>
KEY POINTS:
1. <point 1>
2. <point 2>
3. <point 3>
4. <point 4>
5. <point 5>

Keep it educational and easy to understand.`.trim();
}

export function buildAskPrompt(question: string, context: string): string {
  return `You are a helpful study assistant. Answer the student's question strictly based on the provided notes.

Notes:
${context.slice(0, 2500)}

Question: ${question}

Provide a clear, direct answer based only on the notes above. If the answer is not in the notes, say so.`.trim();
}

export function buildPlacementPrompt(topic: string, stats: DomainStats): string {
  return `You are a campus placement advisor. Answer strictly based on the real data provided.

Topic: ${topic}
Domain: ${stats.domain} (Engineering / CS / Tech)

Real campus recruitment dataset statistics:
- Overall placement rate for ${stats.domain}: ${stats.rate}%
- Average UG degree percentage of placed students: ${stats.avgDegreeP}%
- Placement rate WITH work experience: ${stats.workexWithRate}%
- Placement rate WITHOUT work experience: ${stats.workexWithoutRate}%
- Average salary offered: ₹${parseInt(stats.avgSalary).toLocaleString("en-IN")}

In exactly 5 concise, numbered lines:
1. Why is ${topic} important for campus placements?
2. What academic profile (score/experience) should a student aim for based on the data above?
3. What specific sub-topics within ${topic} matter most in technical interviews?
4. How does work experience interact with ${topic} knowledge for placement success?
5. One actionable tip a student studying ${topic} should do this week to improve placement chances.

Keep it direct, practical, and grounded in the data. No fluff.`.trim();
}

export function buildFlashcardPrompt(summary: string): string {
  return `You are a study aid generator. Based on the following summary, generate exactly 5 flashcard question-answer pairs.

Summary:
${summary.slice(0, 800)}

Return ONLY a valid JSON array in this exact format, nothing else:
[
  {"question": "...", "answer": "..."},
  {"question": "...", "answer": "..."},
  {"question": "...", "answer": "..."},
  {"question": "...", "answer": "..."},
  {"question": "...", "answer": "..."}
]

Make questions clear and concise. Make answers 1-2 sentences. Cover different aspects of the summary.`.trim();
}
