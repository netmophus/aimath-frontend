/**
 * Moteur scientifique du laboratoire « Acide chlorhydrique et hydroxyde de sodium » (leçon 102, Terminales C et D).
 * Fonctions pures, indépendantes des composants graphiques. Aucune ne renvoie NaN ou Infinity : une donnée invalide lève
 * une ErreurLabo (message en français). Les constantes (Ke, pKe, masses atomiques) viennent de lib/solutionsChimie/donnees.ts.
 *
 * Deux niveaux de calcul, jamais confondus :
 *  - modèle du programme : pH ≈ −log C (HCl) ; pH ≈ pKe + log C (NaOH), pour 10⁻⁶ ≤ C ≤ 10⁻¹ mol·L⁻¹ ;
 *  - modèle de référence (facultatif) : bilan de charge avec l'autoprotolyse de l'eau, qui reste un modèle idéal
 *    (solution diluée, activités égales aux concentrations) et non un modèle physiquement exact.
 */
import { ErreurLabo, bilanCharges, bornesH3O, fr, sci, texSci, verifierT, type BornesH3O } from "../solutionsChimie/chimie";
import { EAU, HCL, IONS, KE, MASSES_ATOMIQUES, PKE, TEMPERATURES, type IonId, type Temperature } from "../solutionsChimie/donnees";

export { ErreurLabo, fr, sci, texSci, TEMPERATURES, KE, PKE, IONS, EAU, HCL };
export type { Temperature, IonId, BornesH3O };

export type Soluté = "HCl" | "NaOH";
export const SOLUTES: readonly Soluté[] = ["HCl", "NaOH"];

/** Masses molaires du programme (g·mol⁻¹). */
export const M_NAOH = MASSES_ATOMIQUES.Na + MASSES_ATOMIQUES.O + MASSES_ATOMIQUES.H; // 40,0
export const M_HCL = MASSES_ATOMIQUES.H + MASSES_ATOMIQUES.Cl; // 36,5
export const masseMolaire = (s: Soluté): number => (s === "HCl" ? M_HCL : M_NAOH);

/** Domaine de validité des relations du programme (mol·L⁻¹, à 25 °C). */
export const C_DOMAINE_MIN = 1e-6;
export const C_DOMAINE_MAX = 1e-1;
export type PositionDomaine = "dans" | "trop-diluee" | "trop-concentree";

export const SOLUTES_INFO: Record<Soluté, { nom: string; tex: string; texte: string; cation: IonId; anion: IonId; type: "acide" | "base" }> = {
  HCl: { nom: "acide chlorhydrique", tex: "\\mathrm{HCl}", texte: "HCl", cation: "H3O", anion: "Cl", type: "acide" },
  NaOH: { nom: "hydroxyde de sodium", tex: "\\mathrm{NaOH}", texte: "NaOH", cation: "Na", anion: "OH", type: "base" },
};

// --- Validation -----------------------------------------------------------------------------------------------------------

export const estNombre = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);

export function exigerPositif(x: number, nom: string): number {
  if (!estNombre(x)) throw new ErreurLabo(`${nom} : valeur numérique attendue.`);
  if (x <= 0) throw new ErreurLabo(`${nom} doit être strictement positif${nom.startsWith("La ") || nom.startsWith("Une ") ? "e" : ""}.`);
  return x;
}

export function positionDomaine(C: number): PositionDomaine {
  exigerPositif(C, "La concentration");
  if (C < C_DOMAINE_MIN * (1 - 1e-12)) return "trop-diluee";
  if (C > C_DOMAINE_MAX * (1 + 1e-12)) return "trop-concentree";
  return "dans";
}
/** Message d'avertissement scientifique si C sort du domaine du programme ; null sinon. */
export function avertissementDomaine(C: number, T: number = 25): string | null {
  if (!estNombre(C) || C <= 0) return null;
  const p = positionDomaine(C);
  if (p === "dans" && T === 25) return null;
  if (p === "trop-diluee") return "Concentration inférieure à $10^{-6}\\ \\mathrm{mol\\cdot L^{-1}}$ : l'eau fournit des ions comparables à ceux du soluté, la relation du programme n'est plus fiable.";
  if (p === "trop-concentree") return "Concentration supérieure à $10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$ : hors du domaine du programme, les relations ne sont plus garanties.";
  return "La relation du pH de la soude utilise le $\\mathrm{p}K_e$ de la température choisie : $14$ n'est valable qu'à $25\\ ^\\circ\\mathrm{C}$.";
}
export function exigerDansDomaine(C: number): number {
  const p = positionDomaine(C);
  if (p !== "dans") throw new ErreurLabo(`La concentration doit rester entre 1×10⁻⁶ et 1×10⁻¹ mol·L⁻¹ (domaine du programme).`);
  return C;
}
export const exigerTemperature = (T: number): Temperature => verifierT(T);

