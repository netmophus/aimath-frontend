/**
 * Moteur scientifique commun du chapitre « Réaction acide-base » (leçons 105 et 106) : dosages pH-métriques des trois
 * configurations du programme. Aucune interface. Modèle des solutions diluées à 25 °C (activités = concentrations).
 * Le pH résout l'électroneutralité avec conservation de la matière, autoprotolyse de l'eau, ions spectateurs et dilution.
 * La résolution numérique est un outil interne, pas une méthode attendue des élèves.
 */
import { resoudreH } from "../couplesAcideBase/moteur";

export const KE_25 = 1e-14;

export type Configuration = "fort-fort" | "faible-forte" | "faible-fort";
/** fort-fort : acide fort titré par base forte ; faible-forte : acide faible titré par base forte ;
 *  faible-fort : base faible titrée par acide fort. */
export interface Dosage {
  config: Configuration;
  /** Concentration apportée de la solution titrée (mol/L). */
  cTitre: number;
  /** Volume initial de solution titrée (mL). */
  vTitre: number;
  /** Concentration de la solution titrante (mol/L). */
  cTitrant: number;
  /** pKa du couple (AH/A⁻ ou BH⁺/B) ; obligatoire pour une espèce faible. */
  pKa?: number;
}

export type Region = "initial" | "avant" | "equivalence" | "apres";

export interface Etat {
  v: number;
  vTotal: number;
  region: Region;
  pH: number;
  /** Concentrations à l'équilibre (mol/L). AH/A : couple titré acide ; B/BH : couple titré base ; 0 si sans objet. */
  h: number;
  oh: number;
  AH: number;
  A: number;
  B: number;
  BH: number;
  cation: number;
  anion: number;
  /** Quantités de matière introduites (mol). */
  nTitre: number;
  nTitrant: number;
  /** Bilan stœchiométrique de la réaction support supposée totale (mol). */
  bilan: { resteTitre: number; produit: number; excesTitrant: number };
}

export class DonneesInvalides extends Error {}

function verifier(d: Dosage, v: number): void {
  const c = (x: number) => Number.isFinite(x) && x >= 1e-7 && x <= 1;
  if (!c(d.cTitre) || !c(d.cTitrant)) throw new DonneesInvalides("Concentrations entre 1e-7 et 1 mol/L.");
  if (!(Number.isFinite(d.vTitre) && d.vTitre > 0)) throw new DonneesInvalides("Volume initial strictement positif.");
  if (!(Number.isFinite(v) && v >= 0)) throw new DonneesInvalides("Volume versé positif ou nul.");
  if (d.config !== "fort-fort" && !(typeof d.pKa === "number" && d.pKa > 0 && d.pKa < 14)) {
    throw new DonneesInvalides("pKa obligatoire (entre 0 et 14) pour une espèce faible.");
  }
}

/** Volume équivalent théorique (mL), réaction support de stœchiométrie 1:1. */
export const volumeEquivalent = (d: Dosage): number => (d.cTitre * d.vTitre) / d.cTitrant;
/** Demi-équivalence (mL) : définie ici pour les espèces faibles seulement. */
export const volumeDemiEquivalent = (d: Dosage): number | null => (d.config === "fort-fort" ? null : volumeEquivalent(d) / 2);

export function etat(d: Dosage, v: number): Etat {
  verifier(d, v);
  const vTotal = d.vTitre + v;
  const c0 = (d.cTitre * d.vTitre) / vTotal;
  const ct = (d.cTitrant * v) / vTotal;
  const Ka = d.config === "fort-fort" ? 0 : 10 ** -(d.pKa as number);
  let charge: (h: number) => number;
  if (d.config === "fort-fort") charge = (h) => h + ct - KE_25 / h - c0;
  else if (d.config === "faible-forte") charge = (h) => h + ct - KE_25 / h - (c0 * Ka) / (Ka + h);
  else charge = (h) => h + (c0 * h) / (h + Ka) - KE_25 / h - ct;
  const h = resoudreH(charge);
  const acide = d.config === "faible-forte";
  const base = d.config === "faible-fort";
  const nTitre = (d.cTitre * d.vTitre) / 1000;
  const nTitrant = (d.cTitrant * v) / 1000;
  const VE = volumeEquivalent(d);
  const region: Region = v === 0 ? "initial" : Math.abs(v - VE) <= VE * 1e-9 ? "equivalence" : v < VE ? "avant" : "apres";
  const produit = Math.min(nTitre, nTitrant);
  return {
    v, vTotal, region, h, oh: KE_25 / h, pH: -Math.log10(h),
    AH: acide ? (c0 * h) / (Ka + h) : 0,
    A: acide ? (c0 * Ka) / (Ka + h) : 0,
    B: base ? (c0 * Ka) / (h + Ka) : 0,
    BH: base ? (c0 * h) / (h + Ka) : 0,
    cation: base ? 0 : ct,
    anion: d.config === "fort-fort" ? c0 : base ? ct : 0,
    nTitre, nTitrant,
    bilan: { resteTitre: nTitre - produit, produit, excesTitrant: nTitrant - produit },
  };
}

