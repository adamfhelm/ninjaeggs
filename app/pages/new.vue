<script setup lang="ts">
import { ninjaEggThemes } from "~/assets/ninja-egg-themes.js";

const { saved, ready, addSprint } = useNinja();
// Golden is kept for hatched eggs
const themes = Object.entries(ninjaEggThemes as Record<string, { label: string }>)
  .filter(([id]) => id !== "golden")
  .map(([id, t]) => ({ id, label: t.label }));

const at = ref(0); // the sprint being edited
const confirming = ref("");
const draft = computed(() => saved.value.draft);
const sprint = computed(() => draft.value?.sprints[at.value]);

// Another tab can discard the draft or remove a sprint
watch([ready, draft, () => draft.value?.sprints.length], () => {
  if (ready.value && !saved.value.draft) saved.value.draft = blankDraft();
  if (at.value >= (draft.value?.sprints.length ?? 1)) at.value = 0;
}, { immediate: true });

const written = (s: DraftStep) => s.name.trim().length > 1 && s.text.trim().length > 9;
const pieces = computed(() => sprint.value?.steps.filter(written).length ?? 0);

const gaps = computed(() => {
  const d = draft.value;
  if (!d) return [];
  const list = [];
  if (!d.name.trim()) list.push("a name");
  if (!d.about.trim()) list.push("what people will build");
  if (!d.ai.trim()) list.push("what the AI does");
  if (!d.needsFirst?.trim()) list.push("what it needs");
  if (!d.adds?.trim()) list.push("what it adds");
  if (!d.minutes) list.push("how long it takes");
  if (!d.cost?.trim()) list.push("what it costs");
  d.sprints.forEach((s, i) => {
    if (!s.goal.trim()) list.push(`the goal of sprint ${i + 1}`);
    const left = s.steps.filter((x) => !written(x)).length;
    if (left) list.push(`${plural(left, "step")} in sprint ${i + 1}`);
  });
  if (!d.fold?.trim()) list.push("the folding prompt");
  return list;
});

function add() {
  addSprint();
  at.value = draft.value!.sprints.length - 1;
}
function removeSprint() {
  draft.value!.sprints.splice(at.value, 1);
  at.value = 0;
  confirming.value = "";
}
function discard() {
  saved.value.draft = null;
  confirming.value = "";
  navigateTo("/");
}

useSeoMeta({ title: "Draft an egg", description: "Teach something you’ve built with AI, in sprints of five steps." });
</script>

