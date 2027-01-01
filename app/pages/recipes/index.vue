<script setup lang="ts">
const [{ data: allEggs }, { data: allOmelettes }] = await Promise.all([
  useFetch<EggSummary[]>("/api/eggs", { default: () => [] }),
  useFetch<Omelette[]>("/api/omelettes", { default: () => [] }),
]);
const { isHatched, hasStarted } = useNinja();

const eggs = computed(() => allEggs.value.filter((e) => !e.sample));
const pan = computed(() => eggs.value.find((e) => e.kind === "pan"));
const samples = computed(() => allOmelettes.value.filter((o) => o.sample));
const outcomes = computed(() => {
  const groups = new Map<string, Omelette[]>();
  for (const o of allOmelettes.value) if (!o.sample) groups.set(o.outcome, [...(groups.get(o.outcome) ?? []), o]);
  return [...groups].map(([name, omelettes]) => ({ name, omelettes }));
});

useSeoMeta({ title: "Recipes", description: "Pick something you want to make, then build it with AI one small working piece at a time." });
</script>

<template>
  <main class="wrap body recipes">
    <div class="intro">
      <h1>What do you want to make?</h1>
      <p>Pick a recipe and build it one small piece at a time. Each piece is an egg that works by itself. Put 3 to 5 together and you’ve made an omelette: one bigger app.</p>
    </div>

    <section v-for="o in outcomes" :key="o.name">
      <h2>{{ o.name }}</h2>
      <div class="cards"><OmeletteCard v-for="omelette in o.omelettes" :key="omelette.slug" :omelette="omelette" /></div>
    </section>
    <section v-if="!outcomes.length && pan" class="make">
      <PanArt />
      <div>
        <h2>The first recipe is on its way</h2>
        <p v-if="isHatched(pan)">You’ve hatched {{ pan.name }}, so you’re ready for it. Until then, keep building your own idea.</p>
        <p v-else>Every recipe starts with {{ pan.name }}: your tools, and a website of your own to build on. Get it ready now.</p>
      </div>
      <NuxtLink v-if="isHatched(pan)" class="btn gold" :to="`/eggs/${pan.slug}`">Keep building my idea</NuxtLink>
      <NuxtLink v-else class="btn gold" :to="`/eggs/${pan.slug}`">{{ hasStarted(pan.slug) ? "Keep building" : `Start with ${pan.name}` }}</NuxtLink>
    </section>

    <section>
      <h2>All eggs</h2>
      <div class="cards"><EggCard v-for="e in eggs" :key="e.slug" :egg="e" parts /></div>
    </section>

    <section v-if="samples.length">
      <h2>Samples</h2>
      <p class="quiet">Made up, for checking the layout. They only appear on your computer, never on the published site.</p>
      <div class="cards"><OmeletteCard v-for="o in samples" :key="o.slug" :omelette="o" /></div>
    </section>
  </main>
</template>
