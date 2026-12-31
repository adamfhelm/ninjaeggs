/** The egg named in the page's address, or the 404 page */
export async function useEgg() {
  const slug = String(useRoute().params.slug);
  const { data, error } = await useFetch<Egg>(`/api/eggs/${encodeURIComponent(slug)}`);
  if (!data.value) {
    throw createError({ statusCode: error.value?.statusCode ?? 404, message: "There’s no egg here.", fatal: true });
  }
  return data.value;
}
