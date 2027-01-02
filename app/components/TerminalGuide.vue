<script setup lang="ts">
// Walks someone through running commands: open the terminal, then copy, paste and run each one.
// A website can't open a plain terminal, so the first part says how to.
const props = defineProps<{ guide: TerminalSteps }>();
const emit = defineEmits<{ finish: [] }>();

const system = useSystem();
const lastAt = computed(() => props.guide.commands.length + (props.guide.play ? 2 : 1));
const at = ref(0); // 0 is opening the terminal, then one for each command
const reached = ref(0); // the furthest they've got, so looking back keeps the ticks
const copied = ref(false);
const blocked = ref(false);
const items = ref<HTMLElement[]>([]);

const textOf = (c: TerminalCommand) => (typeof c.text === "string" ? c.text : c.text[system.value]);
const opening = computed(() => props.guide.opening ?? { label: "Put a terminal beside this page", text: [], done: "I can see both, side by side" });
const labels = computed(() => [opening.value.label, ...props.guide.commands.map((c) => c.label), ...(props.guide.last ? [props.guide.last.label] : []), ...(props.guide.play ? [props.guide.play.label] : [])]);
const isDone = (i: number) => i < reached.value && i !== at.value;
const commandAt = (i: number) => props.guide.commands[i - 1];
const beforeOf = (c: TerminalCommand) => (typeof c.before === "object" ? c.before[system.value] : c.before);

const full = useFullScreen();

// The terminal comes after this page has moved over. A narrower window shows that it has, and there's a button in case we miss it.
const placed = ref(false);
const isNarrow = () => window.outerWidth <= window.screen.availWidth * 0.6;
let width = 0; // the last one it settled at
let leftFull = false;
let settling: ReturnType<typeof setTimeout> | undefined;
function resized() {
  if (isNarrow()) placed.value = true;
  clearTimeout(settling);
  settling = setTimeout(() => { // the window slides into place, and the page moves around until it stops
    if (leftFull || window.outerWidth < width - 40) spotlight();
    leftFull = false;
    width = window.outerWidth;
  }, 250);
}
// Leaving full screen can keep the same width
watch(full, (now, before) => {
  if (before && !now) leftFull = true;
  resized();
});
onMounted(() => {
  width = window.outerWidth;
  if (isNarrow()) placed.value = true;
  window.addEventListener("resize", resized);
});
onBeforeUnmount(() => {
  clearTimeout(settling);
  window.removeEventListener("resize", resized);
});

// Shrinking the window moves everything on the page, so this brings their eye back to where they were
const lit = ref(false);
async function spotlight() {
  const item = items.value[0];
  if (at.value !== 0 || props.guide.opening || !item) return;
  lit.value = true;
  await nextTick(); // the highlight leaves room for the bar at the top
  item.focus({ preventScroll: true });
  item.scrollIntoView({ block: "start" });
}
function place() {
  placed.value = true;
  items.value[0]?.focus();
}

watch(system, () => { copied.value = false; });

// Parts look alike, so an instant swap is easy to miss. Finishing one ticks it off, then it folds away as the next one opens.
const finishing = ref(-1); // the part being ticked off
const moved = ref(false);
const isStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const bringIntoView = (i: number) => items.value[i]?.scrollIntoView({ block: "nearest", behavior: isStill() ? "auto" : "smooth" });
let ticking: ReturnType<typeof setTimeout> | undefined;
onBeforeUnmount(() => clearTimeout(ticking));

function finishPart() {
  if (finishing.value !== -1) return; // a double click
  finishing.value = at.value;
  ticking = setTimeout(() => {
    const wasLast = at.value === lastAt.value;
    finishing.value = -1;
    if (wasLast && props.guide.last?.open) emit("finish");
    else show(Math.max(at.value + 1, reached.value));
  }, 650);
}
async function show(i: number) {
  if (finishing.value !== -1) return;
  at.value = i;
  reached.value = Math.max(reached.value, i);
  lit.value = false;
  moved.value = true;
  copied.value = false;
  blocked.value = false;
  await nextTick();
  items.value[i]?.focus({ preventScroll: true });
}
// For when the walkthrough itself has just appeared
async function enter() {
  await show(0);
  bringIntoView(0);
}
defineExpose({ enter });

// Their own site has a "Back to Ninjaeggs" button. It can find this tab because the link above opens it with rel="opener".
// Someone who went straight to playing may not have seen the last part, so coming back finishes the step from either one.
const opened = ref(false);
function openSite() {
  opened.value = true;
  window.name = "ninjaeggs"; // how their site brings this tab back to the front
}
function cameBack(e: MessageEvent) {
  const site = props.guide.last?.open?.url;
  if (e.data !== "ninjaeggs:back" || !site || e.origin !== new URL(site).origin) return;
  if (opened.value && props.guide.play && at.value >= lastAt.value - 1 && finishing.value === -1) emit("finish");
}
onMounted(() => window.addEventListener("message", cameBack));
onBeforeUnmount(() => window.removeEventListener("message", cameBack));

