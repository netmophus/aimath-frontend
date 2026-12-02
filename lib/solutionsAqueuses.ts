/**
 * Moteur scientifique du Laboratoire « Solutions aqueuses » (Chimie Terminale D, leçon 72) : fonctions pures, sans React.
 * Modèle des solutions suffisamment diluées de Terminale ; Ke à 0 °C et 60 °C = approximations du programme (10⁻¹⁵ et 10⁻¹³).
 * Toute entrée invalide lève SolutionsAqueusesErreur : jamais de NaN ni d'Infinity renvoyés à l'interface.
 */
export class SolutionsAqueusesErreur extends Error {}

const fini = (x: unknown, nom: string): number => {
  if (typeof x !== "number" || !Number.isFinite(x)) throw new SolutionsAqueusesErreur(`${nom} doit être un nombre.`);
  return x;
};
const positif = (x: unknown, nom: string): number => {
  const v = fini(x, nom);
  if (v <= 0) throw new SolutionsAqueusesErreur(`${nom} doit être strictement positif.`);
  return v;
};

// ---------------------------------------------------------------------------------------------- 1. Dissolution
export type Soluté = "NaCl" | "CaCl2" | "Na2SO4" | "KCl" | "saccharose";
export type CleIon = "Na" | "K" | "Ca" | "Al" | "Cl" | "NO3" | "SO4";

export interface IonDef {
  tex: string;
  texte: string;
  charge: number;
}
export const IONS_DEF: Record<CleIon, IonDef> = {
  Na: { tex: "\\mathrm{Na^+}", texte: "Na⁺", charge: 1 },
  K: { tex: "\\mathrm{K^+}", texte: "K⁺", charge: 1 },
  Ca: { tex: "\\mathrm{Ca^{2+}}", texte: "Ca²⁺", charge: 2 },
  Al: { tex: "\\mathrm{Al^{3+}}", texte: "Al³⁺", charge: 3 },
  Cl: { tex: "\\mathrm{Cl^-}", texte: "Cl⁻", charge: -1 },
  NO3: { tex: "\\mathrm{NO_3^-}", texte: "NO₃⁻", charge: -1 },
  SO4: { tex: "\\mathrm{SO_4^{2-}}", texte: "SO₄²⁻", charge: -2 },
};

export interface SoluteDef {
  nom: string;
  texte: string;
  ionique: boolean;
  nu: Partial<Record<CleIon, number>>;
  equation: string;
}
export const SOLUTES: Record<Soluté, SoluteDef> = {
  NaCl: { nom: "Chlorure de sodium", texte: "NaCl", ionique: true, nu: { Na: 1, Cl: 1 }, equation: "\\mathrm{NaCl}_{(s)}\\longrightarrow\\mathrm{Na^+}_{(aq)}+\\mathrm{Cl^-}_{(aq)}" },
  CaCl2: { nom: "Chlorure de calcium", texte: "CaCl₂", ionique: true, nu: { Ca: 1, Cl: 2 }, equation: "\\mathrm{CaCl_2}_{(s)}\\longrightarrow\\mathrm{Ca^{2+}}_{(aq)}+2\\mathrm{Cl^-}_{(aq)}" },
  Na2SO4: { nom: "Sulfate de sodium", texte: "Na₂SO₄", ionique: true, nu: { Na: 2, SO4: 1 }, equation: "\\mathrm{Na_2SO_4}_{(s)}\\longrightarrow2\\mathrm{Na^+}_{(aq)}+\\mathrm{SO_4^{2-}}_{(aq)}" },
  KCl: { nom: "Chlorure de potassium", texte: "KCl", ionique: true, nu: { K: 1, Cl: 1 }, equation: "\\mathrm{KCl}_{(s)}\\longrightarrow\\mathrm{K^+}_{(aq)}+\\mathrm{Cl^-}_{(aq)}" },
  saccharose: { nom: "Saccharose", texte: "C₁₂H₂₂O₁₁", ionique: false, nu: {}, equation: "\\mathrm{C_{12}H_{22}O_{11}}_{(s)}\\longrightarrow\\mathrm{C_{12}H_{22}O_{11}}_{(aq)}" },
};
export const LISTE_SOLUTES = Object.keys(SOLUTES) as Soluté[];

export const C_DISSOLUTION = { min: 0.005, max: 0.03, pas: 0.005, defaut: 0.02 } as const;

