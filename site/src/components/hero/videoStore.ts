/**
 * Partage entre FrameLoader (écran de chargement, qui précharge la vidéo) et
 * HeroParallax (qui pilote video.currentTime au rythme du scroll).
 *
 * Le héros est une vidéo H.264 encodée avec une image-clé toutes les 6 images
 * (générée depuis les 193 frames WebP) : chaque seek ne décode que quelques
 * images, ce qui rend le pilotage au scroll fluide. Les anciennes vidéos
 * hero-desktop.mp4 / hero-mobile.mp4 n'avaient qu'UNE image-clé pour 193
 * images : chaque seek repartait de l'image 0, inutilisables en scrub.
 *
 * v2 : réencodage CRF 28 (≈ 2,9 Mo au lieu de 5,9 Mo, rendu identique).
 * Toute nouvelle version DOIT changer de nom : /videos est servi en immutable.
 */
export const DESKTOP_VIDEO = "/videos/hero-desktop-scrub-v2.mp4";
export const MOBILE_VIDEO = "/videos/hero-mobile-scrub-v2.mp4";
export const DESKTOP_POSTER = "/images/porte-desktop-poster.webp";
export const MOBILE_POSTER = "/images/porte-mobile-poster.webp";

export function isMobileViewport(): boolean {
  return window.innerWidth < 768;
}

export function heroMedia(): { src: string; poster: string } {
  return isMobileViewport()
    ? { src: MOBILE_VIDEO, poster: MOBILE_POSTER }
    : { src: DESKTOP_VIDEO, poster: DESKTOP_POSTER };
}

type Listener = (src: string) => void;

export const videoStore = {
  /** URL à donner à la <video> : blob: en mémoire, ou l'URL réseau en repli. */
  src: null as string | null,
  listeners: new Set<Listener>(),
};

/**
 * Appelé par FrameLoader quand la vidéo est entièrement téléchargée (src =
 * URL blob:), ou en repli si le préchargement a échoué (src = URL réseau).
 * Le blob est gardé pour toute la session : un retour sur l'accueil le
 * réutilise sans rien retélécharger.
 */
export function markVideoReady(src: string) {
  if (videoStore.src) return;
  videoStore.src = src;
  videoStore.listeners.forEach((l) => l(src));
  videoStore.listeners.clear();
}

/** Exécute cb dès que la vidéo est prête (tout de suite si c'est déjà le cas). */
export function onVideoReady(cb: Listener): () => void {
  if (videoStore.src) {
    cb(videoStore.src);
    return () => {};
  }
  videoStore.listeners.add(cb);
  return () => {
    videoStore.listeners.delete(cb);
  };
}
