<script setup lang="ts">
defineProps<{ info: Explainer }>();
</script>

<template>
  <details class="behind">
    <summary>{{ info.title }}</summary>
    <dl>
      <div v-for="t in info.terms" :key="t.name"><dt>{{ t.name }}</dt><dd>{{ t.text }}</dd></div>
    </dl>
    <p>{{ info.note }}</p>
  </details>
</template>
