<script setup lang="ts">
const { data: eggs } = await useFetch<EggSummary[]>("/api/eggs", { default: () => [] });
const { data: first } = await useFetch<Egg>(() => `/api/eggs/${eggs.value[0]?.slug}`);
const { isReadyFor, hasDraft, progressOf, hasStarted } = useNinja();

const unhatched = computed(() => eggs.value.filter((e) => !progressOf(e.slug).hatched));
const current = computed(() => unhatched.value.find((e) => hasStarted(e.slug)) ?? unhatched.value[0]);
const firstHatched = computed(() => !!first.value && progressOf(first.value.slug).hatched);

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
          <div class="row">
            <NuxtLink v-if="current" class="btn gold" :to="`/eggs/${current.slug}`">{{ hasStarted(current.slug) ? "Keep building" : "Start building" }}</NuxtLink>
            <NuxtLink v-else class="btn gold" to="/new">Draft your own egg</NuxtLink>
            <NuxtLink class="btn ghost" to="/wiki">See all eggs</NuxtLink>
          </div>
          <p v-if="current && hasStarted(current.slug)" class="quiet">You’re {{ progressOf(current.slug).step }} of {{ STEPS }} steps into {{ current.name }}.</p>
          <p v-else-if="current" class="quiet">Ninjaeggs is free for beginners, no coding experience needed. {{ current.slug === first?.slug ? "You will become a web developer in" : "Your next egg takes" }} about {{ current.minutes }} minutes. It costs {{ current.cost }}.</p>
          <p v-else class="quiet">You’ve hatched every egg so far. The next one could be yours.</p>
        </div>
        <NinjaEgg :progress="pieces" :size="480" expression="determined" />
      </div>
    </section>

    <section v-if="first" class="wrap body">
      <div class="intro">
        <h2>Your first egg: {{ (first.outcome ?? first.name).replace(/^You/, "you") }}</h2>
        <p>In the first egg, you start with nothing and finish with a web platform that will scale with your ideas as you interact with Claude. Every step you finish adds a piece to your ninja.</p>
      </div>
      <BeforeYouStart v-if="first.prerequisite" :item="first.prerequisite" :done="isReadyFor(first)" />
      <ol class="path">
        <li v-for="(s, i) in steps" :key="s.name">
          <NinjaEgg :progress="i + 1" :size="170" :theme="firstHatched ? 'golden' : first.theme" :animated="false" aria-hidden="true" />
          <div><h3>{{ i + 1 }}. {{ s.name }}</h3><p>{{ s.summary }}</p></div>
        </li>
      </ol>
      <EggFacts :egg="first" />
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
  </main>
</template>