<template>
  <main class="author">
    <section class="night stage">
      <NinjaEgg :key="`${at}-${!!draft}`" :progress="pieces" :size="400" :theme="draft?.theme ?? 'forest'" expression="determined" />
      <ol class="pips" :aria-label="`${pieces} of ${STEPS} steps written`">
        <li v-for="(piece, i) in PIECES" :key="piece" :class="{ on: sprint && written(sprint.steps[i]!) }">{{ piece }}</li>
      </ol>
    </section>

    <section class="panel">
      <h1>Draft an egg</h1>
      <p>Each step you write adds a piece to the ninja. Your draft is saved in this browser as you type.</p>
      <p class="notice">Publishing isn’t open yet. Only you can see your draft.</p>
      <p v-if="!draft || !sprint" class="quiet">Loading your draft…</p>
      <form v-else @submit.prevent>
        <div class="field"><label for="d-name">Name</label><input id="d-name" v-model="draft.name" maxlength="50"></div>
        <div class="field"><label for="d-about">What will people build?</label><textarea id="d-about" v-model="draft.about" rows="2" maxlength="160" /></div>
        <fieldset>
          <legend>How does it use AI?</legend>
          <label v-for="c in CATEGORIES" :key="c.id" class="opt" :class="{ on: draft.category === c.id }">
            <input v-model="draft.category" type="radio" name="category" :value="c.id"><span><b>{{ c.id }}</b><br>{{ c.about }}</span>
          </label>
        </fieldset>
        <div class="field"><label for="d-ai">What does the AI do in this egg?</label><input id="d-ai" v-model="draft.ai" maxlength="140"></div>
        <div class="field"><label for="d-needs">What should people have ready?</label><input id="d-needs" v-model="draft.needs" maxlength="140" placeholder="e.g. A paid Claude plan, and a computer"></div>
        <div class="field"><label for="d-first">Needs: what must their project have first?</label><input id="d-first" v-model="draft.needsFirst" maxlength="140" placeholder="e.g. A website project, from The Pan"></div>
        <div class="field"><label for="d-adds">Adds: what will their project have afterwards?</label><input id="d-adds" v-model="draft.adds" maxlength="140" placeholder="e.g. A page where visitors can leave a message"></div>
        <div class="pair">
          <div class="field"><label for="d-level">Level</label><select id="d-level" v-model="draft.level"><option v-for="l in LEVELS" :key="l">{{ l }}</option></select></div>
          <div class="field"><label for="d-minutes">Minutes it takes</label><input id="d-minutes" v-model.number="draft.minutes" type="number" min="1" max="999"></div>
        </div>
        <div class="field"><label for="d-cost">What does it cost someone starting from nothing?</label><input id="d-cost" v-model="draft.cost" maxlength="80" placeholder="e.g. Free, or $20 for a month of Claude Pro"></div>
        <fieldset>
          <legend>Ninja colors</legend>
          <div class="skins">
            <label v-for="t in themes" :key="t.id" :class="{ on: draft.theme === t.id }">
              <input v-model="draft.theme" type="radio" name="theme" :value="t.id">
              <NinjaEgg :progress="5" :size="60" :theme="t.id" :animated="false" aria-hidden="true" />{{ t.label }}
            </label>
          </div>
        </fieldset>

        <div class="row">
          <button v-for="(_, i) in draft.sprints" :key="i" type="button" class="btn" :class="{ gold: at === i }" :aria-pressed="at === i" @click="at = i; confirming = ''">Sprint {{ i + 1 }}</button>
          <button v-if="draft.sprints.length < MAX_SPRINTS" type="button" class="link" @click="add">Add a sprint</button>
          <template v-if="draft.sprints.length > 1">
            <button v-if="confirming !== 'sprint'" type="button" class="link" @click="confirming = 'sprint'">Remove sprint {{ at + 1 }}</button>
            <button v-else type="button" class="btn danger" @click="removeSprint">Yes, remove sprint {{ at + 1 }}</button>
          </template>
        </div>
        <div class="field"><label for="d-goal">Goal of sprint {{ at + 1 }}</label><input id="d-goal" v-model="sprint.goal" maxlength="100"></div>
        <fieldset v-for="(step, i) in sprint.steps" :key="`${at}-${i}`" class="stepbox">
          <legend>Step {{ i + 1 }} earns the {{ PIECES[i] }}</legend>
          <label :for="`name-${i}`">Step name</label><input :id="`name-${i}`" v-model="step.name" maxlength="24">
          <label :for="`text-${i}`">What to do</label><textarea :id="`text-${i}`" v-model="step.text" rows="3" maxlength="2000" />
          <label :for="`code-${i}`">Prompt or command to copy (optional)</label><textarea :id="`code-${i}`" v-model="step.code" rows="2" maxlength="4000" />
          <label :for="`done-${i}`">They’re done when they can say (optional)</label><input :id="`done-${i}`" v-model="step.done" maxlength="100">
          <template v-if="i === STEPS - 1 && at === draft.sprints.length - 1">
            <label for="d-fold">Folding prompt</label>
            <p id="fold-help" class="quiet">Make your last step “Fold it in”. This prompt has Claude fit your egg into someone’s project, then check that everything still works.</p>
            <textarea id="d-fold" v-model="draft.fold" rows="4" maxlength="4000" aria-describedby="fold-help" placeholder="e.g. I just built a message page in this project. Save a restore point, add the page to the menu, match my other pages, then check that everything still works." />
          </template>
        </fieldset>

        <p v-if="gaps.length"><b>Still to write:</b> {{ gaps.join(", ") }}.</p>
        <p v-else><b>Your draft is complete.</b> It will be here when publishing opens.</p>
        <button v-if="confirming !== 'draft'" type="button" class="btn" @click="confirming = 'draft'">Discard draft</button>
        <div v-else class="row">
          <button type="button" class="btn danger" @click="discard">Yes, delete this draft</button>
          <button type="button" class="btn" @click="confirming = ''">Keep it</button>
        </div>
      </form>
    </section>
  </main>
</template>
