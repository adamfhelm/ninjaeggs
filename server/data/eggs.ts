// The published eggs. A database replaces this once people can publish their own.

// The first egg's project folder, in the person's home folder
const FOLDER = "ninjaeggs-webdev";
// Address of Adam's Nuxt template, such as https://github.com/owner/name.git. It must be public.
const TEMPLATE_REPO = "";
const CLONE = `git clone ${TEMPLATE_REPO || "[template link]"} .`; // the dot clones into the open folder

const eggs: Omit<Egg, "sprintCount">[] = [
  {
    slug: "become-a-webdeveloper",
    name: "Become a web developer",
    by: "adam",
    theme: "classic",
    category: "Prompting",
    about: "Start with nothing and finish with a web platform that will scale with your ideas as you interact with Claude.",
    outcome: "You are now a web developer",
    ai: "You tell Claude your ideas, and Claude Code builds them into your egg harness.",
    needs: "A paid Claude plan, Google Chrome, and a computer",
    level: "Beginner",
    minutes: 45,
    // Checked 2026-12-30 at https://claude.com/pricing
    cost: "$20 per month to manifest your ideas with Claude Pro",
    costNote: "Everything else you’ll use is free. If you already pay for Claude, there’s nothing extra to buy. Pro renews each month until you cancel, and the price can vary by country.",
    prerequisite: {
      id: "claude",
      name: "sign up for Claude",
      text: "You’ll do every step of this egg with Claude, so you need an account before you start. Choose Pro, which is $20 per month, or a bigger plan. They include Claude Code, the tool you’ll build with. The free plan doesn’t.",
      link: { label: "Sign up for Claude", url: "https://claude.com/pricing" },
      confirm: "I’ve signed up, and I’m on Pro or a bigger plan",
    },
    sprints: [
      {
        goal: "From nothing to a web platform that scales with your ideas",
        steps: [
          {
            name: "Claude Code",
            text: "Install Claude Code, so Claude can build on your computer. You’ll do it in the terminal, a window where you type commands. There are three to copy and paste.",
            terminal: {
              where: "system",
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
                  before: "Close the terminal and open a new one, so it can find Claude Code.",
                  text: "claude --version",
                  after: "It prints a version number. Copy that, because you’ll paste it below to finish this step.",
                },
                {
                  label: "Start Claude Code",
                  text: "claude",
                  after: "Sign in with your Claude account when it asks. Then type “hi” and press Enter. After that, this page can open Claude Code for you.",
                },
              ],
            },
            code: [
              {
                kind: "prompt",
                label: "Once you’ve said hi, try opening it from here",
                text: "I’m about to build my first web platform with you. Check whether Node.js and Git are installed on this computer, and help me install them if they aren’t.",
                openIn: "terminal",
              },
            ],
            link: { label: "Claude Code quickstart", url: "https://code.claude.com/docs/en/quickstart" },
            check: {
              kind: "paste",
              label: "Paste what “claude --version” prints.",
              pattern: "\\d+\\.\\d+\\.\\d+",
              hint: "That doesn’t look like a version number. If the command wasn’t found, open a new terminal window and try again.",
              example: "2.1.0 (Claude Code)",
            },
          },
          {
            name: "Browser",
            text: "Add Claude to your browser, so it can use websites with you. In Google Chrome, add the Claude extension and sign in with your Claude account. Then click the Claude icon in the toolbar and say hi.",
            link: { label: "Add Claude to Chrome", url: "https://chromewebstore.google.com/detail/claude/fcoeoabgfenejglbffodgkkbkcdhcgfn" },
            check: { kind: "tick", label: "Claude answers me in Chrome" },
          },
          {
            name: "VS Code",
            text: `Have Claude set up VS Code, the app where you’ll build together. It will also make a folder for your project, called ${FOLDER}. Open Claude Code with the button below and press Enter. If it asks to use your browser, choose “Yes, use my browser”. If VS Code asks whether you trust the folder, say yes, because it’s yours.`,
            code: [
              {
                kind: "prompt",
                label: "Ask Claude to set up VS Code and your folder",
                text: `Set up VS Code on this computer for me. Check whether it’s already installed. If it isn’t, download it from code.visualstudio.com and install it. Then add the Claude Code extension by Anthropic (anthropic.claude-code). Create a new, empty folder called ${FOLDER} in my home folder. If it already exists and has files in it, don’t change it, and ask me what to do. Open VS Code in that folder, and show me how to open Claude there and sign in. Leave the folder empty, because I’ll clone a template into it next. I’m new to this, so explain each step and ask me before you install anything.`,
                openIn: "terminal",
              },
            ],
            check: { kind: "tick", label: `VS Code is open in ${FOLDER}, and Claude answers me there` },
          },
          {
            name: "Egg harness",
            text: `Set up your egg harness, the web platform your ideas will grow on. It starts from Adam’s Nuxt template. You’ll clone it, which means copying it from GitHub into your ${FOLDER} folder. Run three commands in VS Code, or have Claude do it with you.`,
            notice: TEMPLATE_REPO ? undefined : "The template link is still to be added, so the first command won’t work yet.",
            terminal: {
              where: "vscode",
              folder: FOLDER,
              commands: [
                { label: "Clone the template", text: CLONE, after: "The template’s files appear in the list on the left. Include the dot at the end: it puts them in the folder you have open." },
                { label: "Install the packages", text: "npm install", after: "Wait until it finishes and you can type again." },
                { label: "Start your egg harness", text: "npm run dev", after: "Leave it running, and open localhost:3000 in your browser." },
              ],
            },
            code: [
              {
                kind: "prompt",
                label: "Or have Claude do it with you",
                text: `Help me set up my egg harness, the web platform I’ll build my ideas on, in this folder, which should be ${FOLDER} and empty. If it isn’t, stop and ask me. Clone the template straight into it with: ${CLONE} Then check that Node.js is installed, install the project’s packages, start the site, and tell me which address to open in my browser. Explain each command before you run it.`,
                openIn: "vscode",
              },
            ],
            check: { kind: "tick", label: "My egg harness runs in my browser" },
          },
          {
            name: "Your idea",
            text: `Tell Claude your idea and watch your egg harness grow. With ${FOLDER} open in VS Code, start with this prompt and swap in your own idea. Whenever you have another one, tell Claude and build on what you have.`,
            code: [
              {
                kind: "prompt",
                label: "Prompt for Claude",
                text: "Read this project and explain how it is laid out. Then help me turn it into [my idea], for [who it is for]. Plan the pages with me before you write any code, and check that the site still runs after each change.",
                openIn: "vscode",
              },
            ],
            check: {
              kind: "write",
              label: "What are you building with your egg harness?",
              example: "A site where my running club posts routes and picks one each week.",
            },
          },
        ],
      },
    ],
  },
];

export const listEggs = (): EggSummary[] => eggs.map(({ sprints, ...egg }) => ({ ...egg, sprintCount: sprints.length }));

export function findEgg(slug: string): Egg | undefined {
  const egg = eggs.find((e) => e.slug === slug);
  return egg && { ...egg, sprintCount: egg.sprints.length };
}