export interface ResultatDissolution {
  concentrationInitiale: number;
  ions: Array<{ ion: CleIon; nu: number; concentration: number }>;
  totalIons: number;
  chargesPositives: number;
  chargesNegatives: number;
  moleculesNeutres: number;
}

/** [Xᵢ] = νᵢ C, pour une dissolution totale sans autre apport ni réaction secondaire. */
export function dissolution(soluté: Soluté, C: number): ResultatDissolution {
  const def = SOLUTES[soluté];
  if (!def) throw new SolutionsAqueusesErreur("Soluté inconnu.");
  positif(C, "La concentration initiale");
  const ions = (Object.entries(def.nu) as Array<[CleIon, number]>).map(([ion, nu]) => ({ ion, nu, concentration: nu * C }));
  const totalIons = ions.reduce((s, i) => s + i.concentration, 0);
  const chargesPositives = ions.filter((i) => IONS_DEF[i.ion].charge > 0).reduce((s, i) => s + i.concentration * IONS_DEF[i.ion].charge, 0);
  const chargesNegatives = ions.filter((i) => IONS_DEF[i.ion].charge < 0).reduce((s, i) => s - i.concentration * IONS_DEF[i.ion].charge, 0);
  return { concentrationInitiale: C, ions, totalIons, chargesPositives, chargesNegatives, moleculesNeutres: def.ionique ? 0 : C };
}

/** Nombre symbolique de particules pour `unites` unités formulaires : respecte les proportions stœchiométriques. */
export function particulesSymboliques(soluté: Soluté, unites: number): Array<{ ion: CleIon | "molecule"; nombre: number }> {
  if (!Number.isInteger(unites) || unites < 1) throw new SolutionsAqueusesErreur("Le nombre d'unités doit être un entier positif.");
  const def = SOLUTES[soluté];
  if (!def.ionique) return [{ ion: "molecule", nombre: unites }];
  return (Object.entries(def.nu) as Array<[CleIon, number]>).map(([ion, nu]) => ({ ion, nombre: nu * unites }));
}

export type Milieu = "eau" | "sel" | "saccharose";
export const CONDUCTIVITE_QUALITATIVE: Record<Milieu, { niveau: number; libelle: string }> = {
  eau: { niveau: 1, libelle: "très faible" },
  sel: { niveau: 4, libelle: "nettement supérieure" },
  saccharose: { niveau: 1, libelle: "très faible" },
};

// ---------------------------------------------------------------------------------------------- 2. Hydratation
export const ANGLE_HOH = 104.5;
export const LONGUEUR_OH = 1;

/** Positions (unités arbitraires) de O, H₁ et H₂ d'une molécule d'eau dont la bissectrice pointe vers `directionDeg` (de H vers O). */
export function geometrieEau(directionDeg = 0, angle = ANGLE_HOH, longueur = LONGUEUR_OH) {
  const rad = (d: number) => (d * Math.PI) / 180;
  const O = { x: 0, y: 0 };
  // Les H sont du côté opposé à la direction de O : bissectrice H→O = directionDeg.
  const dir = directionDeg + 180;
  const H1 = { x: longueur * Math.cos(rad(dir - angle / 2)), y: longueur * Math.sin(rad(dir - angle / 2)) };
  const H2 = { x: longueur * Math.cos(rad(dir + angle / 2)), y: longueur * Math.sin(rad(dir + angle / 2)) };
  const mesure = Math.acos((H1.x * H2.x + H1.y * H2.y) / (longueur * longueur)) * (180 / Math.PI);
  return { O, H1, H2, angleMesure: mesure };
}

export type Cote = "oxygene" | "hydrogene";
/** Orientation préférentielle : O vers un cation (δ− attiré), H vers un anion (δ+ attiré). */
export function orientationPreferentielle(ion: CleIon): Cote {
  return IONS_DEF[ion].charge > 0 ? "oxygene" : "hydrogene";
}

const modulo360 = (a: number) => ((a % 360) + 360) % 360;
const ecartAngulaire = (a: number, b: number) => {
  const d = modulo360(a - b);
  return d > 180 ? 360 - d : d;
};
export const TOLERANCE_ORIENTATION = 45;

/**
 * La molécule est placée dans la direction `phi` (degrés) vue depuis l'ion, et sa bissectrice H→O pointe vers `theta`.
 * Cation : O doit viser l'ion (theta ≈ phi + 180). Anion : les H visent l'ion, donc O s'en écarte (theta ≈ phi).
 */
