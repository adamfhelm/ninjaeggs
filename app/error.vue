<script setup lang="ts">
import type { NuxtError } from "#app";

const props = defineProps<{ error: NuxtError }>();
const missing = computed(() => props.error.statusCode === 404);
</script>

<template>
  <NuxtLayout>
    <main class="wrap body">
      <h1>{{ missing ? "There’s nothing here" : "Something went wrong" }}</h1>
      <p>{{ missing ? "The page may have moved, or the address may be wrong." : "Try again in a moment." }}</p>
      <p><button class="btn gold" @click="clearError({ redirect: '/recipes' })">See recipes</button></p>
    </main>
  </NuxtLayout>
</template>
