/**
 * Données et outils du laboratoire « Réaction acide-base ». Tous les pH viennent du moteur commun (./moteur) :
 * aucune valeur prédéfinie. Conventions (pKa, zones de virage) : celles du cours de la leçon 105.
 */
import { etat, pH, pente, volumeEquivalent, type Configuration, type Dosage } from "./moteur";

export const CONFIGS: Configuration[] = ["fort-fort", "faible-forte", "faible-fort"];

export interface Systeme {
  config: Configuration;
  nom: string;
  /** Espèce titrée et titrant, en texte simple. */
  titre: string;
  titrant: string;
  /** Réaction support (KaTeX, sans $). */
  equation: string;
  /** Acide et base du point de vue du transfert de proton (texte). */
  acideCedant: string;
  baseCaptant: string;
  produitAcide: string;
  produitBase: string;
  pKa?: number;
  couple?: string;
}

export const SYSTEMES: Record<Configuration, Systeme> = {
  "fort-fort": {
    config: "fort-fort", nom: "acide chlorhydrique par la soude", titre: "HCl (H₃O⁺ + Cl⁻)", titrant: "NaOH (Na⁺ + HO⁻)",
    equation: "\\mathrm{H_3O^+}+\\mathrm{HO^-}\\rightarrow 2\\,\\mathrm{H_2O}", acideCedant: "H₃O⁺", baseCaptant: "HO⁻", produitAcide: "H₂O", produitBase: "H₂O",
  },
  "faible-forte": {
    config: "faible-forte", nom: "acide éthanoïque par la soude", titre: "CH₃COOH", titrant: "NaOH (Na⁺ + HO⁻)",
    equation: "\\mathrm{CH_3COOH}+\\mathrm{HO^-}\\rightarrow\\mathrm{CH_3COO^-}+\\mathrm{H_2O}", acideCedant: "CH₃COOH", baseCaptant: "HO⁻", produitAcide: "H₂O", produitBase: "CH₃COO⁻", pKa: 4.76, couple: "CH₃COOH / CH₃COO⁻",
  },
  "faible-fort": {
    config: "faible-fort", nom: "ammoniac par l'acide chlorhydrique", titre: "NH₃", titrant: "HCl (H₃O⁺ + Cl⁻)",
    equation: "\\mathrm{NH_3}+\\mathrm{H_3O^+}\\rightarrow\\mathrm{NH_4^+}+\\mathrm{H_2O}", acideCedant: "H₃O⁺", baseCaptant: "NH₃", produitAcide: "NH₄⁺", produitBase: "H₂O", pKa: 9.25, couple: "NH₄⁺ / NH₃",
  },
};

/** Dosage d'un des trois systèmes, avec les concentrations de l'ordre de 10⁻² mol/L du programme. */
export function dosage(config: Configuration, cTitre = 1e-2, vTitre = 20, cTitrant = 1e-2, pKa = SYSTEMES[config].pKa): Dosage {
  return config === "fort-fort" ? { config, cTitre, vTitre, cTitrant } : { config, cTitre, vTitre, cTitrant, pKa };
}

export type IndicateurId = "helianthine" | "rouge" | "bbt" | "phenol";
export interface Indicateur {
  id: IndicateurId;
  nom: string;
  bas: number;
  haut: number;
  teinteAcide: string;
  teinteZone: string;
  teinteBase: string;
  couleurAcide: string;
  couleurZone: string;
  couleurBase: string;
}
export const INDICATEURS: Indicateur[] = [
  { id: "helianthine", nom: "hélianthine", bas: 3.1, haut: 4.4, teinteAcide: "rouge", teinteZone: "orange", teinteBase: "jaune", couleurAcide: "#DC2626", couleurZone: "#F97316", couleurBase: "#FACC15" },
  { id: "rouge", nom: "rouge de méthyle", bas: 4.4, haut: 6.2, teinteAcide: "rouge", teinteZone: "orange", teinteBase: "jaune", couleurAcide: "#DC2626", couleurZone: "#F97316", couleurBase: "#FACC15" },
  { id: "bbt", nom: "bleu de bromothymol", bas: 6.0, haut: 7.6, teinteAcide: "jaune", teinteZone: "vert", teinteBase: "bleu", couleurAcide: "#FACC15", couleurZone: "#16A34A", couleurBase: "#2563EB" },
  { id: "phenol", nom: "phénolphtaléine", bas: 8.2, haut: 10.0, teinteAcide: "incolore", teinteZone: "rose pâle", teinteBase: "rose-violet", couleurAcide: "#F8FAFC", couleurZone: "#F9A8D4", couleurBase: "#C026D3" },
];
export const indicateur = (id: IndicateurId): Indicateur => INDICATEURS.find((x) => x.id === id) ?? INDICATEURS[0];
/** Teinte (texte et couleur) d'un indicateur à un pH donné. */
export function teinteA(id: IndicateurId, valeur: number): { texte: string; couleur: string; domaine: "acide" | "virage" | "base" } {
  const i = indicateur(id);
  if (valeur < i.bas) return { texte: i.teinteAcide, couleur: i.couleurAcide, domaine: "acide" };
  if (valeur > i.haut) return { texte: i.teinteBase, couleur: i.couleurBase, domaine: "base" };
  return { texte: i.teinteZone, couleur: i.couleurZone, domaine: "virage" };
}

