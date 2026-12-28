/**
 * Moteur scientifique commun du laboratoire « Solutions aqueuses ». Fonctions pures : aucune ne renvoie NaN ou Infinity,
 * elles lèvent une ErreurLabo (message en français) pour une donnée hors du domaine scolaire.
 * Hypothèses : solutions diluées, dissolution complète sans réaction secondaire significative, Ke = valeur du programme.
 */
import {
  COMPOSES, EAU, HCL, IONS, KE, MASSES_ATOMIQUES, PKE, TEMPERATURES, TOLERANCE_REL,
  type Atome, type Composition, type ComposeId, type IonId, type Temperature,
} from "./donnees";

export class ErreurLabo extends Error {}

const fini = (x: number, nom: string) => {
  if (typeof x !== "number" || !Number.isFinite(x)) throw new ErreurLabo(`${nom} : valeur numérique attendue.`);
  return x;
};
export const positifStrict = (x: number, nom: string) => {
  fini(x, nom);
  if (x <= 0) throw new ErreurLabo(`${nom} doit être strictement positive.`);
  return x;
};

// --- Masses, quantités, concentrations -------------------------------------------------------------------------------

export function masseMolaireComposition(a: Composition): number {
  let M = 0;
  for (const [atome, n] of Object.entries(a) as Array<[Atome, number]>) M += (MASSES_ATOMIQUES[atome] ?? 0) * n;
  return M;
}
export const masseMolaire = (id: ComposeId): number => masseMolaireComposition(COMPOSES[id].atomes);
export const MASSE_MOLAIRE_SACCHAROSE = 342.0; // 12×12,0 + 22×1,0 + 11×16,0

export const quantite = (m: number, M: number) => positifOuNul(m, "La masse") / positifStrict(M, "La masse molaire");
export const concentration = (n: number, V: number) => positifOuNul(n, "La quantité de matière") / positifStrict(V, "Le volume");
export const concentrationMassique = (m: number, V: number) => positifOuNul(m, "La masse") / positifStrict(V, "Le volume");
export const litresDepuisMilli = (mL: number) => positifStrict(mL, "Le volume") / 1000;
export const molDepuisMilli = (mmol: number) => positifOuNul(mmol, "La quantité") / 1000;
function positifOuNul(x: number, nom: string) {
  fini(x, nom);
  if (x < 0) throw new ErreurLabo(`${nom} ne peut pas être négative.`);
  return x;
}

export interface Concentration { ion: IonId; valeur: number; nu: number }
/** Concentrations effectives des ions pour une concentration initiale C (dissolution complète). */
export function concentrationsEffectives(id: ComposeId, C: number): Concentration[] {
  const c = COMPOSES[id];
  positifOuNul(C, "La concentration initiale");
  return [
    { ion: c.cation.ion, nu: c.cation.nu, valeur: c.cation.nu * C },
    { ion: c.anion.ion, nu: c.anion.nu, valeur: c.anion.nu * C },
  ];
}

// --- Équations et conservation ---------------------------------------------------------------------------------------

export interface Terme { coef: number; atomes: Composition; charge: number; tex: string }
export interface EquationBilan { gauche: Terme[]; droite: Terme[] }

const termeIon = (ion: IonId, coef: number): Terme => ({ coef, atomes: IONS[ion].atomes, charge: IONS[ion].z, tex: `${coef > 1 ? coef : ""}${IONS[ion].tex}_{(\\mathrm{aq})}` });

export function equationDissolution(id: ComposeId): EquationBilan {
  const c = COMPOSES[id];
  return {
    gauche: [{ coef: 1, atomes: c.atomes, charge: 0, tex: `${c.tex}_{(\\mathrm{s})}` }],
    droite: [termeIon(c.cation.ion, c.cation.nu), termeIon(c.anion.ion, c.anion.nu)],
  };
}
export function equationIonisationHCl(): EquationBilan {
  return {
    gauche: [
      { coef: 1, atomes: HCL.atomes, charge: 0, tex: "\\mathrm{HCl}_{(\\mathrm{g})}" },
      { coef: 1, atomes: EAU.atomes, charge: 0, tex: "\\mathrm{H_2O}_{(\\ell)}" },
    ],
    droite: [termeIon("H3O", 1), termeIon("Cl", 1)],
  };
}
export function equationAutoprotolyse(): EquationBilan {
  return {
    gauche: [{ coef: 2, atomes: EAU.atomes, charge: 0, tex: "2\\,\\mathrm{H_2O}_{(\\ell)}" }],
    droite: [termeIon("H3O", 1), termeIon("OH", 1)],
  };
}
export const texEquation = (e: EquationBilan, fleche: "->" | "<=>" = "->") =>
  `${e.gauche.map((t) => t.tex).join(" + ")} ${fleche === "->" ? "\\longrightarrow" : "\\rightleftharpoons"} ${e.droite.map((t) => t.tex).join(" + ")}`;

