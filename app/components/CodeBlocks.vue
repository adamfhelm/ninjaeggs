<script setup lang="ts">
const props = defineProps<{ blocks: CodeBlock[] }>();
const hasCommand = computed(() => props.blocks.some((b) => b.kind === "command"));
const copied = ref(-1);
const failed = ref(false);

// Links that Claude Code registers with the computer. They fill in the prompt but never send it.
// https://code.claude.com/docs/en/deep-links
const OPENERS = {
  terminal: { label: "Open in a terminal", url: "claude-cli://open?q=" },
  vscode: { label: "Open in VS Code", url: "vscode://anthropic.claude-code/open?prompt=" },
};
const openers = computed(() => new Set(props.blocks.flatMap((b) => b.openIn ?? [])));

async function copy(i: number) {
  failed.value = false;
  try {
    await navigator.clipboard.writeText(props.blocks[i]!.text);
    copied.value = i;
  } catch {
    failed.value = true;
  }
}
</script>

<template>
  <div class="codes">
    <div v-for="(block, i) in blocks" :key="i" class="code">
      <div class="code-head">
        <b>{{ block.label }}</b>
        <button type="button" class="link" :aria-label="`Copy: ${block.label}`" @click="copy(i)">{{ copied === i ? "Copied" : "Copy" }}</button>
      </div>
      <pre>{{ block.text }}</pre>
      <a v-if="block.openIn" class="btn open-in" :href="OPENERS[block.openIn].url + encodeURIComponent(block.text)">{{ OPENERS[block.openIn].label }}</a>
    </div>
    <p v-if="openers.size" class="quiet open-in">
      This opens Claude Code on your computer with the prompt filled in. Nothing is sent until you press Enter.
      <template v-if="openers.has('terminal')">If no terminal opens, run “claude” in one yourself, send it a message, and try again.</template>
      <template v-if="openers.has('vscode')">If nothing opens, check that VS Code has the Claude Code extension.</template>
    </p>
    <p v-if="hasCommand" class="quiet">Commands can change your computer. Only run one if you know what it does.</p>
    <p v-if="failed" class="err" role="alert">Copying is blocked here. Select the text instead.</p>
  </div>
</template>
