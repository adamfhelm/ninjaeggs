# ninjaeggs

Learn AI techniques by building "eggs": small projects in sprints of five steps, where each step
earns a piece of a ninja. A pan is an egg that starts a project, and an omelette is 3 to 5 eggs that combine into one app. Built with Nuxt 4. The wider plan is in `docs/handoff/HANDOFF.md`.

Needs Node 22.18 or later (`nvm use` picks up `.nvmrc`).

```bash
npm install
npm run dev            # http://localhost:3000
```

## Pages

| Address | What it does |
| --- | --- |
| `/` | The next egg to hatch |
| `/eggs/[slug]` | Hatch an egg, step by step |
| `/eggs/[slug]/about` | What an egg does, and all its steps |
| `/recipes`, `/recipes/[slug]` | Browse omelettes and eggs, and follow a recipe. `/wiki` redirects here |
| `/new` | Draft an egg. Publishing isn't built yet |
| `/ninja` | Clout and rank |

## Where things are

| File | What it does |
| --- | --- |
| `server/data/eggs.ts` | The published eggs, served by `/api/eggs`. Add one here; the format is `shared/types/egg.ts` |
| `server/data/omelettes.ts` | The recipes, served by `/api/omelettes`. `npm run check` makes sure each one works in its order |
| `server/data/parts.ts` | What eggs can need and add |
| `server/data/fold.ts` | The "Fold it in" step that ends every egg except a pan |
| `server/data/samples.ts` | Made-up eggs and recipes, only shown in development |
| `shared/utils/dojo.ts` | Ranks, clout and categories |
| `app/composables/useNinja.ts` | The visitor's progress and draft, kept in `localStorage` by `app/plugins/ninja.client.ts` |
| `app/components/NinjaEgg.vue` | The animated egg; guide in `docs/ninja-egg.md` |
