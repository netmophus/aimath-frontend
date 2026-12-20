"use client";

import { useState } from "react";
import { IconBookmark, IconBulb, IconEye, type TablerIcon } from "@tabler/icons-react";

import RenduMarkdown from "@/components/RenduMarkdown";
import { estTitreDefi, separerRevelations, type BlocRevelation } from "@/lib/lecon/revelations";
import { melange } from "./teintesLecon";

interface CarteSectionProps {
  titre: string;
  contenu: string;
  onTermeClick?: (slug: string) => void;
  /** Couleur de la rubrique (bordure, pastille). Bleu par défaut. */
  couleur?: string;
  /** Icône de la pastille quand le titre n'a pas de numéro. */
  icone?: TablerIcon;
}

/** "3.1 Définition" -> numéro "3.1" + reste "Définition". Sans numéro (ex.
 * "Démonstration 1 — ..." ou un titre d'Histoire sans numérotation), le
 * titre est gardé tel quel, avec l'icône de la rubrique à la place du numéro. */
const MOTIF_NUMERO = /^(\d+\.\d+)\s+(.*)$/;

/** Indices et correction d'un défi : rendus seulement après le clic de l'élève (un à la fois dans l'ordre pour les indices). */
function RevelationsDefi({ blocs, onTermeClick }: { blocs: BlocRevelation[]; onTermeClick?: (slug: string) => void }) {
  const [ouverts, setOuverts] = useState<Set<number>>(new Set());
  const ouvrir = (i: number) => setOuverts((o) => new Set(o).add(i));
  return (
    <div className="mt-4 flex flex-col gap-3">
      {blocs.map((b, i) => {
        const ouvert = ouverts.has(i);
        const precedentsOuverts = blocs.slice(0, i).every((p, k) => p.type !== "indice" || ouverts.has(k));
        const Icone = b.type === "indice" ? IconBulb : IconEye;
        if (!ouvert) {
          if (b.type === "indice" && !precedentsOuverts) return null;
          return (
            <button
              key={i}
              type="button"
              onClick={() => ouvrir(i)}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-fh-bleu/30 bg-sky-50 px-4 text-sm font-bold text-fh-bleu hover:bg-sky-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu sm:w-auto sm:justify-start"
            >
              <Icone size={18} aria-hidden="true" />
              {b.type === "indice" ? `Voir l'${b.titre.toLowerCase()}` : `Voir la ${b.titre.toLowerCase()}`}
            </button>
          );
        }
        return (
          <div key={i} className="rounded-2xl border border-amber-200 bg-amber-50/60 px-3 py-3 sm:px-4">
            <p className="m-0 mb-2 text-sm font-extrabold text-[#102A66]">{b.titre}</p>
            <RenduMarkdown contenu={b.contenu} onTermeClick={onTermeClick} />
          </div>
        );
      })}
    </div>
  );
}

/**
 * Une sous-section du Cours, des Démonstrations, de l'Histoire ou de l'Examen, en carte :
 * pastille colorée (numéro "3.1" s'il existe, sinon icône de la rubrique), titre bleu marine,
 * puis le contenu Markdown (formules, glossaire [[...]], listes… tout ce que RenduMarkdown
 * gère déjà, sans rien y changer).
 *
 * Le titre passe TOUJOURS par RenduMarkdown (italique/gras ou formule possibles dans un titre) ;
 * l'en-tête porte role="heading" aria-level=3 pour que les lecteurs d'écran le traitent comme un titre.
 */
export default function CarteSection({
  titre,
  contenu,
  onTermeClick,
  couleur = "#2563EB",
  icone: Icone = IconBookmark,
}: CarteSectionProps) {
  const correspondance = titre.match(MOTIF_NUMERO);
  const numero = correspondance?.[1];
  const resteDuTitre = correspondance ? correspondance[2] : titre;
  // Cartes « Défi N — … » : l'énoncé est visible, les indices et la correction se demandent.
  const revelations = estTitreDefi(titre) ? separerRevelations(contenu) : null;
  const avecRevelations = revelations !== null && revelations.blocs.length > 0;

  return (
    <section
      className="overflow-hidden rounded-3xl border-2 bg-white shadow-[0_6px_24px_-10px_rgba(16,42,102,0.18)]"
      style={{ borderColor: melange(couleur, 35) }}
    >
      {/* En-tête = vrai titre (role="heading", niveau 3 : un <h3> ne peut pas contenir le <div> de
          RenduMarkdown). Son nom accessible est « 1.1 Rappel… » : le numéro n'est plus masqué. */}
      <div
        role="heading"
        aria-level={3}
        className="flex items-center gap-3 px-4 py-3.5 sm:gap-4 sm:px-6 sm:py-4"
        style={{ backgroundColor: melange(couleur, 9) }}
      >
        <span
          aria-hidden={numero ? undefined : true}
          className="flex h-11 min-w-11 shrink-0 items-center justify-center rounded-2xl px-2 text-sm font-extrabold text-white sm:h-12 sm:min-w-12 sm:text-base"
          style={{ backgroundColor: couleur }}
        >
          {numero ?? <Icone size={24} stroke={1.9} aria-hidden="true" />}
        </span>
        {numero && <span className="sr-only"> </span>}
        <RenduMarkdown
          contenu={resteDuTitre}
          onTermeClick={onTermeClick}
          className="!text-lg !leading-snug !font-extrabold !text-[#102A66] min-w-0 sm:!text-xl [&_p]:!m-0 [&_p]:!max-w-none [&_p]:!text-left"
        />
      </div>

      {/* Les formules en display ($$...$$) défilent horizontalement plutôt
          que de déborder sur mobile (KaTeX gère déjà ça pour lui-même via
          katex.min.css, mais on borne aussi la carte en toute robustesse). */}
      <div className="overflow-x-auto px-4 py-4 sm:px-6 sm:py-5">
        <RenduMarkdown contenu={avecRevelations ? revelations.visible : contenu} onTermeClick={onTermeClick} />
        {avecRevelations && <RevelationsDefi blocs={revelations.blocs} onTermeClick={onTermeClick} />}
      </div>
    </section>
  );
}
