"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { ChevronDown, Lock } from "lucide-react";

import { ongletApresTouche, type RubriqueId } from "@/lib/lecon/rubriques";
import DrawerLateral from "@/components/eleve/DrawerLateral";
import { idOnglet, idPanneau } from "@/components/eleve/OngletsLecon";
import { MENU_RUBRIQUES, melange, NAVY } from "@/components/eleve/teintesLecon";
import { GROUPES_RUBRIQUES } from "./groupesRubriques";

interface MenuRubriquesLeconProps {
  /** Rubriques réellement disponibles, dans l'ordre de stockage. */
  disponibles: readonly RubriqueId[];
  /** Rubrique réellement affichée ; null tant que l'élève n'en a choisi aucune (rien n'est présélectionné). */
  actif: RubriqueId | null;
  onChange: (id: RubriqueId) => void;
  prefixe: string;
  /** Rubriques réellement verrouillées pour cet élève : seules elles portent un cadenas. */
  verrouillees?: ReadonlySet<RubriqueId>;
}

/**
 * Menu des rubriques de la leçon.
 * - Ordinateur (lg) : colonne compacte de trois groupes (pattern WAI-ARIA « tabs » : flèches, Début, Fin).
 * - Téléphone : un sélecteur affichant la rubrique active ; il ouvre un panneau avec les mêmes groupes (aucun défilement
 *   horizontal). Dans le panneau, les entrées sont de simples boutons : la fermeture suit le choix.
 * La rubrique active est toujours celle réellement affichée (aria-selected / aria-current), jamais « Cours » par défaut.
 */
export default function MenuRubriquesLecon({ disponibles, actif, onChange, prefixe, verrouillees }: MenuRubriquesLeconProps) {
  const cadenas = (id: RubriqueId) =>
    verrouillees?.has(id) ? (
      <Lock className="h-3.5 w-3.5 shrink-0 text-[#C2410C]" aria-label="Contenu Premium" role="img" />
    ) : null;
  const [panneauOuvert, setPanneauOuvert] = useState(false);
  const refs = useRef<Map<RubriqueId, HTMLButtonElement>>(new Map());

  const groupes = GROUPES_RUBRIQUES.map((g) => ({ ...g, rubriques: g.rubriques.filter((id) => disponibles.includes(id)) })).filter((g) => g.rubriques.length > 0);
  const ordreVisuel = groupes.flatMap((g) => g.rubriques);
  const focusable = actif ?? ordreVisuel[0];
  const entreeActive = actif ? MENU_RUBRIQUES[actif] : null;
  const IconeActive = entreeActive?.icone;

  function surTouche(e: KeyboardEvent<HTMLButtonElement>, courant: RubriqueId) {
    const suivant = ongletApresTouche(ordreVisuel, courant, e.key);
    if (suivant === null) return;
    e.preventDefault();
    onChange(suivant);
    refs.current.get(suivant)?.focus();
  }

  return (
    <>
      {/* Téléphone / tablette : sélecteur compact */}
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setPanneauOuvert(true)}
          aria-haspopup="dialog"
          className="flex min-h-12 w-full items-center gap-2.5 rounded-xl border border-slate-300 bg-white px-3 text-left text-[#102A66] shadow-sm focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#102A66]"
        >
          {entreeActive && IconeActive ? (
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg" style={{ backgroundColor: melange(entreeActive.couleur, 20), color: entreeActive.couleur }} aria-hidden="true">
              <IconeActive size={17} strokeWidth={2.1} />
            </span>
          ) : null}
          <span className="min-w-0 flex-1">
            <span className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Rubrique</span>
            <span className="block truncate text-[15px] font-bold">{entreeActive ? entreeActive.libelle : "Choisir une rubrique"}</span>
          </span>
          <ChevronDown className="h-5 w-5 shrink-0 text-slate-500" aria-hidden="true" />
        </button>
        <DrawerLateral ouvert={panneauOuvert} onFermer={() => setPanneauOuvert(false)} titre="Rubriques de la leçon">
          <nav aria-label="Rubriques de la leçon" className="flex flex-col gap-4">
            {groupes.map((g) => (
              <div key={g.titre}>
                <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-500">{g.titre}</p>
                <ul className="flex flex-col gap-1">
                  {g.rubriques.map((id) => {
                    const e = MENU_RUBRIQUES[id];
                    const Icone = e.icone;
                    const estActif = id === actif;
                    return (
                      <li key={id}>
                        <button
                          type="button"
                          aria-current={estActif ? "true" : undefined}
                          onClick={() => {
                            onChange(id);
                            setPanneauOuvert(false);
                          }}
                          style={{ backgroundColor: estActif ? melange(e.couleur, 16) : undefined, color: NAVY }}
                          className={`flex min-h-12 w-full items-center gap-3 rounded-xl px-3 text-left text-[15px] hover:bg-slate-100 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#102A66] ${estActif ? "font-extrabold" : "font-semibold"}`}
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" style={{ backgroundColor: melange(e.couleur, 20), color: e.couleur }} aria-hidden="true">
                            <Icone size={18} strokeWidth={2.1} />
                          </span>
                          <span className="min-w-0 flex-1">{e.libelle}</span>
                          {cadenas(id)}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </DrawerLateral>
      </div>

      {/* Ordinateur : colonne compacte */}
      <div role="tablist" aria-label="Rubriques de la leçon" aria-orientation="vertical" className="hidden flex-col gap-3 lg:flex">
        {groupes.map((g) => (
          <div key={g.titre} role="presentation" className="flex flex-col gap-1">
            <p className="px-2.5 text-[11px] font-bold uppercase tracking-wide text-slate-500">{g.titre}</p>
            {g.rubriques.map((id) => {
              const e = MENU_RUBRIQUES[id];
              const Icone = e.icone;
              const estActif = id === actif;
              return (
                <button
                  key={id}
                  ref={(noeud) => {
                    if (noeud) refs.current.set(id, noeud);
                    else refs.current.delete(id);
                  }}
                  type="button"
                  role="tab"
                  id={idOnglet(prefixe, id)}
                  aria-selected={estActif}
                  aria-controls={idPanneau(prefixe, id)}
                  tabIndex={id === focusable ? 0 : -1}
                  onClick={() => onChange(id)}
                  onKeyDown={(ev) => surTouche(ev, id)}
                  style={{ backgroundColor: estActif ? melange(e.couleur, 16) : undefined, color: NAVY }}
                  className={`flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 text-left text-[14px] transition-colors hover:bg-slate-100 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#102A66] ${estActif ? "font-extrabold" : "font-semibold"}`}
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md" style={{ backgroundColor: melange(e.couleur, estActif ? 30 : 16), color: e.couleur }} aria-hidden="true">
                    <Icone size={16} strokeWidth={2.1} />
                  </span>
                  <span className="min-w-0 flex-1 truncate">{e.libelle}</span>
                  {cadenas(id)}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </>
  );
}
