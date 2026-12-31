<script setup lang="ts">
// Stands in front of an egg's first step. We can't check an account from here, so people confirm it.
defineProps<{ item: Prerequisite; confirmed: boolean }>();
const emit = defineEmits<{ done: [] }>();

const ticked = ref(false);
const error = ref("");
function submit() {
  if (ticked.value) emit("done");
  else error.value = `Tick the box once it’s true. You can’t do this egg without it.`;
}
</script>

<template>
  <form @submit.prevent="submit" @input="error = ''">
    <h1>First, {{ item.name }}</h1>
    <p>{{ item.text }}</p>
    <a class="btn gold" :href="item.link.url" target="_blank" rel="noopener">{{ item.link.label }}</a>
    <template v-if="!confirmed">
      <label class="opt" :class="{ on: ticked }"><input v-model="ticked" type="checkbox">{{ item.confirm }}</label>
      <p class="err" role="alert">{{ error }}</p>
      <button class="btn">I’m ready for step 1</button>
    </template>
  </form>
</template>
