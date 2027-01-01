<script setup lang="ts">
const { clout, saveFailed } = useNinja();
const route = useRoute();
const section = computed(() => {
  if (route.path.startsWith("/recipes") || route.path.endsWith("/about")) return "recipes";
  if (route.path === "/ninja") return "ninja";
  return "";
});
</script>

<template>
  <header class="top">
    <NuxtLink class="mark" to="/">ninjaeggs</NuxtLink>
    <nav>
      <NuxtLink to="/recipes" :class="{ here: section === 'recipes' }">Recipes</NuxtLink>
    </nav>
    <NuxtLink class="clout" to="/ninja" :class="{ here: section === 'ninja' }" >
      My ninja <span><b>{{ clout }}</b> clout</span>
    </NuxtLink>
  </header>
  <p v-if="saveFailed" class="notice wide" role="alert">This browser isn’t saving your progress. It will be lost when you leave.</p>
  <slot />
</template>
