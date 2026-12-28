/**
 * Source unique des données du laboratoire « Solutions aqueuses » (leçon 72, Terminales C et D) :
 * masses molaires, charges, formules, coefficients stœchiométriques, Ke et pKe du programme.
 * Aucun composant ne doit redéfinir ces constantes.
 */

/** Masses molaires atomiques du programme (g·mol⁻¹), identiques à celles des sujets d'examen de la leçon. */
export const MASSES_ATOMIQUES = { H: 1.0, C: 12.0, N: 14.0, O: 16.0, Na: 23.0, Mg: 24.3, S: 32.1, Cl: 35.5, K: 39.1, Ca: 40.1 } as const;
export type Atome = keyof typeof MASSES_ATOMIQUES;
export type Composition = Partial<Record<Atome, number>>;

export type IonId = "Na" | "K" | "Ca" | "Mg" | "Cl" | "NO3" | "SO4" | "H3O" | "OH";
export const IONS_ORDRE: readonly IonId[] = ["Na", "K", "Ca", "Mg", "Cl", "NO3", "SO4", "H3O", "OH"];

export interface Ion {
  id: IonId;
  /** Nom français (« ion sodium »). */
  nom: string;
  /** Formule pour KaTeX (sans $), ex. « \mathrm{Ca^{2+}} ». */
  tex: string;
  /** Formule en texte brut, ex. « Ca²⁺ ». */
  texte: string;
  /** Charge algébrique z (en unités de charge élémentaire). */
  z: number;
  atomes: Composition;
}

export const IONS: Record<IonId, Ion> = {
  Na: { id: "Na", nom: "ion sodium", tex: "\\mathrm{Na^{+}}", texte: "Na⁺", z: 1, atomes: { Na: 1 } },
  K: { id: "K", nom: "ion potassium", tex: "\\mathrm{K^{+}}", texte: "K⁺", z: 1, atomes: { K: 1 } },
  Ca: { id: "Ca", nom: "ion calcium", tex: "\\mathrm{Ca^{2+}}", texte: "Ca²⁺", z: 2, atomes: { Ca: 1 } },
  Mg: { id: "Mg", nom: "ion magnésium", tex: "\\mathrm{Mg^{2+}}", texte: "Mg²⁺", z: 2, atomes: { Mg: 1 } },
  Cl: { id: "Cl", nom: "ion chlorure", tex: "\\mathrm{Cl^{-}}", texte: "Cl⁻", z: -1, atomes: { Cl: 1 } },
  NO3: { id: "NO3", nom: "ion nitrate", tex: "\\mathrm{NO_3^{-}}", texte: "NO₃⁻", z: -1, atomes: { N: 1, O: 3 } },
  SO4: { id: "SO4", nom: "ion sulfate", tex: "\\mathrm{SO_4^{2-}}", texte: "SO₄²⁻", z: -2, atomes: { S: 1, O: 4 } },
  H3O: { id: "H3O", nom: "ion hydronium", tex: "\\mathrm{H_3O^{+}}", texte: "H₃O⁺", z: 1, atomes: { H: 3, O: 1 } },
  OH: { id: "OH", nom: "ion hydroxyde", tex: "\\mathrm{OH^{-}}", texte: "OH⁻", z: -1, atomes: { O: 1, H: 1 } },
};

export type ComposeId = "NaCl" | "KCl" | "CaCl2" | "MgCl2" | "Na2SO4" | "MgNO32" | "NaNO3";

export interface Compose {
  id: ComposeId;
  nom: string;
  tex: string;
  texte: string;
  cation: { ion: IonId; nu: number };
  anion: { ion: IonId; nu: number };
  atomes: Composition;
}

export const COMPOSES: Record<ComposeId, Compose> = {
  NaCl: { id: "NaCl", nom: "chlorure de sodium", tex: "\\mathrm{NaCl}", texte: "NaCl", cation: { ion: "Na", nu: 1 }, anion: { ion: "Cl", nu: 1 }, atomes: { Na: 1, Cl: 1 } },
  KCl: { id: "KCl", nom: "chlorure de potassium", tex: "\\mathrm{KCl}", texte: "KCl", cation: { ion: "K", nu: 1 }, anion: { ion: "Cl", nu: 1 }, atomes: { K: 1, Cl: 1 } },
  CaCl2: { id: "CaCl2", nom: "chlorure de calcium", tex: "\\mathrm{CaCl_2}", texte: "CaCl₂", cation: { ion: "Ca", nu: 1 }, anion: { ion: "Cl", nu: 2 }, atomes: { Ca: 1, Cl: 2 } },
  MgCl2: { id: "MgCl2", nom: "chlorure de magnésium", tex: "\\mathrm{MgCl_2}", texte: "MgCl₂", cation: { ion: "Mg", nu: 1 }, anion: { ion: "Cl", nu: 2 }, atomes: { Mg: 1, Cl: 2 } },
  Na2SO4: { id: "Na2SO4", nom: "sulfate de sodium", tex: "\\mathrm{Na_2SO_4}", texte: "Na₂SO₄", cation: { ion: "Na", nu: 2 }, anion: { ion: "SO4", nu: 1 }, atomes: { Na: 2, S: 1, O: 4 } },
  MgNO32: { id: "MgNO32", nom: "nitrate de magnésium", tex: "\\mathrm{Mg(NO_3)_2}", texte: "Mg(NO₃)₂", cation: { ion: "Mg", nu: 1 }, anion: { ion: "NO3", nu: 2 }, atomes: { Mg: 1, N: 2, O: 6 } },
  NaNO3: { id: "NaNO3", nom: "nitrate de sodium", tex: "\\mathrm{NaNO_3}", texte: "NaNO₃", cation: { ion: "Na", nu: 1 }, anion: { ion: "NO3", nu: 1 }, atomes: { Na: 1, N: 1, O: 3 } },
};
export const COMPOSES_IDS = Object.keys(COMPOSES) as ComposeId[];

/** Molécules neutres utilisées dans le laboratoire. */
export const SACCHAROSE = { nom: "saccharose", tex: "\\mathrm{C_{12}H_{22}O_{11}}", texte: "C₁₂H₂₂O₁₁", atomes: { C: 12, H: 22, O: 11 } as Composition };
export const EAU = { nom: "eau", tex: "\\mathrm{H_2O}", texte: "H₂O", atomes: { H: 2, O: 1 } as Composition };
export const HCL = { nom: "chlorure d'hydrogène", tex: "\\mathrm{HCl}", texte: "HCl", atomes: { H: 1, Cl: 1 } as Composition };

/** Angle H–O–H indiqué à l'élève (valeur approchée). */
export const ANGLE_HOH_DEGRES = 104.5;

/** Températures du programme et valeurs conventionnelles arrondies de Ke (pKe = −log Ke). Aucune interpolation. */
export const TEMPERATURES = [0, 25, 60] as const;
export type Temperature = (typeof TEMPERATURES)[number];
export const PKE: Record<Temperature, number> = { 0: 15, 25: 14, 60: 13 };
export const KE: Record<Temperature, number> = { 0: 1e-15, 25: 1e-14, 60: 1e-13 };

/** Tolérance relative pour tester une égalité numérique (électroneutralité, produit ionique). */
export const TOLERANCE_REL = 1e-9;
/** Bornes du domaine scolaire pour une concentration saisie (mol·L⁻¹) et pour un volume (L), une masse (g). */
export const C_MIN = 1e-12;
export const C_MAX = 5;
export const V_MIN = 1e-3;
export const V_MAX = 5;
export const M_MAX = 1000;
