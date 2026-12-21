/**
 * Logique pure de l'expérience « Crible d'Ératosthène » (aucun React) : historique des étapes pour une borne N ∈ [20 ; 400].
 * Réutilise cribleEratosthene (lib/premiers.ts) pour les éliminations de chaque premier p ⩽ √N.
 */

import { creerAlea } from "./alea";
import { lireReponseEntier } from "./multiples";
import { cribleEratosthene, racineEntiere, type ResultatCrible } from "@/lib/premiers";

export const BORNE_MIN = 20;
export const BORNE_MAX = 400;
export const BORNE_DEFAUT = 100;

export type EtatCase = "non" | "exclu" | "selection" | "enCours" | "compose" | "premier";

export type TypeEtape = "debut" | "exclure" | "selection" | "marquer" | "eliminer" | "arret";

export interface EtapeCrible {
  type: TypeEtape;
  p?: number;
  titre: string;
  texte: string;
  /** Formule KaTeX facultative. */
  tex?: string;
}

export interface HistoriqueCrible {
  borne: number;
  crible: ResultatCrible;
  etapes: EtapeCrible[];
  /** etats[i][k] : état du nombre k (1 ⩽ k ⩽ N) après l'étape i. */
  etats: EtatCase[][];
}

/** Borne dans [20 ; 400] (entière), sinon la borne par défaut est renvoyée avec `ok = false`. */
export function lireBorneCrible(valeur: number): { ok: boolean; borne: number } {
  if (!Number.isInteger(valeur) || valeur < BORNE_MIN || valeur > BORNE_MAX) return { ok: false, borne: BORNE_DEFAUT };
  return { ok: true, borne: valeur };
}

/** Plus petit facteur premier de m ⩾ 2. */
export function plusPetitFacteur(m: number): number {
  for (let d = 2; d * d <= m; d++) if (m % d === 0) return d;
  return m;
}

/** Nombre de colonnes de la grille : 10 pour N = 100 ; ≈ √N en général, entre 5 et 20. */
export function colonnesGrille(N: number): number {
  return Math.min(20, Math.max(5, Math.ceil(Math.sqrt(N))));
}

export function construireCrible(N: number): HistoriqueCrible {
  const borne = Math.max(BORNE_MIN, Math.min(BORNE_MAX, Math.floor(N)));
  const crible = cribleEratosthene(borne);
  const etapes: EtapeCrible[] = [];
  const etats: EtatCase[][] = [];
  let cur: EtatCase[] = Array.from({ length: borne + 1 }, () => "non" as EtatCase);
  const pousser = (e: EtapeCrible) => {
    etapes.push(e);
    etats.push(cur.slice());
  };
  pousser({ type: "debut", titre: "Départ", texte: `Les entiers de 1 à ${borne} sont écrits, aucun n'est encore examiné.` });
  cur[1] = "exclu";
  pousser({ type: "exclure", titre: "1 est exclu", texte: "1 n'a qu'un seul diviseur positif : il n'est pas premier. On le raye d'emblée." });
  for (const e of crible.etapes) {
    const p = e.p;
    const depuis = p * p;
    cur = cur.slice();
    cur[p] = "selection";
    pousser({ type: "selection", p, titre: `On sélectionne ${p}`, texte: `${p} est le plus petit nombre non éliminé après le précédent premier : il est premier (aucun premier plus petit ne le divise).` });
    cur = cur.slice();
    for (const k of e.nouveaux) cur[k] = "enCours";
    const multiples: number[] = [];
    for (let k = depuis; k <= borne; k += p) multiples.push(k);
    pousser({
      type: "marquer",
      p,
      titre: `Multiples de ${p} à partir de ${p}²`,
      texte: `On part de ${p}² = ${depuis}. Multiples de ${p} de ${depuis} à ${borne} : ${multiples.length} (${e.nouveaux.length} nouveau${e.nouveaux.length > 1 ? "x" : ""}, ${multiples.length - e.nouveaux.length} déjà éliminé${multiples.length - e.nouveaux.length > 1 ? "s" : ""} par un premier plus petit). Les multiples ${p}×k avec k < ${p} ont déjà disparu.`,
      tex: `${p}^2=${depuis}`,
    });
    cur = cur.slice();
    for (const k of e.nouveaux) cur[k] = "compose";
    cur[p] = "premier";
    pousser({ type: "eliminer", p, titre: `Élimination des multiples de ${p}`, texte: `Les ${e.nouveaux.length} multiples ci-dessus sont composés : ils sont éliminés. ${p} est confirmé premier.` });
  }
  const dernier = crible.etapes.length > 0 ? crible.etapes[crible.etapes.length - 1].p : 1;
  const q = crible.premiers.find((x) => x > dernier) as number;
  cur = cur.slice();
  for (const k of crible.premiers) cur[k] = "premier";
  pousser({
    type: "arret",
    titre: "Arrêt du crible",
    texte: `Le prochain premier serait ${q}, mais ${q}² = ${q * q} > ${borne} : tous ses multiples utiles sont déjà éliminés. Les ${crible.premiers.length} nombres non éliminés sont premiers.`,
    tex: `${q}^2=${q * q}>${borne}`,
  });
  return { borne, crible, etapes, etats };
}