function totalAtomes(termes: Terme[]): Record<string, number> {
  const s: Record<string, number> = {};
  for (const t of termes) for (const [a, n] of Object.entries(t.atomes)) s[a] = (s[a] ?? 0) + (n as number) * t.coef;
  return s;
}
export interface Bilan {
  atomesGauche: Record<string, number>; atomesDroite: Record<string, number>;
  chargeGauche: number; chargeDroite: number;
  elementsOk: boolean; chargeOk: boolean; ok: boolean;
}
export function bilan(e: EquationBilan): Bilan {
  const g = totalAtomes(e.gauche), d = totalAtomes(e.droite);
  const cles = new Set([...Object.keys(g), ...Object.keys(d)]);
  const elementsOk = [...cles].every((a) => (g[a] ?? 0) === (d[a] ?? 0));
  const cg = e.gauche.reduce((s, t) => s + t.charge * t.coef, 0), cd = e.droite.reduce((s, t) => s + t.charge * t.coef, 0);
  return { atomesGauche: g, atomesDroite: d, chargeGauche: cg, chargeDroite: cd, elementsOk, chargeOk: cg === cd, ok: elementsOk && cg === cd };
}

// --- Électroneutralité ------------------------------------------------------------------------------------------------

export type Solution = Partial<Record<IonId, number>>;
export interface BilanCharges { positives: number; negatives: number; ecart: number; equilibre: boolean }
/** Σ z_i [A_i] = 0 : charges positives et négatives en mol·L⁻¹ de charges. */
export function bilanCharges(s: Solution, tolRel = 1e-6): BilanCharges {
  let p = 0, n = 0;
  for (const [ion, c] of Object.entries(s) as Array<[IonId, number]>) {
    positifOuNul(c, `[${IONS[ion].texte}]`);
    const z = IONS[ion].z;
    if (z > 0) p += z * c; else n += -z * c;
  }
  const ecart = p - n;
  const ref = Math.max(p, n);
  return { positives: p, negatives: n, ecart, equilibre: ref === 0 ? true : Math.abs(ecart) <= tolRel * ref };
}
/** Concentration d'un ion inconnu (z donné) qui complète l'électroneutralité ; null si aucune valeur positive ne convient. */
export function concentrationComplement(s: Solution, ion: IonId): number | null {
  const sans = { ...s }; delete sans[ion];
  const b = bilanCharges(sans);
  const z = IONS[ion].z;
  const besoin = z > 0 ? b.negatives - b.positives : b.positives - b.negatives;
  return besoin >= 0 ? besoin / Math.abs(z) : null;
}

// --- Ke, pKe, pH -------------------------------------------------------------------------------------------------------

export const estTemperature = (T: unknown): T is Temperature => typeof T === "number" && (TEMPERATURES as readonly number[]).includes(T);
export function verifierT(T: number): Temperature {
  if (!estTemperature(T)) throw new ErreurLabo(`Température non prise en charge : ${String(T)} °C (valeurs du programme : 0, 25 et 60 °C).`);
  return T;
}
export const Ke = (T: number) => KE[verifierT(T)];
export const pKe = (T: number) => PKE[verifierT(T)];
export const pHNeutre = (T: number) => pKe(T) / 2;
export const concentrationEauPure = (T: number) => Math.sqrt(Ke(T));

export const pH = (h: number) => -Math.log10(positifStrict(h, "[H₃O⁺]"));
export const h3oDepuisPH = (valeur: number) => 10 ** -fini(valeur, "Le pH");
export const ohDepuisPH = (valeur: number, T: number) => 10 ** (fini(valeur, "Le pH") - pKe(T));
export const phDepuisOH = (oh: number, T: number) => pKe(T) + Math.log10(positifStrict(oh, "[OH⁻]"));
export const ohDepuisH3O = (h: number, T: number) => Ke(T) / positifStrict(h, "[H₃O⁺]");
export const h3oDepuisOH = (oh: number, T: number) => Ke(T) / positifStrict(oh, "[OH⁻]");

