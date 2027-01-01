<script setup lang="ts">
const { data: eggs } = await useFetch<EggSummary[]>("/api/eggs", { default: () => [] });
const { data: first } = await useFetch<Egg>(() => `/api/eggs/${eggs.value[0]?.slug}`);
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
          <p>Go from zero to hero. Start by building from eggs other ninjas made. Become a hero by contributing eggs of your own.</p>
          <p class="computer"><b>You’ll need a computer for this.</b> Ninjaeggs is designed to be used on one, because you’ll install tools and build there. Look around here, then open this page on your computer.</p>
          <div class="row">
            <NuxtLink v-if="current" class="btn gold" :to="`/eggs/${current.slug}`">{{ hasStarted(current.slug) ? "Keep building" : "Start building" }}</NuxtLink>
            <NuxtLink v-else class="btn gold" to="/new">Draft your own egg</NuxtLink>
            <NuxtLink class="btn ghost" to="/wiki">See all eggs</NuxtLink>
          </div>
          <p v-if="current && hasStarted(current.slug)" class="quiet">You’re {{ progressOf(current).step }} of {{ STEPS }} steps into {{ current.name }}.</p>
          <p v-else-if="current" class="quiet">Ninjaeggs is free for beginners, no coding experience needed. {{ current.slug === first?.slug ? "You’ll be up and running with Claude Code, with your first idea brought to life, in" : "Your next egg takes" }} {{ current.minutes }} minutes or less. It costs {{ current.cost }}.</p>
          <p v-else class="quiet">You’ve hatched every egg so far. The next one could be yours.</p>
        </div>
        <NinjaEgg :progress="pieces" :size="480" expression="determined" />
      </div>
    </section>

    <section class="wrap body">
      <div class="story">
        <div>
          <h2>First an egg. Then an omelette.</h2>
          <p>It starts with one egg that solves a problem. Once hatched, it works and makes you happy. The next egg teaches it a new trick. Then another ninja shares an egg that solves a problem you’d never thought of, or never knew how to solve, and you mix that in too.</p>
          <p>One day you look up, and it isn’t a few eggs any more. It’s an omelette: one big creation, made from small pieces that work together.</p>
          <p>You’ll have fun solving bigger problems with AI, and learn the latest and greatest tricks and tools in the business.</p>
          <p><b>Today there’s one egg to hatch. More are on the way, made to go together.</b></p>
        </div>
        <div class="story__eggs" aria-hidden="true">
          <NinjaEgg v-for="t in ['ocean', 'classic', 'forest']" :key="t" :progress="5" :size="170" :theme="t" :animated="false" />
        </div>
      </div>
    </section>

    <section v-if="first" class="wrap body">
      <div class="intro">
        <h2>Your first egg: The Spark</h2>
        <p class="tagline">Get started with Claude Code by letting me walk you through bringing an idea to life with AI in {{ first.minutes }} minutes or less.</p>
        <p>I’m Adam, the first ninja, and I made this egg for you. Think of it as your garage, basement or cozy makerspace, with your first set of tools for vibe coding complex programs that help you solve problems, while inspiring others and teaching them new tricks and solutions. (Don’t be scared, just be ready to rock.) Bring your first idea to life and be ready to do more with the other eggs.</p>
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
        <NuxtLink v-if="firstHatched" class="btn" :to="`/wiki/${first.slug}`">You’ve hatched this one. See its steps</NuxtLink>
        <NuxtLink v-else class="btn gold" :to="`/eggs/${first.slug}`">{{ hasStarted(first.slug) ? "Pick up where you left off" : "Hatch this egg" }}</NuxtLink>
      </div>
    </section>

    <section class="wrap body">
      <div class="make">
        <div>
          <h2>Heroes contribute</h2>
          <p>This place is built by the people who learn here. When you’ve made something with AI, turn it into an egg and help the next person start from zero. That’s what makes you a hero. You can draft yours now. Publishing isn’t open yet.</p>
        </div>
        <NuxtLink class="btn gold" to="/new">{{ hasDraft ? "Continue your draft" : "Draft an egg" }}</NuxtLink>
      </div>
    </section>
    <component :is="TestReset" v-if="TestReset && ready" />
  </main>
</template>
