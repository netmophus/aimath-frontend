"use client";

import { useEffect, useMemo, useRef, useState, type ComponentProps } from "react";

import { decouperParties, doitEtreDecoupee, recomposerPourEdition, type Partie } from "@/lib/markdownParties";
import ChampMarkdown from "./ChampMarkdown";

type OptionsChamp = Pick<ComponentProps<typeof ChampMarkdown>, "placeholder" | "hauteur" | "actionsSupplementaires"> &
  Record<`avecInsertion${string}`, boolean | undefined>;

interface EditeurRubriqueProps {
  champ: string;
  libelle: string;
  /** Texte à afficher (brouillon éventuellement non enregistré) et texte de référence (dernier état enregistré). */
  texte: string;
  base: string;
  enregistrement: boolean;
  conflit: boolean;
  options: OptionsChamp;
  /** Appelé à chaque frappe : le parent range le texte dans une ref (aucun rendu de page). */
  onTexte: (texte: string) => void;
  /** Appelé uniquement quand l'état « modifié » change. */
  onSale: (sale: boolean) => void;
  onEnregistrer: () => void;
  onEcraser: () => void;
  onRecharger: () => void;
}

function titreDePartie(p: Partie, i: number): string {
  const m = /^## (?!#)(.*)$/m.exec(p.texte.slice(0, 300));
  return (m && p.texte.startsWith("## ") ? m[1].trim() : p.titre) || `Partie ${i + 1}`;
}

/**
 * Éditeur d'UNE rubrique : modes Édition / Aperçu (aperçu rendu à la demande, par blocs), bouton Enregistrer, indicateur
 * de modifications non enregistrées. Une rubrique volumineuse (ou les démonstrations) est éditée PARTIE PAR PARTIE : le
 * catalogue des sections s'affiche, une seule section est montée dans l'éditeur, et le texte intégral est recomposé sans perte.
 */
export default function EditeurRubrique({ champ, libelle, texte, base, enregistrement, conflit, options, onTexte, onSale, onEnregistrer, onEcraser, onRecharger }: EditeurRubriqueProps) {
  const [decoupee] = useState(() => doitEtreDecoupee(champ, texte));
  const [parties, setParties] = useState<Partie[]>(() => (decoupee ? decouperParties(texte) : [{ titre: "", texte }]));
  const [courante, setCourante] = useState(0);
  const complet = useMemo(() => recomposerPourEdition(parties), [parties]);
  const sale = complet !== base;
  const partiesBase = useMemo(() => (decoupee ? decouperParties(base) : null), [decoupee, base]);

  const dernierSale = useRef<boolean | null>(null);
  useEffect(() => {
    if (dernierSale.current !== sale) {
      dernierSale.current = sale;
      onSale(sale);
    }
  });

  function modifier(valeur: string) {
    const copie = parties.slice();
    copie[courante] = { ...copie[courante], texte: valeur };
    setParties(copie);
    onTexte(recomposerPourEdition(copie));
  }

  // Ctrl/Cmd+S enregistre la rubrique ouverte.
  const enregistrerRef = useRef(onEnregistrer);
  useEffect(() => {
    enregistrerRef.current = onEnregistrer;
  });
  useEffect(() => {
    function touche(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        enregistrerRef.current();
      }
    }
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, []);

  const partie = parties[Math.min(courante, parties.length - 1)];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={enregistrement || !sale}
          onClick={onEnregistrer}
          className="min-h-10 rounded-full bg-fh-orange px-5 text-sm font-semibold text-white transition-colors hover:bg-fh-orange-fonce disabled:cursor-not-allowed disabled:opacity-60"
        >
          {enregistrement ? "Enregistrement…" : "Enregistrer"}
        </button>
        <span role="status" className={`text-sm font-medium ${sale ? "text-fh-orange-fonce" : "text-green-700"}`}>
          {sale ? "● Modifications non enregistrées" : "✓ Enregistré"}
        </span>
        <span className="text-xs text-fh-ardoise/70">{complet.length.toLocaleString("fr-FR")} caractères</span>
      </div>

      {conflit && (
        <div role="alert" className="flex flex-col gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          <p className="m-0">
            Cette rubrique a été modifiée ailleurs depuis votre lecture : <strong>rien n&apos;a été enregistré</strong>. Vos modifications sont conservées ici.
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={onEcraser} className="min-h-9 rounded-full border border-red-300 bg-white px-3 text-xs font-semibold text-red-700 hover:bg-red-100">
              Écraser avec ma version
            </button>
            <button type="button" onClick={onRecharger} className="min-h-9 rounded-full border border-fh-bleu/30 bg-white px-3 text-xs font-semibold text-fh-bleu hover:bg-fh-sable/60">
              Recharger la version enregistrée (abandonne mes modifications)
            </button>
          </div>
        </div>
      )}

      {decoupee && (
        <nav aria-label={`Sections de la rubrique « ${libelle} »`} className="flex flex-col gap-1">
          <p className="m-0 text-xs text-fh-ardoise/70">
            {parties.length} sections — une seule est ouverte à la fois ; le texte intégral est conservé.
          </p>
          <ol className="m-0 grid max-h-64 list-none gap-1 overflow-y-auto p-0 sm:grid-cols-2">
            {parties.map((p, i) => {
              const modifiee = partiesBase && partiesBase.length === parties.length ? partiesBase[i].texte !== p.texte : false;
              return (
                <li key={i}>
                  <button
                    type="button"
                    aria-current={i === courante ? "true" : undefined}
                    onClick={() => setCourante(i)}
                    className={`flex min-h-10 w-full items-center gap-2 rounded-lg px-3 py-1.5 text-left text-sm transition-colors ${i === courante ? "bg-fh-bleu text-white" : "bg-fh-creme text-fh-bleu ring-1 ring-fh-sable hover:bg-fh-sable/60"}`}
                  >
                    <span className="shrink-0 font-bold tabular-nums">{i + 1}.</span>
                    <span className="min-w-0 flex-1 truncate">{titreDePartie(p, i)}</span>
                    {modifiee && <span aria-label="modifiée" className="shrink-0 text-fh-orange">●</span>}
                    <span className={`shrink-0 text-xs ${i === courante ? "text-white/80" : "text-fh-ardoise/60"}`}>{(p.texte.length / 1000).toFixed(1)} k</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
      )}

      <ChampMarkdown
        key={`${champ}-${decoupee ? courante : 0}`}
        label={decoupee ? `Section ${courante + 1} / ${parties.length} — ${titreDePartie(partie, courante)}` : undefined}
        valeur={partie.texte}
        onChange={modifier}
        {...options}
      />

      {decoupee && (
        <div className="flex gap-2">
          <button type="button" disabled={courante === 0} onClick={() => setCourante(courante - 1)} className="min-h-9 rounded-full border border-fh-bleu/20 px-4 text-sm font-medium text-fh-bleu hover:bg-fh-sable/60 disabled:opacity-40">
            ← Section précédente
          </button>
          <button type="button" disabled={courante >= parties.length - 1} onClick={() => setCourante(courante + 1)} className="min-h-9 rounded-full border border-fh-bleu/20 px-4 text-sm font-medium text-fh-bleu hover:bg-fh-sable/60 disabled:opacity-40">
            Section suivante →
          </button>
        </div>
      )}
    </div>
  );
}