/** Volume (mL) où la courbe atteint le pH demandé, ou null s'il n'est pas atteint entre 0 et vMax. */
export function volumeAuPH(d: Dosage, cible: number, vMax = 3 * volumeEquivalent(d)): number | null {
  const s = d.config === "faible-fort" ? -1 : 1;
  const f = (v: number) => s * (pH(d, v) - cible);
  if (f(0) > 0 || f(vMax) < 0) return null;
  let a = 0;
  let b = vMax;
  for (let k = 0; k < 60; k++) {
    const m = (a + b) / 2;
    if (f(m) >= 0) b = m;
    else a = m;
  }
  return (a + b) / 2;
}

export interface Virage {
  /** Volumes d'entrée, de milieu et de sortie de la zone de virage (dans l'ordre du dosage) ; null si non atteint. */
  debut: number | null;
  milieu: number | null;
  fin: number | null;
  /** Écart de repérage : plus grand |V − Ve| (mL) entre l'entrée et le milieu de la zone ; null si non atteint. */
  ecart: number | null;
  convient: boolean;
}
/** On arrête le dosage au changement de teinte, entre l'entrée et le milieu de la zone : ces deux volumes doivent être
 *  proches de Ve. Précision par défaut : 1 % de Ve (0,2 mL pour Ve = 20 mL) ; elle retrouve les choix du cours. */
export function virage(d: Dosage, id: IndicateurId, precision = 0.01 * volumeEquivalent(d)): Virage {
  const i = indicateur(id);
  const descend = d.config === "faible-fort";
  const debut = volumeAuPH(d, descend ? i.haut : i.bas);
  const milieu = volumeAuPH(d, (i.bas + i.haut) / 2);
  const fin = volumeAuPH(d, descend ? i.bas : i.haut);
  const VE = volumeEquivalent(d);
  const ecart = debut === null || milieu === null ? null : Math.max(Math.abs(debut - VE), Math.abs(milieu - VE));
  return { debut, milieu, fin, ecart, convient: ecart !== null && ecart <= precision + 1e-9 };
}
export const indicateursConvenables = (d: Dosage, precision?: number): IndicateurId[] => INDICATEURS.filter((i) => virage(d, i.id, precision).convient).map((i) => i.id);

// ---------------------------------------------------------------- Méthode des tangentes tracée par l'élève

export interface Construction {
  /** Points de contact choisis (mL), de part et d'autre du saut. */
  v1: number;
  v2: number;
  /** Pentes tracées par l'élève (pH par mL, signées). Deux tangentes : il doit les rendre parallèles. */
  m1: number;
  m2: number;
  /** Position de la droite médiane entre les deux tangentes (0 : sur la 1re ; 1 : sur la 2e ; attendu 0,5). */
  f: number;
}
export interface Controle {
  id: "cotes" | "coude" | "tangence1" | "tangence2" | "parallele" | "mediane" | "intersection";
  ok: boolean;
  message: string;
}
export interface ResultatConstruction {
  /** Intersection de la droite réellement tracée par l'élève avec la courbe (jamais recalée sur la théorie). */
  intersection: { v: number; pH: number } | null;
  controles: Controle[];
  valide: boolean;
  /** Écart au volume équivalent théorique (mL). */
  ecartVe: number | null;
}
/** Ordonnée de la tangente tracée en v (droite passant par le point de contact, de pente m). */
export const droite = (d: Dosage, vContact: number, m: number) => (v: number) => pH(d, vContact) + m * (v - vContact);

