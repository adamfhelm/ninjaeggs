<script setup lang="ts">
const { data: eggs } = await useFetch<EggSummary[]>("/api/eggs", { default: () => [] });
const { saved, ready, progressOf, clout, rank, nextRank } = useNinja();

const hatched = computed(() => eggs.value.filter((e) => progressOf(e.slug).hatched));
const confirming = ref(false);
function clear() {
  saved.value = { ...blankNinja(), draft: saved.value.draft };
  confirming.value = false;
}

useSeoMeta({ title: "My ninja" });
</script>

<template>
  <main>
    <section class="night">
      <div class="wrap lead">
        <div>
          <h1>{{ RANKS[rank]!.name }}</h1>
          <p>{{ nextRank }}</p>
          <ol class="ranks">
            <li v-for="(r, i) in RANKS.slice(1)" :key="r.name" :class="{ on: rank > i }">
              <span>{{ r.name }}</span>
              <span><b>{{ r.clout }}</b> clout<template v-if="r.created">, {{ plural(r.created, "egg") }} created</template></span>
            </li>
          </ol>
          <p class="quiet">Learning takes you to Apprentice. After that, heroes rank up by contributing eggs, once publishing opens.</p>
        </div>
        <NinjaEgg :key="String(ready)" :progress="rank" :size="380" theme="classic" expression="determined" />
      </div>
    </section>
    <section class="wrap body">
      <h2>Your clout</h2>
      <p v-if="!hatched.length" class="quiet">None yet. Hatch <NuxtLink to="/">your first egg</NuxtLink> to earn {{ CLOUT.hatch }}.</p>
      <ul v-else class="log">
        <li v-for="e in hatched" :key="e.slug"><span>Hatched <NuxtLink :to="`/wiki/${e.slug}`">{{ e.name }}</NuxtLink></span><b>+{{ CLOUT.hatch }}</b></li>
        <li><b>Total</b><b>{{ clout }}</b></li>
      </ul>
      <p class="quiet">Your progress is saved only in this browser.</p>
      <div v-if="Object.keys(saved.progress).length" class="row">
        <button v-if="!confirming" class="btn" @click="confirming = true">Clear my progress</button>
        <template v-else>
          <button class="btn danger" @click="clear">Yes, clear my progress and notes</button>
          <button class="btn" @click="confirming = false">Keep it</button>
        </template>
      </div>
    </section>
  </main>
</template>
