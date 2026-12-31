export default defineEventHandler(async (event) => {
  const prompt = await readPrompt(event);
  try {
    return await runHermes(prompt);
  } catch (e: any) {
    console.error("[hermes]", e);
    throw createError({ statusCode: 502, message: e?.message || String(e) });
  }
});
