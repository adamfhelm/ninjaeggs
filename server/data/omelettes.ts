// The recipes. Each one names a pan and 3 to 5 eggs, in order.
// `npm run check` runs this file, and a build stops if a recipe can't be cooked in its order.
import { listEggs, plannedEggs } from "./eggs.ts";
import { problemsWith } from "./check.ts";
import { samplePlanned, sampleRecipes } from "./samples.ts";

const recipes: Recipe[] = [
  ...(import.meta.dev ? sampleRecipes : []),
];

const eggs: AnyEgg[] = [...listEggs(), ...plannedEggs, ...(import.meta.dev ? samplePlanned : [])];

const problems = problemsWith(recipes, eggs);
if (problems.length) throw new Error(`The recipes need fixing:\n- ${problems.join("\n- ")}`);

const find = (slug: string) => eggs.find((e) => e.slug === slug)!;
const omelettes = recipes.map((r): Omelette => ({ ...r, pan: find(r.pan) as EggSummary, eggs: r.eggs.map(find) }));

export const listOmelettes = (): Omelette[] => omelettes;
export const findOmelette = (slug: string) => omelettes.find((o) => o.slug === slug);
