// Made-up eggs and recipes for checking pages before there are real ones. Only used in development.
// To remove them, delete this file and every mention of it.
import { foldItIn } from "./fold.ts";
import { claudeCode, project } from "./parts.ts";

const part = (n: number): Part => ({ id: `sample-${n}`, name: `Sample part ${n}` });

const sampleEgg = (n: number, theme: string, needs: Part[]): NewEgg => ({
  slug: `sample-egg-${n}`,
  kind: "egg",
  name: `Sample egg ${n}`,
  by: "sample",
  theme,
  category: "Prompting",
  about: "A made-up egg for checking the layout.",
  ai: "Nothing. This is a sample.",
  haveReady: "Nothing extra",
  needs,
  adds: [part(n)],
  level: "Beginner",
  minutes: 20,
  cost: "Nothing extra",
  costs: [{ id: "claude-pro", dollars: 20, per: "month" }],
  sample: true,
  sprints: [{
    goal: "Check how an egg looks",
    steps: [
      ...[1, 2, 3, 4].map((i): Step => ({
        id: `step-${i}`,
        name: `Sample step ${i}`,
        text: "Nothing to do here. Tick the box to carry on.",
        check: { kind: "tick", label: "Done" },
      })),
      foldItIn(`sample part ${n}`),
    ],
  }],
});

export const sampleEggs: NewEgg[] = [
  sampleEgg(1, "ocean", [claudeCode, project]),
  sampleEgg(2, "forest", [project, part(1)]),
  sampleEgg(3, "shadow", [project]),
];

export const samplePlanned: PlannedEgg[] = [
  { slug: "sample-egg-4", kind: "egg", name: "Sample egg 4", about: "A made-up egg that isn’t ready.", needs: [project, part(2)], adds: [part(4)], soon: true, sample: true },
];

const sampleRecipe = (slug: string, name: string, eggs: string[]): Recipe => ({
  slug, name, eggs, by: "sample", outcome: "Samples", promise: "Nothing real. This is for checking the layout.", pan: "become-a-webdeveloper", sample: true,
});

export const sampleRecipes: Recipe[] = [
  sampleRecipe("sample-ready", "Sample with every egg ready", ["sample-egg-1", "sample-egg-2", "sample-egg-3"]),
  sampleRecipe("sample-waiting", "Sample with an egg coming soon", ["sample-egg-1", "sample-egg-2", "sample-egg-4"]),
];
