<script setup lang="ts">
// Walks someone through running commands: open the terminal, then copy, paste and run each one.
// A website can't open a plain terminal, so the first part says how to.
const props = defineProps<{ guide: TerminalSteps }>();

const SYSTEMS: Record<System, { name: string; open: string; paste: string }> = {
  mac: { name: "Mac", open: "Press Command and Space together, type “Terminal”, and press Return.", paste: "press Command and V together" },
  windows: { name: "Windows", open: "Press the Windows key, type “PowerShell”, and press Enter.", paste: "press Ctrl and V together" },
  linux: { name: "Linux", open: "Press Ctrl, Alt and T together, or find Terminal in your apps.", paste: "press Ctrl, Shift and V together" },
};

function detect(): System {
  const agent = import.meta.client ? navigator.userAgent : "";
  if (/windows/i.test(agent)) return "windows";
  return /linux|x11/i.test(agent) ? "linux" : "mac";
}

const system = ref<System>(detect());
const at = ref(0); // 0 is opening the terminal, then one for each command
const copied = ref(false);
const blocked = ref(false);
const items = ref<HTMLElement[]>([]);

const textOf = (c: TerminalCommand) => (typeof c.text === "string" ? c.text : c.text[system.value]);
const openHelp = computed(() => props.guide.where === "vscode"
  ? `In VS Code, with your ${props.guide.folder ?? "project"} folder open, choose Terminal in the top menu, then New Terminal. It opens at the bottom of the window, already in that folder.`
  : SYSTEMS[system.value].open);

watch(system, () => { copied.value = false; });

async function show(i: number) {
  at.value = i;
  copied.value = false;
  blocked.value = false;
  await nextTick();
  items.value[i]?.focus();
}
async function copy(command: TerminalCommand) {
  try {
    await navigator.clipboard.writeText(textOf(command));
    blocked.value = false;
  } catch {
    blocked.value = true;
  }
  copied.value = true; // either way, pasting comes next
}
</script>

<template>
  <div class="guide">
    <div class="guide-system">
      <label for="system">Your computer</label>
      <select id="system" v-model="system"><option v-for="(s, id) in SYSTEMS" :key="id" :value="id">{{ s.name }}</option></select>
    </div>
    <ol>
      <li :ref="(el) => { if (el) items[0] = el as HTMLElement }" tabindex="-1" :class="{ now: at === 0, done: at > 0 }">
        <h2>1. Open your terminal</h2>
        <template v-if="at === 0">
          <p>{{ openHelp }}</p>
          <button type="button" class="btn" @click="show(1)">My terminal is open</button>
        </template>
        <button v-else type="button" class="link" aria-label="Show again: Open your terminal" @click="show(0)">Show again</button>
      </li>
      <li
        v-for="(command, i) in guide.commands"
        :key="i"
        :ref="(el) => { if (el) items[i + 1] = el as HTMLElement }"
        tabindex="-1"
        :class="{ now: at === i + 1, done: at > i + 1 }"
      >
        <h2>{{ i + 2 }}. {{ command.label }}</h2>
        <template v-if="at === i + 1">
          <p v-if="command.before">{{ command.before }}</p>
          <p>Copy this command:</p>
          <pre>{{ textOf(command) }}</pre>
          <button type="button" class="btn" @click="copy(command)">{{ copied && !blocked ? "Copied" : "Copy command" }}</button>
          <div v-if="copied" class="guide-paste" role="status">
            <p v-if="blocked" class="err">Copying is blocked here. Select the command above and copy it yourself.</p>
            <p><b>Now paste it.</b> Click inside the terminal window, {{ SYSTEMS[system].paste }}, then press Enter.</p>
            <p>{{ command.after }}</p>
          </div>
          <button v-if="copied" type="button" class="btn" @click="show(i + 2)">{{ i + 1 < guide.commands.length ? "Done, what’s next?" : "Done" }}</button>
        </template>
        <button v-else-if="at > i + 1" type="button" class="link" :aria-label="`Show again: ${command.label}`" @click="show(i + 1)">Show again</button>
      </li>
    </ol>
    <p class="quiet">Commands can change your computer. Only run one if you know what it does.</p>
  </div>
</template>
