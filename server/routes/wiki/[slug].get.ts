export default defineEventHandler((event) => sendRedirect(event, `/eggs/${encodeURIComponent(getRouterParam(event, "slug") ?? "")}/about`, 301));
