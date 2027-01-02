<script setup lang="ts">
// A message people make their own before they copy it to Claude. What they type is saved in this browser.
// Parts in [brackets] are blanks: one click selects the whole blank, so typing replaces it.
const props = defineProps<{ block: CodeBlock; id: string }>();
const { saved, ready } = useNinja();

const text = computed({
  get: () => saved.value.edits?.[props.id] ?? props.block.text,
  set: (value) => {
    const { [props.id]: _, ...others } = saved.value.edits ?? {};
    saved.value.edits = value === props.block.text ? others : { ...others, [props.id]: value };
    copied.value = "";
  },
});
const blanks = computed(() => (props.block.text.match(/\[[^\]]+\]/g) ?? []).filter((b) => text.value.includes(b)));
const changed = computed(() => text.value !== props.block.text);

function pickBlank(e: MouseEvent) {
  const box = e.target as HTMLTextAreaElement;
  if (box.selectionStart !== box.selectionEnd) return; // they're selecting something themselves
  for (const b of blanks.value) {
    const start = box.value.indexOf(b);
    if (box.selectionStart > start && box.selectionStart < start + b.length) return box.setSelectionRange(start, start + b.length);
  }
}

const copied = ref<"" | "yes" | "blocked">("");
async function copy() {
  try {
    await navigator.clipboard.writeText(text.value);
    copied.value = "yes";
  } catch {
    copied.value = "blocked";
  }
}
</script>

<template>
  <div class="code">
    <div class="code-head">
      <label :for="`edit-${id}`"><b>{{ block.label }}</b></label>
      <button v-if="changed" type="button" class="link" @click="text = block.text">Put the original back</button>
    </div>
    <p :id="`hint-${id}`" class="hint">Make it yours right here. Click a part in [brackets] and type over it, then change anything else you like.</p>
    <textarea :id="`edit-${id}`" v-model="text" rows="9" maxlength="5000" :readonly="!ready" :aria-describedby="`hint-${id}`" @click="pickBlank" />
    <button type="button" class="btn gold" :disabled="!text.trim()" @click="copy">{{ copied === "yes" ? "✓ Copied" : "Copy message" }}</button>
    <div role="status">
      <p v-if="copied === 'blocked'" class="err">Copying is blocked here. Select the text above and copy it yourself.</p>
      <p v-if="copied && blanks.length" class="hint">You haven’t filled in {{ blanks.join(" or ") }} yet. Fill it in and copy again, or let Claude ask you about it.</p>
    </div>
    <p v-if="block.note" class="code-note">{{ block.note }}</p>
  </div>
</template>

<style scoped>
.hint { margin-bottom: 10px; }
.btn + div .hint { margin: 12px 0 0; }
textarea { display: block; font: 15px/1.6 ui-monospace, Menlo, Consolas, monospace; resize: vertical; field-sizing: content; min-height: 150px; }
</style>
