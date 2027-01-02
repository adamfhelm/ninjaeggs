<script setup lang="ts">
const egg = await useEgg();
const { saved, ready, isReadyFor, progressOf, hasStarted } = useNinja();

const { data: omelettes } = await useFetch<Omelette[]>("/api/omelettes", { default: () => [] });
const partOf = computed(() => omelettes.value.filter((o) => (egg.sample || !o.sample) && [o.pan, ...o.eggs].some((e) => e.slug === egg.slug)));

const hatched = computed(() => progressOf(egg).hatched);
const notes = computed(() => saved.value.notes[egg.slug] ?? []);

// This page lists every command at once, instead of walking through them
const commandBlocks = (step: Step): CodeBlock[] => (step.terminal?.commands ?? []).flatMap((c): CodeBlock[] =>
  typeof c.text === "string"
    ? [{ kind: "command", label: c.label, text: c.text }]
    : [
        { kind: "command", label: `${c.label} on a Mac or Linux`, text: c.text.mac },
        { kind: "command", label: `${c.label} on Windows, in PowerShell`, text: c.text.windows },
      ],
);
function blocksOf(step: Step): CodeBlock[] {
  const commands = commandBlocks(step);
  const code = step.code ?? [];
  return step.terminal?.codeFirst ? [...code, ...commands] : [...commands, ...code];
}

useSeoMeta({ title: egg.name, description: egg.about, ogTitle: egg.name, ogDescription: egg.about });
</script>

<template>
  <main class="wrap page">
    <div>
      <NuxtLink class="back" to="/recipes">All recipes and eggs</NuxtLink>
      <h1>{{ egg.name }}</h1>
      <p>{{ egg.about }}</p>
      <NeedsAdds :egg="egg" check />
      <EggFacts :egg="egg" />
      <BeforeYouStart v-if="egg.prerequisite" :item="egg.prerequisite" :done="isReadyFor(egg)" />
      <div class="row">
        <p v-if="hatched"><b>You’ve hatched this egg.</b></p>
        <NuxtLink v-else class="btn gold" :to="`/eggs/${egg.slug}`">{{ hasStarted(egg.slug) ? "Keep building" : egg.kind === "pan" ? "Hatch your pan" : "Hatch this egg" }}</NuxtLink>
      </div>
      <section v-for="(sprint, i) in egg.sprints" :key="i">
        <h2>{{ sprint.goal }}</h2>
        <ol class="recipe">
          <li v-for="(step, j) in sprint.steps" :key="j">
            <h3>{{ step.name }}</h3>
            <p>{{ step.text }}</p>
            <p v-if="step.link"><a :href="step.link.url" target="_blank" rel="noopener">{{ step.link.label }}</a></p>
            <p v-if="step.notice" class="notice">{{ step.notice }}</p>
            <BehindTheScenes v-if="step.explain" :info="step.explain" />
            <CodeBlocks v-if="step.terminal || step.code" :blocks="blocksOf(step)" />
          </li>
        </ol>
      </section>
    </div>
    <aside>
      <div class="pod"><NinjaEgg :key="String(ready)" :progress="5" :size="220" :theme="hatched ? 'golden' : egg.theme" /></div>
      <dl class="facts">
        <div><dt>Made by</dt><dd>{{ egg.by }}</dd></div>
        <div><dt>How it uses AI</dt><dd>{{ egg.category }}. {{ egg.ai }}</dd></div>
        <div><dt>Have ready</dt><dd>{{ egg.haveReady }}</dd></div>
        <div><dt>Level</dt><dd>{{ egg.level }}</dd></div>
        <div v-if="partOf.length"><dt>Part of</dt><dd v-for="o in partOf" :key="o.slug"><NuxtLink :to="`/recipes/${o.slug}`">{{ o.name }}</NuxtLink></dd></div>
        <div v-if="notes.length"><dt>Your notes, only visible to you</dt><dd v-for="(note, i) in notes" :key="i">{{ note }}</dd></div>
      </dl>
    </aside>
  </main>
</template>
