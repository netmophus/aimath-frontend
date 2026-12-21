/**
 * Logique pure de l'expérience « Test de primalité » (aucun React) : n entier relatif, |n| ⩽ 1 000 000.
 * Division successive par les premiers p ⩽ r = ⌊√|n|⌋ ; arrêt au premier diviseur trouvé.
 */

import { creerAlea } from "./alea";
import { lireReponseEntier } from "./multiples";
import { couplesDiviseurs } from "./nprect";
import { candidatsPremiers, estPremier, premiersJusqua, racineEntiere, testerDiviseur, type TestDivision } from "@/lib/premiers";

export const BORNE_PRIMAL = 1_000_000;

export type LecturePrimal = { ok: true; valeur: number } | { ok: false; erreur: string };

export function lireNpprimal(texte: string): LecturePrimal {
  const l = lireReponseEntier(texte);
  if (!l.ok) return l;
  if (Math.abs(l.valeur) > BORNE_PRIMAL) return { ok: false, erreur: "Valeur trop grande : choisis un entier entre −1 000 000 et 1 000 000." };
  return { ok: true, valeur: l.valeur };
}

export type CategoriePrimal = "zero" | "unite" | "premier" | "compose";

export interface AnalysePrimal {
  n: number;
  m: number;
  categorie: CategoriePrimal;
  /** r = ⌊√m⌋ (m ⩾ 2). */
  r: number;
  /** Premiers p ⩽ r. */
  candidats: number[];
  /** Divisions effectuées (arrêt au premier diviseur). */
  divisions: TestDivision[];
  plusPetitDiviseur: number | null;
  /** m = p² avec p premier. */
  carreDePremier: boolean;
}

export function analysePrimal(n: number): AnalysePrimal {
  const m = Math.abs(n);
  if (m < 2) return { n, m, categorie: m === 0 ? "zero" : "unite", r: m, candidats: [], divisions: [], plusPetitDiviseur: null, carreDePremier: false };
  const r = racineEntiere(m);
  const candidats = candidatsPremiers(m);
  const divisions: TestDivision[] = [];
  let pd: number | null = null;
  for (const p of candidats) {
    const t = testerDiviseur(m, p);
    divisions.push(t);
    if (t.divise) {
      pd = p;
      break;
    }
  }
  return { n, m, categorie: pd === null ? "premier" : "compose", r, candidats, divisions, plusPetitDiviseur: pd, carreDePremier: r * r === m && estPremier(r) };
}

/** Conclusion rédigée (n entier relatif). */
export function conclusionPrimal(a: AnalysePrimal): string {
  const { n, m } = a;
  if (a.categorie === "zero") return "0 n'est ni premier ni composé : tout entier divise 0, il a une infinité de diviseurs.";
  if (a.categorie === "unite") return n === 1 ? "1 n'est ni premier ni composé : il n'a qu'un seul diviseur positif." : "−1 n'est ni premier ni composé : c'est une unité de ℤ (ses diviseurs sont 1 et −1).";
  if (a.categorie === "premier")
    return n > 0
      ? `Aucun premier ⩽ ${a.r} ne divise ${m}${a.candidats.length === 0 ? " (il n'y en a aucun à tester)" : ""} : ${m} est premier.`
      : `Aucun premier ⩽ ${a.r} ne divise ${m} : ${m} est premier, donc ${n} est un élément premier de ℤ (diviseurs : 1, −1, ${m}, −${m}).`;
  const p = a.plusPetitDiviseur as number;
  return n > 0
    ? `${p} divise ${m} : ${m} = ${p} × ${m / p}. ${m} est composé, donc non premier.`
    : `${p} divise ${m} : ${m} = ${p} × ${m / p}. ${n} n'est pas un élément premier de ℤ (il a plus de quatre diviseurs).`;
}

/** Encadrement entier de la racine en KaTeX : r² ⩽ m < (r+1)². */
export function encadrementTex(m: number): string {
  const r = racineEntiere(m);
  return `${r}^2=${r * r}\\leqslant ${m}<${(r + 1) * (r + 1)}=${r + 1}^2\\ \\Rightarrow\\ ${r}\\leqslant\\sqrt{${m}}<${r + 1}`;
}

/** Division en KaTeX : m = p × q + r. */
export function divisionTex(m: number, t: TestDivision): string {
  return `${m}=${t.p}\\times ${t.quotient}+${t.reste}${t.divise ? "\\quad(\\text{divisible})" : ""}`;
}

