import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // WebP seul et 7 largeurs : chaque photo coûte moins dans le quota Vercel gratuit.
  images: {
    formats: ["image/webp"],
    deviceSizes: [640, 828, 1200, 1920],
    imageSizes: [96, 256, 384],
  },
  async headers() {
    return [
      {
        // Les 193 frames du héros ne changent jamais (toute nouvelle séquence
        // serait renommée). Sans cet en-tête, Vercel les sert en
        // "max-age=0, must-revalidate" : chaque visite re-valide 193 fichiers
        // auprès du serveur. En immutable, les visites suivantes lisent le
        // cache local sans aucune requête : séquence disponible instantanément.
        source: "/frames/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        // Vidéos du héros (noms versionnés : toute nouvelle version est
        // renommée). En immutable, le préchargement de FrameLoader et
        // l'élément <video> partagent le cache ; les visites suivantes ne
        // font aucune requête.
        source: "/videos/:path*",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      {
        // Images et icônes servies en direct (fonds CSS, affiches du héros,
        // <img>). Sans en-tête, Vercel impose "max-age=0, must-revalidate" :
        // chaque visite revérifie chaque image. Les noms n'étant pas
        // versionnés (une image peut être remplacée sous le même nom), pas
        // d'immutable : 1 jour en cache, puis rafraîchissement en arrière-plan.
        source: "/:dir(images|icons)/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
