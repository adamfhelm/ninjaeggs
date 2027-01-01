<script setup lang="ts">
// What an egg needs first and what it leaves behind. With `check`, it also says what they already have.
const props = defineProps<{ egg: AnyEgg; check?: boolean }>();
const { ready, isHatched } = useNinja();
const { data: eggs } = useFetch<EggSummary[]>("/api/eggs", { default: () => [] });

const needs = computed(() => props.egg.needs.map((part) => {
  const sources = eggs.value.filter((e) => e.adds.some((p) => p.id === part.id));
  return { ...part, have: sources.some(isHatched), from: sources[0] };
}));
</script>

<template>
  <dl class="needs">
    <div>
      <dt>Needs</dt>
      <dd v-if="!needs.length">Nothing. Start here.</dd>
      <dd v-for="n in needs" :key="n.id">
        {{ n.name }}<template v-if="check && ready"><b v-if="n.have" class="have"> ✓ You have this</b><template v-else-if="n.from">. <NuxtLink :to="`/eggs/${n.from.slug}`">Get it from {{ n.from.name }}</NuxtLink></template></template>
      </dd>
    </div>
    <div><dt>Adds</dt><dd v-for="p in egg.adds" :key="p.id">{{ p.name }}</dd></div>
  </dl>
</template>
