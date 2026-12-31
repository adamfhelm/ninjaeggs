// Keeps the visitor's progress in localStorage. It loads after hydration, so the first
// render matches the server's.
const KEY = "ninjaeggs";

function parse(json: string | null): SavedNinja | null {
  try {
    const data = JSON.parse(json ?? "null");
    return data?.version === 1 ? { ...blankNinja(), ...data } : null;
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
