<script setup lang="ts">
const omelette = await useOmelette();
const { ready, omeletteProgress, hasStarted, isHatched } = useNinja();

const progress = computed(() => omeletteProgress(omelette));
const all = [omelette.pan, ...omelette.eggs];
const made = all.filter((e): e is EggSummary => !e.soon);
const soon = all.length - made.length;
const soFar = soon ? " so far" : "";
const minutes = made.reduce((n, e) => n + e.minutes, 0);
const time = minutes < 90 ? `${minutes} minutes or less` : `${Math.ceil(minutes / 30) / 2} hours or less`;
const cost = totalCost(made.flatMap((e) => e.costs));

const button = computed(() => {
  const next = progress.value.next;
  if (!next) return "";
  if (hasStarted(next.slug)) return `Keep building ${next.name}`;
  return next.kind === "pan" ? `Start with ${next.name}` : `Next egg: ${next.name}`;
});

useSeoMeta({ title: omelette.name, description: omelette.promise, ogTitle: omelette.name, ogDescription: omelette.promise });
</script>

<template>
  <main>
    <section class="night">
      <div class="wrap lead">
        <div>
          <NuxtLink class="back" to="/recipes">All recipes</NuxtLink>
          <p v-if="omelette.sample" class="notice">This is a sample. It only appears on your computer.</p>
          <h1>{{ omelette.name }}</h1>
          <p class="promise"><b>You’ll end up with:</b> {{ omelette.promise }}</p>
          <template v-if="ready">
            <p><b>{{ progress.status }}</b></p>
            <NuxtLink v-if="progress.next" class="btn gold" :to="`/eggs/${progress.next.slug}`">{{ button }}</NuxtLink>
            <p v-else-if="progress.waitingFor" class="notice">You’re all caught up. Next is {{ progress.waitingFor.name }}, and it’s coming soon.</p>
            <template v-else>
              <p>Every egg is folded into your project, and it works as one app. You made this.</p>
              <NuxtLink class="btn gold" to="/recipes">Pick another recipe</NuxtLink>
            </template>
          </template>
          <p v-else class="quiet">Loading your progress…</p>
        </div>
        <PanArt :eggs="omelette.eggs.length" :hatched="progress.hatched" :whole="progress.done" />
      </div>
    </section>

    <section class="wrap body recipes">
      <dl class="price">
        <div><dt>Time{{ soFar }}</dt><dd>{{ time }}</dd></div>
        <div><dt>Cost{{ soFar }}</dt><dd>{{ cost }}</dd></div>
      </dl>
      <p class="quiet">This includes {{ omelette.pan.name }}. Something you pay for once a month covers every egg that uses it.{{ soon ? ` ${plural(soon, "egg")} ${soon === 1 ? "is" : "are"} still being made, so these totals will grow.` : "" }}</p>

      <section>
        <h2>First, your pan</h2>
        <p class="quiet">{{ isHatched(omelette.pan) ? "You’ve already done this." : "You only do this once. Every recipe made in it starts from here." }}</p>
        <div class="cards one"><EggCard :egg="omelette.pan" parts /></div>
      </section>
      <section>
        <h2>Then add {{ omelette.eggs.length }} eggs, in this order</h2>
        <div class="cards one"><EggCard v-for="(e, i) in omelette.eggs" :key="e.slug" :egg="e" :number="i + 1" parts /></div>
      </section>
    </section>
  </main>
</template>
