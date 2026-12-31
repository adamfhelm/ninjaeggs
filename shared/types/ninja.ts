export interface Progress {
  sprint: number;
  /** Steps done in that sprint, 0 to 5 */
  step: number;
  hatched: boolean;
}

export interface DraftStep {
  name: string;
  text: string;
  code: string;
  done: string;
}

export interface Draft {
  name: string;
  about: string;
  category: Category;
  ai: string;
  needs: string;
  level: Level;
  minutes: number | "";
  cost?: string; // missing from drafts saved before this was asked
  theme: string;
  sprints: { goal: string; steps: DraftStep[] }[];
}

/** Everything kept in the browser until there are accounts */
export interface SavedNinja {
  version: 1;
  progress: Record<string, Progress>;
  /** Ids of the prerequisites they have confirmed */
  confirmed: string[];
  /** What a ninja wrote for an egg's "write" steps, by egg slug */
  notes: Record<string, string[]>;
  draft: Draft | null;
}
