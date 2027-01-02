/** What's saved for an egg */
export interface SavedProgress {
  sprint: number;
  /** Ids of the steps they've finished, in any sprint */
  done: string[];
  hatched: boolean;
}

/** Where that puts them in the egg as it is now */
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
  /** What people should have ready. The name is from before eggs had Needs and Adds. */
  needs: string;
  // These are missing from drafts saved before they were asked
  needsFirst?: string;
  adds?: string;
  fold?: string;
  level: Level;
  minutes: number | "";
  cost?: string; // missing from drafts saved before this was asked
  theme: string;
  sprints: { goal: string; steps: DraftStep[] }[];
}

/** Everything kept in the browser until there are accounts */
export interface SavedNinja {
  version: 2;
  progress: Record<string, SavedProgress>;
  /** Ids of the prerequisites they have confirmed */
  confirmed: string[];
  /** What a ninja wrote for an egg's "write" steps, by egg slug */
  notes: Record<string, string[]>;
  draft: Draft | null;
  /** Messages for Claude that they've made their own, by the block's `editAs` */
  edits?: Record<string, string>;
}
