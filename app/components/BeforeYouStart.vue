<script setup lang="ts">
defineProps<{ item: Prerequisite; done: boolean }>();
</script>

<template>
  <div class="before">
    <div>
      <h3>Before you start: {{ item.name }}</h3>
      <p>{{ item.text }}</p>
    </div>
    <p v-if="done"><b>You’ve done this.</b></p>
    <a v-else class="btn" :href="item.link.url" target="_blank" rel="noopener">{{ item.link.label }}</a>
  </div>
</template>
