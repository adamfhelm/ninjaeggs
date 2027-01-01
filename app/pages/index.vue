<script setup lang="ts">
const { data: allEggs } = await useFetch<EggSummary[]>("/api/eggs", { default: () => [] });
const eggs = computed(() => allEggs.value.filter((e) => !e.sample));
const { data: first } = await useFetch<Egg>(() => `/api/eggs/${eggs.value.find((e) => e.kind === "pan")?.slug}`);
const { data: omelettes } = await useFetch<Omelette[]>("/api/omelettes", { default: () => [] });
const hasRecipes = computed(() => omelettes.value.some((o) => !o.sample));
const { isReadyFor, hasDraft, progressOf, hasStarted, ready } = useNinja();

const unhatched = computed(() => eggs.value.filter((e) => !progressOf(e).hatched));
const current = computed(() => unhatched.value.find((e) => hasStarted(e.slug)) ?? unhatched.value[0]);
const firstHatched = computed(() => !!first.value && progressOf(first.value).hatched);

const steps = computed(() => first.value?.sprints[0]?.steps.map((s) => ({
  name: s.name,
  summary: s.text.split(/(?<=[.!?])\s/)[0], // its first sentence
})) ?? []);

// The ninja goes from zero to hero as you arrive
const pieces = ref(0);
let timer: ReturnType<typeof setInterval> | undefined;
onMounted(() => {
  timer = setInterval(() => {
    if (++pieces.value === STEPS) clearInterval(timer);
  }, 800);
});
onBeforeUnmount(() => clearInterval(timer));

// For testing the workflow. Left out of the published site.
const TestReset = import.meta.dev ? defineAsyncComponent(() => import("~/components/TestReset.vue")) : null;

const description = "Go from zero to hero. Learn to build with AI from eggs other ninjas made, then contribute your own.";
useSeoMeta({ title: "Ninjaeggs", description, ogTitle: "Build with AI, together", ogDescription: description });
</script>

<template>
  <main class="home">
    <section class="night">
      <div class="wrap lead hero">
        <div>
          <h1>Build with AI, together</h1>
          <p>Go from zero to hero. Make one small thing that works. Add another. End up with a whole app of your own.</p>
          <p class="computer"><b>You’ll need a computer for this.</b> Ninjaeggs is designed to be used on one, because you’ll install tools and build there. Look around here, then open this page on your computer.</p>
          <div class="row">
            <NuxtLink v-if="current" class="btn gold" :to="`/eggs/${current.slug}`">{{ hasStarted(current.slug) ? "Keep building" : `Start with ${current.name}` }}</NuxtLink>
            <NuxtLink v-else class="btn gold" to="/new">Draft your own egg</NuxtLink>
            <NuxtLink class="btn ghost" to="/recipes">See recipes</NuxtLink>
          </div>
          <p v-if="current && hasStarted(current.slug)" class="quiet">You’re {{ progressOf(current).step }} of {{ STEPS }} steps into {{ current.name }}.</p>
          <p v-else-if="current" class="quiet">Ninjaeggs is free for beginners, no coding experience needed. {{ current.slug === first?.slug ? "You’ll be up and running with Claude Code, with your first idea brought to life, in" : "Your next egg takes" }} {{ current.minutes }} minutes or less. It costs {{ current.cost }}.</p>
          <p v-else class="quiet">You’ve hatched every egg so far. The next one could be yours.</p>
        </div>
        <NinjaEgg :progress="pieces" :size="480" expression="determined" />
      </div>
    </section>

    <section class="wrap body">
      <div class="intro">
        <h2>First an egg. Then an omelette.</h2>
        <p>An egg is one small thing that works and solves a problem. An omelette is a few eggs combined into one bigger app. You make them all in the same pan.</p>
      </div>
      <ol class="path three">
        <li><PanArt /><div><h3>1. Get your pan ready</h3><p>Your tools, and a website of your own to build on. You only do this once.</p></div></li>
        <li><PanArt :eggs="1" :hatched="1" /><div><h3>2. Add an egg</h3><p>Each one adds something new, and you fold it into what you already have.</p></div></li>
        <li><PanArt whole /><div><h3>3. Make an omelette</h3><p>Follow a recipe of 3 to 5 eggs, and they work together as one app.</p></div></li>
      </ol>
      <p v-if="!hasRecipes"><b>{{ first?.name }} is ready today.</b> The first recipe is on its way.</p>
    </section>

    <section v-if="first" class="wrap body">
      <div class="intro">
        <h2>Start with {{ first.name }}</h2>
        <p class="tagline">{{ first.about }}</p>
        <p>I’m Adam, the first ninja, and I made this pan for you. It’s the starting point for everything you’ll make here: your first tools for solving problems with AI and inspiring others with what you build. It’s powerful, and you already know how to do this: just say what you want to make. Bring your first idea to life, and you’ll be ready to add eggs and make omelettes.</p>
      </div>
      <BeforeYouStart v-if="first.prerequisite" :item="first.prerequisite" :done="isReadyFor(first)" />
      <p>Your ninja starts in pieces. Finish a step and the next piece snaps into place. Finish all five and your egg hatches.</p>
      <ol class="path">
        <li v-for="(s, i) in steps" :key="s.name">
          <NinjaEgg :progress="i + 1" :size="170" :theme="firstHatched ? 'golden' : first.theme" :animated="false" aria-hidden="true" />
          <div><h3>{{ i + 1 }}. {{ s.name }}</h3><p>{{ s.summary }}</p></div>
        </li>
      </ol>
      <div class="row">
        <NuxtLink v-if="firstHatched" class="btn" :to="`/eggs/${first.slug}/about`">You’ve hatched this one. See its steps</NuxtLink>
        <NuxtLink v-else class="btn gold" :to="`/eggs/${first.slug}`">{{ hasStarted(first.slug) ? "Pick up where you left off" : `Hatch ${first.name}` }}</NuxtLink>
      </div>
    </section>

    <section class="wrap body">
      <div class="make">
        <div>
          <h2>Heroes contribute</h2>
          <p>This place is built by the people who learn here. When you’ve made something with AI, turn it into an egg and help the next person start from zero. That’s what makes you a hero. You can draft yours now. Publishing isn’t open yet.</p>
        </div>
        <NuxtLink class="btn" to="/new">{{ hasDraft ? "Continue your draft" : "Draft an egg" }}</NuxtLink>
      </div>
    </section>
    <component :is="TestReset" v-if="TestReset && ready" />
  </main>
</template>