export type Nature = "acide" | "neutre" | "basique";
export function nature(valeurPH: number, T: number): Nature {
  const ecart = fini(valeurPH, "Le pH") - pHNeutre(T);
  if (Math.abs(ecart) < 1e-9) return "neutre";
  return ecart < 0 ? "acide" : "basique";
}
export function natureConcentrations(h: number, oh: number): Nature {
  positifStrict(h, "[H₃O⁺]"); positifStrict(oh, "[OH⁻]");
  if (Math.abs(h - oh) <= TOLERANCE_REL * Math.max(h, oh)) return "neutre";
  return h > oh ? "acide" : "basique";
}
/** [H₃O⁺]_A / [H₃O⁺]_B = 10^(pH_B − pH_A). */
export const rapportH3O = (pHA: number, pHB: number) => 10 ** (fini(pHB, "pH B") - fini(pHA, "pH A"));
/** Test du produit ionique : [H₃O⁺][OH⁻] = Ke (à la tolérance relative près). */
export const produitIonique = (h: number, oh: number) => positifStrict(h, "[H₃O⁺]") * positifStrict(oh, "[OH⁻]");
export const verifieKe = (h: number, oh: number, T: number, tol = 1e-6) => Math.abs(produitIonique(h, oh) - Ke(T)) <= tol * Ke(T);

export interface EtatPH { pH: number; h3o: number; oh: number; T: Temperature; nature: Nature; neutre: number }
export function etatDepuisPH(valeurPH: number, T: number): EtatPH {
  const t = verifierT(T);
  return { pH: valeurPH, h3o: h3oDepuisPH(valeurPH), oh: ohDepuisPH(valeurPH, t), T: t, nature: nature(valeurPH, t), neutre: pHNeutre(t) };
}
export const etatDepuisH3O = (h: number, T: number) => etatDepuisPH(pH(h), T);
export const etatDepuisOH = (oh: number, T: number) => etatDepuisPH(phDepuisOH(oh, T), T);

// --- Incertitudes ------------------------------------------------------------------------------------------------------

export interface BornesH3O { nominal: number; min: number; max: number; relMin: number; relMax: number; approx: number }
/** [H₃O⁺]min = 10^−(pH0+ΔpH), [H₃O⁺]max = 10^−(pH0−ΔpH). Variations relatives : 10^∓ΔpH − 1 ; estimation ≈ ln(10)·ΔpH. */
export function bornesH3O(pH0: number, dpH: number): BornesH3O {
  fini(pH0, "Le pH"); positifOuNul(dpH, "L'incertitude");
  return {
    nominal: 10 ** -pH0, min: 10 ** -(pH0 + dpH), max: 10 ** -(pH0 - dpH),
    relMin: 10 ** -dpH - 1, relMax: 10 ** dpH - 1, approx: Math.LN10 * dpH,
  };
}
/** Classification certaine sur tout l'intervalle [pH0 − ΔpH ; pH0 + ΔpH] ? Sinon renvoie "incertaine". */
export function natureAvecIncertitude(pH0: number, dpH: number, T: number): Nature | "incertaine" {
  const n = pHNeutre(T);
  if (pH0 + dpH < n) return "acide";
  if (pH0 - dpH > n) return "basique";
  return "incertaine";
}

// --- Mise en forme -------------------------------------------------------------------------------------------------------

/** Nombre à la française (virgule), `d` décimales, sans zéros inutiles. */
export const fr = (x: number, d = 2) => (Number.isFinite(x) ? String(Number(x.toFixed(d))).replace(".", ",") : "—");
/** Notation scientifique « 4,2×10⁻³ » (texte). */
export function sci(x: number, chiffres = 2): string {
  if (!Number.isFinite(x)) return "—";
  if (x === 0) return "0";
  const [m, e] = x.toExponential(Math.max(0, chiffres - 1)).split("e");
  const exp = Number(e);
  const sup = String(exp).replace("-", "⁻").replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)]);
  return exp === 0 ? m.replace(".", ",") : `${m.replace(".", ",")}×10${sup}`;
}
/** Notation scientifique pour KaTeX. */
export function texSci(x: number, chiffres = 2): string {
  if (!Number.isFinite(x)) return "—";
  if (x === 0) return "0";
  const [m, e] = x.toExponential(Math.max(0, chiffres - 1)).split("e");
  const exp = Number(e);
  const mant = m.replace(".", "{,}");
  return exp === 0 ? mant : `${mant}\\times10^{${exp}}`;
}
