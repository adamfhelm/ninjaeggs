export type Category = "Prompting" | "API" | "Agent";
export type Level = "Beginner" | "Skilled" | "Advanced";

/** How a ninja shows a step is done */
export type Check =
  | { kind: "tick"; label: string; ask?: { label: string; example?: string } } // ask: a question that appears once it's ticked
  | { kind: "paste"; label: string; pattern: string; hint: string; example?: string } // pattern: a regular expression
  | { kind: "write"; label: string; example?: string };

export interface CodeBlock {
  kind: "command" | "prompt";
  label: string;
  text: string;
  /** Where to use it, when it has no button */
  note?: string;
  /** A prompt for the Claude they left running in the terminal. Shows how to copy it there, instead of the text. */
  forClaude?: boolean;
  /** Lets people change it before they copy it. Their version is saved under this name, so keep it unique and don't change it. */
  editAs?: string;
  /** What to do once Claude is working on it: go and watch their own site. Appears after copying. */
  watch?: { text: string; label: string; url: string };
  /** Replaces "come back when Claude says it's done". The rest of the step stays hidden until they click `done`. */
  setUp?: { parts: { label: string; text: string; side?: "rightCode" }[]; done: string };
}

export type System = "mac" | "windows" | "linux";

export interface TerminalCommand {
  label: string;
  /** Something to do before running it */
  before?: string | Record<System, string>;
  text: string | Record<System, string>;
  /** What to expect once it runs */
  after: string;
}

/** Commands to run in order, shown as a walkthrough */
export interface TerminalSteps {
  /** Replaces putting a terminal beside the page as the first numbered part. */
  opening?: { label: string; text: string[]; done: string };
  commands: TerminalCommand[];
  /** The step's code has to be used before these commands */
  codeFirst?: boolean;
  /**
   * A last numbered part. With something to open, it holds a button for that, and `done` finishes the step.
   * Otherwise it holds the step's explainer and code.
   */
  last?: { label: string; done: string; text?: string[]; open?: { label: string; url: string } };
  /** One more part after a `last` that opens something. Its `done` finishes the step instead. */
  play?: { label: string; text: string[]; done: string };
}

/** Plain words for tools a step relies on but doesn't teach */
export interface Explainer {
  title: string;
  terms: { name: string; text: string }[];
  note: string;
}

export interface Step {
  /** Saved progress uses this, so never change it or reuse it for a different step in the same egg */
  id: string;
  name: string;
  /** Praise for getting this far. Only shown to someone who is on this step. */
  cheer?: { title: string; text: string };
  text: string;
  link?: { label: string; url: string };
  /** Something about the step that isn't ready yet */
  notice?: string;
  terminal?: TerminalSteps;
  /** Shown after the terminal commands, before the code */
  explain?: Explainer;
  code?: CodeBlock[];
  check: Check;
}

/** Something to have before step 1. Eggs that share an id share the answer. */
export interface Prerequisite {
  id: string;
  /** Reads on from "First," */
  name: string;
  text: string;
  link: { label: string; url: string };
  confirm: string;
}

/** Always five steps, one per ninja piece */
export interface Sprint {
  goal: string;
  steps: Step[];
}

/** Something a project can have. One egg adds it, and a later egg can need it. */
export interface Part {
  id: string;
  /** Reads well in a list, such as "A website project on your computer" */
  name: string;
}

/** What a service costs. Eggs that share an id share the bill. */
export interface Cost {
  id: string;
  dollars: number;
  per: "month" | "once";
}

export interface EggSummary {
  slug: string;
  /** A pan starts a project, and eggs add to one. Both are hatched the same way. */
  kind: "pan" | "egg";
  name: string;
  by: string;
  theme: string;
  category: Category;
  about: string;
  /** What a ninja can say once they hatch it, such as "You’re up and running with Claude Code, and your first solution has come to life" */
  outcome?: string;
  /** What the AI does in this egg */
  ai: string;
  /** Accounts, tools and equipment */
  haveReady: string;
  /** What has to exist in their project first */
  needs: Part[];
  /** What their project has afterwards */
  adds: Part[];
  level: Level;
  minutes: number;
  /** What someone starting from nothing pays, such as "$20 for a month of Claude Pro" */
  cost: string;
  costNote?: string;
  /** The same costs as numbers, to total a recipe */
  costs: Cost[];
  soon?: undefined;
  /** Only shown in development */
  sample?: true;
  sprintCount: number;
  /** The ids of each sprint's steps, in order */
  stepIds: string[][];
}

export interface Egg extends EggSummary {
  prerequisite?: Prerequisite;
  sprints: Sprint[];
  /** Something to try after hatching it, while the next egg is being made */
  keepGoing?: { text: string; code: CodeBlock };
}
