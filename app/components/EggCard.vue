<script setup lang="ts">
const props = defineProps<{ egg: AnyEgg; number?: number; parts?: boolean }>();
const { ready, progressOf, hasStarted } = useNinja();

const card = computed(() => {
  const egg = props.egg;
  if (egg.soon) return { pieces: STEPS, theme: "shadow", status: "Coming soon" };
  const { step, hatched } = progressOf(egg);
  if (hatched) return { pieces: STEPS, theme: "golden", status: "Hatched" };
  if (hasStarted(egg.slug)) return { pieces: step, theme: egg.theme, status: `${step} of ${STEPS} steps done` };
  return { pieces: STEPS, theme: egg.theme, status: `${egg.minutes} minutes or less` };
});
</script>

<template>
  <article class="egg-card" :class="{ soon: egg.soon }">
    <div class="egg-card__ninja"><NinjaEgg :key="String(ready)" :progress="card.pieces" :size="92" :theme="card.theme" :animated="false" aria-hidden="true" /></div>
    <div class="egg-card__text">
      <h3><template v-if="number">{{ number }}. </template><template v-if="egg.soon">{{ egg.name }}</template><NuxtLink v-else :to="`/eggs/${egg.slug}/about`">{{ egg.name }}</NuxtLink></h3>
      <p>{{ egg.about }}</p>
      <NeedsAdds v-if="parts" :egg="egg" />
      <p class="egg-card__meta"><b>{{ card.status }}</b><span v-if="!egg.soon" class="tag">{{ egg.category }}</span></p>
    </div>
  </article>
</template>
