<script setup lang="ts">
// One step: the instructions, and the check that finishes it.
// Give it a key per step, so answers don't carry over.
// Without `active` it only shows the instructions, for looking back or ahead.
const props = defineProps<{ step: Step; piece: string; active: boolean }>();
const emit = defineEmits<{ done: [note?: string]; miss: [] }>();

const ticked = ref(false);
const text = ref("");
const error = ref("");

// Some steps have windows to arrange first, and keep the walkthrough hidden until that's done
const waiting = ref(!!props.step.terminal?.codeFirst && !!props.step.code?.some((c) => c.setUp));
const guide = ref<{ enter: () => void } | null>(null);
async function arranged() {
  waiting.value = false;
  await nextTick();
  guide.value?.enter();
}

/** The question to answer in writing, if there is one and it's time for it */
const question = computed(() => {
  const check = props.step.check;
  if (check.kind !== "tick") return check;
  return ticked.value ? check.ask : undefined;
});

function submit() {
  const check = props.step.check;
  const answer = text.value.trim();
  error.value = "";
  if (check.kind === "tick" && !ticked.value) {
    error.value = "Tick the box when it’s true.";
  } else if (check.kind === "paste" && !new RegExp(check.pattern, "i").test(answer)) {
    error.value = check.hint;
    emit("miss");
  } else if (check.kind !== "paste" && question.value && answer.length < 10) {
    error.value = "Write a sentence first.";
  } else {
    emit("done", check.kind !== "paste" && question.value ? answer : undefined);
  }
}
</script>

<template>
  <form @submit.prevent="submit" @input="error = ''">
    <h1>{{ step.name }}</h1>
    <section v-if="active && step.cheer" class="cheer">
      <h2>{{ step.cheer.title }}</h2>
      <p>{{ step.cheer.text }}</p>
    </section>
    <p>{{ step.text }}</p>
    <p v-if="step.link"><a :href="step.link.url" target="_blank" rel="noopener">{{ step.link.label }}</a></p>
    <p v-if="step.notice" class="notice">{{ step.notice }}</p>
    <template v-if="step.terminal?.codeFirst">
      <BehindTheScenes v-if="step.explain" :info="step.explain" />
      <CodeBlocks v-if="step.code" :blocks="step.code" :waiting="waiting" @ready="arranged" />
    </template>
    <TerminalGuide v-if="step.terminal && !waiting" ref="guide" :guide="step.terminal" @finish="active ? emit('done') : undefined">
      <BehindTheScenes v-if="step.explain" :info="step.explain" />
      <CodeBlocks v-if="step.code" :blocks="step.code" />
    </TerminalGuide>
    <template v-if="!step.terminal?.last && !step.terminal?.codeFirst">
      <BehindTheScenes v-if="step.explain" :info="step.explain" />
      <CodeBlocks v-if="step.code" :blocks="step.code" />
    </template>

    <template v-if="active && !step.terminal?.last?.open">
      <label v-if="step.check.kind === 'tick'" class="opt" :class="{ on: ticked }">
        <input v-model="ticked" type="checkbox">{{ step.check.label }}
      </label>
      <div v-if="question" class="field">
        <label for="answer">{{ question.label }}</label>
        <textarea id="answer" v-model="text" rows="3" maxlength="2000" :aria-describedby="question.example ? 'example' : undefined" />
        <p v-if="question.example" id="example" class="quiet">Example: {{ question.example }}</p>
      </div>

      <p class="err" role="alert">{{ error }}</p>
      <button class="btn gold">Finish step and earn the {{ piece }}</button>
    </template>
  </form>
</template>
