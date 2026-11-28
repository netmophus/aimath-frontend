"use client";

import { useRef, type KeyboardEvent } from "react";
import { ChevronRight, type LucideIcon } from "lucide-react";

import { ongletApresTouche } from "@/lib/lecon/rubriques";
import { melange, NAVY } from "./teintesLecon";

export interface Onglet<T extends string> {
  id: T;
  label: string;
  /** Couleur d'identité de la rubrique : fond pastel au repos, fond plus prononcé quand l'onglet est actif. */
  couleur: string;
  icone: LucideIcon;
}

interface OngletsLeconProps<T extends string> {
  onglets: Onglet<T>[];
  /** Rubrique active ; null = aucune (arrivée sur la présentation de la leçon : rien n'est présélectionné). */
  actif: T | null;
  onChange: (id: T) => void;
  /** Préfixe des identifiants : onglet = `${prefixe}-onglet-${id}`, panneau = `${prefixe}-panneau-${id}`. */
  prefixe: string;
}

export function idOnglet(prefixe: string, id: string): string {
  return `${prefixe}-onglet-${id}`;
}

export function idPanneau(prefixe: string, id: string): string {
  return `${prefixe}-panneau-${id}`;
}

/**
 * Menu des rubriques de la leçon (pattern WAI-ARIA « tabs »).
 *
 * - Deux colonnes (cartes pastel compactes) ; la dernière rubrique, si le nombre est impair, occupe toute la largeur.
 *   Dès `lg`, liste verticale dans la colonne de gauche. Aucun défilement horizontal, même à 320 px.
 * - Aucune rubrique n'est active tant que l'élève n'a pas cliqué : `aria-selected` n'est vrai que pour la rubrique
 *   réellement affichée. Un seul onglet est dans l'ordre de tabulation (« roving tabindex ») : l'actif, sinon le premier.
 * - Flèches, Début et Fin déplacent le focus ET activent l'onglet (le contenu est déjà chargé).
 *
 * Couleur jamais seule : chaque entrée garde son numéro, son icône, son libellé et un chevron ; l'état actif ajoute une
 * bordure pleine et une graisse de police plus forte.
 */
export default function OngletsLecon<T extends string>({ onglets, actif, onChange, prefixe }: OngletsLeconProps<T>) {
  const refs = useRef<Map<T, HTMLButtonElement>>(new Map());
  const impair = onglets.length % 2 === 1;
  const focusable = actif ?? onglets[0]?.id;

  function surTouche(evenement: KeyboardEvent<HTMLButtonElement>, courant: T) {
    const suivant = ongletApresTouche(
      onglets.map((o) => o.id),
      courant,
      evenement.key
    );
    if (suivant === null) return;
    evenement.preventDefault();
    onChange(suivant);
    refs.current.get(suivant)?.focus();
  }

  return (
    <div role="tablist" aria-label="Rubriques de la leçon" className="grid grid-cols-2 gap-2 lg:flex lg:flex-col lg:gap-2.5">
      {onglets.map((onglet, index) => {
        const estActif = onglet.id === actif;
        const dernierOrphelin = impair && index === onglets.length - 1;
        const Icone = onglet.icone;

        return (
          <button
            key={onglet.id}
            ref={(noeud) => {
              if (noeud) refs.current.set(onglet.id, noeud);
              else refs.current.delete(onglet.id);
            }}
            type="button"
            role="tab"
            id={idOnglet(prefixe, onglet.id)}
            aria-selected={estActif}
            aria-controls={idPanneau(prefixe, onglet.id)}
            tabIndex={onglet.id === focusable ? 0 : -1}
            onClick={() => onChange(onglet.id)}
            onKeyDown={(e) => surTouche(e, onglet.id)}
            style={{
              backgroundColor: melange(onglet.couleur, estActif ? 26 : 9),
              borderColor: estActif ? onglet.couleur : melange(onglet.couleur, 22),
              color: NAVY,
            }}
            className={`flex min-h-[3.25rem] min-w-0 items-center gap-1 rounded-2xl border px-2 py-2 text-left min-[360px]:gap-1.5 min-[360px]:px-2.5 shadow-[0_1px_2px_rgba(16,42,102,0.06)] transition-[background-color,border-color,box-shadow] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#102A66] sm:gap-2.5 sm:px-3 lg:min-h-14 lg:px-3.5 ${
              dernierOrphelin ? "col-span-2 lg:col-span-1" : ""
            } ${estActif ? "border-2 shadow-[0_2px_8px_rgba(16,42,102,0.14)]" : "hover:brightness-[0.97]"}`}
          >
            <span
              aria-hidden="true"
              className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-lg min-[360px]:h-7 min-[360px]:w-7 sm:h-8 sm:w-8"
              style={{ backgroundColor: melange(onglet.couleur, estActif ? 30 : 18), color: onglet.couleur }}
            >
              <Icone size={18} strokeWidth={2} />
              <span
                className="absolute -top-1.5 -left-1.5 flex h-4 min-w-4 items-center justify-center rounded-full border bg-white px-0.5 text-[9px] leading-none font-bold"
                style={{ borderColor: melange(onglet.couleur, 45), color: onglet.couleur }}
              >
                {index + 1}
              </span>
            </span>

            <span className={`min-w-0 flex-1 text-[12.5px] leading-tight break-words min-[360px]:text-[13px] sm:text-sm lg:text-[15px] ${estActif ? "font-extrabold" : "font-semibold"}`}>
              {onglet.label}
            </span>

            <ChevronRight size={16} strokeWidth={2.25} aria-hidden="true" className="size-3.5 shrink-0 opacity-60 min-[360px]:size-4" style={{ color: onglet.couleur }} />
          </button>
        );
      })}
    </div>
  );
}