function slide(el: Element, done: () => void, opens: boolean) {
  const body = el as HTMLElement;
  const end = () => {
    body.style.overflow = "";
    if (opens) bringIntoView(at.value);
    done();
  };
  if (isStill()) return end();
  const frames = [{ height: "0px", opacity: 0 }, { height: `${body.offsetHeight}px`, opacity: 1 }];
  body.style.overflow = "hidden";
  const motion = body.animate(opens ? frames : frames.reverse(), { duration: 380, delay: opens ? 120 : 0, easing: "cubic-bezier(.3, 0, .1, 1)", fill: "both" });
  motion.onfinish = () => { end(); motion.cancel(); };
}
const open = (el: Element, done: () => void) => slide(el, done, true);
const fold = (el: Element, done: () => void) => slide(el, done, false);

async function copy(command: TerminalCommand) {
  try {
    await navigator.clipboard.writeText(textOf(command));
    blocked.value = false;
  } catch {
    blocked.value = true;
  }
  copied.value = true; // either way, pasting comes next
  await nextTick();
  bringIntoView(at.value);
}
</script>

<template>
  <div class="guide">
    <div v-if="guide.commands.length" class="guide-system">
      <label for="system">Your computer</label>
      <select id="system" v-model="system"><option v-for="(s, id) in SYSTEMS" :key="id" :value="id">{{ s.name }}</option></select>
    </div>
    <ol>
      <li v-for="(label, i) in labels" :key="i" :ref="(el) => { if (el) items[i] = el as HTMLElement }" tabindex="-1" :class="{ now: at === i, done: isDone(i) || finishing === i, arrived: moved && at === i && finishing !== i, lit: lit && i === 0 }">
        <div class="guide-head">
          <h2><span class="guide-number"><template v-if="isDone(i) || finishing === i"><span class="guide-tick" role="img" aria-label="Done">✓</span></template><template v-else>{{ i + 1 }}</template></span>{{ label }}</h2>
          <span v-if="at === i" class="guide-place">{{ finishing === i ? "Done!" : `${i + 1} of ${labels.length}` }}</span>
          <button v-else-if="isDone(i)" type="button" class="link" :aria-label="`Show again: ${label}`" @click="show(i)">Show again</button>
        </div>
        <Transition :css="false" @enter="open" @leave="fold">
          <div v-if="at === i" class="guide-body" :inert="finishing === i">
            <template v-if="i === 0">
              <p v-for="line in opening.text" :key="line">{{ line }}</p>
              <template v-if="!guide.opening">
                <div role="status"><p v-if="full" class="notice">Leave full screen first: {{ SYSTEMS[system].leaveFull }}.</p></div>
                <p><b>Move this page to the left half of your screen.</b> {{ SYSTEMS[system].left }}</p>
                <button v-if="!placed" type="button" class="btn" @click="place">It’s on the left</button>
                <div class="then" role="status">
                  <template v-if="placed">
                    <p><b>Now open your terminal.</b> {{ SYSTEMS[system].open }}</p>
                    <p><b>Move it to the right half.</b> {{ SYSTEMS[system].right }}</p>
                    <p><b>Dial in the display.</b> Drag the edges of both windows until they sit side by side, with nothing overlapping. Take a second to get it comfortable, because you’ll go back and forth between them.</p>
                  </template>
                </div>
              </template>
              <button v-if="guide.opening || placed" type="button" class="btn" @click="finishPart">{{ opening.done }}</button>
            </template>
            <template v-else-if="commandAt(i)">
              <p v-if="commandAt(i)!.before">{{ beforeOf(commandAt(i)!) }}</p>
              <p>Copy this command:</p>
              <pre>{{ textOf(commandAt(i)!) }}</pre>
              <button type="button" class="btn" @click="copy(commandAt(i)!)">{{ copied && !blocked ? "✓ Copied" : "Copy command" }}</button>
              <div v-if="copied" class="guide-paste" role="status">
                <p v-if="blocked" class="err">Copying is blocked here. Select the text above and copy it yourself.</p>
                <p><b>Now paste it.</b> Click inside the terminal window, {{ SYSTEMS[system].paste }}, then press Enter.</p>
                <p>{{ commandAt(i)!.after }}</p>
              </div>
              <button v-if="copied" type="button" class="btn" @click="finishPart">{{ i + 1 < labels.length ? "Done, what’s next?" : "Done" }}</button>
            </template>
            <template v-else-if="guide.play && i === lastAt">
              <p v-for="line in guide.play.text" :key="line">{{ line }}</p>
              <button type="button" class="btn gold" @click="finishPart">{{ guide.play.done }}</button>
            </template>
            <template v-else-if="guide.last">
              <template v-if="guide.last.open">
                <p v-for="line in guide.last.text" :key="line">{{ line }}</p>
                <a class="btn gold" :href="guide.last.open.url" target="_blank" rel="opener" @click="openSite">{{ guide.last.open.label }}</a>
              </template>
              <slot v-else />
              <button type="button" class="btn" @click="finishPart">{{ guide.last.done }}</button>
            </template>
          </div>
        </Transition>
      </li>
    </ol>
    <p v-if="guide.commands.length" class="quiet">Commands can change your computer. Only run one if you know what it does.</p>
  </div>
</template>
