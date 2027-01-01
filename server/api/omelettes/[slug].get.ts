import { findOmelette } from "../../data/omelettes";

export default defineEventHandler((event) => {
  const omelette = findOmelette(getRouterParam(event, "slug") ?? "");
  if (!omelette) throw createError({ statusCode: 404, message: "There’s no recipe here." });
  return omelette;
});
