/** The recipe named in the page's address, or the 404 page */
export async function useOmelette() {
  const slug = String(useRoute().params.slug);
  const { data, error } = await useFetch<Omelette>(`/api/omelettes/${encodeURIComponent(slug)}`);
  if (!data.value) {
    throw createError({ statusCode: error.value?.statusCode ?? 404, message: "There’s no recipe here.", fatal: true });
  }
  return data.value;
}
