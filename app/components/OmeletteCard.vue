<script setup lang="ts">
const props = defineProps<{ omelette: Omelette }>();
const { omeletteProgress } = useNinja();
const progress = computed(() => omeletteProgress(props.omelette));
const soon = computed(() => props.omelette.eggs.filter((e) => e.soon).length);
</script>

<template>
  <article class="omelette-card">
    <PanArt :eggs="omelette.eggs.length" :hatched="progress.hatched" :whole="progress.done" />
    <div>
      <h3><NuxtLink :to="`/recipes/${omelette.slug}`">{{ omelette.name }}</NuxtLink></h3>
      <p>{{ omelette.promise }}</p>
      <p><b>{{ progress.status }}</b><template v-if="soon">. {{ plural(soon, "egg") }} coming soon</template></p>
    </div>
  </article>
</template>
