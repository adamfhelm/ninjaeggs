// The wiki became the Recipes page
export default defineEventHandler((event) => sendRedirect(event, "/recipes", 301));
