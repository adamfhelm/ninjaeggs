# NinjaEgg

An animated SVG avatar that assembles as a player answers trivia questions. No dependencies and no
image files. The same source runs on Nuxt 2 / Vue 2.7 and Nuxt 4 / Vue 3.

## Add it to a game

Copy these into the game, keeping the folders. In Nuxt 2 they sit at the project root
(`components/`, `assets/`); in Nuxt 4 they sit inside `app/`.

- `components/NinjaEgg.vue`
- `assets/ninja-egg-themes.js`

Then drive it from your answer handler:

```vue
<template>
  <NinjaEgg
    ref="egg"
    :progress="pieces"
    :streak="streak"
    :expression="answering ? 'thinking' : 'happy'"
    theme="ocean"
    @update:progress="pieces = $event"
    @assembly-complete="saveToCollection"
  />
</template>

<script>
import NinjaEgg from "~/components/NinjaEgg.vue";

export default {
  components: { NinjaEgg },
  data: () => ({ pieces: 0, streak: 0, answering: true }),
  methods: {
    onAnswer(isCorrect) {
      if (isCorrect) {
        this.pieces = Math.min(5, this.pieces + 1);
        this.streak += 1;
      } else {
        this.streak = 0; // leave `pieces` alone: earned pieces are kept
        this.$refs.egg.shake();
      }
    },
    nextEgg() {
      this.$refs.egg.reset();
    },
    saveToCollection() {
      // store the finished egg
    },
  },
};
</script>
```

## Props

| Prop | Default | Notes |
| --- | --- | --- |
| `progress` | `0` | 0 to 5. An egg that first renders with progress shows those pieces in place, with no animation or events, which suits saved games and collections. |
| `totalPieces` | `5` | Fixed at five for now |
| `size` | `320` | Width in px. Shrinks to fit its container; drops fine detail at 96 and below. |
| `theme` | `"classic"` | `classic`, `ocean`, `forest`, `shadow`, `golden` |
| `expression` | `"happy"` | `happy`, `thinking`, `determined`, `disappointed`, `surprised`, `celebrating` |
| `streak` | `0` | From 2 up, an unfinished egg glows, brighter with each answer |
| `animated` | `true` | `false` renders it still, for lists and thumbnails |
| `follow` | `true` | The drawn eyes follow the pointer, or keyboard focus. Off when `animated` is `false`, with reduced motion, or with a `faceSheet` |
| `faceSheet` | `""` | Image URL of a face sheet that replaces the drawn face; the layout is `FRAMES` in `NinjaEgg.vue` |
| `pieceDelays` | `{}` | Extra wait per piece in ms, such as `{ hood: 200 }` |

## Events

| Event | Payload | When |
| --- | --- | --- |
| `piece-assembled` | `{ index, id, progress }` | A piece has settled |
| `assembly-complete` | none | The fifth piece has settled; the celebration starts by itself |
| `animation-complete` | `{ name }`, plus `id` for `assembly` | `name` is `assembly`, `celebrate`, `shake` or `reset` |
| `update:progress` | `0` | `reset()` was called |

## Methods

Call these through a ref: `celebrate()`, `shake()`, `reset()`, `blink()`.

`shake()` also shows the disappointed face for 1.5 seconds, then returns to `expression`.

`reset()` takes the egg apart and emits `update:progress`. Handle that event as above, or use
`:progress.sync` (Vue 2) or `v-model:progress` (Vue 3). Otherwise your value stays at its old number
and the egg won't move until it changes.

## Pieces

In the order they are earned: `bottom-shell`, `body`, `face`, `hood`, `headband`. Each is an SVG group
with a stable `data-piece` attribute. Pass an `id` to fix the group ids too: `id="hero"` gives
`hero-body`, `hero-face` and so on. Keep that `id` unique on the page.

Positions, rotation, scale and default delays are in `PIECES` in `NinjaEgg.vue`.

## Add a theme

Add an entry to `ninjaEggThemes` in `assets/ninja-egg-themes.js`. Any colour you leave out falls back
to classic. Themes only hold colours, so the shape can't change.

## Reduced motion

With `prefers-reduced-motion`, or `animated` set to `false`, pieces go straight to their places and
nothing loops, shakes or flips. Expressions, glow and events still work.