/** Nombre de prédictions justes parmi celles qui ont été faites (preds[i] : l'élève a prédit « divisible »). */
export function scorePredictions(divisions: readonly TestDivision[], preds: Readonly<Record<number, boolean>>, fait: number): { bonnes: number; total: number } {
  let bonnes = 0;
  let total = 0;
  for (let i = 0; i < Math.min(fait, divisions.length); i++) {
    if (preds[i] === undefined) continue;
    total++;
    if (preds[i] === divisions[i].divise) bonnes++;
  }
  return { bonnes, total };
}

export interface PiegeRacine {
  r: number;
  /** Premiers strictement inférieurs à r : aucun ne divise m. */
  testesSansRacine: number[];
}

/** Pour m = p² (p premier) : tester seulement les premiers < √m conduirait à conclure à tort que m est premier. */
export function piegeRacine(m: number): PiegeRacine | null {
  const a = analysePrimal(m);
  if (!a.carreDePremier) return null;
  return { r: a.r, testesSansRacine: premiersJusqua(a.r - 1) };
}

export function explicationRacine(m: number): string {
  const g = `Si m = a × b avec 2 ⩽ a ⩽ b, alors a² ⩽ a × b = m : le plus petit facteur a vérifie a ⩽ √m. Il suffit donc de tester les premiers p avec p² ⩽ m.`;
  const t = piegeRacine(m);
  if (!t) return g;
  return `${g} Piège : ${m} = ${t.r}×${t.r}. Les premiers inférieurs à ${t.r} (${t.testesSansRacine.join(", ") || "aucun"}) ne divisent pas ${m} : si on s'arrêtait avant ${t.r}, on conclurait à tort que ${m} est premier. Le diviseur ${t.r} est égal à √${m} : il faut le tester.`;
}

/** Couples (d, m/d) de diviseurs, d ⩽ √m, pour la figure. */
export function couplesFigure(m: number): Array<[number, number]> {
  return couplesDiviseurs(m);
}

// --- Exemples ---------------------------------------------------------------------------------------------------

export interface PresetPrimal {
  id: string;
  libelle: string;
  n: number;
}

export const EXEMPLES_PRIMAL: readonly PresetPrimal[] = [
  { id: "p97", libelle: "97", n: 97 },
  { id: "p113", libelle: "113", n: 113 },
  { id: "p143", libelle: "143", n: 143 },
  { id: "p169", libelle: "169", n: 169 },
  { id: "p221", libelle: "221", n: 221 },
  { id: "p437", libelle: "437", n: 437 },
  { id: "p2", libelle: "2", n: 2 },
  { id: "p257", libelle: "257", n: 257 },
  { id: "p49", libelle: "49", n: 49 },
  { id: "p25", libelle: "25", n: 25 },
  { id: "pm97", libelle: "−97", n: -97 },
  { id: "p0", libelle: "0", n: 0 },
  { id: "p1", libelle: "1", n: 1 },
];

export function presetPrimal(id: string | undefined): PresetPrimal {
  return EXEMPLES_PRIMAL.find((e) => e.id === id) ?? EXEMPLES_PRIMAL[0];
}

export function verifierNombrePrimal(saisie: string, attendu: number, bon: string, mauvais: string): { ok: boolean; message: string; saisieInvalide?: boolean } {
  const l = lireReponseEntier(saisie);
  if (!l.ok) return { ok: false, message: l.erreur, saisieInvalide: true };
  return l.valeur === attendu ? { ok: true, message: bon } : { ok: false, message: mauvais };
}

/** Réponse « oui / non » tolérante (espaces, majuscules). */
export function lireOuiNon(saisie: string): boolean | null {
  const t = saisie.trim().toLowerCase();
  if (["oui", "o", "yes", "vrai"].includes(t)) return true;
  if (["non", "n", "no", "faux"].includes(t)) return false;
  return null;
}

// --- Défis -------------------------------------------------------------------------------------------------------

export type GenrePrimal = "racine" | "nbPremiers" | "estPremier" | "plusPetit" | "nbDivisions";

const GENRES: readonly GenrePrimal[] = ["racine", "nbPremiers", "estPremier", "plusPetit", "nbDivisions"];
export const NB_TYPES_PRIMAL = GENRES.length;

export interface DefiPrimal {
  genre: GenrePrimal;
  type: "nombre" | "choix";
  enonce: string;
  choix?: string[];
  indice: string;
  n: number;
  attendu: number | string;
  explication: string;
}

let petitsPremiers: number[] | null = null;
const premiersPetits = () => (petitsPremiers ??= premiersJusqua(1000));

