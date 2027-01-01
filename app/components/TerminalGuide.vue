<script setup lang="ts">
// Walks someone through running commands: open the terminal, then copy, paste and run each one.
// A website can't open a plain terminal, so the first part says how to.
const props = defineProps<{ guide: TerminalSteps }>();
const emit = defineEmits<{ finish: [] }>();

const system = useSystem();
const lastAt = computed(() => props.guide.commands.length + 1);
const at = ref(0); // 0 is opening the terminal, then one for each command
const copied = ref(false);
const blocked = ref(false);
const items = ref<HTMLElement[]>([]);

const textOf = (c: TerminalCommand) => (typeof c.text === "string" ? c.text : c.text[system.value]);
const opening = computed(() => props.guide.opening ?? { label: "Put a terminal beside this page", text: [], done: "I can see both" });
const beforeOf = (c: TerminalCommand) => (typeof c.before === "object" ? c.before[system.value] : c.before);

const full = useFullScreen();

// The terminal comes after this page has moved over. A narrower window shows that it has, and there's a button in case we miss it.
const placed = ref(false);
const checkWidth = () => { if (window.outerWidth <= window.screen.availWidth * 0.6) placed.value = true; };
onMounted(() => {
  checkWidth();
  window.addEventListener("resize", checkWidth);
});
onBeforeUnmount(() => window.removeEventListener("resize", checkWidth));
function place() {
  placed.value = true;
  items.value[0]?.focus();
}

watch(system, () => { copied.value = false; });

async function show(i: number) {
  at.value = i;
  copied.value = false;
  blocked.value = false;
  await nextTick();
  items.value[i]?.focus();
}
function endLast() {
  if (props.guide.last?.open) emit("finish");
  else show(lastAt.value + 1);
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
    <div v-if="guide.commands.length" class="guide-system">
      <label for="system">Your computer</label>
      <select id="system" v-model="system"><option v-for="(s, id) in SYSTEMS" :key="id" :value="id">{{ s.name }}</option></select>
    </div>
    <ol>
      <li :ref="(el) => { if (el) items[0] = el as HTMLElement }" tabindex="-1" :class="{ now: at === 0, done: at > 0 }">
        <h2>1. {{ opening.label }}</h2>
        <template v-if="at === 0">
          <p v-for="line in opening.text" :key="line">{{ line }}</p>
          <template v-if="!guide.opening">
            <div role="status"><p v-if="full" class="notice">Leave full screen first: {{ SYSTEMS[system].leaveFull }}.</p></div>
            <p><b>Move this page to the left half of your screen.</b> {{ SYSTEMS[system].left }}</p>
            <button v-if="!placed" type="button" class="btn" @click="place">It’s on the left</button>
            <div class="then" role="status">
              <template v-if="placed">
                <p><b>Now open your terminal.</b> {{ SYSTEMS[system].open }}</p>
                <p><b>Move it to the right half.</b> {{ SYSTEMS[system].right }}</p>
              </template>
            </div>
          </template>
          <button v-if="guide.opening || placed" type="button" class="btn" @click="show(1)">{{ opening.done }}</button>
        </template>
        <button v-else type="button" class="link" :aria-label="`Show again: ${opening.label}`" @click="show(0)">Show again</button>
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
          <p v-if="command.before">{{ beforeOf(command) }}</p>
          <p>Copy this command:</p>
          <pre>{{ textOf(command) }}</pre>
          <button type="button" class="btn" @click="copy(command)">{{ copied && !blocked ? "Copied" : "Copy command" }}</button>
          <div v-if="copied" class="guide-paste" role="status">
            <p v-if="blocked" class="err">Copying is blocked here. Select the text above and copy it yourself.</p>
            <p><b>Now paste it.</b> Click inside the terminal window, {{ SYSTEMS[system].paste }}, then press Enter.</p>
            <p>{{ command.after }}</p>
          </div>
          <button v-if="copied" type="button" class="btn" @click="show(i + 2)">{{ i + 1 < guide.commands.length || guide.last ? "Done, what’s next?" : "Done" }}</button>
        </template>
        <button v-else-if="at > i + 1" type="button" class="link" :aria-label="`Show again: ${command.label}`" @click="show(i + 1)">Show again</button>
      </li>
      <li
        v-if="guide.last"
        :ref="(el) => { if (el) items[lastAt] = el as HTMLElement }"
        tabindex="-1"
        :class="{ now: at === lastAt, done: at > lastAt }"
      >
        <h2>{{ lastAt + 1 }}. {{ guide.last.label }}</h2>
        <template v-if="at === lastAt">
          <template v-if="guide.last.open">
            <p v-for="line in guide.last.text" :key="line">{{ line }}</p>
            <a class="btn gold" :href="guide.last.open.url" target="_blank" rel="noopener">{{ guide.last.open.label }}</a>
          </template>
          <slot v-else />
          <button type="button" class="btn" @click="endLast">{{ guide.last.done }}</button>
        </template>
        <button v-else-if="at > lastAt" type="button" class="link" :aria-label="`Show again: ${guide.last.label}`" @click="show(lastAt)">Show again</button>
      </li>
    </ol>
    <p v-if="guide.commands.length" class="quiet">Commands can change your computer. Only run one if you know what it does.</p>
  </div>
</template>