export function ecartOrientation(ion: CleIon, phi: number, theta: number): number {
  fini(phi, "phi");
  fini(theta, "theta");
  return ecartAngulaire(theta, orientationPreferentielle(ion) === "oxygene" ? phi + 180 : phi);
}
export const orientationCorrecte = (ion: CleIon, phi: number, theta: number, tolerance = TOLERANCE_ORIENTATION): boolean => ecartOrientation(ion, phi, theta) <= tolerance;
export const orientationIdeale = (ion: CleIon, phi: number): number => modulo360(orientationPreferentielle(ion) === "oxygene" ? phi + 180 : phi);

// ---------------------------------------------------------------------------------------------- 3. Ionisation
export interface Bilan {
  atomes: Record<string, number>;
  charge: number;
}
export const HCL_EAU: { avant: Bilan; apres: Bilan } = {
  avant: { atomes: { H: 3, O: 1, Cl: 1 }, charge: 0 },
  apres: { atomes: { H: 3, O: 1, Cl: 1 }, charge: 0 },
};
export const bilansEgaux = (a: Bilan, b: Bilan): boolean => {
  const cles = new Set([...Object.keys(a.atomes), ...Object.keys(b.atomes)]);
  return a.charge === b.charge && [...cles].every((c) => (a.atomes[c] ?? 0) === (b.atomes[c] ?? 0));
};

// ---------------------------------------------------------------------------------------------- 4. Électroneutralité
export type Comptage = Partial<Record<CleIon, number>>;
export interface BilanSymbolique {
  cations: number;
  anions: number;
  zPlus: number;
  zMoins: number;
  total: number;
  neutre: boolean;
}
/** Z₊ = Σ aᵢNᵢ, Z₋ = Σ bⱼNⱼ (valeurs absolues), bilan = Z₊ − Z₋. */
export function bilanSymbolique(comptage: Comptage): BilanSymbolique {
  let cations = 0, anions = 0, zPlus = 0, zMoins = 0;
  for (const [ion, n] of Object.entries(comptage) as Array<[CleIon, number]>) {
    if (!IONS_DEF[ion]) throw new SolutionsAqueusesErreur("Ion inconnu.");
    if (!Number.isInteger(n) || n < 0) throw new SolutionsAqueusesErreur("Le nombre d'ions doit être un entier positif ou nul.");
    const z = IONS_DEF[ion].charge;
    if (z > 0) { cations += n; zPlus += z * n; } else { anions += n; zMoins += -z * n; }
  }
  return { cations, anions, zPlus, zMoins, total: zPlus - zMoins, neutre: zPlus === zMoins };
}

export type Concentrations = Partial<Record<CleIon, number>>;
export interface BilanConcentrations {
  positif: number;
  negatif: number;
  somme: number;
  neutre: boolean;
}
/** Σ zᵢ[Xᵢ] : contributions positives et négatives (valeur absolue), neutre à tolérance relative près. */
export function bilanConcentrations(conc: Concentrations, tolerance = 1e-9): BilanConcentrations {
  let positif = 0, negatif = 0;
  for (const [ion, c] of Object.entries(conc) as Array<[CleIon, number]>) {
    if (!IONS_DEF[ion]) throw new SolutionsAqueusesErreur("Ion inconnu.");
    if (typeof c !== "number" || !Number.isFinite(c) || c < 0) throw new SolutionsAqueusesErreur("Une concentration doit être un nombre positif ou nul.");
    const z = IONS_DEF[ion].charge;
    if (z > 0) positif += z * c; else negatif += -z * c;
  }
  const somme = positif - negatif;
  return { positif, negatif, somme, neutre: Math.abs(somme) <= tolerance * Math.max(positif, negatif, 1e-300) };
}

/** Concentration de l'ion inconnu qui rend Σ zᵢ[Xᵢ] = 0 ; refuse les données qui la rendraient négative. */
export function concentrationInconnue(connues: Concentrations, inconnu: CleIon): number {
  const z = IONS_DEF[inconnu]?.charge;
  if (!z) throw new SolutionsAqueusesErreur("Ion inconnu.");
  const { positif, negatif } = bilanConcentrations({ ...connues, [inconnu]: 0 });
  const reste = z > 0 ? negatif - positif : positif - negatif;
  if (reste < 0) throw new SolutionsAqueusesErreur(`Impossible : la concentration de cet ion serait négative (${reste / Math.abs(z)} mol/L).`);
  return reste / Math.abs(z);
}

