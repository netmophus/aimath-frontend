/**
 * Expérience 18 — gamme virtuelle, mesures simulées reproductibles, tableau, régression et incertitudes (fonctions pures).
 * Le « pH vrai » simulé vient du modèle de référence (modèle idéal avec l'eau) ; l'appareil ajoute l'étalonnage choisi et un bruit
 * tiré de façon reproductible (lecturePH). Les relations du programme servent de théorie à comparer.
 */
import {
  TEMPERATURES, avertissementDomaine, bornesConcentrationDepuisPH, compositionReference, concentrationDepuisPH, ETALONNAGES, etalonnage, gammeLogarithmique,
  lecturePH, pKe, phProgramme, positionDomaine, regressionLineaire, type Soluté,
} from "@/lib/hclNaoh/moteur";
import { creerRng } from "@/lib/solutionsChimie/rng";
import { borner } from "@/lib/solutionsChimie/saisie";

export interface Mesure18 {
  C: number;
  /** pH lu sur l'appareil virtuel (simulé). */
  lu: number;
}
export type Vue18 = "C" | "logC";
export interface E18 {
  s: Soluté;
  T: number;
  /** Concentrations de la gamme (mol·L⁻¹), croissantes. */
  gamme: number[];
  /** Mesures déjà faites : la i-ième est celle de la i-ième solution de la gamme. */
  mesures: Mesure18[];
  /** Scénario d'étalonnage (ETALONNAGES). */
  etal: string;
  /** Bruit élevé (mesure imprécise). */
  bruit: boolean;
  /** Incertitude de lecture ΔpH. */
  dpH: number;
  graine: number;
  vue: Vue18;
  /** Mesure sélectionnée pour l'activité sur l'incertitude. */
  sel: number;
  /** Texte brut du champ « ajouter une solution ». */
  Csaisie: string;
}

export const DECADES = [1e-5, 1e-4, 1e-3, 1e-2, 1e-1];
export const GAMME_FINE: number[] = gammeLogarithmique(1e-5, 1e-1, 7);
export const GAMME_LARGE: number[] = gammeLogarithmique(1e-6, 1e-1, 6);
export const C_AJOUT_MIN = 1e-9;
export const C_AJOUT_MAX = 1;
export const MAX_GAMME = 12;
export const SIGMA_BONNE = 0.02;
export const SIGMA_FAIBLE = 0.15;
export const DPH_CHOIX = [0.05, 0.1, 0.2] as const;

export const DEFAUT18: E18 = { s: "HCl", T: 25, gamme: [...DECADES], mesures: [], etal: "correct", bruit: false, dpH: 0.1, graine: 1802, vue: "logC", sel: 0, Csaisie: "" };

const gammePropre = (g: number[]): number[] => {
  const v = (Array.isArray(g) ? g : []).filter((x) => Number.isFinite(x) && x >= C_AJOUT_MIN && x <= C_AJOUT_MAX);
  const uniques = [...new Set(v.map((x) => Number(x.toPrecision(3))))].sort((a, b) => a - b);
  return uniques.slice(0, MAX_GAMME);
};

/** Valeurs valides et bornées : jamais de NaN, gamme triée sans doublon, au moins une solution. */
export function nettoyer18(e: E18): E18 {
  const s: Soluté = e.s === "NaOH" ? "NaOH" : "HCl";
  const T = (TEMPERATURES as readonly number[]).includes(e.T) ? e.T : 25;
  let gamme = gammePropre(e.gamme);
  if (gamme.length === 0) gamme = [...DECADES];
  const etal = ETALONNAGES.some((x) => x.id === e.etal) ? e.etal : "correct";
  const mesures = (Array.isArray(e.mesures) ? e.mesures : []).slice(0, gamme.length).filter((m) => m && Number.isFinite(m.lu) && Number.isFinite(m.C));
  return {
    s, T, gamme, mesures, etal, bruit: !!e.bruit, dpH: borner(e.dpH, 0.01, 0.5, 0.1), graine: Math.abs(Math.round(borner(e.graine, 0, 1e9, 1802))),
    vue: e.vue === "C" ? "C" : "logC", sel: Math.round(borner(e.sel, 0, MAX_GAMME - 1, 0)), Csaisie: typeof e.Csaisie === "string" ? e.Csaisie : "",
  };
}

/** pH vrai simulé (modèle de référence idéal) ; relation du programme = théorie. */
export const phVrai = (s: Soluté, C: number, T: number): number => compositionReference(s, C, T).pH;
export const phTheorie = (s: Soluté, C: number, T: number): number => phProgramme(s, C, T);

