/**
 * Partage entre FrameLoader (écran de chargement, qui précharge la vidéo) et
 * HeroParallax (qui pilote video.currentTime au rythme du scroll).
 *
 * Le héros est une vidéo H.264 encodée avec une image-clé toutes les 3 images
 * (générée depuis les 193 frames WebP) : chaque seek ne décode qu'une à deux
 * images, ce qui rend le pilotage au scroll fluide. Les anciennes vidéos
 * hero-desktop.mp4 / hero-mobile.mp4 n'avaient qu'UNE image-clé pour 193
 * images : chaque seek repartait de l'image 0, inutilisables en scrub.
 */
export const DESKTOP_VIDEO = "/videos/hero-desktop-scrub.mp4";
export const MOBILE_VIDEO = "/videos/hero-mobile-scrub.mp4";
export const DESKTOP_POSTER = "/images/porte-desktop.jpg";
export const MOBILE_POSTER = "/images/porte-mobile.jpg";

export function isMobileViewport(): boolean {
  return window.innerWidth < 768;
}

export function heroMedia(): { src: string; poster: string } {
  return isMobileViewport()
    ? { src: MOBILE_VIDEO, poster: MOBILE_POSTER }
    : { src: DESKTOP_VIDEO, poster: DESKTOP_POSTER };
}

type Listener = () => void;

export const videoStore = {
  ready: false,
  listeners: new Set<Listener>(),
};

/** Appelé par FrameLoader quand la vidéo est en cache (ou au filet de sécurité). */
export function markVideoReady() {
  if (videoStore.ready) return;
  videoStore.ready = true;
  videoStore.listeners.forEach((l) => l());
  videoStore.listeners.clear();
}

/** Exécute cb dès que la vidéo est prête (tout de suite si c'est déjà le cas). */
export function onVideoReady(cb: Listener): () => void {
  if (videoStore.ready) {
    cb();
    return () => {};
  }
  videoStore.listeners.add(cb);
  return () => {
    videoStore.listeners.delete(cb);
  };
}
