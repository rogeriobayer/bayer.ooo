import { getAllPosts } from "@/app/lib/blog";

import { getAllRecipes } from "@/app/lib/recipes";

const BASE_URL = "https://bayer.ooo";

/**
 * Sitemap for the bayer.ooo domain.
 *
 * Notes:
 * - Sitemaps should only list URLs belonging to the same host. Subdomains
 *   (palmeiras.bayer.ooo, focuspatrol.bayer.ooo, etc.) must have their own
 *   sitemap or be submitted separately in Search Console.
 * - `alternates.languages` is omitted because the site uses a single URL for
 *   every language (content is negotiated via Accept-Language). Hreflang
 *   annotations require distinct URLs to be valid.
 */
export default function sitemap() {
  const now = new Date();

  const staticPages = [
    { path: "/recipes", changeFrequency: "weekly", priority: 0.6 },
    {
      path: "",
      changeFrequency: "monthly",
      priority: 1,
      images: [`${BASE_URL}/rogeriobayer.png`],
    },
    {
      path: "/extensions",
      changeFrequency: "monthly",
      priority: 0.8,
      images: [`${BASE_URL}/rogeriobayer.png`],
    },
    {
      path: "/blog",
      changeFrequency: "weekly",
      priority: 0.9,
      images: [`${BASE_URL}/rogeriobayer.png`],
    },
  ];

  const staticEntries = staticPages.map(({ path, changeFrequency, priority, images }) => ({
    url: `${BASE_URL}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
    images,
  }));

  const posts = getAllPosts();
  const postEntries = posts.map((post) => {
    const defaultPost = post.translations.en || post.translations.pt || Object.values(post.translations)[0];
    const url = `${BASE_URL}/blog/${post.slug}`;

    return {
      url,
      lastModified: new Date(defaultPost.date),
      changeFrequency: "monthly",
      priority: 0.7,
      images: defaultPost.cover
        ? [`${BASE_URL}${defaultPost.cover}`]
        : [`${BASE_URL}/rogeriobayer.png`],
    };
  });

  const recipeEntries = getAllRecipes().flatMap(recipe => {
    const languages = Object.fromEntries(Object.entries(recipe.translations).map(([lang, item]) => [lang, `${BASE_URL}/recipes/${item.slug}`]));
    return Object.values(recipe.translations).map(item => ({
      url: `${BASE_URL}/recipes/${item.slug}`,
      changeFrequency: "monthly", priority: 0.6,
      alternates: { languages },
      images: item.cover ? [new URL(item.cover, BASE_URL).href] : [],
    }));
  });
  return [...staticEntries, ...postEntries, ...recipeEntries];
}
