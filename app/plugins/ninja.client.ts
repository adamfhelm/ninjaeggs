// Keeps the visitor's progress in localStorage. It loads after hydration, so the first
// render matches the server's.
const KEY = "ninjaeggs";

// Version 1 only counted finished steps. This is what each count means for the first egg's steps now.
// Its VS Code step didn't include a running site. Its fourth step did, and its fifth is now two new steps.
const FIRST_EGG = "become-a-webdeveloper";
const V1_STEPS = [[], ["claude-code"], ["claude-code", "browser"], ["claude-code", "browser"]];
const V1_REST = ["claude-code", "browser", "vs-code"];

function upgrade(progress: Record<string, { step: number }>): SavedNinja["progress"] {
  const old = progress[FIRST_EGG]; // the only egg there was
  return old ? { [FIRST_EGG]: { sprint: 0, done: V1_STEPS[old.step] ?? V1_REST, hatched: false } } : {};
}

function parse(json: string | null): SavedNinja | null {
  try {
    const data = JSON.parse(json ?? "null");
    if (data?.version === 1) return { ...blankNinja(), ...data, version: 2, progress: upgrade(data.progress ?? {}) };
    return data?.version === 2 ? { ...blankNinja(), ...data } : null;
  } catch {
    return null;
  }
}

export default defineNuxtPlugin((nuxtApp) => {
  const { saved, ready, saveFailed } = useNinja();

  // Not app:mounted, which runs before pages that wait for data have hydrated
  nuxtApp.hook("app:suspense:resolve", () => {
    if (ready.value) return;
    try {
      saved.value = parse(localStorage.getItem(KEY)) ?? saved.value;
    } catch {
      saveFailed.value = true; // storage is blocked
    }
    ready.value = true;

    watch(saved, (value) => {
      try {
        localStorage.setItem(KEY, JSON.stringify(value));
        saveFailed.value = false;
      } catch {
        saveFailed.value = true;
      }
    }, { deep: true });

    // Another tab saved, so catch up instead of overwriting it later
    window.addEventListener("storage", (e) => {
      if (e.key === KEY || e.key === null) saved.value = parse(e.newValue) ?? blankNinja();
    });
  });
});
