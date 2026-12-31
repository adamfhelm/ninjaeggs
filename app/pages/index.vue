<script setup lang="ts">
const source = ref(""); // data URLs
const result = ref("");
const prompt = ref("");
const pending = ref(false);
const dragging = ref(false);
const error = ref("");
const cost = ref<number | null>(null);

async function load(file?: File | null) {
  if (!file || pending.value) return;
  error.value = "";
  try {
    source.value = await readPicture(file);
    result.value = "";
  } catch (e: any) {
    error.value = e.message;
  }
}

function pick(e: Event) {
  const input = e.target as HTMLInputElement;
  load(input.files?.[0]);
  input.value = ""; // so picking the same file again still counts as a change
}

// Listen on the whole window: a picture dropped beside the box would otherwise
// make the browser leave the page to open it.
function onDragOver(e: DragEvent) {
  e.preventDefault();
  dragging.value = true;
}
function onDragLeave(e: DragEvent) {
  if (!e.relatedTarget) dragging.value = false; // left the window
}
function onDrop(e: DragEvent) {
  e.preventDefault();
  dragging.value = false;
  const file = e.dataTransfer?.files[0];
  if (file) load(file);
  else error.value = "Drop a picture file from your computer.";
}
function onPaste(e: ClipboardEvent) {
  const file = [...(e.clipboardData?.files ?? [])].find((f) => f.type.startsWith("image/"));
  if (file) load(file);
}
onMounted(() => {
  window.addEventListener("dragover", onDragOver);
  window.addEventListener("dragleave", onDragLeave);
  window.addEventListener("drop", onDrop);
  window.addEventListener("paste", onPaste);
});
onBeforeUnmount(() => {
  window.removeEventListener("dragover", onDragOver);
  window.removeEventListener("dragleave", onDragLeave);
  window.removeEventListener("drop", onDrop);
  window.removeEventListener("paste", onPaste);
});

async function submit() {
  if (pending.value || !source.value || !prompt.value.trim()) return;
  pending.value = true;
  error.value = "";
  try {
    const res = await $fetch<{ image: string; usage: { cost?: number | null } }>("/api/edit", {
      method: "POST",
      body: { prompt: prompt.value, image: source.value },
    });
    result.value = res.image;
    cost.value = res.usage.cost ?? null;
  } catch (e: any) {
    error.value = e?.data?.message || e?.message || "Something went wrong.";
  } finally {
    pending.value = false;
  }
}

function keepEditing() {
  source.value = result.value;
  result.value = "";
  prompt.value = "";
}

const fileName = computed(() => `edited.${result.value.match(/^data:image\/(\w+)/)?.[1]?.replace("jpeg", "jpg") ?? "png"}`);
</script>

<template>
  <h1>Nano Banana</h1>

  <div class="panes">
    <label class="pane drop" :class="{ dragging }">
      <input type="file" accept="image/*" :disabled="pending" @change="pick" />
      <img v-if="source" :src="source" alt="Your picture" />
      <span v-else><strong>Drop a picture here</strong><br />or click to choose one, or paste it</span>
    </label>
    <div class="pane" aria-live="polite">
      <img v-if="result" :src="result" alt="Edited picture" :class="{ stale: pending }" />
      <span v-else>{{ pending ? "Making your picture…" : "Your new picture will show up here" }}</span>
    </div>
  </div>

  <form @submit.prevent="submit">
    <label for="prompt">What should change?</label>
    <textarea id="prompt" v-model="prompt" rows="3" placeholder="e.g. Make it look like a watercolor painting" @keydown.meta.enter="submit" @keydown.ctrl.enter="submit" />
    <div class="row">
      <button :disabled="pending || !source || !prompt.trim()">{{ pending ? "Working…" : result ? "Try again" : "Change picture" }}</button>
      <template v-if="result && !pending">
        <a class="button" :href="result" :download="fileName">Download</a>
        <button type="button" class="plain" @click="keepEditing">Edit the new picture</button>
        <span v-if="cost != null" class="muted">Cost ${{ cost.toFixed(3) }}</span>
      </template>
    </div>
  </form>
  <p v-if="error" class="error" role="alert">{{ error }}</p>
</template>
