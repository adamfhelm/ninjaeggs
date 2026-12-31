# nanobanana

Drop in a picture, describe a change, and get a new picture back from Nano Banana 2
(`google/gemini-3.1-flash-image`) through **OpenRouter**. Built with Nuxt 4, with **Hermes Agent**
also wired in on the server.

## Setup

Needs Node 20.19 or later (`nvm use` picks up `.nvmrc`) and the Hermes Agent CLI on your PATH.

```bash
cp .env.example .env   # add OPENROUTER_API_KEY
npm install
npm run dev            # http://localhost:3000
```

## Where things are

| File | What it does |
| --- | --- |
| `server/utils/openrouter.ts` | `callOpenRouter()` for text, `callOpenRouterJson<T>()` for schema-checked JSON, `editImage()` for picture edits |
| `server/utils/hermes.ts` | `runHermes()` runs a prompt with the Hermes CLI, limited to web tools |
| `server/api/edit.post.ts` | `POST /api/edit` takes `{ prompt, image }` (image as a data URL) and returns `{ image, usage }` |
| `server/api/` | `POST /api/openrouter` and `POST /api/hermes`; both take `{ prompt }` and return `{ text, usage }` |
| `app/pages/index.vue` | The picture editor |
| `server/api/ninja-face.post.ts` | `POST /api/ninja-face` takes `{ image }` (a photo) and returns `{ image, usage }`, a face sheet for the ninja egg |
| `app/components/NinjaEgg.vue` | Animated trivia avatar; demo at `/ninja-egg-demo`, guide in `docs/ninja-egg.md` |

## Notes

- The browser shrinks pictures to at most 2048 px on the long side before sending them, which also
  removes metadata such as location. Very small ones are enlarged, because some models (such as FLUX) need at least 256 px a side. Pictures aren't saved on the server; download the ones you want.
- Hermes runs in one-shot mode, which skips its approval prompts, so keep `HERMES_TOOLSETS`
  limited to web tools. Adding `terminal` or `file` would let it run commands with nothing to stop it.
- `/api/hermes` keeps the request open until Hermes finishes. For runs longer than a few
  minutes, start Hermes in the background and poll for the result instead.
- There's no sign-in. If you put this anywhere public, add auth first, because anyone who
  can reach it can spend your OpenRouter credit.
