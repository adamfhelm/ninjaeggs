<template>
  <div class="dojo">
    <header class="dojo__head">
      <h1>Ninga Eggs</h1>
      <p>Crack the questions. Build your ninja.</p>
    </header>

    <div class="dojo__grid">
      <section class="stage" :class="{ dragging }" aria-label="Your ninja egg">
        <NinjaEgg
          id="hero-egg"
          ref="egg"
          :progress="progress"
          :size="400"
          :theme="theme"
          :expression="painting ? 'thinking' : expression"
          :face-sheet="faceSheet"
          :streak="streak"
          @update:progress="progress = $event"
        />
      </section>

      <section class="panel">
        <div class="progress">
          <div class="progress__text">
            <strong>{{ rank }}</strong>
            <span>{{ progress }} of 5 pieces</span>
          </div>
          <div
            class="progress__pips"
            role="progressbar"
            aria-label="Pieces assembled"
            aria-valuemin="0"
            aria-valuemax="5"
            :aria-valuenow="progress"
          >
            <span v-for="n in 5" :key="n" :class="{ on: n <= progress }" />
          </div>
          <p class="progress__note" aria-live="polite">{{ note }}</p>
        </div>

        <div class="answers">
          <button type="button" class="btn btn--right" :disabled="progress === 5 || playing" @click="correct">Correct answer</button>
          <button type="button" class="btn btn--wrong" :disabled="playing" @click="incorrect">Incorrect answer</button>
          <button type="button" class="btn" :disabled="playing" @click="reset">Reset</button>
          <button type="button" class="btn" @click="playing ? stop() : play()">
            {{ playing ? "Stop" : "Play assembly" }}
          </button>
        </div>

        <div class="likeness">
          <div class="likeness__row">
            <label class="btn btn--file" :class="{ off: painting }">
              <input type="file" accept="image/*" :disabled="painting" @change="pick" />
              {{ painting ? "Painting your ninja…" : faceSheet ? "Try another photo" : "Put your face on it" }}
            </label>
            <button v-if="faceSheet && !painting" type="button" class="btn" @click="faceSheet = ''">Original face</button>
          </div>
          <p v-if="photoError" class="likeness__error" role="alert">{{ photoError }}</p>
          <p v-else class="progress__note" aria-live="polite">{{ photoNote }}</p>
        </div>

        <fieldset>
          <legend>Theme</legend>
          <div class="themes">
            <label v-for="t in themes" :key="t.id" class="theme" :class="{ on: theme === t.id }">
              <input v-model="theme" type="radio" name="theme" :value="t.id" />
              <NinjaEgg :progress="5" :size="64" :theme="t.id" :face-sheet="faceSheet" :animated="false" aria-hidden="true" />
              <span>{{ t.label }}</span>
            </label>
          </div>
        </fieldset>

        <fieldset>
          <legend>Expression</legend>
          <div class="expressions">
            <label v-for="name in expressions" :key="name" class="chip" :class="{ on: expression === name }">
              <input v-model="expression" type="radio" name="expression" :value="name" />
              {{ name }}
            </label>
          </div>
        </fieldset>
      </section>
    </div>
  </div>
</template>

<script>
import NinjaEgg from "~/components/NinjaEgg.vue";
import { readPicture } from "~/utils/image";
import { ninjaEggThemes } from "~/assets/ninja-egg-themes.js";

const RANKS = ["Unhatched", "Rookie", "Apprentice", "Warrior", "Shinobi", "Master Ninja"];
const STEP = 1000; // ms between pieces while playing

