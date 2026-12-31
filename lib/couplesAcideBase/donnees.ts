/**
 * Source unique des données scientifiques du laboratoire « Couples acide-base » (leçon 104, mêmes valeurs que le cours).
 * Toutes les constantes valent à 25 °C. Ne jamais les modifier dans un tirage.
 */
export const TEMPERATURE = 25;
export const KE = 1e-14;
export const SOURCE = "Cours de la leçon 104 (valeurs de référence à 25 °C, solutions diluées)";

export type CoupleId = "chloroethanoique" | "methanoique" | "benzoique" | "ethanoique" | "ammonium" | "ethylammonium" | "methylammonium";

export interface Couple {
  id: CoupleId;
  nom: string;
  /** Formules KaTeX (sans les $), forme acide puis forme basique. */
  acide: string;
  base: string;
  /** Écriture en texte simple (listes déroulantes, SVG). */
  acideTxt: string;
  baseTxt: string;
  chargeAcide: 0 | 1;
  chargeBase: -1 | 0;
  /** Ka affichée (arrondie, comme dans le cours). Les calculs utilisent 10^(-pKa). */
  ka: number;
  pKa: number;
  nomAcide: string;
  nomBase: string;
}

const c = (
  id: CoupleId, nom: string, acide: string, base: string, acideTxt: string, baseTxt: string, chargeAcide: 0 | 1, ka: number, pKa: number, nomAcide: string, nomBase: string,
): Couple => ({ id, nom, acide, base, acideTxt, baseTxt, chargeAcide, chargeBase: chargeAcide === 1 ? 0 : -1, ka, pKa, nomAcide, nomBase });

/** Classés par pKa croissant. */
export const COUPLES: Couple[] = [
  c("chloroethanoique", "monochloréthanoïque / monochloréthanoate", "\\mathrm{CH_2ClCOOH}", "\\mathrm{CH_2ClCOO^-}", "CH₂ClCOOH", "CH₂ClCOO⁻", 0, 1.3e-3, 2.87, "acide monochloréthanoïque", "ion monochloréthanoate"),
  c("methanoique", "méthanoïque / méthanoate", "\\mathrm{HCOOH}", "\\mathrm{HCOO^-}", "HCOOH", "HCOO⁻", 0, 1.8e-4, 3.75, "acide méthanoïque", "ion méthanoate"),
  c("benzoique", "benzoïque / benzoate", "\\mathrm{C_6H_5COOH}", "\\mathrm{C_6H_5COO^-}", "C₆H₅COOH", "C₆H₅COO⁻", 0, 6.3e-5, 4.2, "acide benzoïque", "ion benzoate"),
  c("ethanoique", "éthanoïque / éthanoate", "\\mathrm{CH_3COOH}", "\\mathrm{CH_3COO^-}", "CH₃COOH", "CH₃COO⁻", 0, 1.7e-5, 4.76, "acide éthanoïque", "ion éthanoate"),
  c("ammonium", "ammonium / ammoniac", "\\mathrm{NH_4^+}", "\\mathrm{NH_3}", "NH₄⁺", "NH₃", 1, 5.6e-10, 9.25, "ion ammonium", "ammoniac"),
  c("ethylammonium", "éthylammonium / éthylamine", "\\mathrm{C_2H_5NH_3^+}", "\\mathrm{C_2H_5NH_2}", "C₂H₅NH₃⁺", "C₂H₅NH₂", 1, 2.2e-11, 10.65, "ion éthylammonium", "éthylamine"),
  c("methylammonium", "méthylammonium / méthylamine", "\\mathrm{CH_3NH_3^+}", "\\mathrm{CH_3NH_2}", "CH₃NH₃⁺", "CH₃NH₂", 1, 2.2e-11, 10.66, "ion méthylammonium", "méthylamine"),
];
export const couple = (id: CoupleId): Couple => COUPLES.find((x) => x.id === id) ?? COUPLES[3];
export const ACIDES_FAIBLES = COUPLES.filter((x) => x.chargeAcide === 0);
export const BASES_AMINEES = COUPLES.filter((x) => x.chargeAcide === 1);

