"use client";

import { useEffect, useState } from "react";
import { heroMedia, markVideoReady, videoStore } from "./videoStore";

/**
 * Écran de chargement du héros. Précharge la vidéo du héros (fetch en flux,
 * d'où une progression réelle), puis débloque le scroll. La vidéo est alors
 * dans le cache HTTP (servie en immutable) : l'élément <video> de HeroParallax
 * la lit sans nouvelle requête.
 *
 * Historique : le héros était une séquence de 193 frames WebP dessinées sur un
 * canvas. Les ImageBitmap créés d'avance (décodés, épinglés en GPU, jamais
 * fermés) saturaient la mémoire et tuaient l'onglet sous Windows
 * (STATUS_ACCESS_VIOLATION). Une vidéo pilotée au scroll, avec une image-clé
 * toutes les 3 images, ne garde que quelques images décodées à la fois : c'est
 * le navigateur qui gère la mémoire, et c'est l'approche qui tourne sans
 * incident sur un autre site du studio.
 */
export function FrameLoader() {
  const [progress, setProgress] = useState(0);
  const [hidden, setHidden] = useState(false);
  const [removed, setRemoved] = useState(false);

  useEffect(() => {
    document.body.style.overflow = "hidden";

    let revealed = false;
    const reveal = () => {
      if (revealed) return;
      revealed = true;
      document.body.style.overflow = "";
      markVideoReady();
      setTimeout(() => setHidden(true), 150);
      setTimeout(() => setRemoved(true), 850);
    };

    // Déjà préchargée (retour sur la page) : on ne bloque rien.
    if (videoStore.ready) {
      reveal();
      return () => {
        document.body.style.overflow = "";
      };
    }

    // Filet de sécurité : quoi qu'il arrive (réseau lent, 404, coupure), on
    // retire l'écran de chargement au bout de 4 s pour ne jamais bloquer le
    // scroll ni les clics. L'élément <video> finit alors le chargement seul.
    const safetyTimer = window.setTimeout(reveal, 4000);

    const controller = new AbortController();
    (async () => {
      try {
        const res = await fetch(heroMedia().src, { signal: controller.signal });
        if (!res.ok || !res.body) {
          reveal();
          return;
        }
        const total = Number(res.headers.get("Content-Length")) || 0;
        const reader = res.body.getReader();
        let received = 0;
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          received += value.byteLength;
          if (total) setProgress(Math.min(99, Math.round((received / total) * 100)));
        }
        setProgress(100);
        reveal();
      } catch {
        // AbortError au démontage, ou réseau en erreur : le filet s'en charge.
        if (!controller.signal.aborted) reveal();
      }
    })();

    return () => {
      window.clearTimeout(safetyTimer);
      controller.abort();
      document.body.style.overflow = "";
    };
  }, []);

  if (removed) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center transition-opacity duration-700 ease-out ${
        hidden ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      style={{
        background:
          "radial-gradient(ellipse at center, #1A2847 0%, #0B1929 60%, #000000 100%)",
      }}
    >
      <div className="absolute inset-0 opacity-40">
        {Array.from({ length: 60 }).map((_, i) => {
          const x = (i * 41.7) % 100;
          const y = (i * 67.3) % 100;
          const size = ((i * 7) % 2) + 1;
          return (
            <span
              key={i}
              className="absolute rounded-full bg-ivoire animate-twinkle"
              style={{
                left: `${x}%`,
                top: `${y}%`,
                width: `${size}px`,
                height: `${size}px`,
                animationDelay: `${(i % 20) / 10}s`,
              }}
            />
          );
        })}
      </div>

      <div className="relative z-10 flex flex-col items-center w-full max-w-md px-8">
        <p className="font-serif text-ivoire text-3xl tracking-wide leading-none mb-6">
          Jocelyn Amir
        </p>
        <p className="font-sans text-or-clair/85 text-[10px] md:text-[11px] tracking-[0.5em] uppercase mb-10">
          Médium Voyant à La Réunion
        </p>
        <div className="w-full max-w-xs">
          <div className="relative h-px bg-ivoire/15 overflow-hidden rounded-full">
            <div
              className="absolute inset-y-0 left-0 bg-gradient-to-r from-or-doux to-or-clair transition-all duration-200 ease-out rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex items-center justify-between mt-3">
            <span className="font-serif italic text-ivoire/50 text-[11px] tracking-wide">
              Au-delà des portes…
            </span>
            <span className="font-sans text-or-clair text-[11px] tracking-widest tabular-nums">
              {progress}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
