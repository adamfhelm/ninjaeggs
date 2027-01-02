// The published eggs. A database replaces this once people can publish their own.

import { PROJECTS_FOLDER, START_CLAUDE } from "../../shared/utils/dojo.ts";
import { claudeCode, project } from "./parts.ts";
import { sampleEggs } from "./samples.ts";

const PROJECTS = PROJECTS_FOLDER;
// The first egg's folder, inside it
const FOLDER = "ninjaeggs-webdev";
// The starter website for The Pan, kept as its own project. It must stay public.
const TEMPLATE_REPO = "https://github.com/adamfhelm/nuxt4-template.git";
// Where the template runs on the learner's computer. Its .vscode/tasks.json has Claude use 3000, or 3010 if that's
// taken, which it is while Ninjaeggs itself runs locally.
const SITE = import.meta.dev ? "http://localhost:3010" : "http://localhost:3000";
const IN_CLAUDE = "Copy this, click in the terminal where Claude is running in VS Code, paste it, and press Enter.";

/** Eggs that recipes can name before they can be hatched */
export const plannedEggs: PlannedEgg[] = [];

const eggs: NewEgg[] = [
  {
    slug: "become-a-webdeveloper",
    kind: "pan",
    name: "The Pan",
    by: "adam",
    theme: "classic",
    category: "Prompting",
    about: "Set up Claude Code and bring your first solution to life in 30 minutes or less.",
    outcome: "You’re up and running with Claude Code, and your first solution has come to life",
    ai: "You tell Claude your ideas, and Claude Code builds them into your website.",
    haveReady: "A paid Claude plan, Google Chrome, and a computer",
    needs: [],
    adds: [claudeCode, project],
    level: "Beginner",
    minutes: 30,
    // Checked 2026-12-30 at https://claude.com/pricing
    cost: "$20 per month to manifest your ideas in this community with Claude Pro",
    costs: [{ id: "claude-pro", dollars: 20, per: "month" }],
    prerequisite: {
      id: "claude",
      name: "sign up for Claude",
      text: "You’ll do every step of this egg with Claude, so you need an account before you start. Choose Pro, which is $20 per month, or a bigger plan. They include Claude Code, the tool you’ll build with. The free plan doesn’t. Everything else you’ll use is free. If you already pay for Claude, there’s nothing extra to buy. Pro renews each month until you cancel, and the price can vary by country.",
      link: { label: "Sign up for Claude", url: "https://claude.com/pricing" },
      confirm: "I’ve signed up, and I’m on Pro or a bigger plan",
    },
    sprints: [
      {
        goal: "Get up and running with Claude Code, then use AI to bring your first solution to life",
        steps: [
          {
            id: "claude-code",
            name: "Install Claude Code",
            text: "Claude Code is the AI tool you’ll build with. You’ll start in the terminal, a window where you type commands. Copy and paste four of them, and then Claude takes over.",
            terminal: {
              commands: [
                {
                  label: "Install Claude Code",
                  text: {
                    mac: "curl -fsSL https://claude.ai/install.sh | bash",
                    linux: "curl -fsSL https://claude.ai/install.sh | bash",
                    windows: "irm https://claude.ai/install.ps1 | iex",
                  },
                  after: "Wait until it says Claude Code is installed. It can take a few minutes.",
                },
                {
                  label: "Check that it worked",
                  // A new tab keeps the terminal where they put it. PowerShell's own window has no tabs.
                  before: {
                    mac: "Click the terminal, then press Command and T together. That opens a new tab, which can find Claude Code.",
                    linux: "Click the terminal, then press Ctrl, Shift and T together. That opens a new tab, which can find Claude Code.",
                    windows: "Close the terminal and open a new one, so it can find Claude Code. Put it back on the right half.",
                  },
                  text: "claude --version",
                  after: "It prints a version number, such as 2.1.0. That means Claude Code is installed. If the command isn’t found, open another one and try again.",
                },
                {
                  label: "Make a folder for your AI projects",
                  before: `Everything you build with Claude can live in one place. This makes a folder called ${PROJECTS} and moves you into it.`,
                  text: {
                    mac: `mkdir -p ~/${PROJECTS} && cd ~/${PROJECTS} && pwd`,
                    linux: `mkdir -p ~/${PROJECTS} && cd ~/${PROJECTS} && pwd`,
                    windows: `mkdir -Force "$HOME\\${PROJECTS}" | Out-Null; cd "$HOME\\${PROJECTS}"; (pwd).Path`,
                  },
                  after: `It prints where the folder is. The line ends in ${PROJECTS}.`,
                },
                {
                  label: "Start Claude Code",
                  before: "This goes to your new folder, then starts Claude there.",
                  text: START_CLAUDE,
                  after: "Sign in with your Claude account when it asks. If it asks whether you trust this folder, say yes, because you just made it. Leave it running, because you’ll send it your first job next.",
                },
              ],
              last: { label: "Have Claude stock your ninja toolbox", done: "Claude says my tools are ready" },
            },
            explain: {
              title: "What’s going in your toolbox",
              terms: [
                { name: "Node.js", text: "Runs your website on your computer. Without it, your site can’t start." },
                { name: "Git", text: "Copies the template you’ll start from, and can keep a history of your changes so you can go back if something breaks." },
              ],
              note: "You don’t need to learn either one now. This is the first job you’ll give Claude: it checks what you already have, then installs what’s missing. It may ask you to approve things or type your computer’s password.",
            },
            code: [
              {
                kind: "prompt",
                label: "Ask Claude to install Node.js and Git",
                text: "I'm new to this. Please set up two tools on this computer: Node.js (the current LTS version) and Git. Check whether I already have them, and only install what's missing. If my Node.js is older than 20.19, help me get a newer one. Tell me in plain words what you're doing, and ask me before you install anything. Check that both work, tell me they're ready, and stop there. I'll choose what to build in a later step, so don't ask me about it yet.",
                forClaude: true,
              },
            ],
            link: { label: "Claude Code quickstart", url: "https://code.claude.com/docs/en/quickstart" },
            check: { kind: "tick", label: "Claude Code works, and Claude says my tools are ready" },
          },
          {
            id: "browser",
            name: "Connect your browser",
            text: "Add your browser to the toolbox, so Claude can use websites with you. In Google Chrome, add the Claude extension and sign in with your Claude account. Then click the Claude icon in the toolbar and say hi.",
            link: { label: "Add Claude to Chrome", url: "https://chromewebstore.google.com/detail/claude/fcoeoabgfenejglbffodgkkbkcdhcgfn" },
            check: { kind: "tick", label: "Claude answers me in Chrome" },
          },
          {
            id: "vs-code",
            name: "Set up your workspace",
            cheer: {
              title: "You just did what the pros do",
              text: "You opened a terminal and put AI to work on your own computer. Now get the workspace to match.",
            },
            text: "Your workspace is a program called VS Code, where your website and Claude sit side by side. Claude will set it up and download a starter website for you to build on. If it asks to use your browser, choose “Yes, use my browser”.",
            explain: {
              title: "What is VS Code?",
              terms: [
                { name: "The app", text: "VS Code is short for Visual Studio Code. It’s a free app from Microsoft for writing code, and many professional developers use it every day. It keeps your whole project in one window." },
                { name: "Explorer", text: "The list on the left shows every file in your project. New files appear there as Claude makes them." },
                { name: "Code", text: "Click a file to read it in the middle of the window. When Claude edits a file, it shows you what it’s adding and what it’s taking out." },
                { name: "Claude", text: "Claude Code runs in the terminal, a panel at the bottom of the same window. Ask it for a change, watch it work, and press Esc to stop it whenever you like." },
              ],
              note: "You don’t have to understand every line. When something makes you curious, ask Claude “What does this do?” That’s how you’ll learn to read code, one question at a time.",
            },
            code: [
              {
                kind: "prompt",
                label: "Ask Claude to set up VS Code and your starter website",
                text: `I'm new to this, so explain each step in plain words and ask me before you install anything.

1. Install VS Code if I don't have it, then its extension anthropic.claude-code.
2. Clone ${TEMPLATE_REPO} into ~/${PROJECTS}/${FOLDER}, with its files directly in it, not in a subfolder. If it already has this template, carry on. If it has other files, leave them alone and ask me.
3. Run npm install there with Node 20.19 or newer.
4. Tell me that VS Code is about to open and may cover everything, and that I should move it to the right half of my screen so I can still see the directions in Chrome. On a Mac, that's the menu on its green button, not the arrow keys. Then open that folder in VS Code, with the Explorer showing.

Don't start the site or ask for my idea yet. Tell me when it's all ready.`,
                forClaude: true,
                setUp: {
                  parts: [
                    { label: "VS Code will open on top of everything. Put it beside this page.", side: "rightCode", text: "Then drag the edges until you can see Chrome and VS Code side by side, with nothing overlapping. You’ll follow the directions here while you work there." },
                    { label: "Let Claude start in VS Code.", text: "If you see “Restricted Mode”, click Manage, then Trust, and close the page that opened. If a message asks about automatic tasks, click Allow. That covers every folder you trust in VS Code, so only trust folders you know. If Claude asks whether you trust this folder, say yes." },
                    { label: "Check that Claude says hello.", text: "It’s at the bottom of the VS Code window. No Claude? Choose Terminal in the top menu, then New Terminal, type “claude” and press Enter. Then ask it to launch your web application." },
                  ],
                  done: "My project and Claude are open in VS Code, beside this page",
                },
              },
            ],
            terminal: {
              codeFirst: true,
              // The template's .vscode folder hides VS Code's own AI chat, and has Claude ask about launching
              opening: {
                label: "Meet Claude in VS Code",
                text: [
                  `Your project’s files are on the left, under ${FOLDER.toUpperCase()}. Click one to read it.`,
                  "Claude is in the terminal at the bottom. That’s where you’ll talk to it from now on.",
                ],
                done: "I’ve found my files and Claude",
              },
              commands: [],
              last: {
                label: "Launch your web application",
                text: [
                  "Click in the terminal at the bottom of VS Code, type “yes” to Claude and press Enter. It launches your web application. If it asks to run a command, read it and approve it.",
                  "When it’s running, open it with this button. It opens in a new tab in this same window, so VS Code stays in view beside it.",
                  "Only you can see it for now. Keep VS Code and Claude open, because it stops when they close.",
                ],
                open: { label: "Open my web application", url: SITE },
                done: "I can see my site",
              },
              play: {
                label: "Play with it",
                text: [
                  "Go to your site’s tab, at the top of this window. Find “Say this to Claude”, copy the message, and paste it to Claude in VS Code. Then watch your site change, right beside it.",
                  "Try one more if you like: the egg, the colors or the headline. Don’t like a change? Tell Claude to put it back.",
                  "One or two changes are plenty, because your own idea is next. Click “Back to Ninjaeggs” at the top of your site, and you’ll land on the next step.",
                ],
                done: "I changed my site! What’s next?",
              },
            },
            check: { kind: "tick", label: "My site is running in my browser, and Claude is ready for my idea in VS Code" },
          },
          {
            id: "plan",
            name: "Plan your idea",
            text: "Agree on the pages with Claude before it writes any code. Write your own idea into the message below and copy it to Claude. Then answer Claude’s questions and change anything you don’t like. A small plan is a good plan: you can always add more later.",
            code: [
              {
                kind: "prompt",
                label: "Plan it with Claude",
                editAs: "plan-your-idea",
                text: "I want to turn this project into [my idea], for [who it is for]. Read the project first, then help me plan it. Ask me one question at a time until you understand my idea. Then suggest a small set of pages, say what each one is for, and tell me which one to build first. When I agree, save the plan in a file called PLAN.md. Don’t write any code yet.",
                note: IN_CLAUDE,
              },
            ],
            check: { kind: "tick", label: "Claude and I agree on a plan, and it’s saved in PLAN.md" },
          },
          {
            id: "first-page",
            name: "Build your first egg",
            text: "Watch your own idea come to life in your web browser. Claude builds the first page from your plan while you watch your site. When it’s done, tell Claude what you’d like to change.",
            code: [
              {
                kind: "prompt",
                label: "Build it with Claude",
                text: "Read PLAN.md and build the first page we agreed on, and only that page. Work in small steps, and tell me what you’re changing as you go. Make sure I can reach the page from the site’s menu. If my website isn’t running, start it. When you’re done, check that the page works, and give me its address so I can see it.",
                note: IN_CLAUDE,
                watch: {
                  text: "Go to your site and watch it change, with Claude working beside it in VS Code. If Claude asks you something, answer it there. When it says your page is ready, find it in your site’s menu. Then click “Back to Ninjaeggs to complete The Pan” at the top.",
                  label: "Watch my site",
                  url: SITE,
                },
              },
            ],
            check: {
              kind: "tick",
              label: "I can see my own page on my site",
              ask: {
                label: "What did you and Claude build?",
                example: "A site where my running club posts routes and picks one each week. I built the routes page first.",
              },
            },
          },
        ],
      },
    ],
    keepGoing: {
      text: "You don’t have to wait for the next egg. Your plan has more in it, so build the next piece with Claude.",
      code: {
        kind: "prompt",
        label: "Build the next piece of your plan",
        text: "Read PLAN.md and look at what we’ve built so far. Tell me which page or feature from the plan makes sense next, and why. When I agree, build only that, in small steps, and tell me what you’re changing. Then check that it works, and that everything I had before still does. If my website isn’t running, start it, and give me the address.",
        note: IN_CLAUDE,
      },
    },
  },
  ...(import.meta.dev ? sampleEggs : []),
];

const summaryOf = (sprints: Sprint[]) => ({ sprintCount: sprints.length, stepIds: sprints.map((s) => s.steps.map((step) => step.id)) });

export const listEggs = (): EggSummary[] => eggs.map(({ sprints, keepGoing, prerequisite, ...egg }) => ({ ...egg, ...summaryOf(sprints) }));

export function findEgg(slug: string): Egg | undefined {
  const egg = eggs.find((e) => e.slug === slug);
  return egg && { ...egg, ...summaryOf(egg.sprints) };
}