/** Acides forts monoprotiques du programme (l'acide sulfurique, diacide, est volontairement exclu des comparaisons). */
export const ACIDES_FORTS = [
  { id: "HCl", nom: "acide chlorhydrique", formule: "\\mathrm{HCl}", ion: "\\mathrm{Cl^-}", ionTxt: "Cl⁻" },
  { id: "HNO3", nom: "acide nitrique", formule: "\\mathrm{HNO_3}", ion: "\\mathrm{NO_3^-}", ionTxt: "NO₃⁻" },
  { id: "HBr", nom: "acide bromhydrique", formule: "\\mathrm{HBr}", ion: "\\mathrm{Br^-}", ionTxt: "Br⁻" },
  { id: "HI", nom: "acide iodhydrique", formule: "\\mathrm{HI}", ion: "\\mathrm{I^-}", ionTxt: "I⁻" },
] as const;

export const BASES_FORTES = [
  { id: "NaOH", nom: "hydroxyde de sodium", formule: "\\mathrm{NaOH}", ion: "\\mathrm{Na^+}", ionTxt: "Na⁺", nOH: 1, chargeIon: 1, cMax: 1 },
  { id: "KOH", nom: "hydroxyde de potassium", formule: "\\mathrm{KOH}", ion: "\\mathrm{K^+}", ionTxt: "K⁺", nOH: 1, chargeIon: 1, cMax: 1 },
  /** Peu soluble : le laboratoire se limite à 1,0·10⁻² mol/L, sous la solubilité à 25 °C (environ 2·10⁻² mol/L). */
  { id: "Ca(OH)2", nom: "hydroxyde de calcium", formule: "\\mathrm{Ca(OH)_2}", ion: "\\mathrm{Ca^{2+}}", ionTxt: "Ca²⁺", nOH: 2, chargeIon: 2, cMax: 1e-2 },
] as const;

export type IndicateurId = "helianthine" | "rouge" | "bbt" | "phenolphtaleine";
export interface Indicateur {
  id: IndicateurId;
  nom: string;
  /** Zone de virage expérimentale (référence du cours). */
  virage: [number, number];
  couleurAcide: string;
  couleurVirage: string;
  couleurBase: string;
  /** Couleurs pédagogiques (non colorimétriques). */
  hexAcide: string;
  hexVirage: string;
  hexBase: string;
  /** pKa du modèle simplifié à deux formes (valeur indicative), distinct de la zone de virage. */
  pKaModele: number;
  limite: string;
}
export const INDICATEURS: Indicateur[] = [
  { id: "helianthine", nom: "hélianthine", virage: [3.1, 4.4], couleurAcide: "rouge", couleurVirage: "orange", couleurBase: "jaune", hexAcide: "#DC2626", hexVirage: "#F97316", hexBase: "#FACC15", pKaModele: 3.5, limite: "Modèle à deux formes HIn/In⁻ : valeur de pKa indicative." },
  { id: "rouge", nom: "rouge de méthyle", virage: [4.4, 6.2], couleurAcide: "rouge", couleurVirage: "orange", couleurBase: "jaune", hexAcide: "#DC2626", hexVirage: "#F97316", hexBase: "#FACC15", pKaModele: 5.0, limite: "Modèle à deux formes HIn/In⁻ : valeur de pKa indicative." },
  { id: "bbt", nom: "bleu de bromothymol", virage: [6.0, 7.6], couleurAcide: "jaune", couleurVirage: "vert", couleurBase: "bleu", hexAcide: "#FACC15", hexVirage: "#16A34A", hexBase: "#2563EB", pKaModele: 7.1, limite: "Modèle à deux formes HIn/In⁻ : valeur de pKa indicative." },
  { id: "phenolphtaleine", nom: "phénolphtaléine", virage: [8.2, 10.0], couleurAcide: "incolore", couleurVirage: "rose pâle", couleurBase: "rose", hexAcide: "#F8FAFC", hexVirage: "#FBCFE8", hexBase: "#EC4899", pKaModele: 9.4, limite: "Comportement réel plus complexe : le modèle à deux formes n'est valable qu'entre environ pH 0 et pH 11 (la couleur disparaît en milieu très basique)." },
];
export const indicateur = (id: IndicateurId): Indicateur => INDICATEURS.find((x) => x.id === id) ?? INDICATEURS[0];
