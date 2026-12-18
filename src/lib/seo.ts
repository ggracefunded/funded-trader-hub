/** Page title and description tags for a route's head(). */
export const pageHead = (title: string, description: string) => ({
  meta: [
    { title: `${title} | GGFUNDED` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} | GGFUNDED` },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ],
});
