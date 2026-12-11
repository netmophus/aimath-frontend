"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

interface ImageAgrandissableProps {
  src: string;
  alt: string;
  legende?: string;
}

/**
 * Figure d'un cours : s'affiche à la taille de la page, et s'agrandit en plein écran au clic
 * (ou à Entrée / Espace au clavier). Dans la vue agrandie, le bouton « Zoom » bascule entre
 * l'image ajustée à l'écran et une grande taille que l'on fait défiler (utile sur téléphone,
 * où les légendes des schémas sont petites). Échap, le bouton « Fermer » ou un clic à côté
 * de l'image referment la vue.
 *
 * La vue agrandie est montée dans <body> (portail) : l'image est rendue dans un <p> par
 * react-markdown, où un bloc de dialogue serait un HTML invalide.
 */
/**
 * Un SVG de cours ne porte qu'un viewBox (pas de width/height) : sans taille intrinsèque, une largeur `auto` dans un
 * conteneur qui s'ajuste à son contenu retombe à 0 et la figure disparaît (seule la légende reste). Pour les SVG, la
 * figure prend donc la largeur disponible (plafonnée) et la hauteur suit le rapport du viewBox.
 */
export function estSvg(src: string): boolean {
  return /\.svg(?:[?#].*)?$/i.test(src);
}

export default function ImageAgrandissable({ src, alt, legende }: ImageAgrandissableProps) {
  const svg = estSvg(src);
  const [ouvert, setOuvert] = useState(false);
  const [zoom, setZoom] = useState(false);
  const declencheur = useRef<HTMLButtonElement>(null);
  const boutonFermer = useRef<HTMLButtonElement>(null);

  const fermer = useCallback(() => {
    setOuvert(false);
    setZoom(false);
  }, []);

  useEffect(() => {
    if (!ouvert) return;
    const declencheurCourant = declencheur.current;
    const defilementAvant = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    boutonFermer.current?.focus();
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === "Escape") fermer();
    };
    window.addEventListener("keydown", surTouche);
    return () => {
      window.removeEventListener("keydown", surTouche);
      document.body.style.overflow = defilementAvant;
      declencheurCourant?.focus();
    };
  }, [ouvert, fermer]);

  return (
    <span className="my-4 block">
      <button
        ref={declencheur}
        type="button"
        onClick={() => setOuvert(true)}
        aria-label={alt ? `Agrandir la figure : ${alt}` : "Agrandir la figure"}
        title="Cliquer pour agrandir"
        className={`group relative mx-auto block cursor-zoom-in rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fh-orange ${svg ? "w-full max-w-3xl" : "max-w-full"}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- dimensions inconnues dans un contenu Markdown */}
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          className={`mx-auto block h-auto max-h-[70vh] max-w-full rounded-lg border border-fh-ardoise/10 object-contain w-auto${svg ? " bg-white" : ""}`}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-2 top-2 rounded-md bg-fh-ardoise/75 px-2 py-1 text-xs font-medium text-white opacity-90 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100"
        >
          Agrandir
        </span>
      </button>
      {legende ? (
        <span className="mx-auto mt-1.5 block max-w-prose text-center text-xs italic leading-snug text-fh-ardoise/70">{legende}</span>
      ) : null}

      {ouvert
        ? createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label={alt || "Figure agrandie"}
              className="fixed inset-0 z-[1000] flex flex-col bg-black/85"
              onClick={fermer}
            >
              <div className="flex items-center justify-end gap-2 p-2" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => setZoom((z) => !z)}
                  aria-pressed={zoom}
                  className="min-h-11 rounded-md bg-white/15 px-4 text-sm font-medium text-white hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-white"
                >
                  {zoom ? "Ajuster à l'écran" : "Zoom"}
                </button>
                <button
                  ref={boutonFermer}
                  type="button"
                  onClick={fermer}
                  className="min-h-11 rounded-md bg-white px-4 text-sm font-semibold text-fh-ardoise hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-white"
                >
                  Fermer
                </button>
              </div>
              <div
                className="min-h-0 flex-1 overflow-auto p-2"
                style={{ touchAction: "pan-x pan-y pinch-zoom" }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- dimensions inconnues dans un contenu Markdown */}
                <img
                  src={src}
                  alt={alt}
                  onClick={(e) => e.stopPropagation()}
                  className={
                    zoom
                      ? "mx-auto block h-auto max-w-none rounded-lg bg-white"
                      : "block h-full w-full rounded-lg bg-white object-contain"
                  }
                  style={zoom ? { width: "max(1400px, 160vw)" } : undefined}
                />
              </div>
              {legende ? <p className="m-0 px-4 pb-3 text-center text-sm text-white/90">{legende}</p> : null}
            </div>,
            document.body,
          )
        : null}
    </span>
  );
}