// --- pH et concentrations : modèle du programme ----------------------------------------------------------------------------

export const Ke = (T: number): number => KE[verifierT(T)];
export const pKe = (T: number): number => PKE[verifierT(T)];
export const pHNeutre = (T: number): number => pKe(T) / 2;

/** pH ≈ −log C (HCl) ; pH ≈ pKe + log C (NaOH). Aucune vérification du domaine (voir avertissementDomaine). */
export function phProgramme(s: Soluté, C: number, T: number = 25): number {
  exigerPositif(C, "La concentration");
  return s === "HCl" ? -Math.log10(C) : pKe(T) + Math.log10(C);
}
/** C ≈ 10^(−pH) (HCl) ; C ≈ 10^(pH − pKe) (NaOH). */
export function concentrationDepuisPH(s: Soluté, ph: number, T: number = 25): number {
  if (!estNombre(ph)) throw new ErreurLabo("Le pH : valeur numérique attendue.");
  const C = s === "HCl" ? 10 ** -ph : 10 ** (ph - pKe(T));
  if (!Number.isFinite(C) || C <= 0) throw new ErreurLabo("Le pH donné conduit à une concentration inexploitable.");
  return C;
}
/** Concentration en ions hydronium (modèle du programme) : ≈ C pour HCl, ≈ Ke/C pour NaOH. */
export const h3oProgramme = (s: Soluté, C: number, T: number = 25): number => (s === "HCl" ? exigerPositif(C, "La concentration") : Ke(T) / exigerPositif(C, "La concentration"));
/** Concentration en ions hydroxyde (modèle du programme) : ≈ C pour NaOH, ≈ Ke/C pour HCl. */
export const ohProgramme = (s: Soluté, C: number, T: number = 25): number => (s === "NaOH" ? exigerPositif(C, "La concentration") : Ke(T) / exigerPositif(C, "La concentration"));

// --- Modèle de référence (facultatif) ----------------------------------------------------------------------------------------

export interface Composition {
  soluté: Soluté;
  C: number;
  T: Temperature;
  /** Concentrations effectives (mol·L⁻¹). */
  h3o: number;
  oh: number;
  cl?: number;
  na?: number;
  pH: number;
  /** Ion minoritaire de la solution. */
  minoritaire: IonId;
  /** Rapport majoritaire/minoritaire (nombre pur, ≥ 1). */
  rapport: number;
}

/** Bilan de charge avec autoprotolyse : [H₃O⁺] = C + [OH⁻] (HCl), [OH⁻] = C + [H₃O⁺] (NaOH), [H₃O⁺][OH⁻] = Ke. */
export function compositionReference(s: Soluté, C: number, T: number = 25): Composition {
  exigerPositif(C, "La concentration");
  const k = Ke(T);
  const majo = (C + Math.sqrt(C * C + 4 * k)) / 2;
  const mino = k / majo;
  if (s === "HCl") {
    return { soluté: s, C, T: T as Temperature, h3o: majo, oh: mino, cl: C, pH: -Math.log10(majo), minoritaire: "OH", rapport: majo / mino };
  }
  return { soluté: s, C, T: T as Temperature, h3o: mino, oh: majo, na: C, pH: -Math.log10(mino), minoritaire: "H3O", rapport: majo / mino };
}
/** pH du modèle de référence (comparaison avec phProgramme pour montrer les limites du modèle). */
export const phReference = (s: Soluté, C: number, T: number = 25): number => compositionReference(s, C, T).pH;

/** Bilan de charge d'une composition (positives et négatives en mol·L⁻¹ de charges). */
export function bilanChargesComposition(c: Composition) {
  const sol: Partial<Record<IonId, number>> = { H3O: c.h3o, OH: c.oh };
  if (c.cl !== undefined) sol.Cl = c.cl;
  if (c.na !== undefined) sol.Na = c.na;
  return bilanCharges(sol, 1e-9);
}

// --- Préparation par pesée --------------------------------------------------------------------------------------------------

export interface Pesee { C: number; V: number; n: number; m: number; M: number }
/** n = C·V ; m = n·M = C·M·V. C en mol·L⁻¹, V en litres, m en grammes. */
export function massePesee(s: Soluté, C: number, V: number): Pesee {
  exigerPositif(C, "La concentration");
  exigerPositif(V, "Le volume");
  const M = masseMolaire(s);
  const n = C * V;
  return { C, V, n, m: n * M, M };
}
/** Concentration obtenue en dissolvant une masse m (g) pour un volume final V (L). */
export function concentrationDepuisMasse(s: Soluté, m: number, V: number): number {
  exigerPositif(m, "La masse");
  exigerPositif(V, "Le volume");
  return m / masseMolaire(s) / V;
}

