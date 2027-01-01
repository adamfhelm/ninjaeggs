<script setup lang="ts">
// Clears everything but the draft, after asking. Hidden when there's nothing to clear.
const emit = defineEmits<{ reset: [] }>();
const { hasProgress, resetProgress } = useNinja();

const asking = ref(false);
function reset() {
  resetProgress();
  asking.value = false;
  emit("reset");
}
</script>

<template>
  <div v-if="hasProgress" class="reset">
    <button v-if="!asking" type="button" class="btn" @click="asking = true">Reset my progress</button>
    <template v-else>
      <p role="alert"><b>Start again from zero?</b> This clears your steps, notes, clout, rank and saved folder address in this browser. Egg drafts are kept, and nothing on your computer is deleted.</p>
      <div class="row">
        <button type="button" class="btn danger" @click="reset">Yes, reset</button>
        <button type="button" class="btn" @click="asking = false">Cancel</button>
      </div>
    </template>
  </div>
</template>
