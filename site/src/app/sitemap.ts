import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { safeFetch } from "@/lib/sanity";
import { ACTUALITES } from "@/lib/actualites-data";

// Pages publiques, de la plus importante a la moins importante.
const PAGES: { path: string; priority: number; changeFrequency: "weekly" | "monthly" | "yearly" }[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/services", priority: 0.9, changeFrequency: "monthly" },
  { path: "/reserver", priority: 0.9, changeFrequency: "monthly" },
  { path: "/reserver/au-cabinet", priority: 0.8, changeFrequency: "monthly" },
  { path: "/reserver/a-distance", priority: 0.8, changeFrequency: "monthly" },
  { path: "/methodes", priority: 0.8, changeFrequency: "monthly" },
  { path: "/a-propos", priority: 0.8, changeFrequency: "monthly" },
  { path: "/temoignages", priority: 0.7, changeFrequency: "monthly" },
  { path: "/actualites", priority: 0.7, changeFrequency: "weekly" },
  { path: "/contact", priority: 0.7, changeFrequency: "yearly" },
  { path: "/mentions-legales", priority: 0.2, changeFrequency: "yearly" },
  { path: "/cgv", priority: 0.2, changeFrequency: "yearly" },
  { path: "/confidentialite", priority: 0.2, changeFrequency: "yearly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Articles publies dans Sanity, avec leur date de derniere modification.
  const actus = await safeFetch<{ slug?: string; maj?: string }[]>(
    `*[_type=="actualite" && statut=="publie" && defined(slug.current)]{ "slug": slug.current, "maj": _updatedAt }`,
    []
  );
  // Meme regle que les pages article : articles en dur + articles Sanity
  // (Sanity ecrase le defaut a slug identique).
  const bySlug = new Map<string, string | undefined>();
  for (const a of ACTUALITES) bySlug.set(a.slug, undefined);
  for (const a of actus) if (a.slug) bySlug.set(a.slug, a.maj);
  const articles = Array.from(bySlug, ([slug, maj]) => ({ slug, maj }));

  return [
    ...PAGES.map((p) => ({
      url: `${SITE_URL}${p.path === "/" ? "" : p.path}`,
      lastModified: new Date(),
      changeFrequency: p.changeFrequency,
      priority: p.priority,
    })),
    ...articles.map((a) => ({
      url: `${SITE_URL}/actualites/${a.slug}`,
      lastModified: a.maj ? new Date(a.maj) : new Date(),
      changeFrequency: "yearly" as const,
      priority: 0.5,
    })),
  ];
}
