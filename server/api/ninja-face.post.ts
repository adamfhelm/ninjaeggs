export default defineEventHandler(async (event) => {
  const photo = await readImage(event);
  try {
    return await drawNinjaFace(photo);
  } catch (e: any) {
    console.error("[ninja-face]", e);
    throw createError({ statusCode: 502, message: e?.message || String(e) });
  }
});