// ---------------------------------------------------------------------------------------------- 5-7. Eau, pH, température
export type Temperature = 0 | 25 | 60;
export const TEMPERATURES: readonly Temperature[] = [0, 25, 60];
export const PKE_PROGRAMME: Record<Temperature, number> = { 0: 15, 25: 14, 60: 13 };
export const estTemperature = (T: unknown): T is Temperature => typeof T === "number" && (TEMPERATURES as readonly number[]).includes(T);
function verifierT(T: unknown): Temperature {
  if (!estTemperature(T)) throw new SolutionsAqueusesErreur("Température non prise en charge (0, 25 ou 60 °C).");
  return T;
}
export const pKe = (T: number): number => PKE_PROGRAMME[verifierT(T)];
export const Ke = (T: number): number => 10 ** -pKe(T);
export const pHNeutre = (T: number): number => pKe(T) / 2;
export const concentrationEauPure = (T: number): number => Math.sqrt(Ke(T));

export const CONCENTRATION_EAU = 55.5; // mol/L
export const rapportIonsSurEau = (T = 25): number => concentrationEauPure(T) / CONCENTRATION_EAU;
/** Nombre approximatif d'ions H₃O⁺ pour un milliard de molécules d'eau (≈ 1,8 à 25 °C). */
export const ionsPourMilliard = (T = 25): number => rapportIonsSurEau(T) * 1e9;

export const PH_MIN = 0;
export const PH_MAX_25 = 14;
/** Domaine du curseur de pH compatible avec le modèle pour la température choisie. */
export const bornesPH = (T: number): { min: number; max: number } => ({ min: 1, max: pKe(T) - 1 });

export function pH(h: number): number {
  return -Math.log10(positif(h, "La concentration en ions hydronium"));
}
export function concentrationH3O(valeurPH: number): number {
  return 10 ** -fini(valeurPH, "Le pH");
}
export const pOH = (valeurPH: number, T = 25): number => pKe(T) - fini(valeurPH, "Le pH");
export const concentrationOH = (valeurPH: number, T = 25): number => 10 ** (fini(valeurPH, "Le pH") - pKe(T));
export const h3oDepuisOH = (oh: number, T = 25): number => Ke(T) / positif(oh, "La concentration en ions hydroxyde");
export const ohDepuisH3O = (h: number, T = 25): number => Ke(T) / positif(h, "La concentration en ions hydronium");

export type Nature = "acide" | "neutre" | "basique";
export const TOLERANCE_NEUTRE = 1e-9;
export function nature(valeurPH: number, T = 25): Nature {
  const ecart = fini(valeurPH, "Le pH") - pHNeutre(T);
  if (Math.abs(ecart) <= TOLERANCE_NEUTRE) return "neutre";
  return ecart < 0 ? "acide" : "basique";
}

export interface EtatPH {
  pH: number;
  pOH: number;
  h3o: number;
  oh: number;
  produit: number;
  nature: Nature;
}
export function etatDepuisPH(valeurPH: number, T = 25): EtatPH {
  const h3o = concentrationH3O(valeurPH);
  const oh = concentrationOH(valeurPH, T);
  return { pH: valeurPH, pOH: pOH(valeurPH, T), h3o, oh, produit: h3o * oh, nature: nature(valeurPH, T) };
}

/** Courbes y₁ = log[H₃O⁺] = −pH et y₂ = log[OH⁻] = pH − pKe, tracées à partir des fonctions. */
export const courbeH3O = (valeurPH: number): number => -valeurPH;
export const courbeOH = (valeurPH: number, T = 25): number => valeurPH - pKe(T);
export const croisement = (T = 25): { pH: number; y: number } => ({ pH: pHNeutre(T), y: -pHNeutre(T) });

// ---------------------------------------------------------------------------------------------- 8. Dilution
export const FACTEURS_DILUTION = [1, 2, 5, 10, 100, 1000, 10000, 100000, 1000000] as const;
export const PH_INITIAUX = [2.3, 3, 4, 5, 6] as const;
export const SEUIL_AUTOPROTOLYSE = 0.01;
export const KE_25 = 1e-14;

export function facteurDilution(Vi: number, Vf: number): number {
  positif(Vi, "Le volume prélevé");
  positif(Vf, "Le volume final");
  if (Vf < Vi) throw new SolutionsAqueusesErreur("Le volume final doit être supérieur ou égal au volume prélevé.");
  return Vf / Vi;
}
const verifierF = (F: number): number => {
  if (fini(F, "Le facteur de dilution") < 1) throw new SolutionsAqueusesErreur("Le facteur de dilution doit être supérieur ou égal à 1.");
  return F;
};
export const phApproche = (phInitial: number, F: number): number => fini(phInitial, "Le pH initial") + Math.log10(verifierF(F));

