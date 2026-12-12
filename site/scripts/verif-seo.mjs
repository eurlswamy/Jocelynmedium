// Garde-fou SEO lance automatiquement avant chaque `next build` (prebuild),
// donc avant chaque mise en ligne Vercel. Il BLOQUE la compilation si une des
// erreurs corrigees lors de l'audit du 11/12/2026 revient :
//   - page sans title/description/canonical (pageMeta) ou absente du sitemap
//   - robots.txt, sitemap ou image de partage supprimes
//   - title hors 30-60 caracteres, description hors 110-160
//   - faute "Saint-Clotilde", tirets cadratins
//   - police Google chargee mais jamais utilisee
//   - texte d'accordeon retire du HTML quand il est ferme (invisible pour Google)
// Sans dependance : node scripts/verif-seo.mjs
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = fileURLToPath(new URL("..", import.meta.url));
const SRC = join(RACINE, "src");
const APP = join(SRC, "app");
const erreurs = [];
const err = (fichier, msg) => erreurs.push(`${relative(RACINE, fichier)} : ${msg}`);

function fichiers(dir, filtre) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return n === "node_modules" ? [] : fichiers(p, filtre);
    return filtre(p) ? [p] : [];
  });
}
const sources = fichiers(SRC, (p) => /\.(tsx?|css)$/.test(p));
const lire = (p) => readFileSync(p, "utf8");

// 1. Fichiers indispensables au referencement
for (const f of ["robots.ts", "sitemap.ts", "opengraph-image.jpg"])
  if (!existsSync(join(APP, f))) err(join(APP, f), "fichier manquant (referencement)");

// 2. Chaque page : metadonnees via pageMeta, et presente dans le sitemap
const sitemap = existsSync(join(APP, "sitemap.ts")) ? lire(join(APP, "sitemap.ts")) : "";
for (const page of fichiers(APP, (p) => p.endsWith("/page.tsx"))) {
  const code = lire(page);
  const route = "/" + relative(APP, page).replace(/\/?page\.tsx$/, "");
  if (!/export (const metadata|async function generateMetadata)/.test(code) || !code.includes("pageMeta("))
    err(page, "pas de metadonnees pageMeta() (title, description, canonical, image de partage)");
  if (!route.includes("[") && !sitemap.includes(`"${route === "/" ? "/" : route}"`))
    err(page, `route ${route} absente de la liste PAGES de sitemap.ts`);
  // Longueurs des title / description ecrits en dur
  const m = code.match(/pageMeta\(\{\s*title:\s*"([^"]+)",\s*description:\s*"([^"]+)"/);
  if (m) {
    if (m[1].length < 30 || m[1].length > 60) err(page, `title de ${m[1].length} caracteres (viser 30 a 60) : ${m[1]}`);
    if (m[2].length < 110 || m[2].length > 160) err(page, `description de ${m[2].length} caracteres (viser 110 a 160)`);
  }
}

// 3. Textes interdits
for (const f of sources) {
  if (f.endsWith("orthographe.ts")) continue;
  const code = lire(f);
  if (/Saint-Clotilde/.test(code)) err(f, 'faute "Saint-Clotilde" : ecrire Sainte-Clotilde');
  if (/[–—]/.test(code)) err(f, "tiret cadratin ou demi-cadratin (regle Tom) : utiliser une virgule ou deux-points");
}

// 4. Polices next/font chargees mais jamais utilisees (poids inutile sur chaque page)
const layout = lire(join(APP, "layout.tsx"));
const css = lire(join(APP, "globals.css"));
for (const [, varPolice] of layout.matchAll(/variable:\s*"(--font-[\w-]+)"/g)) {
  const jetons = [...css.matchAll(new RegExp(`--font-([\\w-]+):\\s*var\\(${varPolice}\\)`, "g"))].map((x) => x[1]);
  const utilisee =
    jetons.some((j) => sources.some((f) => lire(f).includes(`font-${j}`) && !f.endsWith("globals.css"))) ||
    sources.some((f) => !f.endsWith("layout.tsx") && lire(f).includes(`var(${varPolice})`) && !new RegExp(`--font-[\\w-]+:\\s*var\\(${varPolice}\\)`).test(lire(f)));
  if (!utilisee) err(join(APP, "layout.tsx"), `police ${varPolice} chargee mais jamais utilisee : la retirer`);
}

// 5. Accordeons : le contenu ferme doit rester dans le HTML (Google ne lit pas
//    ce qui n'est rendu qu'au clic). Motif interdit : AnimatePresence autour
//    d'un `{ouvert && (` dans un composant a bouton aria-expanded.
for (const f of sources.filter((p) => p.endsWith(".tsx"))) {
  const code = lire(f);
  if (code.includes("aria-expanded") && /<AnimatePresence[^>]*>\s*\{\s*\w+\s*&&\s*\(/.test(code))
    err(f, "accordeon dont le texte disparait du HTML une fois ferme : garder le panneau rendu (hauteur 0, inert)");
}

if (erreurs.length) {
  console.error(`\n✗ Verification SEO : ${erreurs.length} probleme(s), compilation arretee.\n`);
  for (const e of erreurs) console.error("  - " + e);
  console.error("");
  process.exit(1);
}
console.log("✓ Verification SEO : OK");
