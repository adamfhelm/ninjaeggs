import type { H3Event } from "h3";

const MAX_IMAGE_CHARS = 28_000_000; // about 20 MB once decoded

// Reads and checks the `image` data URL in a request body.
export async function readImage(event: H3Event): Promise<string> {
  const image = (await readBody<{ image?: unknown }>(event))?.image;
  if (typeof image !== "string" || !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]/.test(image)) {
    throw createError({ statusCode: 400, statusMessage: "Add a PNG, JPEG or WebP picture." });
  }
  if (image.length > MAX_IMAGE_CHARS) throw createError({ statusCode: 413, statusMessage: "That picture is too large." });
  return image;
}
