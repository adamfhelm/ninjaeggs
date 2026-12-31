import { findEgg } from "../../data/eggs";

export default defineEventHandler((event) => {
  const egg = findEgg(getRouterParam(event, "slug") ?? "");
  if (!egg) throw createError({ statusCode: 404, message: "There’s no egg here." });
  return egg;
});
