// The rules of the game
export const PIECES = ["shell", "body", "face", "hood", "headband"] as const;
export const STEPS = PIECES.length;
export const MAX_SPRINTS = 4;

export const CATEGORIES: { id: Category; about: string }[] = [
  { id: "Prompting", about: "Tell an AI what to build" },
  { id: "API", about: "Call a model from your own code" },
  { id: "Agent", about: "Give an AI a job and the tools to do it" },
];

export const LEVELS: Level[] = ["Beginner", "Skilled", "Advanced"];

export const CLOUT = { hatch: 10 };

// A rank needs both numbers, so hatching alone stops at Apprentice
export const RANKS = [
  { name: "Unhatched", clout: 0, created: 0 },
  { name: "Rookie", clout: 10, created: 0 },
  { name: "Apprentice", clout: 30, created: 0 },
  { name: "Warrior", clout: 60, created: 1 },
  { name: "Shinobi", clout: 150, created: 3 },
  { name: "Master Ninja", clout: 400, created: 6 },
];

export function rankFor(clout: number, created: number): number {
  return RANKS.findLastIndex((r) => clout >= r.clout && created >= r.created);
}

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