/** Indice de l'étape de type donné pour le premier p (ou -1). */
export function indiceEtape(h: HistoriqueCrible, type: TypeEtape, p?: number): number {
  return h.etapes.findIndex((e) => e.type === type && (p === undefined || e.p === p));
}

/** Premier courant à l'étape i : dernier p sélectionné jusqu'à i (1 avant toute sélection). */
export function premierCourant(h: HistoriqueCrible, i: number): number {
  let p = 1;
  for (let j = 0; j <= i && j < h.etapes.length; j++) {
    const e = h.etapes[j];
    if (e.p !== undefined) p = e.p;
  }
  return p;
}

/** Explication de l'élimination à partir de p² : exemples calculés pour k = 2 … p−1. */
export function pourquoiCarre(p: number): string {
  if (p <= 2) return "Pour p = 2, le départ à 2² = 4 : le seul k < 2 est k = 1, et 1×2 = 2 est le premier lui-même (on ne l'élimine pas).";
  const ex = Array.from({ length: p - 2 }, (_, i) => i + 2)
    .slice(0, 6)
    .map((k) => `${k}×${p} = ${k * p} (déjà éliminé comme multiple de ${plusPetitFacteur(k)})`)
    .join(" ; ");
  return `Un multiple k×${p} avec k < ${p} a un facteur premier de k, donc plus petit que ${p} : il a déjà été éliminé. Par exemple ${ex}. Le premier multiple nouveau est donc ${p}×${p} = ${p * p}.`;
}

export interface ResultatSelection {
  accepte: boolean;
  /** Étape vers laquelle aller si accepté. */
  cible?: number;
  message: string;
}

/** Clic de l'élève sur k : accepté seulement si k est le plus petit non éliminé strictement supérieur au premier courant. */
export function essaiSelection(h: HistoriqueCrible, etape: number, k: number): ResultatSelection {
  const N = h.borne;
  const fin = h.etapes.length - 1;
  if (etape >= fin) return { accepte: false, message: "Le crible est terminé : les nombres verts sont tous les premiers jusqu'à " + N + ". Réinitialise pour recommencer." };
  const pc = premierCourant(h, etape);
  if (k === 1) return { accepte: false, message: "1 n'est pas premier : il n'a qu'un seul diviseur positif. Il est exclu dès la première étape." };
  // État après le traitement complet de pc.
  const apres = pc === 1 ? h.etats[1] : h.etats[indiceEtape(h, "eliminer", pc)];
  if (k <= pc) {
    return {
      accepte: false,
      message: k === pc ? `${k} est déjà le premier courant : ses multiples sont éliminés à l'étape suivante.` : apres[k] === "compose" ? `${k} est déjà éliminé (multiple de ${plusPetitFacteur(k)}) et ${k} < ${pc} : on ne revient pas en arrière.` : `${k} a déjà été traité avant ${pc}.`,
    };
  }
  if (apres[k] === "compose") {
    const d = plusPetitFacteur(k);
    return { accepte: false, message: `${k} est déjà éliminé : ${k} = ${d} × ${k / d}, c'est un multiple de ${d}. Un nombre éliminé ne peut pas être premier.` };
  }
  let q = pc + 1;
  while (q <= N && apres[q] === "compose") q++;
  if (k !== q) {
    const suite = q * q <= N ? `Si tu passes à ${k}, les multiples de ${q} (par exemple ${q}² = ${q * q}) resteraient non éliminés.` : `${q} est le prochain premier à examiner.`;
    return { accepte: false, message: `Pas encore : ${q} est le plus petit nombre non éliminé après ${pc}, donc le prochain premier. Contre-exemple : ${q} < ${k} et aucun premier plus petit ne divise ${q}. ${suite}` };
  }
  if (q * q <= N) {
    const cible = indiceEtape(h, "selection", q);
    return { accepte: true, cible, message: `Oui : ${q} est le plus petit non éliminé après ${pc}. On le sélectionne.` };
  }
  return { accepte: true, cible: fin, message: `Oui : ${q} est le prochain non éliminé. Comme ${q}² = ${q * q} > ${N}, on s'arrête : les non-éliminés restants sont premiers.` };
}

export const EXEMPLES_CRIBLE: ReadonlyArray<{ id: string; libelle: string; borne: number }> = [
  { id: "c100", libelle: "N = 100", borne: 100 },
  { id: "c50", libelle: "N = 50", borne: 50 },
  { id: "c30", libelle: "N = 30", borne: 30 },
  { id: "c200", libelle: "N = 200", borne: 200 },
  { id: "c400", libelle: "N = 400", borne: 400 },
];