export function genererDefiPrimal(graine: number): DefiPrimal {
  const g = Math.max(1, Math.floor(graine));
  const genre = GENRES[(g - 1) % NB_TYPES_PRIMAL];
  const niveau = Math.min(Math.floor((g - 1) / NB_TYPES_PRIMAL), 4);
  const al = creerAlea(g * 13 + 5);
  const hi = [200, 1000, 5000, 30000, 200000][niveau];
  switch (genre) {
    case "racine": {
      const n = al.entier(30, hi);
      const r = racineEntiere(n);
      return {
        genre,
        type: "nombre",
        n,
        attendu: r,
        enonce: `Quel est le plus grand entier $r$ tel que $r^2\\leqslant ${n}$ (partie entière de $\\sqrt{${n}}$) ?`,
        indice: `Cherche r avec r² ⩽ ${n} < (r+1)².`,
        explication: `${r}² = ${r * r} ⩽ ${n} et ${r + 1}² = ${(r + 1) * (r + 1)} > ${n} : r = ${r}.`,
      };
    }
    case "nbPremiers": {
      const n = al.entier(30, hi);
      const c = candidatsPremiers(n);
      return {
        genre,
        type: "nombre",
        n,
        attendu: c.length,
        enonce: `Pour tester si $${n}$ est premier, combien de nombres premiers $p\\leqslant\\sqrt{${n}}$ faut-il envisager ?`,
        indice: `Calcule r = ⌊√${n}⌋, puis compte les nombres premiers ⩽ r.`,
        explication: `⌊√${n}⌋ = ${racineEntiere(n)}. Premiers ⩽ ${racineEntiere(n)} : ${c.join(", ")}. Il y en a ${c.length}.`,
      };
    }
    case "estPremier": {
      const premier = al.suivant() < 0.5;
      let n = al.entier(30, hi);
      for (let i = 0; i < 4000 && estPremier(n) !== premier; i++) n = al.entier(30, hi);
      if (!premier && niveau >= 2) {
        const ps = premiersPetits().filter((x) => x * x <= hi && x > 5);
        const p = al.parmi(ps);
        n = al.suivant() < 0.5 ? p * p : p * al.parmi(ps.filter((x) => x >= p && x * p <= hi));
      }
      const a = analysePrimal(n);
      return {
        genre,
        type: "choix",
        n,
        choix: ["Oui", "Non"],
        attendu: a.categorie === "premier" ? "Oui" : "Non",
        enonce: `Le nombre $${n}$ est-il premier ?`,
        indice: `Teste les premiers jusqu'à ⌊√${n}⌋ = ${racineEntiere(n)} (ce dernier inclus).`,
        explication: conclusionPrimal(a),
      };
    }
    case "plusPetit": {
      const ps = premiersPetits().filter((x) => x * x <= hi);
      const eligibles = niveau >= 2 ? ps.slice(Math.floor(ps.length / 2)) : ps;
      const p = al.parmi(eligibles);
      const q = al.parmi(premiersPetits().filter((x) => x >= p && x * p <= hi));
      const n = p * q;
      return {
        genre,
        type: "nombre",
        n,
        attendu: p,
        enonce: `Quel est le plus petit diviseur premier de $${n}$ ?`,
        indice: `Divise ${n} par 2, 3, 5, 7, … jusqu'à ${racineEntiere(n)} au plus.`,
        explication: `${n} = ${p} × ${q}. Aucun premier inférieur à ${p} ne divise ${n}, et ${p} le divise : le plus petit diviseur premier est ${p}.`,
      };
    }
    case "nbDivisions": {
      const n = al.entier(30, hi);
      const a = analysePrimal(n);
      return {
        genre,
        type: "nombre",
        n,
        attendu: a.divisions.length,
        enonce: `On teste $${n}$ en divisant successivement par les premiers $2, 3, 5, \\dots$ et on s'arrête au premier diviseur trouvé (ou après le dernier premier $\\leqslant\\sqrt{${n}}$). Combien de divisions effectue-t-on ?`,
        indice: `Liste les premiers ⩽ ${a.r} : ${a.candidats.slice(0, 12).join(", ")}${a.candidats.length > 12 ? ", …" : ""}. Compte jusqu'au premier qui divise.`,
        explication: `${a.divisions.length} division${a.divisions.length > 1 ? "s" : ""} : ${a.divisions.map((t) => `${n} ÷ ${t.p} (reste ${t.reste})`).join(", ")}. ${conclusionPrimal(a)}`,
      };
    }
  }
}

export function verifierDefiPrimal(d: DefiPrimal, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  if (d.type === "choix") {
    if (reponse === "") return { ok: false, explication: "Choisis une réponse avant de vérifier.", saisieInvalide: true };
    return { ok: reponse === d.attendu, explication: d.explication };
  }
  const l = lireReponseEntier(reponse);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  return { ok: l.valeur === d.attendu, explication: d.explication };
}
