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

/** Where people keep all their AI projects, in their home folder */
export const PROJECTS_FOLDER = "ai-projects";

/** Starts Claude there. Claude works in whatever folder the terminal is in, and a new terminal is in their home folder. */
export const START_CLAUDE: Record<System, string> = {
  mac: `cd ~/${PROJECTS_FOLDER} && claude`,
  linux: `cd ~/${PROJECTS_FOLDER} && claude`,
  windows: `cd "$HOME\\${PROJECTS_FOLDER}"; claude`,
};

/** Adds up costs, counting a shared bill once */
export function totalCost(costs: Cost[]): string {
  const bills = [...new Map(costs.map((c) => [c.id, c])).values()];
  const sum = (per: Cost["per"]) => bills.filter((c) => c.per === per).reduce((n, c) => n + c.dollars, 0);
  const parts = [];
  if (sum("month")) parts.push(`$${sum("month")} a month`);
  if (sum("once")) parts.push(`$${sum("once")} once`);
  return parts.join(", plus ") || "Free";
}

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
