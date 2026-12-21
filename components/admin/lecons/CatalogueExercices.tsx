"use client";

import { useState } from "react";

import { ApiError } from "@/lib/api";
import { genererSection, type ExerciceGenere } from "@/lib/iaApi";
import { creerExercice, reordonnerExercices, type ExerciceResume } from "@/lib/leconAdminApi";
import Toast from "@/components/admin/Toast";
import ModaleApercuExercicesIA from "./ModaleApercuExercicesIA";

const COULEUR: Record<string, string> = {
  facile: "bg-green-50 text-green-700 ring-green-200",
  moyen: "bg-amber-50 text-amber-700 ring-amber-200",
  difficile: "bg-red-50 text-red-700 ring-red-200",
};
const ACCES: Record<string, string> = { herite: "", gratuit: "gratuit", premium: "premium" };

interface Props {
  leconId: number;
  notionId: number;
  exercices: ExerciceResume[];
  onOuvrir: (id: number | null, numero: number | null) => void;
  /** Recharge le résumé de la leçon (après réordonnancement ou ajout). */
  onActualiser: () => void;
  onOrdre: (liste: ExerciceResume[]) => void;
}

/**
 * Catalogue des exercices : titre, difficulté et tailles seulement. L'énoncé et le corrigé ne sont chargés (et un éditeur
 * n'est monté) que lorsqu'un exercice est ouvert dans le tiroir.
 */
export default function CatalogueExercices({ leconId, notionId, exercices, onOuvrir, onActualiser, onOrdre }: Props) {
  const [genere, setGenere] = useState<ExerciceGenere[] | null>(null);
  const [tronque, setTronque] = useState(false);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  async function deplacer(i: number, d: number) {
    const j = i + d;
    if (j < 0 || j >= exercices.length) return;
    const copie = [...exercices];
    [copie[i], copie[j]] = [copie[j], copie[i]];
    try {
      onOrdre(await reordonnerExercices(leconId, copie.map((e) => e.id)));
    } catch (e) {
      setErreur(e instanceof ApiError ? e.message : "Réordonnancement impossible.");
    }
  }

  async function lancerGeneration() {
    setEnCours(true);
    try {
      const r = await genererSection(notionId, "exercices");
      setGenere(r.exercices);
      setTronque(!!r.tronque);
    } catch (e) {
      setErreur(e instanceof ApiError ? e.message : "La génération a échoué.");
    } finally {
      setEnCours(false);
    }
  }

  async function ajouterGeneres(liste: ExerciceGenere[]) {
    setGenere(null);
    try {
      for (const g of liste) await creerExercice(leconId, { enonce: g.enonce, corrige: g.corrige, difficulte: g.difficulte });
    } catch (e) {
      setErreur(e instanceof ApiError ? e.message : "Ajout impossible.");
    }
    onActualiser();
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="m-0 text-sm text-fh-ardoise">
          {exercices.length} exercice{exercices.length > 1 ? "s" : ""} — ouvre-en un pour modifier son énoncé et son corrigé.
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={enCours} onClick={lancerGeneration} className="min-h-9 rounded-full border border-fh-bleu-vif/40 px-3 text-xs font-medium text-fh-bleu-vif hover:bg-fh-bleu-vif/10 disabled:opacity-60">
            {enCours ? "Génération en cours…" : "✨ Générer des exercices avec l'IA"}
          </button>
          <button type="button" onClick={() => onOuvrir(null, null)} className="min-h-9 rounded-full bg-fh-orange px-4 text-xs font-semibold text-white hover:bg-fh-orange-fonce">
            + Ajouter un exercice
          </button>
        </div>
      </div>

      {exercices.length === 0 && <p className="text-sm text-fh-ardoise/70">Aucun exercice pour l&apos;instant.</p>}
      <ol className="m-0 flex list-none flex-col gap-1.5 p-0">
        {exercices.map((e, i) => (
          <li key={e.id} className="flex items-center gap-2 rounded-xl bg-fh-creme p-2 ring-1 ring-fh-sable">
            <button type="button" onClick={() => onOuvrir(e.id, i + 1)} className="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-lg px-2 text-left hover:bg-white" aria-label={`Ouvrir l'exercice ${i + 1} : ${e.titre}`}>
              <span className="w-7 shrink-0 text-center text-sm font-bold tabular-nums text-fh-bleu">{i + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-fh-bleu">{e.titre}</span>
                <span className="block text-xs text-fh-ardoise/70">
                  énoncé {(e.taille_enonce / 1000).toFixed(1)} k · corrigé {e.taille_corrige === 0 ? "absent" : `${(e.taille_corrige / 1000).toFixed(1)} k`}
                  {ACCES[e.acces_enonce] && ` · énoncé ${ACCES[e.acces_enonce]}`}
                  {ACCES[e.acces_corrige] && ` · corrigé ${ACCES[e.acces_corrige]}`}
                </span>
              </span>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${COULEUR[e.difficulte]}`}>{e.difficulte}</span>
            </button>
            <button type="button" disabled={i === 0} onClick={() => deplacer(i, -1)} aria-label="Monter l'exercice" className="h-9 w-9 rounded text-fh-ardoise/70 hover:bg-white disabled:opacity-30">↑</button>
            <button type="button" disabled={i === exercices.length - 1} onClick={() => deplacer(i, 1)} aria-label="Descendre l'exercice" className="h-9 w-9 rounded text-fh-ardoise/70 hover:bg-white disabled:opacity-30">↓</button>
          </li>
        ))}
      </ol>

      {genere && (
        <ModaleApercuExercicesIA
          notionId={notionId}
          exercices={genere}
          nombreExercicesExistants={0}
          tronque={tronque}
          onRegenerer={() => genererSection(notionId, "exercices").then((r) => ({ exercices: r.exercices, tronque: r.tronque }))}
          onAjouter={ajouterGeneres}
          onRemplacer={ajouterGeneres}
          onClose={() => setGenere(null)}
        />
      )}
      {erreur && <Toast message={erreur} tone="erreur" onClose={() => setErreur(null)} />}
    </div>
  );
}
