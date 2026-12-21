"use client";

import { useEffect, useRef, useState } from "react";

import { ApiError } from "@/lib/api";
import {
  creerExercice,
  enregistrerExercice,
  getExercice,
  supprimerExercice,
  type AccesExercice,
  type ExerciceDetail,
  type ExerciceEcriture,
} from "@/lib/leconAdminApi";
import type { Difficulte } from "@/lib/leconApi";
import ChampMarkdown from "./ChampMarkdown";

const OPTIONS_INSERTION = {
  avecInsertionTerme: true,
  avecInsertionCourbe: true,
  avecInsertionVariations: true,
  avecInsertionHorloge: true,
  avecInsertionBinaire: true,
  avecInsertionCercleTrigo: true,
  avecInsertionRacines: true,
  avecInsertionMouvement: true,
  avecInsertionCirculaire: true,
  avecInsertionPlanIncline: true,
} as const;

interface Props {
  leconId: number;
  /** null = nouvel exercice. */
  exerciceId: number | null;
  numero: number | null;
  onFermer: () => void;
  /** Après enregistrement / création / suppression : le catalogue se recharge. */
  onChange: () => void;
}

const VIDE: ExerciceEcriture = { enonce: "", corrige: "", difficulte: "moyen", acces_enonce: "herite", acces_corrige: "herite" };

/**
 * Éditeur d'UN exercice dans un tiroir : seuls son énoncé et son corrigé sont chargés, deux éditeurs seulement sont montés.
 * Les modifications ne sont jamais perdues sans confirmation (fermeture, Échap, changement d'onglet du navigateur).
 */
