// Corrections appliquees a TOUT le texte venu de Sanity avant affichage.
// Le client saisit ses textes dans le Studio : une faute recurrente (nom de
// lieu mal orthographie, utile au referencement local) est corrigee ici une
// fois pour toutes, meme si elle est retapee plus tard dans Sanity.
// Ajouter une ligne par faute constatee.
const CORRECTIONS: [RegExp, string][] = [
  [/\bSaint-Clotilde\b/g, "Sainte-Clotilde"],
  [/\bSt[e]?-Clotilde\b/g, "Sainte-Clotilde"],
  // contact@jocelynamir.com ne recoit aucun e-mail (domaine sans MX) : adresse reelle donnee par Tom le 22/12/2026
  [/contact@jocelynamir\.com/g, "eurl-swamy@live.fr"],
];

export function corrigerTexte(texte: string): string {
  return CORRECTIONS.reduce((t, [faute, bon]) => t.replace(faute, bon), texte);
}

/** Applique corrigerTexte a toutes les chaines d'une reponse Sanity. */
export function corrigerProfond<T>(valeur: T): T {
  if (typeof valeur === "string") return corrigerTexte(valeur) as T;
  if (Array.isArray(valeur)) return valeur.map(corrigerProfond) as T;
  if (valeur && typeof valeur === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(valeur)) {
      // Les identifiants techniques (_id, _type, slug, _ref...) ne sont pas du texte affiche.
      out[k] = k.startsWith("_") || k === "slug" ? v : corrigerProfond(v);
    }
    return out as T;
  }
  return valeur;
}
