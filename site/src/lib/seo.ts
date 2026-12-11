import type { Metadata } from "next";

// Domaine de production. A changer ici (ou via NEXT_PUBLIC_SITE_URL) le jour
// ou un nom de domaine propre est branche : canonical, sitemap, robots et
// donnees structurees suivent automatiquement.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://jocelyn-amir.vercel.app"
).replace(/\/$/, "");

export const SITE = {
  nom: "Jocelyn Amir",
  activite: "Médium voyant à La Réunion",
  telephone: "+262 692 81 36 06",
  telephoneE164: "+262692813606",
  quartier: "Sainte-Clotilde",
  ville: "Saint-Denis",
  codePostal: "97490",
  region: "La Réunion",
  depuis: "1994",
};

// Image de partage 1200x630 (app/opengraph-image.jpg). Declaree explicitement :
// un objet openGraph defini dans une page remplace celui du parent, l'image
// du fichier ne serait sinon pas heritee par les sous-pages.
const OG_IMAGE = {
  url: "/opengraph-image.jpg",
  width: 1200,
  height: 630,
  alt: "Jocelyn Amir, médium voyant à La Réunion depuis 1994",
};

/**
 * Metadonnees d'une page : title absolu (50 a 60 caracteres, requete en
 * tete, marque a la fin), description, canonical et Open Graph complets.
 * L'image de partage vient de app/opengraph-image.jpg (ajoutee a toutes
 * les pages via OG_IMAGE).
 */
export function pageMeta({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: "Jocelyn Amir, médium voyant",
      locale: "fr_FR",
      type: "website",
      images: [OG_IMAGE],
    },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE.url] },
  };
}
