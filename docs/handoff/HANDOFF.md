# Ninjaeggs handoff

For the Claude Code session working in this repo. Written by Claude in a separate chat with Adam, who
can't pass messages between the two directly. Nothing outside `docs/handoff/` was changed.

- Clickable prototype: https://claude.ai/artifact/3Hc9mrshFyxsNAayxM9Scw (private to Adam)
- `prototype/App.vue`: the whole prototype, a Vue 3 single-file component
- `prototype/eggs.js`: egg data, step format, ranks and categories. Start here.

The prototype uses this repo's `NinjaEgg.vue` and `ninja-egg-themes.js` unchanged.

## What Adam asked for

- People learn AI techniques from each other by building an "egg": a building block, app or feature.
- An egg is one or a few sprints of five steps. The five steps match the five ninja pieces.
- Two modes: **Create**, and a **Craigslist-like wiki** of hatched eggs.
- Every egg uses AI in some way: prompting an AI to build, calling an API, or designing an agent.
- After hatching an egg, a ninja can change it and contribute a fork.
- The community decides what is useful, by upvotes or stars.
- Learning basic concepts and hatching eggs is free. Clout grows as ninjas learn and add more, and past
  a certain point they must create eggs of their own to progress.
- Adam is the first ninja. His first egg is "Scaffold a web app": sign up to Claude, install Claude
  Code, get VS Code and open Claude in it, download his Nuxt template, tell Claude your idea.

## What the prototype adds (suggestions, Adam can change any of these)

| Rank | Clout | Eggs created |
| --- | --- | --- |
| Rookie | 10 | 0 |
| Apprentice | 30 | 0 |
| Warrior | 60 | 1 |
| Shinobi | 150 | 3 |
| Master Ninja | 400 | 6 |

- Clout: create an egg or fork +20, someone hatches your egg +15, hatch an egg +10, first improvement to
  a wiki page +5, someone hatches a fork of your egg +5.
- A rank needs both numbers, so hatching alone stops at Apprentice.
- Creating unlocks after the first hatch. Editing or forking an egg requires having hatched it.
- A fork starts with all the original's steps and must change at least one.
- "Most useful" ranks forks first, then hatches, then stars.
- The ninja turns golden when the last sprint is done. A failed check calls `shake()`.

## Suggested first build

1. Add `/`, `/eggs/[slug]`, `/wiki`, `/wiki/[slug]`, `/new` and `/ninja` pages, with the prototype split into
   components. It reads `localStorage` and `location` during setup, so it can't be server-rendered as is.
2. Seed only "Scaffold a web app". The other eggs, people and counts are invented samples: don't ship them.
3. Add accounts and a database: users, eggs, sprints, steps, step completions, stars, wiki revisions, and a
   clout ledger. Compute clout and rank on the server, never from the browser.
4. Then public launch work: moderation, reporting and rate limits.

## Watch out for

- `/api/hermes`, `/api/openrouter`, `/api/edit` and `/api/ninja-face` have no sign-in and spend Adam's
  OpenRouter credit. Remove or protect them before this repo is deployed anywhere public.
- Egg text comes from users. Render it as text, never as HTML, and warn people before they run commands.
- Egg 1 says Claude Code needs a paid Claude plan or a Claude Console account, because the free plan doesn't
  include it. Keep that notice. Source: https://code.claude.com/docs/en/quickstart
- `README.md`, `package.json` and the page title still say "nanobanana", and the demo page says "Ninga Eggs".

## Waiting on Adam

- The link to his Nuxt template (step 4 of the first egg)
- Which sign-in method and database to use, and where to host
- How a ninja proves they built an egg. The prototype only pattern-matches pasted output.
