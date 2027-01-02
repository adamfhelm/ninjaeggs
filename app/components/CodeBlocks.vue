<script setup lang="ts">
// `waiting` shows the button for a block's `setUp`, which brings on the rest of the step
const props = defineProps<{ blocks: CodeBlock[]; waiting?: boolean }>();
const emit = defineEmits<{ ready: [] }>();
const { ready } = useNinja();
const system = useSystem();
const hasCommand = computed(() => props.blocks.some((b) => b.kind === "command"));
const copied = ref<number | "start">(-1);
const failed = ref<number | "start">(-1);
const helping = ref(-1); // the block whose help is open

async function copy(text: string, key: number | "start") {
  failed.value = -1;
  try {
    await navigator.clipboard.writeText(text);
    copied.value = key;
  } catch {
    failed.value = key;
  }
  if (typeof key !== "number" || !props.blocks[key]?.watch) return;
  await nextTick(); // what comes next may be below the screen
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.value?.querySelector(".watch")?.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
}
const root = ref<HTMLElement>();
</script>

<template>
  <div ref="root" class="codes">
    <template v-for="(block, i) in blocks" :key="i">
    <EditablePrompt v-if="block.editAs" :id="block.editAs" :block="block" />
    <div v-else class="code">
      <div class="code-head">
        <b>{{ block.label }}</b>
        <button v-if="!block.watch" type="button" class="link" :class="{ 'no-computer': block.forClaude }" :aria-label="`Copy: ${block.label}`" @click="copy(block.text, i)">{{ copied === i ? "Copied" : "Copy" }}</button>
      </div>
      <pre :class="{ 'no-computer': block.forClaude }">{{ block.text }}</pre>
      <button v-if="block.watch" type="button" class="btn" :class="{ gold: copied !== i && failed !== i }" @click="copy(block.text, i)">{{ copied === i ? "✓ Copied" : "Copy message" }}</button>
      <p v-if="block.note" class="code-note">{{ block.note }}</p>
      <div v-if="block.watch" role="status">
        <div v-if="copied === i || failed === i" class="watch">
          <p><b>Pasted it and pressed Enter?</b> {{ block.watch.text }}</p>
          <button type="button" class="btn gold" @click="goToSite(block.watch.url)">{{ block.watch.label }} →</button>
        </div>
      </div>
      <!-- The terminal from the first step is still open with Claude in it, so they paste there. A link would open another window. -->
      <div v-if="block.forClaude && ready" class="send on-computer">
        <ol>
          <li>
            <b>Copy the message.</b>
            <button type="button" class="btn gold" @click="copy(block.text, i)">{{ copied === i ? "Copied" : "Copy message" }}</button>
            <pre v-if="failed === i">{{ block.text }}</pre>
          </li>
          <li><b>Paste it into Claude.</b> Click the terminal where Claude is running, {{ SYSTEMS[system].paste }}, then press Enter. A long message may show as “Pasted text”.</li>
          <li><b>Say yes when Claude asks.</b> It checks with you along the way, before it installs or changes something. Go ahead and let it do what it needs to here. If you’re not sure about one, ask Claude what it’s for.</li>
          <li v-if="!block.setUp"><b>Come back here when Claude says it’s done.</b></li>
          <li v-for="part in block.setUp?.parts" :key="part.label"><b>{{ part.label }}</b> {{ part.side ? `${SYSTEMS[system][part.side]} ${part.text}` : part.text }}</li>
        </ol>
        <button v-if="block.setUp && waiting" type="button" class="btn gold" @click="emit('ready')">{{ block.setUp.done }}</button>
        <button type="button" class="link" :aria-expanded="helping === i" @click="helping = helping === i ? -1 : i">Claude isn’t running</button>
        <div v-if="helping === i" class="fix">
          <p>Go to your terminal. If you closed it: {{ SYSTEMS[system].open }}</p>
          <p>Copy this command, paste it there, and press Enter. It starts Claude in your {{ PROJECTS_FOLDER }} folder.</p>
          <pre>{{ START_CLAUDE[system] }}</pre>
          <button type="button" class="btn" @click="copy(START_CLAUDE[system], 'start')">{{ copied === "start" ? "Copied" : "Copy command" }}</button>
        </div>
      </div>
    </div>
    </template>
    <p v-if="hasCommand" class="quiet">Commands can change your computer. Only run one if you know what it does.</p>
    <p v-if="failed !== -1" class="err" role="alert">Copying is blocked here. Select the text instead.</p>
  </div>
</template>