export function presetCrible(id: string | undefined): { id: string; libelle: string; borne: number } {
  return EXEMPLES_CRIBLE.find((e) => e.id === id) ?? EXEMPLES_CRIBLE[0];
}

// --- Défis -----------------------------------------------------------------------------------------------------

export type GenreCrible = "compterPremiers" | "premierMultiple" | "nouveaux" | "dernierP";

const GENRES: readonly GenreCrible[] = ["compterPremiers", "premierMultiple", "nouveaux", "dernierP"];
export const NB_TYPES_CRIBLE = GENRES.length;

export interface DefiCrible {
  genre: GenreCrible;
  type: "nombre";
  enonce: string;
  indice: string;
  borne: number;
  p?: number;
  attendu: number;
  explication: string;
}

export function genererDefiCrible(graine: number): DefiCrible {
  const g = Math.max(1, Math.floor(graine));
  const genre = GENRES[(g - 1) % NB_TYPES_CRIBLE];
  const niveau = Math.min(Math.floor((g - 1) / NB_TYPES_CRIBLE), 4);
  const al = creerAlea(g * 17 + 3);
  const hi = [30, 50, 100, 200, 400][niveau];
  const borne = al.entier(Math.max(BORNE_MIN, Math.floor(hi / 2)), hi);
  const crible = cribleEratosthene(borne);
  switch (genre) {
    case "compterPremiers":
      return {
        genre,
        type: "nombre",
        borne,
        attendu: crible.premiers.length,
        enonce: `Avec le crible d'Ératosthène de borne $${borne}$, combien de nombres premiers reste-t-il à la fin (de $2$ à $${borne}$) ?`,
        indice: `Lance le crible dans l'expérience avec N = ${borne} et compte les cases vertes.`,
        explication: `Les premiers ⩽ ${borne} sont : ${crible.premiers.join(", ")}. Il y en a ${crible.premiers.length}.`,
      };
    case "premierMultiple": {
      const p = al.parmi(crible.etapes.map((e) => e.p));
      return {
        genre,
        type: "nombre",
        borne,
        p,
        attendu: p * p,
        enonce: `Dans le crible de borne $${borne}$, on traite le premier $p=${p}$. Par quel multiple de $${p}$ commence l'élimination ?`,
        indice: `Les multiples ${p}×k avec k < ${p} ont déjà été éliminés par un facteur premier plus petit.`,
        explication: `${pourquoiCarre(p)} L'élimination commence à ${p}² = ${p * p} (≤ ${borne}).`,
      };
    }
    case "nouveaux": {
      const e = al.parmi(crible.etapes);
      return {
        genre,
        type: "nombre",
        borne,
        p: e.p,
        attendu: e.nouveaux.length,
        enonce: `Dans le crible de borne $${borne}$, combien de nombres sont éliminés POUR LA PREMIÈRE FOIS lors du passage du premier $p=${e.p}$ ?`,
        indice: `Compte les multiples de ${e.p} entre ${e.p}² = ${e.p * e.p} et ${borne}, puis retire ceux déjà éliminés par un premier plus petit.`,
        explication: `Multiples de ${e.p} de ${e.p * e.p} à ${borne} : ${e.examines.filter((m) => m >= e.p * e.p).length}. Parmi eux, ${e.dejaElimines.filter((m) => m >= e.p * e.p).length} étaient déjà éliminés par un premier plus petit${e.dejaElimines.filter((m) => m >= e.p * e.p).length > 0 ? ` (par exemple ${e.dejaElimines.filter((m) => m >= e.p * e.p).slice(0, 4).join(", ")})` : ""}. Nouveaux : ${e.nouveaux.length}.`,
      };
    }
    case "dernierP": {
      const dernier = crible.etapes[crible.etapes.length - 1].p;
      return {
        genre,
        type: "nombre",
        borne,
        attendu: dernier,
        enonce: `Pour la borne $${borne}$, quel est le dernier nombre premier $p$ à sélectionner (le crible s'arrête quand $p^2>${borne}$) ?`,
        indice: `Cherche le plus grand premier p tel que p² ⩽ ${borne}.`,
        explication: `√${borne} est compris entre ${racineEntiere(borne)} et ${racineEntiere(borne) + 1}. Le plus grand premier ⩽ ${racineEntiere(borne)} est ${dernier} : ${dernier}² = ${dernier * dernier} ⩽ ${borne}. Les suivants dépassent la borne.`,
      };
    }
  }
}

export function verifierDefiCrible(d: DefiCrible, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  const l = lireReponseEntier(reponse);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  return { ok: l.valeur === d.attendu, explication: d.explication };
}

export function verifierNombreCrible(saisie: string, attendu: number, bon: string, mauvais: string): { ok: boolean; message: string; saisieInvalide?: boolean } {
  const l = lireReponseEntier(saisie);
  if (!l.ok) return { ok: false, message: l.erreur, saisieInvalide: true };
  return l.valeur === attendu ? { ok: true, message: bon } : { ok: false, message: mauvais };
}
