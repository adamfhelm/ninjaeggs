<script setup lang="ts">
// One step: the instructions, and the check that finishes it.
// Give it a key per step, so answers don't carry over.
// Without `active` it only shows the instructions, for looking back or ahead.
const props = defineProps<{ step: Step; piece: string; active: boolean }>();
const emit = defineEmits<{ done: [note?: string]; miss: [] }>();

const ticked = ref(false);
const text = ref("");
const error = ref("");

function submit() {
  const check = props.step.check;
  const answer = text.value.trim();
  error.value = "";
  if (check.kind === "tick" && !ticked.value) {
    error.value = "Tick the box when it’s true.";
  } else if (check.kind === "paste" && !new RegExp(check.pattern, "i").test(answer)) {
    error.value = check.hint;
    emit("miss");
  } else if (check.kind === "write" && answer.length < 10) {
    error.value = "Write a sentence first.";
  } else {
    emit("done", check.kind === "write" ? answer : undefined);
  }
}
</script>

<template>
  <form @submit.prevent="submit" @input="error = ''">
    <h1>{{ step.name }}</h1>
    <p>{{ step.text }}</p>
    <p v-if="step.link"><a :href="step.link.url" target="_blank" rel="noopener">{{ step.link.label }}</a></p>
    <p v-if="step.notice" class="notice">{{ step.notice }}</p>
    <TerminalGuide v-if="step.terminal" :guide="step.terminal" />
    <CodeBlocks v-if="step.code" :blocks="step.code" />

    <template v-if="active">
      <label v-if="step.check.kind === 'tick'" class="opt" :class="{ on: ticked }">
        <input v-model="ticked" type="checkbox">{{ step.check.label }}
      </label>
      <div v-else class="field">
        <label for="answer">{{ step.check.label }}</label>
        <textarea id="answer" v-model="text" rows="3" maxlength="2000" :aria-describedby="step.check.example ? 'example' : undefined" />
        <p v-if="step.check.example" id="example" class="quiet">Example: {{ step.check.example }}</p>
      </div>

      <p class="err" role="alert">{{ error }}</p>
      <button class="btn gold">Finish step and earn the {{ piece }}</button>
    </template>
  </form>
</template>
