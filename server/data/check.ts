import { FOLD } from "./fold.ts";

/** Everything wrong with the recipes and their eggs, in plain words */
export function problemsWith(recipes: Recipe[], eggs: AnyEgg[]): string[] {
  const problems: string[] = [];
  const repeats = (list: string[]) => new Set(list.filter((x, i) => list.indexOf(x) !== i));

  for (const slug of repeats(eggs.map((e) => e.slug))) problems.push(`Two eggs are called "${slug}".`);
  for (const slug of repeats(recipes.map((r) => r.slug))) problems.push(`Two recipes are called "${slug}".`);
  for (const egg of eggs) {
    if (egg.soon) continue;
    if (egg.stepIds.some((ids) => ids.length !== 5)) problems.push(`${egg.name} needs five steps in every sprint.`);
    if (egg.kind === "egg" && egg.stepIds.at(-1)?.at(-1) !== FOLD) problems.push(`${egg.name} has to end with the "Fold it in" step.`);
  }

  for (const recipe of recipes) {
    const say = (problem: string) => problems.push(`${recipe.name}: ${problem}`);
    if (recipe.eggs.length < 3 || recipe.eggs.length > 5) say(`it has ${recipe.eggs.length} eggs, and a recipe has 3 to 5.`);
    for (const slug of repeats(recipe.eggs)) say(`"${slug}" is in it twice.`);

    const pan = eggs.find((e) => e.slug === recipe.pan);
    if (pan?.kind !== "pan") {
      say(`"${recipe.pan}" isn't a pan.`);
      continue;
    }
    const have = new Set(pan.adds.map((p) => p.id));
    for (const slug of recipe.eggs) {
      const egg = eggs.find((e) => e.slug === slug);
      if (egg?.kind !== "egg") {
        say(`there's no egg called "${slug}".`);
        continue;
      }
      for (const need of egg.needs) {
        if (!have.has(need.id)) say(`${egg.name} needs "${need.name}", but nothing before it adds that.`);
      }
      egg.adds.forEach((p) => have.add(p.id));
    }
  }
  return problems;
}
