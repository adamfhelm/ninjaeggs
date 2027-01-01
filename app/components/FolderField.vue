<script setup lang="ts">
// Asks where the ai-projects folder is, so terminal links can open there. A website can't look it up.
const props = defineProps<{ label: string; button: string; windows?: boolean }>();
const emit = defineEmits<{ saved: [] }>();
const { saved } = useNinja();

const id = useId();
const folder = ref(""); // starts empty: a filled-in path looks like it came with the site
const example = computed(() => props.windows ? `C:\\Users\\yourname\\${PROJECTS_FOLDER}` : `/Users/yourname/${PROJECTS_FOLDER}`);
const error = ref("");

function save() {
  const path = cleanFolder(folder.value);
  if (!path) {
    error.value = `We can’t find the folder in that. Paste the whole line the terminal printed. It ends in ${PROJECTS_FOLDER}, like ${example.value}.`;
    return;
  }
  saved.value.folder = path;
  emit("saved");
}
</script>

<template>
  <div class="field">
    <label :for="id">{{ label }}</label>
    <input :id="id" v-model="folder" class="folder" :placeholder="`Example: ${example}`" autocomplete="off" spellcheck="false" @input="error = ''" @keydown.enter.prevent="save">
    <p class="err" role="alert">{{ error }}</p>
    <button type="button" class="btn" @click="save">{{ button }}</button>
  </div>
</template>
