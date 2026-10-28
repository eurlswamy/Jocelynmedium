"use client";

import { usePathname } from "next/navigation";

/**
 * usePathname, avec "/index" ramené à "/".
 *
 * Quand Vercel régénère l'accueil en arrière-plan (ISR, revalidate 30 s), le
 * rendu serveur voit "/index" au lieu de "/". Le HTML servi n'avait alors
 * aucun lien de menu actif, contrairement au navigateur : erreur
 * d'hydratation React #418 sur la page d'accueil.
 */
export function useSitePathname(): string {
  const pathname = usePathname() ?? "/";
  return pathname === "/index" || pathname.startsWith("/index/") ? "/" + pathname.slice(7) : pathname;
}