/** Lecture simulée de la i-ième solution de la gamme (reproductible : graine + rang). */
export function lireSolution(e: E18, i: number): Mesure18 {
  const n = nettoyer18(e);
  const C = n.gamme[Math.max(0, Math.min(n.gamme.length - 1, i))];
  const rng = creerRng((n.graine * 1009 + i * 7 + 13) >>> 0);
  const lu = lecturePH(phVrai(n.s, C, n.T), etalonnage(n.etal), rng, n.bruit ? SIGMA_FAIBLE : SIGMA_BONNE, n.bruit ? 0.1 : 0.01);
  return { C, lu: Number(lu.toFixed(2)) };
}
/** Mesure les `n` premières solutions de la gamme (toutes par défaut), en repartant d'un tableau vide. */
export function mesurer18(e: E18, n?: number): E18 {
  const p = nettoyer18(e);
  const k = Math.max(0, Math.min(p.gamme.length, n ?? p.gamme.length));
  return { ...p, mesures: Array.from({ length: k }, (_, i) => lireSolution(p, i)) };
}
/** Mesure la solution suivante. */
export function mesurerSuivante(e: E18): E18 {
  const p = nettoyer18(e);
  if (p.mesures.length >= p.gamme.length) return p;
  return { ...p, mesures: [...p.mesures, lireSolution(p, p.mesures.length)] };
}
/** Changement de gamme, de soluté, de température, d'étalonnage ou de bruit : les anciennes mesures ne sont plus valables. */
export const reinitialiserMesures = (p: Partial<E18>): Partial<E18> => ({ ...p, mesures: [] });

export interface Ligne18 {
  rang: number;
  C: number;
  logC: number;
  theorique: number;
  lu: number;
  ecart: number;
  compatible: boolean;
  /** Concentration retrouvée par C ≈ 10^(−pH) ou 10^(pH − pKe). */
  retrouvee: number;
  relRetrouvee: number;
  horsDomaine: boolean;
}
export interface Analyse18 {
  e: E18;
  lignes: Ligne18[];
  regression: { pente: number; ordonnee: number; r2: number } | null;
  penteTheorique: number;
  ordonneeTheorique: number;
  alertes: string[];
  nonMesurees: number;
  bornes: { nominale: number; min: number; max: number; relMin: number; relMax: number; approx: number } | null;
  selValide: number;
}

export function analyser18(brut: E18): Analyse18 {
  const e = nettoyer18(brut);
  const lignes: Ligne18[] = e.mesures.map((m, rang) => {
    const th = phTheorie(e.s, m.C, e.T);
    const ret = concentrationDepuisPH(e.s, m.lu, e.T);
    return {
      rang, C: m.C, logC: Math.log10(m.C), theorique: th, lu: m.lu, ecart: m.lu - th, compatible: Math.abs(m.lu - th) <= e.dpH + 1e-9,
      retrouvee: ret, relRetrouvee: ret / m.C - 1, horsDomaine: positionDomaine(m.C) !== "dans",
    };
  });
  const dom = lignes.filter((l) => !l.horsDomaine);
  const reg = dom.length >= 2 && new Set(dom.map((l) => l.C)).size >= 2 ? regressionLineaire(dom.map((l) => l.logC), dom.map((l) => l.lu)) : null;
  const alertes: string[] = [];
  const hors = e.gamme.filter((C) => positionDomaine(C) !== "dans");
  if (hors.length) {
    const m = avertissementDomaine(hors[0], 25);
    alertes.push(`${hors.length} solution${hors.length > 1 ? "s" : ""} de la gamme ${hors.length > 1 ? "sortent" : "sort"} du domaine du programme. ${m ?? ""} Ces points ne servent pas à la régression.`);
  }
  const selValide = Math.min(Math.max(0, e.sel), Math.max(0, lignes.length - 1));
  const l = lignes[selValide];
  const b = l ? bornesConcentrationDepuisPH(e.s, l.lu, e.dpH, e.T) : null;
  return {
    e, lignes, regression: reg, penteTheorique: e.s === "HCl" ? -1 : 1, ordonneeTheorique: e.s === "HCl" ? 0 : pKe(e.T), alertes,
    nonMesurees: e.gamme.length - e.mesures.length, bornes: b, selValide,
  };
}

// --- Mise en forme -----------------------------------------------------------------------------------------------------

export const f2 = (x: number): string => {
  if (!Number.isFinite(x)) return "—";
  const t = x.toFixed(2);
  return (Number(t) === 0 ? "0.00" : t).replace(".", ",");
};
export const fs = (x: number, d = 2): string => {
  if (!Number.isFinite(x)) return "—";
  const t = Math.abs(x).toFixed(d);
  return Number(t) === 0 ? (0).toFixed(d).replace(".", ",") : `${x < 0 ? "−" : "+"}${t.replace(".", ",")}`;
};
export const pct = (x: number, d = 1): string => {
  if (!Number.isFinite(x)) return "—";
  const t = Math.abs(x * 100).toFixed(d);
  return `${Number(t) === 0 ? "" : x < 0 ? "−" : "+"}${t.replace(".", ",")} %`;
};
export const tex2 = (x: number): string => f2(x).replace(",", "{,}");
export { ETALONNAGES, etalonnage };
