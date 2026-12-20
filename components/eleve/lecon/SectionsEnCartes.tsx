"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { TablerIcon } from "@tabler/icons-react";

import RenduMarkdown from "@/components/RenduMarkdown";
import { decouperSections } from "@/lib/decouperSections";
import CarteSection from "@/components/eleve/CarteSection";

/** Nombre de cartes rendues d'emblée, puis ajoutées par lots au fil de la lecture. */
const LOT = 3;

interface SectionsEnCartesProps {
  markdown: string;
  couleur: string;
  icone: TablerIcon;
  onTermeClick?: (slug: string) => void;
  /** Écarte une section (ex. « Objectifs » répétés dans le cours). */
  ecarter?: (titre: string) => boolean;
}

/**
 * Sections d'un contenu Markdown en cartes (mêmes cartes qu'avant), mais RENDUES PAR LOTS : les premières tout de suite,
 * les suivantes quand l'élève approche du bas (IntersectionObserver) ou clique « Afficher la suite ». Les formules, images
 * et simulations des cartes éloignées ne sont donc ni analysées ni montées tant qu'elles ne sont pas nécessaires.
 * À remonter avec une `key` qui change avec le contenu pour repartir du premier lot.
 */
export default function SectionsEnCartes({ markdown, couleur, icone, onTermeClick, ecarter }: SectionsEnCartesProps) {
  const sections = useMemo(
    () => decouperSections(markdown).filter((s) => !(s.titre && ecarter?.(s.titre))),
    [markdown, ecarter]
  );
  const [nombre, setNombre] = useState(LOT);
  const sentinelle = useRef<HTMLDivElement | null>(null);
  const reste = sections.length - nombre;

  useEffect(() => {
    const el = sentinelle.current;
    if (!el || reste <= 0 || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      (entrees) => {
        if (entrees.some((e) => e.isIntersecting)) setNombre((n) => n + LOT);
      },
      { rootMargin: "700px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [reste, nombre]);

  return (
    <div className="flex flex-col gap-5">
      {sections.slice(0, nombre).map((section, index) =>
        section.titre ? (
          <CarteSection
            key={`${index}-${section.titre}`}
            titre={section.titre}
            contenu={section.contenu}
            onTermeClick={onTermeClick}
            couleur={couleur}
            icone={icone}
          />
        ) : (
          <RenduMarkdown key={`${index}-intro`} contenu={section.contenu} onTermeClick={onTermeClick} />
        )
      )}
      {reste > 0 && (
        <div ref={sentinelle} className="flex justify-center py-2">
          <button
            type="button"
            onClick={() => setNombre((n) => n + LOT)}
            className="min-h-11 rounded-full border border-fh-bleu/25 px-5 text-sm font-semibold text-fh-bleu hover:bg-fh-sable/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu"
          >
            Afficher la suite ({reste} {reste > 1 ? "sections restantes" : "section restante"})
          </button>
        </div>
      )}
    </div>
  );
}
