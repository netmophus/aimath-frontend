"use client";

import { useCallback, useId, useMemo, useState } from "react";
import { IconSearch, IconX } from "@tabler/icons-react";

import RenduMarkdown from "@/components/RenduMarkdown";
import { melange, NAVY } from "@/components/eleve/teintesLecon";
import type { TermeCatalogue } from "@/lib/eleveApi";
import { lireCache } from "@/lib/lecon/chargement";
import type { FournisseurContenu } from "@/lib/lecon/fournisseur";
import { grouperParFamille, grouperParInitiale, rechercher, type GroupeTermes } from "@/lib/lecon/glossaire";
import { useChargement, ZoneChargement } from "./useChargement";

const COULEUR = "#0F766E";

type Classement = "familles" | "alphabetique";

interface Props {
  fournisseur: FournisseurContenu;
  leconId: number;
  /** Ouvre la définition complète (modale de la page : on reste dans la rubrique, la position de lecture est conservée). */
  onOuvrirTerme: (slug: string) => void;
}

/**
 * Rubrique « Glossaire » : cartes COMPACTES (terme + une phrase), recherche par mot-clé, classement par famille de notions
 * ou alphabétique. La définition détaillée n'est jamais chargée ici : elle s'ouvre à la demande, une fiche à la fois.
 */
export default function GlossaireLecon({ fournisseur, leconId, onOuvrirTerme }: Props) {
  const lecture = useCallback((signal: AbortSignal) => fournisseur.glossaire(signal), [fournisseur]);
  const cle = fournisseur.cle("glossaire");
  const resultat = useChargement(cle, lecture, () => lireCache<TermeCatalogue[]>(cle));
  return (
    <ZoneChargement resultat={resultat} libelle="Chargement du glossaire" nom="Le glossaire" hauteur="h-48">
      {(termes) => <ListeTermes termes={termes} leconId={leconId} onOuvrirTerme={onOuvrirTerme} />}
    </ZoneChargement>
  );
}

function ListeTermes({ termes, leconId, onOuvrirTerme }: { termes: TermeCatalogue[]; leconId: number; onOuvrirTerme: (slug: string) => void }) {
  const idRecherche = useId();
  const [requete, setRequete] = useState("");
  const aFamilles = useMemo(() => grouperParFamille(leconId, termes) !== null, [leconId, termes]);
  const [classement, setClassement] = useState<Classement>(aFamilles ? "familles" : "alphabetique");

  const trouves = useMemo(() => rechercher(termes, requete), [termes, requete]);
  const groupes: GroupeTermes[] = useMemo(
    () => (classement === "familles" ? grouperParFamille(leconId, trouves) ?? grouperParInitiale(trouves) : grouperParInitiale(trouves)),
    [classement, leconId, trouves]
  );

  return (
    <div className="flex flex-col gap-4">
      <p className="text-base text-slate-700">
        {termes.length} termes de la leçon. Touche un terme pour lire sa définition sans quitter cette page.
      </p>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <label htmlFor={idRecherche} className="sr-only">
            Rechercher un terme
          </label>
          <IconSearch size={20} stroke={2} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            id={idRecherche}
            type="search"
            value={requete}
            onChange={(e) => setRequete(e.target.value)}
            placeholder="Rechercher un terme ou un mot-clé"
            autoComplete="off"
            className="min-h-12 w-full rounded-full border border-slate-300 bg-white pl-11 pr-11 text-base text-[#102A66] shadow-sm focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#102A66]"
          />
          {requete && (
            <button
              type="button"
              onClick={() => setRequete("")}
              aria-label="Effacer la recherche"
              className="absolute right-1.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100"
            >
              <IconX size={18} stroke={2} aria-hidden="true" />
            </button>
          )}
        </div>
        {aFamilles && (
          <div role="group" aria-label="Classement des termes" className="flex gap-2">
            {(
              [
                ["familles", "Par famille"],
                ["alphabetique", "A–Z"],
              ] as const
            ).map(([id, libelle]) => {
              const actif = classement === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={actif}
                  onClick={() => setClassement(id)}
                  className="min-h-11 rounded-full border px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#102A66]"
                  style={actif ? { backgroundColor: COULEUR, borderColor: COULEUR, color: "#fff" } : { borderColor: melange(COULEUR, 45), color: NAVY, backgroundColor: melange(COULEUR, 6) }}
                >
                  {libelle}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <p className="text-sm text-slate-600" role="status" aria-live="polite">
        {requete ? `${trouves.length} résultat${trouves.length > 1 ? "s" : ""} pour « ${requete} »` : ""}
      </p>

      {trouves.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-6 text-center text-base text-slate-600">
          Aucun terme ne correspond. Essaie un autre mot, ou efface la recherche.
        </p>
      ) : (
        groupes.map((g) => (
          <section key={g.titre} aria-label={g.titre} className="flex flex-col gap-2.5">
            <h3 className="flex items-center gap-2 text-lg font-extrabold" style={{ color: NAVY }}>
              <span aria-hidden="true" className="h-5 w-1.5 rounded-full" style={{ backgroundColor: COULEUR }} />
              {g.titre}
              <span className="text-sm font-semibold text-slate-500">({g.termes.length})</span>
            </h3>
            <ul className="grid gap-2.5 sm:grid-cols-2">
              {g.termes.map((t) => (
                <li key={t.slug} className="min-w-0">
                  <button
                    type="button"
                    onClick={() => onOuvrirTerme(t.slug)}
                    className="flex h-full w-full min-w-0 flex-col gap-1 rounded-2xl border-2 bg-white px-4 py-3 text-left shadow-sm transition-shadow hover:shadow-md focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#102A66]"
                    style={{ borderColor: melange(COULEUR, 30) }}
                  >
                    <span className="text-base font-extrabold leading-snug" style={{ color: NAVY }}>
                      {t.terme}
                    </span>
                    {t.court && (
                      <span className="min-w-0 text-sm text-slate-600">
                        <RenduMarkdown contenu={t.court} className="!text-sm !text-slate-600 [&_p]:!m-0 [&_p]:!max-w-none" />
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
