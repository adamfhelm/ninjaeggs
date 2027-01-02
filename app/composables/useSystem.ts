/** How to get around on each kind of computer. `paste` and `leaveFull` fit inside a sentence. The rest are whole ones. */
export const SYSTEMS: Record<System, { name: string; open: string; paste: string; left: string; right: string; rightCode: string; leaveFull: string }> = {
  mac: {
    name: "Mac",
    open: "Press Command and Space together, type “Terminal”, and press Return.",
    paste: "press Command and V together",
    left: "Press fn, Control and the left arrow together, or drag this window’s edges to make it smaller.",
    right: "Press fn, Control and the right arrow together. If it fills the whole screen, press Control, Command and F first.",
    rightCode: "If it fills the whole screen, press Control, Command and F first. Rest your pointer on the green button at the top left of VS Code, without clicking. In the menu that appears, under Move & Resize, choose the picture with the right half filled in. No such menu? Drag the window to the right and pull its edges in.", // the arrow keys that move Terminal don't move VS Code
    leaveFull: "press Control, Command and F together",
  },
  windows: {
    name: "Windows",
    open: "Press the Windows key, type “PowerShell”, and press Enter.",
    paste: "press Ctrl and V together",
    left: "Press the Windows key and the left arrow together.",
    right: "Press the Windows key and the right arrow together.",
    rightCode: "Press the Windows key and the right arrow together.",
    leaveFull: "press F11",
  },
  linux: {
    name: "Linux",
    open: "Press Ctrl, Alt and T together, or find Terminal in your apps.",
    paste: "press Ctrl, Shift and V together",
    left: "Drag this window to the left edge of the screen.",
    right: "Drag it to the right edge of the screen.",
    rightCode: "Drag it to the right edge of the screen.",
    leaveFull: "press F11",
  },
};

function detect(): System {
  const agent = import.meta.client ? navigator.userAgent : "";
  if (/windows/i.test(agent)) return "windows";
  return /linux|x11/i.test(agent) ? "linux" : "mac";
}

/** The visitor's kind of computer: the one they chose, or our best guess. The server can't tell, so only show it once the page has loaded. */
export function useSystem() {
  const chosen = useState<System | null>("system", () => null);
  return computed<System>({
    get: () => chosen.value ?? detect(),
    set: (system) => { chosen.value = system; },
  });
}
