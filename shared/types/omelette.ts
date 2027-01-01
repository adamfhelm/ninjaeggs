/** An egg someone can read about but not hatch yet */
export interface PlannedEgg {
  slug: string;
  kind: "egg";
  name: string;
  about: string;
  needs: Part[];
  adds: Part[];
  soon: true;
  sample?: true;
}

export type AnyEgg = EggSummary | PlannedEgg;

/** A recipe: one pan, and 3 to 5 eggs that combine into one app */
export interface Omelette {
  slug: string;
  name: string;
  by: string;
  /** What someone wants to do, such as "Start a side hustle". Recipes that share one are listed together. */
  outcome: string;
  /** What they'll end up with */
  promise: string;
  pan: EggSummary;
  eggs: AnyEgg[];
  /** Only shown in development */
  sample?: true;
}
