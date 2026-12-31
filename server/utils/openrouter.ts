// Direct calls to OpenRouter.
//   callOpenRouter({ user })                  -> plain text
//   callOpenRouterJson<T>({ user, schema })   -> data matching a JSON schema
//   editImage(prompt, image or images)        -> a new image, as a data URL
import type { Usage } from "./usage";

const API = "https://openrouter.ai/api/v1";

export interface OpenRouterOptions {
  user: string;
  system?: string;
  model?: string; // defaults to OPENROUTER_MODEL
  temperature?: number;
  maxTokens?: number;
}

export function callOpenRouter(opts: OpenRouterOptions): Promise<{ text: string; usage: Usage }> {
  return request(opts);
}

// `require_parameters` sends the request only to providers that honor the schema.
export async function callOpenRouterJson<T>(opts: OpenRouterOptions & { name: string; schema: object }): Promise<{ data: T; usage: Usage }> {
  const { text, usage } = await request({ temperature: 0, ...opts }, {
    response_format: { type: "json_schema", json_schema: { name: opts.name, strict: true, schema: opts.schema } },
    provider: { require_parameters: true },
  });
  try {
    return { data: JSON.parse(text), usage };
  } catch {
    throw new Error("OpenRouter's answer wasn't valid JSON.");
  }
}

// `images` is one data URL, or several the prompt can refer to in order. Uses the Images API, which returns the picture as base64.
export async function editImage(prompt: string, images: string | string[]): Promise<{ image: string; usage: Usage }> {
  const model = useRuntimeConfig().imageModel;
  const body = await post("/images", {
    model,
    prompt,
    input_references: [images].flat().map((url) => ({ type: "image_url", image_url: { url } })),
  });
  const out = body.data?.[0];
  if (!out?.b64_json) throw new Error("The model didn't return an image. Try rewording the prompt.");
  return { image: `data:${out.media_type || "image/png"};base64,${out.b64_json}`, usage: toUsage(body, model) };
}

async function request(opts: OpenRouterOptions, extra: object = {}): Promise<{ text: string; usage: Usage }> {
  const model = opts.model || useRuntimeConfig().openrouterModel;
  const body = await post("/chat/completions", {
    model,
    temperature: opts.temperature,
    max_tokens: opts.maxTokens ?? 16000,
    messages: [
      ...(opts.system ? [{ role: "system", content: opts.system }] : []),
      { role: "user", content: opts.user },
    ],
    usage: { include: true }, // makes the reply carry the cost
    ...extra,
  });
  const choice = body.choices?.[0];
  if (!choice?.message?.content) throw new Error("OpenRouter returned no answer.");
  if (choice.finish_reason === "length") throw new Error("OpenRouter's answer was cut off.");
  return { text: choice.message.content, usage: toUsage(body, model) };
}

async function post(path: string, payload: object): Promise<any> {
  const { openrouterApiKey } = useRuntimeConfig();
  if (!openrouterApiKey) throw new Error("OPENROUTER_API_KEY isn't set (add it to .env).");
  const res = await fetch(API + path, {
    method: "POST",
    headers: { Authorization: `Bearer ${openrouterApiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(240_000),
  });
  const body: any = await res.json().catch(() => null);
  if (res.status === 402) throw new Error("The OpenRouter account is out of credit. Add more at openrouter.ai/settings/credits.");
  if (!res.ok || !body || body.error) {
    throw new Error(`OpenRouter error ${res.status}: ${body?.error?.message || res.statusText}`);
  }
  return body;
}

function toUsage(body: any, model: string): Usage {
  const u = body.usage || {};
  return { model: body.model || model, inputTokens: u.prompt_tokens, outputTokens: u.completion_tokens, cost: typeof u.cost === "number" ? u.cost : null };
}