// --- Dilution ----------------------------------------------------------------------------------------------------------------

export interface Dilution { C1: number; V1: number; V2: number; F: number; C2: number; n: number; vEauAjoutee: number }
/** C₁V₁ = C₂V₂ ; F = C₁/C₂ = V₂/V₁ (V en litres ou en millilitres, mais la même unité pour V₁ et V₂). */
export function dilution(C1: number, V1: number, V2: number): Dilution {
  exigerPositif(C1, "La concentration initiale");
  exigerPositif(V1, "Le volume prélevé");
  exigerPositif(V2, "Le volume final");
  if (V2 < V1) throw new ErreurLabo("Le volume final ne peut pas être inférieur au volume prélevé.");
  const F = V2 / V1;
  return { C1, V1, V2, F, C2: C1 / F, n: C1 * V1, vEauAjoutee: V2 - V1 };
}
/** Volume à prélever V₁ = V₂/F (même unité que V₂). */
export function volumeAPrelever(F: number, V2: number): number {
  if (!estNombre(F) || F < 1) throw new ErreurLabo("Le facteur de dilution doit être supérieur ou égal à 1.");
  exigerPositif(V2, "Le volume final");
  return V2 / F;
}
export function facteurDepuisConcentrations(C1: number, C2: number): number {
  exigerPositif(C1, "La concentration initiale");
  exigerPositif(C2, "La concentration finale");
  if (C2 > C1) throw new ErreurLabo("Une dilution ne peut pas augmenter la concentration.");
  return C1 / C2;
}
/** Variation du pH par dilution d'un facteur F : +log F (HCl), −log F (NaOH, T constante). */
export function variationPHDilution(s: Soluté, F: number): number {
  if (!estNombre(F) || F < 1) throw new ErreurLabo("Le facteur de dilution doit être supérieur ou égal à 1.");
  return s === "HCl" ? Math.log10(F) : -Math.log10(F);
}
export interface ResultatDilutionPH { pH1: number; pH2: number; delta: number; C2: number; horsDomaine: boolean }
export function phApresDilution(s: Soluté, C1: number, F: number, T: number = 25): ResultatDilutionPH {
  const C2 = exigerPositif(C1, "La concentration initiale") / (estNombre(F) && F >= 1 ? F : NaN);
  if (!Number.isFinite(C2)) throw new ErreurLabo("Le facteur de dilution doit être supérieur ou égal à 1.");
  const pH1 = phProgramme(s, C1, T);
  const pH2 = phProgramme(s, C2, T);
  return { pH1, pH2, delta: pH2 - pH1, C2, horsDomaine: positionDomaine(C2) !== "dans" };
}

export interface EtapeChaine { V1: number; V2: number }
export interface LigneChaine { rang: number; Cdebut: number; V1: number; V2: number; F: number; Cfin: number; Ftotal: number; pH: number; horsDomaine: boolean }
/** Chaîne de dilutions successives (volumes en mL). F_total = F₁F₂…Fₙ. */
export function chaineDilutions(s: Soluté, C0: number, etapes: EtapeChaine[], T: number = 25): LigneChaine[] {
  exigerPositif(C0, "La concentration initiale");
  if (!Array.isArray(etapes) || etapes.length === 0) throw new ErreurLabo("Ajoute au moins une dilution.");
  const lignes: LigneChaine[] = [];
  let C = C0;
  let Ft = 1;
  etapes.forEach((e, i) => {
    const d = dilution(C, e.V1, e.V2);
    Ft *= d.F;
    lignes.push({ rang: i + 1, Cdebut: C, V1: e.V1, V2: e.V2, F: d.F, Cfin: d.C2, Ftotal: Ft, pH: phProgramme(s, d.C2, T), horsDomaine: positionDomaine(d.C2) !== "dans" });
    C = d.C2;
  });
  return lignes;
}

// --- Incertitudes -----------------------------------------------------------------------------------------------------------

export interface BornesConcentration { nominale: number; min: number; max: number; relMin: number; relMax: number; approx: number }
/**
 * Concentration déduite d'un pH mesuré à ±ΔpH : bornes exactes asymétriques (−20,6 % / +25,9 % pour ΔpH = 0,1)
 * et estimation symétrique 2,3·ΔpH (≈ 23 % pour 0,1).
 */