export function construire(d: Dosage, c: Construction): ResultatConstruction {
  const VE = volumeEquivalent(d);
  const s = d.config === "faible-fort" ? -1 : 1;
  const l1 = droite(d, c.v1, c.m1);
  const l2 = droite(d, c.v2, c.m2);
  const mediane = (v: number) => l1(v) + c.f * (l2(v) - l1(v));
  // Racine de pH(v) − médiane(v) sur un balayage fin : on garde le croisement situé entre les contacts.
  const lo = Math.min(c.v1, c.v2);
  const hi = Math.max(c.v1, c.v2);
  const g = (v: number) => s * (pH(d, v) - mediane(v));
  let intersection: ResultatConstruction["intersection"] = null;
  let meilleure = -Infinity;
  const N = 400;
  for (let k = 0; k < N && hi > lo; k++) {
    let a = lo + ((hi - lo) * k) / N;
    let b = lo + ((hi - lo) * (k + 1)) / N;
    if (g(a) * g(b) > 0) continue;
    const montant = g(a) <= 0;
    for (let j = 0; j < 40; j++) {
      const x = (a + b) / 2;
      if (g(x) <= 0 === montant) a = x;
      else b = x;
    }
    const v = (a + b) / 2;
    const raide = s * pente(d, v);
    if (raide > meilleure) {
      meilleure = raide;
      intersection = { v, pH: pH(d, v) };
    }
  }
  // Pente locale aux contacts et tolérance de tracé (15 %, avec un plancher lié à l'échelle du graphe).
  const plancher = 0.15 * (4 / VE);
  const tangent = (v: number, m: number) => {
    const locale = pente(d, v);
    return Math.abs(m - locale) <= Math.max(plancher, 0.2 * Math.abs(locale));
  };
  const coude = (v: number) => {
    const r = s * pente(d, v);
    // Dans un « coude » du saut : plus raide que les paliers, bien moins raide que le saut.
    return r >= 5 / VE && r <= 30 / VE && Math.abs(v - VE) <= 0.25 * VE;
  };
  const cotes = (c.v1 - VE) * (c.v2 - VE) < 0;
  const para = Math.abs(c.m1 - c.m2) <= Math.max(plancher, 0.15 * Math.abs(c.m1));
  const ecartVe = intersection ? Math.abs(intersection.v - VE) : null;
  const controles: Controle[] = [
    { id: "cotes", ok: cotes, message: "Les deux points de contact encadrent le saut de pH (un de chaque côté)." },
    { id: "coude", ok: coude(c.v1) && coude(c.v2), message: "Les contacts sont dans les coudes, juste avant et juste après le saut." },
    { id: "tangence1", ok: tangent(c.v1, c.m1), message: "La première droite est tangente à la courbe en son point de contact." },
    { id: "tangence2", ok: tangent(c.v2, c.m2), message: "La deuxième droite est tangente à la courbe en son point de contact." },
    { id: "parallele", ok: para, message: "Les deux tangentes sont parallèles." },
    { id: "mediane", ok: Math.abs(c.f - 0.5) <= 0.05, message: "La droite médiane passe par les milieux des segments joignant les deux tangentes." },
    { id: "intersection", ok: ecartVe !== null && ecartVe <= Math.max(0.3, 0.02 * VE), message: "La médiane coupe la courbe dans le saut." },
  ];
  return { intersection, controles, valide: controles.every((x) => x.ok), ecartVe };
}

// ---------------------------------------------------------------- Courbe construite point par point

export interface Point { v: number; pH: number }
export interface BilanPoints {
  /** Écart de chaque point à la courbe, tolérance comprise. */
  justes: boolean[];
  /** Nombre de points dans chaque zone : avant, autour (±10 % de Ve), après. */
  zones: [number, number, number];
  valide: boolean;
}
/** Un point est juste à ±0,3 unité de pH, ou à ±0,2 mL horizontalement (indispensable dans le saut). */
export function jugerPoint(d: Dosage, p: Point): boolean {
  if (!Number.isFinite(p.v) || !Number.isFinite(p.pH) || p.v < 0) return false;
  if (Math.abs(p.pH - pH(d, p.v)) <= 0.3) return true;
  const a = pH(d, Math.max(0, p.v - 0.2));
  const b = pH(d, p.v + 0.2);
  return p.pH >= Math.min(a, b) && p.pH <= Math.max(a, b);
}
export function jugerPoints(d: Dosage, points: Point[], minimum = 10): BilanPoints {
  const VE = volumeEquivalent(d);
  const justes = points.map((p) => jugerPoint(d, p));
  const zones: [number, number, number] = [0, 0, 0];
  const vus = new Set<string>();
  points.forEach((p, k) => {
    const cle = p.v.toFixed(2);
    if (!justes[k] || vus.has(cle)) return;
    vus.add(cle);
    zones[p.v < 0.9 * VE ? 0 : p.v <= 1.1 * VE ? 1 : 2]++;
  });
  const valide = justes.every(Boolean) && vus.size >= minimum && zones[0] >= 3 && zones[1] >= 3 && zones[2] >= 2;
  return { justes, zones, valide };
}

// ---------------------------------------------------------------- Mise en forme (français)

export const fr = (x: number, decimales = 2): string => (Number.isFinite(x) ? x.toFixed(decimales).replace(".", ",") : "—");
/** Notation scientifique texte : 1,80·10⁻² ; 0 reste « 0 ». */
export function sciT(x: number, chiffres = 3): string {
  if (!Number.isFinite(x)) return "—";
  if (x === 0) return "0";
  const [m, e] = x.toExponential(chiffres - 1).split("e");
  const exp = String(Number(e)).replace(/./g, (c) => ({ "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" })[c] ?? c);
  return Number(e) === 0 ? m.replace(".", ",") : `${m.replace(".", ",")}·10${exp}`;
}
/** Même notation pour KaTeX (sans les $). */
export function sciK(x: number, chiffres = 3): string {
  if (!Number.isFinite(x)) return "-";
  if (x === 0) return "0";
  const [m, e] = x.toExponential(chiffres - 1).split("e");
  const mant = m.replace(".", "{,}");
  return Number(e) === 0 ? mant : `${mant}\\cdot10^{${Number(e)}}`;
}
export { etat, pH, pente, volumeEquivalent, type Configuration, type Dosage };