export default {
  components: { NinjaEgg },

  data() {
    return {
      progress: 0,
      streak: 0,
      playing: false,
      faceSheet: "",
      painting: false,
      photoError: "",
      dragging: false,
      theme: "classic",
      expression: "happy",
      themes: Object.keys(ninjaEggThemes).map((id) => ({ id, label: ninjaEggThemes[id].label })),
      expressions: ["happy", "thinking", "determined", "disappointed", "surprised", "celebrating"],
    };
  },

  computed: {
    rank() {
      return RANKS[this.progress];
    },
    photoNote() {
      if (this.painting) return "This takes about 15 seconds.";
      if (this.faceSheet) return "That's you. Try the expressions below.";
      return "Drop a photo anywhere. It's sent to Google's Nano Banana through OpenRouter to draw your face, and isn't saved here.";
    },
    note() {
      if (this.progress === 5) return "Egg complete. Reset to build another.";
      if (this.streak > 1) return this.streak + " in a row";
      return "Each correct answer earns a piece.";
    },
  },

  // The whole window takes the drop, so a near miss doesn't open the photo instead
  mounted() {
    window.addEventListener("dragover", this.onDragOver);
    window.addEventListener("dragleave", this.onDragLeave);
    window.addEventListener("drop", this.onDrop);
  },
  beforeUnmount() {
    this.stop();
    window.removeEventListener("dragover", this.onDragOver);
    window.removeEventListener("dragleave", this.onDragLeave);
    window.removeEventListener("drop", this.onDrop);
  },

  methods: {
    async usePhoto(file) {
      if (!file || this.painting) return;
      this.painting = true;
      this.photoError = "";
      try {
        const image = await readPicture(file);
        const res = await $fetch("/api/ninja-face", { method: "POST", body: { image } });
        this.faceSheet = res.image;
        this.$refs.egg.celebrate();
      } catch (e) {
        this.photoError = (e.data && (e.data.message || e.data.statusMessage)) || e.message || "Something went wrong.";
      } finally {
        this.painting = false;
      }
    },
    pick(e) {
      this.usePhoto(e.target.files[0]);
      e.target.value = ""; // so picking the same file again still counts
    },
    onDragOver(e) {
      e.preventDefault();
      this.dragging = true;
    },
    onDragLeave(e) {
      if (!e.relatedTarget) this.dragging = false; // left the window
    },
    onDrop(e) {
      e.preventDefault();
      this.dragging = false;
      if (e.dataTransfer.files[0]) this.usePhoto(e.dataTransfer.files[0]);
      else this.photoError = "Drop a photo file from your computer.";
    },
    correct() {
      if (this.progress === 5) return;
      this.progress += 1;
      this.streak += 1;
    },
    incorrect() {
      this.streak = 0; // progress stays: earned pieces are never lost
      this.$refs.egg.shake();
    },
    reset() {
      this.streak = 0;
      this.$refs.egg.reset();
    },
    play() {
      const wait = this.progress > 0 ? STEP : 300;
      this.reset();
      this.playing = true;
      const next = () => {
        this.correct();
        if (this.progress < 5) this.timer = setTimeout(next, STEP);
        else this.playing = false;
      };
      this.timer = setTimeout(next, wait);
    },
    stop() {
      clearTimeout(this.timer);
      this.playing = false;
    },
  },
};
</script>

<style scoped>
/* Its own full-window scroller, so it looks the same whatever layout it sits in
   and confetti can't widen the page on a phone */
