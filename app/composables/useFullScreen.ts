/** True while the browser is in full screen, where a terminal can't sit beside it */
export function useFullScreen() {
  const full = ref(false);
  let query: MediaQueryList | undefined;
  const check = () => { full.value = !!query?.matches; };
  onMounted(() => {
    query = window.matchMedia("(display-mode: fullscreen)");
    query.addEventListener("change", check);
    check();
  });
  onBeforeUnmount(() => query?.removeEventListener("change", check));
  return full;
}
