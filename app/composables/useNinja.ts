export const blankNinja = (): SavedNinja => ({ version: 2, progress: {}, confirmed: [], notes: {}, draft: null });

const blankSprint = (): Draft["sprints"][number] => ({
  goal: "",
  steps: PIECES.map(() => ({ name: "", text: "", code: "", done: "" })),
});

export const blankDraft = (): Draft => ({
  name: "", about: "", category: "Prompting", ai: "", needs: "", needsFirst: "", adds: "", fold: "", level: "Beginner", minutes: "", cost: "", theme: "forest",
  sprints: [blankSprint()],
});

/** The visitor's own progress. plugins/ninja.client.ts loads and saves it. */
export function useNinja() {
  const saved = useState<SavedNinja>("ninja", blankNinja);
  /** False on the server and until the browser's saved progress has loaded */
  const ready = useState("ninja-ready", () => false);
  const saveFailed = useState("ninja-save-failed", () => false);

  /** Counts the steps finished in a row, so a step added later is never credited to someone who hasn't done it */
  function progressOf(egg: EggSummary): Progress {
    const { sprint, done, hatched } = saved.value.progress[egg.slug] ?? { sprint: 0, done: [], hatched: false };
    if (hatched) return { sprint: egg.sprintCount - 1, step: STEPS, hatched };
    const missing = egg.stepIds[sprint]?.findIndex((id) => !done.includes(id)) ?? 0;
    return { sprint, step: missing === -1 ? STEPS : missing, hatched };
  }
  const hasStarted = (slug: string) => slug in saved.value.progress;

  const hatchedCount = computed(() => Object.values(saved.value.progress).filter((p) => p.hatched).length);
  const clout = computed(() => hatchedCount.value * CLOUT.hatch);
  const created = 0; // publishing isn't open yet
  const rank = computed(() => rankFor(clout.value, created));
  const nextRank = computed(() => {
    const next = RANKS[rank.value + 1];
    if (!next) return "You’ve reached the top rank.";
    const needs = [];
    if (next.clout > clout.value) needs.push(`earn ${next.clout - clout.value} more clout`);
    if (next.created > created) needs.push(`create ${plural(next.created - created, "egg")}`);
    return `To become ${next.name}, ${needs.join(" and ")}.`;
  });

  const isHatched = (egg: AnyEgg) => !egg.soon && progressOf(egg).hatched;

  /** How far they are with a recipe. It's worked out from their eggs, so there's nothing extra to save. */
  function omeletteProgress(o: Omelette) {
    const all = [o.pan, ...o.eggs];
    const left = all.filter((e) => !isHatched(e));
    const have = new Set(all.filter(isHatched).flatMap((e) => e.adds.map((p) => p.id)));
    const hatched = o.eggs.filter(isHatched).length;
    const next = left.find((e): e is EggSummary => !e.soon && e.needs.every((p) => have.has(p.id)));
    const done = left.length === 0;
    let status = `${hatched} of ${o.eggs.length} eggs hatched`;
    if (done) status = `All ${o.eggs.length} eggs hatched. It’s an omelette!`;
    else if (!isHatched(o.pan)) status = `Start by hatching ${o.pan.name}`;
    else if (left.length === 1 && next) status = "One egg away";
    return { hatched, done, next, waitingFor: next ? undefined : left[0], status };
  }

  /** Opening /new saves a blank draft, which doesn't count */
  const hasDraft = computed(() => !!saved.value.draft && JSON.stringify({ ...blankDraft(), ...saved.value.draft }) !== JSON.stringify(blankDraft()));

  const isReadyFor = (egg: Egg) => !egg.prerequisite || saved.value.confirmed.includes(egg.prerequisite.id);
  function confirmPrerequisite(egg: Egg) {
    if (egg.prerequisite && !isReadyFor(egg)) saved.value.confirmed.push(egg.prerequisite.id);
  }

  const hasProgress = computed(() => Object.keys(saved.value.progress).length > 0 || saved.value.confirmed.length > 0);
  function resetProgress() {
    saved.value = { ...blankNinja(), draft: saved.value.draft };
  }

  function finishStep(egg: Egg, note?: string) {
    const { sprint, step } = progressOf(egg);
    if (step >= STEPS) return;
    if (note) (saved.value.notes[egg.slug] ??= []).push(note);
    const hatched = step + 1 === STEPS && sprint === egg.sprints.length - 1;
    const done = saved.value.progress[egg.slug]?.done ?? [];
    saved.value.progress[egg.slug] = { sprint, done: [...done, egg.stepIds[sprint]![step]!], hatched };
  }

  function startNextSprint(egg: Egg) {
    const { sprint, step } = progressOf(egg);
    if (step < STEPS || sprint >= egg.sprints.length - 1) return;
    saved.value.progress[egg.slug] = { sprint: sprint + 1, done: saved.value.progress[egg.slug]?.done ?? [], hatched: false };
  }

  function addSprint() {
    const sprints = saved.value.draft?.sprints;
    if (sprints && sprints.length < MAX_SPRINTS) sprints.push(blankSprint());
  }

  return { saved, ready, saveFailed, progressOf, hasStarted, isHatched, omeletteProgress, hatchedCount, clout, rank, nextRank, hasDraft, hasProgress, resetProgress, isReadyFor, confirmPrerequisite, finishStep, startNextSprint, addSprint };
}
