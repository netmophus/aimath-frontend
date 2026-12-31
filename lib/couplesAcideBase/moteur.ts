/** Moteur scientifique pur (sans interface) : équilibres à 25 °C avec autoprotolyse de l'eau. */
import { KE, type Indicateur } from "./donnees";

export const C_MIN = 1e-7;
export const C_MAX = 1;

export class HorsDomaine extends Error {}

function verifierC(C: number, max = C_MAX): void {
  if (!Number.isFinite(C) || C < C_MIN * (1 - 1e-9) || C > max * (1 + 1e-9)) {
    throw new HorsDomaine(`Concentration hors du domaine du modèle (de ${C_MIN} à ${max} mol/L, solutions diluées).`);
  }
}
function verifierPKa(pKa: number): void {
  if (!Number.isFinite(pKa) || pKa < 0 || pKa > 14) throw new HorsDomaine("pKa hors du domaine du modèle (0 à 14).");
}

/** Racine [H3O+] d'une fonction croissante de h, par dichotomie sur log10(h). */
export function resoudreH(f: (h: number) => number): number {
  let a = -16;
  let b = 2;
  if (f(10 ** a) > 0 || f(10 ** b) < 0) throw new HorsDomaine("Le calcul ne converge pas pour ces données.");
  for (let k = 0; k < 200; k++) {
    const m = (a + b) / 2;
    if (f(10 ** m) > 0) b = m;
    else a = m;
  }
  return 10 ** ((a + b) / 2);
}

export type TypeSolution = "eau" | "acideFort" | "baseForte" | "acideFaible" | "baseFaible" | "selBasique" | "selAcide";

export interface Solution {
  type: TypeSolution;
  /** Concentration apportée. */
  C: number;
  h: number;
  oh: number;
  pH: number;
  /** Forme acide et forme basique du couple du soluté (0 si sans objet). */
  acide: number;
  base: number;
  /** Ion spectateur (concentration) et sa charge (+1, +2 ou −1 ; 0 sans objet). */
  spectateur: number;
  chargeSpectateur: number;
  /** Fraction transformée par réaction avec l'eau (acide ou base faible), 1 pour un électrolyte fort. */
  alpha: number;
  pKa: number | null;
}

const fin = (type: TypeSolution, C: number, h: number, extra: Partial<Solution>): Solution => ({
  type, C, h, oh: KE / h, pH: -Math.log10(h), acide: 0, base: 0, spectateur: 0, chargeSpectateur: 0, alpha: 1, pKa: null, ...extra,
});

export function eauPure(): Solution {
  return fin("eau", 0, Math.sqrt(KE), { alpha: 0 });
}
export function acideFort(C: number): Solution {
  verifierC(C);
  const h = resoudreH((x) => x - KE / x - C);
  return fin("acideFort", C, h, { spectateur: C, chargeSpectateur: -1 });
}
/** Base forte libérant nOH ions hydroxyde par unité dissoute. */
export function baseForte(C: number, nOH: 1 | 2 = 1, cMax = C_MAX): Solution {
  verifierC(C, cMax);
  const h = resoudreH((x) => x + nOH * C - KE / x);
  return fin("baseForte", C, h, { spectateur: C, chargeSpectateur: nOH });
}
export function acideFaible(C: number, pKa: number): Solution {
  verifierC(C);
  verifierPKa(pKa);
  const Ka = 10 ** -pKa;
  const h = resoudreH((x) => x - KE / x - (C * Ka) / (Ka + x));
  const base = (C * Ka) / (Ka + h);
  return fin("acideFaible", C, h, { base, acide: (C * h) / (Ka + h), alpha: base / C, pKa });
}
/** Base faible moléculaire ; pKa est celui du couple BH+/B. */
export function baseFaible(C: number, pKa: number): Solution {
  verifierC(C);
  verifierPKa(pKa);
  const Ka = 10 ** -pKa;
  const h = resoudreH((x) => x + (C * x) / (x + Ka) - KE / x);
  const acide = (C * h) / (h + Ka);
  return fin("baseFaible", C, h, { acide, base: (C * Ka) / (h + Ka), alpha: acide / C, pKa });
}
/** Sel d'une base faible anionique (ex. éthanoate de sodium) ; pKa du couple AH/A-. */
export function selBasique(C: number, pKa: number): Solution {
  const s = baseFaible(C, pKa);
  return { ...s, type: "selBasique", spectateur: C, chargeSpectateur: 1 };
}
/** Sel d'un acide faible cationique (ex. chlorure d'ammonium) ; pKa du couple BH+/B. */
export function selAcide(C: number, pKa: number): Solution {
  const s = acideFaible(C, pKa);
  return { ...s, type: "selAcide", spectateur: C, chargeSpectateur: -1 };
}

/** Écarts relatifs des relations qui doivent être vérifiées (tous proches de 0). */
export function controles(s: Solution): { matiere: number; charge: number; ke: number; ka: number } {
  const rel = (a: number, b: number) => Math.abs(a - b) / Math.max(Math.abs(a), Math.abs(b), 1e-30);
  const faible = s.pKa !== null;
  let positifs = s.h;
  let negatifs = s.oh;
  if (s.type === "acideFort" || s.type === "selAcide") negatifs += s.spectateur;
  if (s.type === "baseForte") positifs += Math.abs(s.chargeSpectateur) * s.spectateur;
  if (s.type === "selBasique") positifs += s.spectateur;
  if (s.type === "acideFaible") negatifs += s.base;
  if (s.type === "baseFaible") positifs += s.acide;
  if (s.type === "selBasique") negatifs += s.base;
  if (s.type === "selAcide") positifs += s.acide;
  return {
    matiere: faible ? rel(s.acide + s.base, s.C) : 0,
    charge: rel(positifs, negatifs),
    ke: rel(s.h * s.oh, KE),
    ka: faible ? rel((s.h * s.base) / s.acide, 10 ** -(s.pKa as number)) : 0,
  };
}

/** Fractions des deux formes d'un couple à pH imposé. */
export function fractions(pH: number, pKa: number): { acide: number; base: number; rapport: number } {
  const rapport = 10 ** (pH - pKa);
  return { rapport, acide: 1 / (1 + rapport), base: rapport / (1 + rapport) };
}

export type Abondance = "majoritaire" | "minoritaire" | "ultra-minoritaire";
/** Convention du cours (non officielle) : rapport à l'espèce dissoute la plus concentrée. */
export function abondance(c: number, cMaximale: number): Abondance {
  const r = cMaximale / c;
  return r < 10 ? "majoritaire" : r <= 1e6 ? "minoritaire" : "ultra-minoritaire";
}

export type ZoneIndicateur = "acide" | "virage" | "basique";
/** Couleur observée d'après la zone de virage expérimentale. */
export function teinte(pH: number, i: Indicateur): { zone: ZoneIndicateur; couleur: string; hex: string } {
  if (pH < i.virage[0]) return { zone: "acide", couleur: i.couleurAcide, hex: i.hexAcide };
  if (pH > i.virage[1]) return { zone: "basique", couleur: i.couleurBase, hex: i.hexBase };
  return { zone: "virage", couleur: i.couleurVirage, hex: i.hexVirage };
}
