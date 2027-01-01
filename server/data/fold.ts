/** The last step of every egg except a pan. Checks look for this id. */
export const FOLD = "fold";

/**
 * Has Claude fit what they just built into the rest of their project.
 * `piece` reads on from "I just built", such as "a sign-up form".
 */
export const foldItIn = (piece: string): Step => ({
  id: FOLD,
  name: "Fold it in",
  text: "Your new piece works. Now make it part of everything you’ve built. Claude fits it into your project, then checks that the new and the old still work together.",
  explain: {
    title: "How to get back to your project",
    terms: [
      { name: "VS Code", text: "Open VS Code. If you don’t see your project, choose File, then Open Recent, and pick it." },
      { name: "Claude", text: "Claude starts at the bottom of the window. If it doesn’t, choose Terminal, then New Terminal, type “claude” and press Enter." },
    ],
    note: "Claude saves a restore point first, so you can go back if you don’t like the result.",
  },
  code: [
    {
      kind: "prompt",
      label: "Fold it in with Claude",
      text: `I just built ${piece} in this project, and I want it to fit in with everything else. I'm new to this, so use plain words.

1. Read the project first, including CLAUDE.md and PLAN.md if they're there.
2. Save a restore point with Git on this computer before you change anything, and tell me how to go back to it. Don't send it anywhere.
3. Fold the new piece in. Make it easy to reach from the menu, match the look of my other pages, and use what's already here instead of making a second copy. Ask me before you change or remove anything else I made.
4. Check that everything still works: the new piece, and every page I had before. If my website isn't running, start it.
5. Tell me what you changed, what you checked, and anything that doesn't work yet.`,
      note: "Copy this, click in the terminal where Claude is running in VS Code, paste it, and press Enter.",
    },
  ],
  check: { kind: "tick", label: "My new piece works, and so does everything I had before" },
});