export default function TiroirExercice({ leconId, exerciceId, numero, onFermer, onChange }: Props) {
  const [chargement, setChargement] = useState(exerciceId !== null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [id, setId] = useState<number | null>(exerciceId);
  const [etag, setEtag] = useState<string>("");
  const [base, setBase] = useState<ExerciceEcriture>(VIDE);
  const [valeur, setValeur] = useState<ExerciceEcriture>(VIDE);
  const [enCours, setEnCours] = useState(false);
  const [conflit, setConflit] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [suppressionDemandee, setSuppressionDemandee] = useState(false);
  const fermer = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (exerciceId === null) return;
    let actif = true;
    getExercice(leconId, exerciceId)
      .then((d) => {
        if (!actif) return;
        const { etag: e, ...contenu } = depuis(d);
        setEtag(e);
        setBase(contenu);
        setValeur(contenu);
      })
      .catch((e) => actif && setErreur(e instanceof ApiError ? e.message : "Impossible de charger l'exercice."))
      .finally(() => actif && setChargement(false));
    return () => {
      actif = false;
    };
  }, [leconId, exerciceId]);

  const sale = JSON.stringify(valeur) !== JSON.stringify(base);

  function demanderFermeture() {
    if (sale && !window.confirm("Cet exercice contient des modifications non enregistrées. Fermer sans enregistrer ?")) return;
    onFermer();
  }

  useEffect(() => {
    fermer.current?.focus();
  }, [chargement]);
  useEffect(() => {
    function touche(e: KeyboardEvent) {
      if (e.key === "Escape") demanderFermeture();
    }
    function avantDepart(e: BeforeUnloadEvent) {
      if (sale) {
        e.preventDefault();
        e.returnValue = "";
      }
    }
    document.addEventListener("keydown", touche);
    window.addEventListener("beforeunload", avantDepart);
    return () => {
      document.removeEventListener("keydown", touche);
      window.removeEventListener("beforeunload", avantDepart);
    };
  });

  async function enregistrer(forcerEtag?: string) {
    if (!valeur.enonce.trim()) {
      setMessage("L'énoncé ne peut pas être vide.");
      return;
    }
    setEnCours(true);
    setMessage(null);
    try {
      let d: ExerciceDetail;
      if (id === null) d = await creerExercice(leconId, valeur);
      else d = await enregistrerExercice(leconId, id, valeur, forcerEtag ?? etag);
      const { etag: e, ...contenu } = depuis(d);
      setId(d.id);
      setEtag(e);
      setBase(contenu);
      setValeur(contenu);
      setConflit(null);
      setMessage("Exercice enregistré.");
      onChange();
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) {
        setConflit(((e.body as { etag_courant?: string })?.etag_courant) ?? "");
      } else setMessage(e instanceof ApiError ? e.message : "Enregistrement impossible.");
    } finally {
      setEnCours(false);
    }
  }

  async function recharger() {
    if (id === null) return;
    setChargement(true);
    try {
      const { etag: e, ...contenu } = depuis(await getExercice(leconId, id));
      setEtag(e);
      setBase(contenu);
      setValeur(contenu);
      setConflit(null);
    } finally {
      setChargement(false);
    }
  }

  async function supprimer() {
    if (id === null) return;
    setEnCours(true);
    try {
      await supprimerExercice(leconId, id, etag);
      onChange();
      onFermer();
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) setConflit(((e.body as { etag_courant?: string })?.etag_courant) ?? "");
      else setMessage(e instanceof ApiError ? e.message : "Suppression impossible.");
      setSuppressionDemandee(false);
    } finally {
      setEnCours(false);
    }
  }

  const set = <K extends keyof ExerciceEcriture>(k: K, v: ExerciceEcriture[K]) => setValeur((c) => ({ ...c, [k]: v }));

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button type="button" aria-label="Fermer l'exercice" tabIndex={-1} onClick={demanderFermeture} className="absolute inset-0 bg-fh-bleu-charbon/50" />
      <aside role="dialog" aria-modal="true" aria-label={id === null ? "Nouvel exercice" : `Exercice ${numero ?? ""}`} className="relative flex h-full w-full max-w-3xl flex-col gap-3 overflow-y-auto bg-white p-4 shadow-2xl sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="m-0 text-lg font-bold text-fh-bleu">{id === null ? "Nouvel exercice" : `Exercice ${numero ?? ""}`}</h2>
          <button ref={fermer} type="button" onClick={demanderFermeture} aria-label="Fermer" className="flex h-10 w-10 items-center justify-center rounded-full text-xl text-fh-ardoise hover:bg-fh-sable/60">
            ×
          </button>
        </div>

        {chargement ? (
          <div aria-busy="true" className="flex flex-col gap-3">
            <div className="h-10 animate-pulse rounded-xl bg-fh-sable/50" />
            <div className="h-48 animate-pulse rounded-xl bg-fh-sable/50" />
          </div>
        ) : erreur ? (
          <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{erreur}</p>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" disabled={enCours || !sale} onClick={() => enregistrer()} className="min-h-10 rounded-full bg-fh-orange px-5 text-sm font-semibold text-white hover:bg-fh-orange-fonce disabled:cursor-not-allowed disabled:opacity-60">
                {enCours ? "Enregistrement…" : "Enregistrer"}
              </button>
              <span role="status" className={`text-sm font-medium ${sale ? "text-fh-orange-fonce" : "text-green-700"}`}>
                {sale ? "● Modifications non enregistrées" : message ?? "✓ Enregistré"}
              </span>
              {id !== null &&
                (suppressionDemandee ? (
                  <span className="ml-auto flex items-center gap-2 text-sm text-red-700">
                    Supprimer cet exercice ?
                    <button type="button" onClick={supprimer} disabled={enCours} className="min-h-9 rounded-full bg-red-600 px-3 text-xs font-semibold text-white">Oui, supprimer</button>
                    <button type="button" onClick={() => setSuppressionDemandee(false)} className="min-h-9 rounded-full border border-fh-bleu/20 px-3 text-xs text-fh-bleu">Non</button>
                  </span>
                ) : (
                  <button type="button" onClick={() => setSuppressionDemandee(true)} className="ml-auto min-h-9 rounded-full border border-red-300 px-3 text-xs font-medium text-red-700 hover:bg-red-50">
                    Supprimer
                  </button>
                ))}
            </div>
            {message && sale && <p className="m-0 text-sm text-red-700">{message}</p>}

            {conflit !== null && (
              <div role="alert" className="flex flex-col gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                <p className="m-0">Cet exercice a été modifié ailleurs : <strong>rien n&apos;a été enregistré</strong>. Vos modifications sont conservées ici.</p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => enregistrer(conflit)} className="min-h-9 rounded-full border border-red-300 bg-white px-3 text-xs font-semibold text-red-700">Écraser avec ma version</button>
                  <button type="button" onClick={recharger} className="min-h-9 rounded-full border border-fh-bleu/30 bg-white px-3 text-xs font-semibold text-fh-bleu">Recharger la version enregistrée</button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 rounded-xl bg-fh-creme p-3 ring-1 ring-fh-sable">
              <label className="flex items-center gap-1 text-xs text-fh-ardoise">
                Difficulté
                <select value={valeur.difficulte} onChange={(e) => set("difficulte", e.target.value as Difficulte)} className="rounded-lg border border-fh-bleu-vif/20 bg-white px-2 py-1 text-sm text-fh-bleu">
                  <option value="facile">Facile</option>
                  <option value="moyen">Moyen</option>
                  <option value="difficile">Difficile</option>
                </select>
              </label>
              {(["acces_enonce", "acces_corrige"] as const).map((champ) => (
                <label key={champ} className="flex items-center gap-1 text-xs text-fh-ardoise">
                  {champ === "acces_enonce" ? "Accès à l'énoncé" : "Accès au corrigé"}
                  <select value={valeur[champ]} onChange={(e) => set(champ, e.target.value as AccesExercice)} className="rounded-lg border border-fh-bleu-vif/20 bg-white px-1.5 py-1 text-xs text-fh-bleu">
                    <option value="herite">Règle de la leçon</option>
                    <option value="gratuit">Gratuit</option>
                    <option value="premium">Premium</option>
                  </select>
                </label>
              ))}
            </div>

            <ChampMarkdown label="Énoncé" valeur={valeur.enonce} onChange={(v) => set("enonce", v)} hauteur={220} {...OPTIONS_INSERTION} />
            <ChampMarkdown label="Corrigé" valeur={valeur.corrige} onChange={(v) => set("corrige", v)} hauteur={260} {...OPTIONS_INSERTION} />
          </>
        )}
      </aside>
    </div>
  );
}

function depuis(d: ExerciceDetail): ExerciceEcriture & { etag: string } {
  return { enonce: d.enonce, corrige: d.corrige, difficulte: d.difficulte, acces_enonce: d.acces_enonce, acces_corrige: d.acces_corrige, etag: d.etag };
}
