import axios from "axios";

const HF_API_URL = "https://api-inference.huggingface.co/models";
const HF_KEY = process.env.HUGGINGFACE_API_KEY!;

export async function hfSummarize(text: string): Promise<string> {
  const models = [
    "sshleifer/distilbart-cnn-12-6",
    "facebook/bart-large-cnn",
  ];

  for (const model of models) {
    try {
      const response = await axios.post(
        `${HF_API_URL}/${model}`,
        {
          inputs: text.slice(0, 1024),
          parameters: { max_length: 200, min_length: 50 },
        },
        {
          headers: { Authorization: `Bearer ${HF_KEY}` },
          timeout: 30000,
        }
      );
      if (response.data?.[0]?.summary_text) {
        return response.data[0].summary_text;
      }
    } catch {
      // try fallback
    }
  }
  throw new Error("Summarization failed on all models.");
}

export async function hfQA(
  question: string,
  context: string
): Promise<{ answer: string; score: number }> {
  const model = "distilbert/distilbert-base-cased-distilled-squad";
  const response = await axios.post(
    `${HF_API_URL}/${model}`,
    { inputs: { question, context: context.slice(0, 2000) } },
    {
      headers: { Authorization: `Bearer ${HF_KEY}` },
      timeout: 30000,
    }
  );
  return {
    answer: response.data.answer ?? "Could not find an answer.",
    score: response.data.score ?? 0,
  };
}
