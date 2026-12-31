<script setup lang="ts">
useHead({ titleTemplate: (title) => (title && title !== "Ninjaeggs" ? `${title} · Ninjaeggs` : "Ninjaeggs") });
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