.dojo {
  --gold: #ffcb52;
  position: fixed;
  inset: 0;
  overflow: hidden auto;
  padding: 1.5rem max(1.5rem, calc(50% - 480px));
  color: #f5f0ff;
  font: 15px/1.5 ui-rounded, "SF Pro Rounded", "Hiragino Maru Gothic ProN", "Segoe UI", system-ui, sans-serif;
  background:
    radial-gradient(60% 50% at 30% 62%, rgba(255, 141, 92, 0.34), transparent 70%),
    linear-gradient(#1c1a3b, #3a2a5c 58%, #241c40);
}
.dojo, .dojo * { box-sizing: border-box; }
.dojo__head { margin-bottom: 1.5rem; }
.dojo h1 { margin: 0; font-size: clamp(2rem, 5vw, 3rem); font-weight: 900; line-height: 1.1; letter-spacing: -0.02em; }
.dojo__head p { margin: 0.35rem 0 0; font-size: 1.05rem; color: #cfc5ea; }

.dojo__grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1.5rem; }
.stage { display: grid; grid-template-columns: minmax(0, 1fr); place-items: center; padding: 1.5rem 0; min-width: 0; }
.panel { display: grid; gap: 1.5rem; align-content: center; min-width: 0; }
@media (min-width: 820px) {
  .dojo__grid { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 2.5rem; }
}
/* Keep the egg and the answer buttons on one phone screen */
@media (max-width: 819px) {
  .stage { padding: 0; }
  .stage > * { max-width: min(100%, 44vh); }
}

.progress__text { display: flex; justify-content: space-between; align-items: baseline; }
.progress__text strong { font-size: 1.5rem; }
.progress__text span, .progress__note { color: #cfc5ea; }
.progress__note { margin: 0.5rem 0 0; }
.progress__pips { display: grid; grid-template-columns: repeat(5, 1fr); gap: 6px; margin-top: 0.5rem; }
.progress__pips span { height: 12px; border-radius: 6px; background: rgba(255, 255, 255, 0.14); transition: background 0.3s; }
.progress__pips .on { background: var(--gold); }

.answers { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
.btn {
  min-height: 48px;
  padding: 0.6rem 0.75rem;
  font: inherit;
  font-weight: 700;
  color: #f5f0ff;
  background: rgba(255, 255, 255, 0.12);
  border: 0;
  border-radius: 14px;
  cursor: pointer;
  transition: transform 0.12s, background 0.15s;
}
.btn:hover:not(:disabled) { background: rgba(255, 255, 255, 0.2); }
.btn:active:not(:disabled) { transform: scale(0.97); }
.btn:disabled { opacity: 0.45; cursor: default; }
.btn--right { color: #2a1b05; background: var(--gold); }
.btn--right:hover:not(:disabled) { background: #ffdb85; }
.btn--wrong { background: #b8303a; }
.btn--wrong:hover:not(:disabled) { background: #cb404a; }

.stage { border-radius: 32px; transition: background 0.2s; }
.stage.dragging { background: rgba(255, 203, 82, 0.16); outline: 3px dashed var(--gold); }
.likeness__row { display: flex; flex-wrap: wrap; gap: 0.75rem; }
.likeness__error { margin: 0.5rem 0 0; color: #ffb3a8; }
.btn--file { position: relative; flex: 1; text-align: center; line-height: 1.9; }
.btn--file input { position: absolute; opacity: 0; pointer-events: none; }
.btn--file.off { opacity: 0.6; cursor: progress; }
.btn--file:focus-within { outline: 3px solid #fff; outline-offset: 2px; }

fieldset { min-width: 0; margin: 0; padding: 0; border: 0; }
legend { padding: 0; margin-bottom: 0.5rem; font-weight: 700; }
input[type="radio"] { position: absolute; opacity: 0; pointer-events: none; }
.themes { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; }
.theme {
  position: relative;
  display: grid;
  justify-items: center;
  gap: 4px;
  padding: 8px 2px;
  font-size: 0.85rem;
  border-radius: 14px;
  cursor: pointer;
}
.theme:hover { background: rgba(255, 255, 255, 0.08); }
.theme.on { background: rgba(255, 255, 255, 0.18); }
.expressions { display: flex; flex-wrap: wrap; gap: 8px; }
.chip {
  position: relative;
  padding: 0.5rem 0.9rem;
  text-transform: capitalize;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 999px;
  cursor: pointer;
}
.chip:hover { background: rgba(255, 255, 255, 0.18); }
.chip.on { color: #2a1b05; font-weight: 700; background: var(--gold); }
.btn:focus-visible, .theme:focus-within, .chip:focus-within { outline: 3px solid #fff; outline-offset: 2px; }
</style>
