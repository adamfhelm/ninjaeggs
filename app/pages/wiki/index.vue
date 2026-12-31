<script setup lang="ts">
const { data: eggs } = await useFetch<EggSummary[]>("/api/eggs", { default: () => [] });
const { progressOf } = useNinja();

const search = ref("");
const hits = computed(() => {
  const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
  return eggs.value.filter((e) => {
    const text = [e.name, e.about, e.ai, e.by, e.category].join(" ").toLowerCase();
    return words.every((w) => text.includes(w));
  });
});
const board = computed(() => CATEGORIES.map((c) => ({ ...c, eggs: hits.value.filter((e) => e.category === c.id) })));

useSeoMeta({ title: "Wiki", description: "Things people have built with AI, with the steps to build them yourself." });
</script>

<template>
  <main class="wrap">
    <div class="wikihead">
      <h1>Wiki</h1>
      <p>Things ninjas have built with AI, with the steps to build them yourself.</p>
      <input v-model="search" type="search" placeholder="Search eggs, people or techniques" aria-label="Search eggs">
    </div>
    <div class="board">
      <section v-for="c in board" :key="c.id">
        <h2>{{ c.id }}</h2>
        <p class="quiet">{{ c.about }}</p>
        <ul v-if="c.eggs.length">
          <li v-for="e in c.eggs" :key="e.slug">
            <NuxtLink :to="`/wiki/${e.slug}`">{{ e.name }}</NuxtLink>
            <span>{{ e.about }}</span>
            <span>by {{ e.by }}, {{ e.level.toLowerCase() }}, about {{ e.minutes }} min, {{ e.cost }}<b v-if="progressOf(e.slug).hatched">, hatched by you</b></span>
          </li>
        </ul>
        <p v-else class="quiet">{{ search.trim() ? "No matches here." : "No eggs yet." }}</p>
      </section>
    </div>
  </main>
</template>
