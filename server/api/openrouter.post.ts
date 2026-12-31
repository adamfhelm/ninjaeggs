export default defineEventHandler(async (event) => {
  const prompt = await readPrompt(event);
  try {
    return await callOpenRouter({ user: prompt });
  } catch (e: any) {
    console.error("[openrouter]", e);
    throw createError({ statusCode: 502, message: e?.message || String(e) });
  }
});
