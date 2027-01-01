// How eggs and recipes are written down, before the site fills in the rest

export type NewEgg = Omit<Egg, "sprintCount" | "stepIds">;

/** An omelette that names its pan and eggs by slug */
export interface Recipe extends Omit<Omelette, "pan" | "eggs"> {
  pan: string;
  eggs: string[];
}
