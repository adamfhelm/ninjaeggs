export default defineNuxtConfig({
  compatibilityDate: "2026-12-01",
  devtools: { enabled: false },
  telemetry: false,
  css: ["~/assets/main.css"],
  app: { head: { title: "Nano Banana" } },

  // Server-only settings. Each can be set in .env by its usual name (read below)
  // or as NUXT_<KEY> at runtime.
  runtimeConfig: {
    openrouterApiKey: process.env.OPENROUTER_API_KEY || "",
    openrouterModel: process.env.OPENROUTER_MODEL || "deepseek/deepseek-v4.1-flash-1214",
    imageModel: process.env.IMAGE_MODEL || "google/gemini-3.1-flash-image", // Nano Banana 2
    hermesBin: process.env.HERMES_BIN || "hermes",
    hermesModel: process.env.HERMES_MODEL || "deepseek/deepseek-v4.1-flash-1214",
    hermesToolsets: process.env.HERMES_TOOLSETS || "web",
    // Under 5 minutes, because browsers can give up on a request that takes longer.
    hermesTimeoutMs: Number(process.env.HERMES_TIMEOUT_MS) || 240_000,
  },
});
