<script setup lang="ts">
const { clout, saveFailed } = useNinja();
const route = useRoute();
const section = computed(() => {
  if (route.path.startsWith("/wiki")) return "wiki";
  if (route.path === "/ninja") return "ninja";
  return "create";
});
</script>

<template>
  <header class="top">
    <NuxtLink class="mark" to="/">ninjaeggs</NuxtLink>
    <nav>
      <NuxtLink to="/" :class="{ here: section === 'create' }">Create</NuxtLink>
      <NuxtLink to="/wiki" :class="{ here: section === 'wiki' }">Wiki</NuxtLink>
    </nav>
    <NuxtLink class="clout" to="/ninja" :class="{ here: section === 'ninja' }" :aria-label="`My ninja, ${clout} clout`">
      <b>{{ clout }}</b> clout
    </NuxtLink>
  </header>
  <p v-if="saveFailed" class="notice wide" role="alert">This browser isn’t saving your progress. It will be lost when you leave.</p>
  <slot />
</template>
