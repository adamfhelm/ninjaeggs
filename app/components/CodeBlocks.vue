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
}
</script>

<template>
  <div class="codes">
    <div v-for="(block, i) in blocks" :key="i" class="code">
      <div class="code-head">
        <b>{{ block.label }}</b>
        <button type="button" class="link" :class="{ 'no-computer': block.forClaude }" :aria-label="`Copy: ${block.label}`" @click="copy(block.text, i)">{{ copied === i ? "Copied" : "Copy" }}</button>
      </div>
      <pre :class="{ 'no-computer': block.forClaude }">{{ block.text }}</pre>
      <p v-if="block.note" class="code-note">{{ block.note }}</p>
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
    <p v-if="hasCommand" class="quiet">Commands can change your computer. Only run one if you know what it does.</p>
    <p v-if="failed !== -1" class="err" role="alert">Copying is blocked here. Select the text instead.</p>
  </div>
</template>
