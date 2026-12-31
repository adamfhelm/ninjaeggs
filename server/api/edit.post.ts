export default defineEventHandler(async (event) => {
  const prompt = await readPrompt(event);
  const image = await readImage(event);
  try {
    return await editImage(prompt, image);
  } catch (e: any) {
    console.error("[edit]", e);
    throw createError({ statusCode: 502, message: e?.message || String(e) });
  }
});
