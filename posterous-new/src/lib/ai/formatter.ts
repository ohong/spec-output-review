import Anthropic from "@anthropic-ai/sdk";
import type { AIFormatResult } from "@/types";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const SYSTEM_PROMPT = `You are a content formatter for a cross-platform publishing tool. Given a blog post, you must return a JSON object with the following fields:

1. "twitterThread": An array of strings, each ≤280 characters. Split at sentence boundaries. The first tweet should include the post title. Do NOT include numbering (1/N) — the publisher adds that.

2. "linkedinPost": A single string, max 1,300 characters. Use a professional but personal tone. Append 3-5 relevant hashtags.

3. "seoDescription": A meta description for SEO, max 150 characters.

4. "suggestedTitle": Only include this field if the original title is blank or generic. Otherwise omit it.

Return ONLY valid JSON, no markdown fences, no extra text.`;

export async function formatContent(
  title: string,
  content: string
): Promise<AIFormatResult> {
  const userPrompt = `Title: ${title || "(no title provided)"}

Content:
${content}`;

  const response = await client.messages.create({
    model: "claude-sonnet-4-5-20250514",
    max_tokens: 2000,
    temperature: 0.7,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: userPrompt,
      },
    ],
  });

  const text =
    response.content[0].type === "text" ? response.content[0].text : "";

  const result: AIFormatResult = JSON.parse(text);

  return result;
}
