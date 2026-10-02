import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
    ];
  },
};

export default nextConfig;
