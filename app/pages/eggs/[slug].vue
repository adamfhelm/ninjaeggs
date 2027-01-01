<script setup lang="ts">
const egg = await useEgg();
const { ready, progressOf, isReadyFor, confirmPrerequisite, finishStep, startNextSprint, rank, nextRank } = useNinja();

const progress = computed(() => progressOf(egg));
const sprint = computed(() => egg.sprints[progress.value.sprint]!);
const nameOf = (i: number) => (i === 0 ? "Sign up" : sprint.value.steps[i - 1]?.name ?? "The end");

// Places in the sprint: 0 is the prerequisite, 1 to 5 are the steps, and 6 is the end.
// `here` is where they've got to. ?step= lets them look at another one without changing that.
const route = useRoute();
const START = egg.prerequisite ? 0 : 1;
const here = computed(() => (progress.value.step < STEPS && !isReadyFor(egg) ? 0 : progress.value.step + 1));
const last = computed(() => Math.max(STEPS, here.value));
const at = computed(() => {
  const wanted = Number(route.query.step ?? NaN);
  return Number.isInteger(wanted) && wanted >= START && wanted <= last.value ? wanted : here.value;
});
const step = computed(() => sprint.value.steps[at.value - 1]);
async function look(i: number) {
  if (i === at.value) return;
  await navigateTo({ query: i === here.value ? {} : { step: i } });
}
watch(() => route.query.step, showPanel); // the browser's back button changes steps too
const nextSprint = computed(() => egg.sprints[progress.value.sprint + 1]);

const hero = ref<{ shake: () => void } | null>(null);
const panel = ref<HTMLElement | null>(null);
const streak = ref(0);
const expression = computed(() => {
  if (!step.value || step.value.check.kind === "write") return "happy";
  return step.value.check.kind === "paste" ? "thinking" : "determined";
});

async function showPanel() {
  await nextTick();
  panel.value?.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
async function done(note?: string) {
  finishStep(egg, note);
  await navigateTo({ query: {} });
  streak.value++;
  showPanel();
}
async function confirm() {
  confirmPrerequisite(egg);
  await navigateTo({ query: {} });
  showPanel();
}
async function restart() {
  streak.value = 0;
  await navigateTo({ query: {} });
  showPanel();
}
function miss() {
  streak.value = 0;
  hero.value?.shake();
}
function next() {
  startNextSprint(egg);
  streak.value = 0;
  showPanel();
}

// For testing the workflow. Left out of the published site.
const TestReset = import.meta.dev ? defineAsyncComponent(() => import("~/components/TestReset.vue")) : null;

useSeoMeta({ title: `Build: ${egg.name}`, description: egg.about });
</script>

<template>
  <main class="split">
    <section class="night stage">
      <NinjaEgg
        ref="hero"
        :key="`${progress.sprint}-${ready}`"
        :progress="progress.step"
        :size="420"
        :theme="progress.hatched ? 'golden' : egg.theme"
        :expression="expression"
        :streak="streak"
      />
      <ol class="pips" :aria-label="`${progress.step} of ${STEPS} steps done`">
        <li v-for="(s, i) in sprint.steps" :key="i" :class="{ on: i < progress.step, now: i + 1 === here, open: i + 1 === at }">
          <button type="button" :aria-current="i + 1 === at ? 'step' : undefined" @click="look(i + 1)">{{ s.name }}</button>
        </li>
      </ol>
    </section>

    <section ref="panel" class="panel" tabindex="-1">
      <NuxtLink class="back" :to="`/wiki/${egg.slug}`">{{ egg.name }} on the wiki</NuxtLink>
      <p v-if="!ready" class="quiet">Loading your progress…</p>
      <template v-else-if="at === 0 && egg.prerequisite">
        <PrerequisiteForm :item="egg.prerequisite" :confirmed="isReadyFor(egg)" @done="confirm" />
      </template>
      <template v-else-if="step">
        <p class="where"><template v-if="egg.sprints.length > 1">Sprint {{ progress.sprint + 1 }} of {{ egg.sprints.length }}: </template>{{ sprint.goal }}</p>
        <EggFacts v-if="!egg.prerequisite && progress.sprint === 0 && at === 1" :egg="egg" />
        <StepForm :key="`${progress.sprint}-${at}`" :step="step" :piece="PIECES[at - 1]!" :active="at === here" @done="done" @miss="miss" />
      </template>
      <div v-else-if="!progress.hatched && nextSprint" class="stack">
        <h1>Sprint {{ progress.sprint + 1 }} done</h1>
        <p>Your ninja is whole. Finish the last sprint to turn it gold.</p>
        <p class="where">Next: {{ nextSprint.goal }}</p>
        <button class="btn gold" @click="next">Start sprint {{ progress.sprint + 2 }}</button>
      </div>
      <div v-else class="stack">
        <h1>{{ egg.outcome ?? "Hatched" }}</h1>
        <p>You hatched “{{ egg.name }}” and earned {{ CLOUT.hatch }} clout. Your rank is {{ RANKS[rank]!.name }}.</p>
        <p class="where">{{ nextRank }}</p>
        <p v-if="egg.kind === 'pan'"><b>You’re ready to make your first omelette.</b> Your pan is the starting point for every egg you’ll add. Each one solves a problem, and a few together make one big creation. Recipes are on the way.</p>
        <p v-else><b>First an egg, then an omelette.</b> What you made is a piece you can build on. The next eggs are being made to mix with it, so you can turn small pieces into one big creation.</p>
        <p><b>Heroes contribute.</b> When you’ve made something with AI, turn it into an egg and help the next person start from zero. You can draft yours now. Publishing isn’t open yet.</p>
        <div class="row">
          <NuxtLink class="btn gold" to="/new">Draft your own egg</NuxtLink>
          <NuxtLink class="btn" to="/ninja">See your ninja</NuxtLink>
        </div>
      </div>

      <template v-if="ready">
        <p v-if="at !== here" class="notice looking">
          {{ at < here ? "You’ve finished this one." : "You’re looking ahead." }}
          <button type="button" class="link" @click="look(here)">{{ here > STEPS ? "Go to the end" : `Go to where you are: ${nameOf(here)}` }}</button>
        </p>
        <nav class="steps-nav" aria-label="Steps">
          <button v-if="at > START" type="button" class="link" @click="look(at - 1)">← Back: {{ nameOf(at - 1) }}</button>
          <button v-if="at < last" type="button" class="link next" @click="look(at + 1)">Next: {{ nameOf(at + 1) }} →</button>
        </nav>
        <ResetButton @reset="restart" />
      </template>
    </section>
    <component :is="TestReset" v-if="TestReset && ready" :egg="egg" />
  </main>
</template>
