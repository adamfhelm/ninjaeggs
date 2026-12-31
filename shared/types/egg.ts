export type Category = "Prompting" | "API" | "Agent";
export type Level = "Beginner" | "Skilled" | "Advanced";

/** How a ninja shows a step is done */
export type Check =
  | { kind: "tick"; label: string }
  | { kind: "paste"; label: string; pattern: string; hint: string; example?: string } // pattern: a regular expression
  | { kind: "write"; label: string; example?: string };

export interface CodeBlock {
  kind: "command" | "prompt";
  label: string;
  text: string;
  /** Adds a button that opens a prompt on the visitor's computer, in Claude Code */
  openIn?: "terminal" | "vscode";
}

export type System = "mac" | "windows" | "linux";

export interface TerminalCommand {
  label: string;
  /** Something to do before running it */
  before?: string;
  text: string | Record<System, string>;
  /** What to expect once it runs */
  after: string;
}

/** Commands to run in order, shown as a walkthrough */
export interface TerminalSteps {
  where: "system" | "vscode";
  /** The folder VS Code should have open */
  folder?: string;
  commands: TerminalCommand[];
}

export interface Step {
  name: string;
  text: string;
  link?: { label: string; url: string };
  /** Something about the step that isn't ready yet */
  notice?: string;
  terminal?: TerminalSteps;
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

export interface EggSummary {
  slug: string;
  name: string;
  by: string;
  theme: string;
  category: Category;
  about: string;
  /** What a ninja can say once they hatch it, such as "You are now a web developer" */
  outcome?: string;
  /** What the AI does in this egg */
  ai: string;
  needs: string;
  level: Level;
  minutes: number;
  /** What someone starting from nothing pays, such as "$20 for a month of Claude Pro" */
  cost: string;
  costNote?: string;
  sprintCount: number;
}

export interface Egg extends EggSummary {
  prerequisite?: Prerequisite;
  sprints: Sprint[];
}