export interface ResultatDilution {
  F: number;
  phInitial: number;
  phApproche: number;
  phFinal: number;
  variation: number;
  hInitial: number;
  concentrationInitiale: number;
  concentrationFinale: number;
  hFinal: number;
  ohFinal: number;
  rapport: number;
  autoprotolyseNegligeable: boolean;
}
/** Modèle complet (25 °C) : C_f = C_i/F, h_f = (C_f + √(C_f² + 4Ke))/2 ; HCl totalement ionisé. */
export function dilution(phInitial: number, F: number): ResultatDilution {
  verifierF(F);
  const hi = concentrationH3O(phInitial);
  const Ci = hi - KE_25 / hi;
  if (Ci <= 0) throw new SolutionsAqueusesErreur("pH initial trop élevé pour une solution d'acide chlorhydrique dans ce modèle.");
  const Cf = Ci / F;
  const hf = (Cf + Math.sqrt(Cf * Cf + 4 * KE_25)) / 2;
  const ohf = KE_25 / hf;
  const rapport = ohf / hf;
  const phf = -Math.log10(hf);
  return {
    F, phInitial, phApproche: phApproche(phInitial, F), phFinal: phf, variation: phf - phInitial,
    hInitial: hi, concentrationInitiale: Ci, concentrationFinale: Cf, hFinal: hf, ohFinal: ohf, rapport,
    autoprotolyseNegligeable: rapport < SEUIL_AUTOPROTOLYSE,
  };
}

// ---------------------------------------------------------------------------------------------- Formatage
export function fr(x: number, decimales = 2): string {
  return Number.isFinite(x) ? String(Number(x.toFixed(decimales))).replace(".", ",") : "—";
}
export function notationScientifique(x: number, chiffres = 3): { mantisse: number; exposant: number } {
  if (!Number.isFinite(x) || x === 0) throw new SolutionsAqueusesErreur("Notation scientifique impossible pour cette valeur.");
  let exposant = Math.floor(Math.log10(Math.abs(x)));
  let mantisse = x / 10 ** exposant;
  const arrondie = Number(mantisse.toPrecision(chiffres));
  if (Math.abs(arrondie) >= 10) { mantisse = arrondie / 10; exposant += 1; } else mantisse = arrondie;
  return { mantisse, exposant };
}
/** TeX d'un nombre : 5{,}01\times10^{-3} (puissance de dix seule quand la mantisse vaut 1). */
export function texNombre(x: number, chiffres = 3): string {
  if (!Number.isFinite(x)) return "\\text{—}";
  if (x === 0) return "0";
  const { mantisse, exposant } = notationScientifique(x, chiffres);
  const m = String(mantisse).replace(".", "{,}");
  if (exposant === 0) return m;
  return mantisse === 1 ? `10^{${exposant}}` : `${m}\\times10^{${exposant}}`;
}
/** Texte brut (sans TeX) avec exposants Unicode. */
export function texteNombre(x: number, chiffres = 3): string {
  if (!Number.isFinite(x)) return "—";
  if (x === 0) return "0";
  const { mantisse, exposant } = notationScientifique(x, chiffres);
  const sup = String(exposant).replace(/-/g, "⁻").replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)]);
  const m = String(mantisse).replace(".", ",");
  return exposant === 0 ? m : mantisse === 1 ? `10${sup}` : `${m} × 10${sup}`;
}
/** Saisie « coefficient × 10^exposant » → valeur positive finie. */
export function depuisCoefficientExposant(coefficient: number, exposant: number): number {
  positif(coefficient, "Le coefficient");
  if (!Number.isInteger(fini(exposant, "L'exposant"))) throw new SolutionsAqueusesErreur("L'exposant doit être entier.");
  const v = coefficient * 10 ** exposant;
  if (!Number.isFinite(v) || v <= 0) throw new SolutionsAqueusesErreur("Valeur hors du domaine du modèle.");
  return v;
}
/** Domaine de concentration du modèle dilué (mol/L) pour la saisie directe. */
export const CONC_MIN = 1e-13;
export const CONC_MAX = 1;
export function concentrationDansDomaine(c: number): boolean {
  return Number.isFinite(c) && c >= CONC_MIN && c <= CONC_MAX;
}