export function bornesConcentrationDepuisPH(s: Soluté, ph: number, dpH: number, T: number = 25): BornesConcentration {
  if (!estNombre(ph)) throw new ErreurLabo("Le pH : valeur numérique attendue.");
  if (!estNombre(dpH) || dpH < 0) throw new ErreurLabo("L'incertitude doit être positive ou nulle.");
  const nominale = concentrationDepuisPH(s, ph, T);
  const bas = concentrationDepuisPH(s, ph - dpH, T);
  const haut = concentrationDepuisPH(s, ph + dpH, T);
  const [min, max] = s === "HCl" ? [haut, bas] : [bas, haut];
  return { nominale, min, max, relMin: min / nominale - 1, relMax: max / nominale - 1, approx: Math.LN10 * dpH };
}
export { bornesH3O };

// --- Mesures simulées ---------------------------------------------------------------------------------------------------------

export interface Etalonnage { id: string; libelle: string; decalage: number; pente: number; correct: boolean }
/**
 * Scénarios d'étalonnage du pH-mètre virtuel (valeurs choisies pour l'activité, non issues d'un appareil réel).
 * lecture = 7 + pente·(pH_vrai − 7) + décalage.
 */
export const ETALONNAGES: readonly Etalonnage[] = [
  { id: "correct", libelle: "Étalonnage correct", decalage: 0, pente: 1, correct: true },
  { id: "decale", libelle: "Décalage de +0,30", decalage: 0.3, pente: 1, correct: false },
  { id: "pente", libelle: "Pente de 92 %", decalage: 0, pente: 0.92, correct: false },
  { id: "ancien", libelle: "Étalonnage ancien (−0,15)", decalage: -0.15, pente: 1, correct: false },
];
export const etalonnage = (id: string): Etalonnage => ETALONNAGES.find((x) => x.id === id) ?? ETALONNAGES[0];

/** Nombre pseudo-aléatoire gaussien (Box-Muller) à partir d'un rng uniforme reproductible. */
export function gaussien(rng: () => number): number {
  const u = Math.max(1e-12, rng());
  const v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
/** Lecture simulée du pH-mètre : jamais NaN ; résolution d'affichage 0,01 par défaut. */
export function lecturePH(phVrai: number, e: Etalonnage, rng: () => number, sigma = 0.02, resolution = 0.01): number {
  if (!estNombre(phVrai)) throw new ErreurLabo("Le pH vrai : valeur numérique attendue.");
  const brut = 7 + e.pente * (phVrai - 7) + e.decalage + sigma * gaussien(rng);
  return Math.round(brut / resolution) * resolution;
}
/** Gamme logarithmique de n concentrations entre Cmin et Cmax (n ≥ 2), valeurs arrondies à 2 chiffres significatifs. */
export function gammeLogarithmique(Cmin: number, Cmax: number, n: number): number[] {
  exigerPositif(Cmin, "La concentration minimale");
  exigerPositif(Cmax, "La concentration maximale");
  if (Cmax <= Cmin) throw new ErreurLabo("La concentration maximale doit dépasser la minimale.");
  if (!Number.isInteger(n) || n < 2 || n > 12) throw new ErreurLabo("Le nombre de solutions doit être un entier entre 2 et 12.");
  return Array.from({ length: n }, (_, i) => Number((Cmin * (Cmax / Cmin) ** (i / (n - 1))).toPrecision(2)));
}
export interface Regression { pente: number; ordonnee: number; r2: number }
/** Droite des moindres carrés y = a·x + b. */
export function regressionLineaire(xs: number[], ys: number[]): Regression {
  if (xs.length !== ys.length || xs.length < 2) throw new ErreurLabo("Il faut au moins deux points.");
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let sxx = 0, sxy = 0, syy = 0;
  for (let i = 0; i < n; i++) {
    sxx += (xs[i] - mx) ** 2;
    sxy += (xs[i] - mx) * (ys[i] - my);
    syy += (ys[i] - my) ** 2;
  }
  if (sxx === 0) throw new ErreurLabo("Les concentrations doivent être différentes.");
  const pente = sxy / sxx;
  return { pente, ordonnee: my - pente * mx, r2: syy === 0 ? 1 : (sxy * sxy) / (sxx * syy) };
}

// --- Équations -----------------------------------------------------------------------------------------------------------------

export const EQ_HCL = "\\mathrm{HCl+H_2O\\longrightarrow H_3O^++Cl^-}";
export const EQ_NAOH = "\\mathrm{NaOH_{(s)}\\longrightarrow Na^+_{(aq)}+OH^-_{(aq)}}";
export const EQ_EAU = "\\mathrm{2\\,H_2O\\rightleftharpoons H_3O^++OH^-}";

/** Valeur lisible d'un pH (deux décimales, virgule). */
export const fPH = (x: number): string => fr(x, 2);