export const pH = (d: Dosage, v: number): number => etat(d, v).pH;

/** Points de la courbe pH = f(V) entre 0 et vMax, resserrés autour de l'équivalence. */
export function courbe(d: Dosage, vMax = 2 * volumeEquivalent(d), pas = vMax / 200): { v: number; pH: number }[] {
  const VE = volumeEquivalent(d);
  const vs = new Set<number>([0, vMax]);
  for (let i = 1; i * pas < vMax; i++) vs.add(i * pas);
  if (VE <= vMax) {
    vs.add(VE);
    for (let e = VE * 1e-4; e < VE * 0.05; e *= 1.5) {
      vs.add(VE - e);
      if (VE + e <= vMax) vs.add(VE + e);
    }
  }
  return [...vs].sort((a, b) => a - b).map((v) => ({ v, pH: pH(d, v) }));
}

export const pente = (d: Dosage, v: number, dv = volumeEquivalent(d) * 1e-5): number => {
  const a = Math.max(0, v - dv);
  return (pH(d, v + dv) - pH(d, a)) / (v + dv - a);
};

export interface Tangentes {
  /** Pente commune (négative si la courbe descend). */
  m: number;
  t1: { v: number; pH: number };
  t2: { v: number; pH: number };
  /** Intersection de la parallèle équidistante avec la courbe. */
  equivalence: { v: number; pH: number };
}

/**
 * Méthode des tangentes : deux tangentes parallèles, de part et d'autre du saut, puis la parallèle équidistante.
 * `penteCible` (valeur absolue, pH par mL) place les points de contact dans les « coudes » du saut, là où on les trace
 * à la main. Méthode graphique APPROCHÉE.
 */
export function tangentes(d: Dosage, penteCible = 14 / volumeEquivalent(d)): Tangentes {
  const VE = volumeEquivalent(d);
  const signe = d.config === "faible-fort" ? -1 : 1;
  const raideur = (v: number) => signe * pente(d, v);
  const cible = penteCible;
  if (!(raideur(VE) > 3 * cible)) throw new DonneesInvalides("Saut de pH trop peu marqué : méthode des tangentes non applicable.");
  // Dichotomie sur le bord du saut : la raideur dépasse la cible entre « dehors » et l'équivalence.
  const bord = (dehors: number) => {
    let a = dehors;
    let b = VE;
    for (let k = 0; k < 60; k++) {
      const m = (a + b) / 2;
      if (raideur(m) >= cible) b = m;
      else a = m;
    }
    return (a + b) / 2;
  };
  // Départ « dehors » : premier point, en s'éloignant de VE, où la raideur passe sous la cible.
  const depart = (s: -1 | 1) => {
    for (let e = VE * 1e-4; e < VE; e *= 1.25) if (raideur(VE + s * e) < cible) return VE + s * e;
    throw new DonneesInvalides("Saut de pH trop peu marqué : méthode des tangentes non applicable.");
  };
  const v1 = bord(depart(-1));
  const v2 = bord(depart(1));
  const t1 = { v: v1, pH: pH(d, v1) };
  const t2 = { v: v2, pH: pH(d, v2) };
  const m = signe * cible;
  const ordonnee = (t1.pH - m * t1.v + (t2.pH - m * t2.v)) / 2;
  let a = v1;
  let b = v2;
  for (let k = 0; k < 60; k++) {
    const x = (a + b) / 2;
    if (signe * (pH(d, x) - (m * x + ordonnee)) > 0) b = x;
    else a = x;
  }
  const v = (a + b) / 2;
  return { m, t1, t2, equivalence: { v, pH: pH(d, v) } };
}
