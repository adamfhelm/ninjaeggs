# ninjaeggs

Learn AI techniques by building "eggs": small projects in sprints of five steps, where each step
earns a piece of a ninja. Built with Nuxt 4. The wider plan is in `docs/handoff/HANDOFF.md`.

Needs Node 20.19 or later (`nvm use` picks up `.nvmrc`).

```bash
npm install
npm run dev            # http://localhost:3000
```

## Pages

| Address | What it does |
| --- | --- |
| `/` | The next egg to hatch |
| `/eggs/[slug]` | Hatch an egg, step by step |
| `/wiki`, `/wiki/[slug]` | Browse and read eggs |
| `/new` | Draft an egg. Publishing isn't built yet |
| `/ninja` | Clout and rank |

## Where things are

| File | What it does |
| --- | --- |
| `server/data/eggs.ts` | The published eggs, served by `/api/eggs`. Add one here; the format is `shared/types/egg.ts` |
| `shared/utils/dojo.ts` | Ranks, clout and categories |
| `app/composables/useNinja.ts` | The visitor's progress and draft, kept in `localStorage` by `app/plugins/ninja.client.ts` |
| `app/components/NinjaEgg.vue` | The animated egg; guide in `docs/ninja-egg.md` |
