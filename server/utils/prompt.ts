import type { H3Event } from "h3";

// Reads and checks the { prompt } body both API routes take.
export async function readPrompt(event: H3Event): Promise<string> {
  const body = await readBody<{ prompt?: unknown }>(event);
  const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";
  if (!prompt) throw createError({ statusCode: 400, statusMessage: "Enter a prompt." });
  if (prompt.length > 20_000) throw createError({ statusCode: 400, statusMessage: "That prompt is too long." });
  return prompt;
}
