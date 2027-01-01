<script setup lang="ts">
// For testing the workflow on this computer. To remove it, delete this file and every mention of TestReset in pages/.
// With an egg, it can also restart at one of its steps.
const props = defineProps<{ egg?: Egg }>();
const { saved } = useNinja();

/** 0 clears everything but egg drafts. 1 to 5 restarts at that step, keeping the sign-up tick and the folder. */
async function resetTo(step: number) {
  const egg = props.egg;
  saved.value = {
    ...blankNinja(),
    draft: saved.value.draft,
    ...(egg && step > 0 && {
      folder: saved.value.folder,
      confirmed: egg.prerequisite ? [egg.prerequisite.id] : [],
      progress: step > 1 ? { [egg.slug]: { sprint: 0, done: egg.stepIds[0]!.slice(0, step - 1), hatched: false } } : {},
    }),
  };
  await nextTick(); // it's saved by now
  window.location.assign(window.location.pathname); // a fresh page, with the latest wording
}
</script>

<template>
  <div class="test-reset" role="group" aria-label="Reset for testing">
    <b>Test reset</b>
    <button type="button" @click="resetTo(0)">Start over</button>
    <button v-for="(s, i) in egg?.sprints[0]?.steps" :key="s.id" type="button" :title="`Restart at ${s.name}`" :aria-label="`Restart at ${s.name}`" @click="resetTo(i + 1)">{{ i + 1 }}</button>
  </div>
</template>

<style scoped>
.test-reset { position: fixed; left: 12px; bottom: 12px; z-index: 2; display: flex; align-items: center; gap: 6px; padding: 6px 10px; font-size: 14px; color: #fff; background: #1d1639; border: 2px dashed #ffc93f; border-radius: 12px; }
button { min-width: 32px; min-height: 32px; padding: 2px 10px; font: inherit; font-weight: 700; color: #211a3b; background: #fff; border: 0; border-radius: 8px; cursor: pointer; }
button:hover { background: #ffc93f; }
</style>
