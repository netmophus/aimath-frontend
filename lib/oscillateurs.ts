/**
 * Moteur physique du laboratoire des oscillateurs mécaniques de translation.
 * Indépendant de React : fonctions pures, unités SI, aucune valeur NaN ni infinie en sortie pour des paramètres valides.
 *
 * Conventions : axe x orienté ; x = 0 à l'équilibre ; en vertical, x est compté vers le BAS à partir de l'équilibre statique.
 * Notations : x'(t) = v(t), x''(t) = a(t) (jamais de points au-dessus de x).
 */

export const EPS = 1e-9;
/** Longueur minimale d'un ressort comprimé, en proportion de sa longueur à vide (spires jointives). */
export const RATIO_SPIRES = 0.3;
/** Longueur à vide du ressort du banc horizontal (m) et amplitude maximale admissible. */
export const L0_BANC = 0.3;
export const A_MAX_HORIZONTAL = (1 - RATIO_SPIRES) * L0_BANC - 0.01; // 0,20 m
export const G_TERRE = 9.8;

export const BORNES = {
  m: { min: 0.05, max: 2 },
  k: { min: 2, max: 200 },
  l0: { min: 0.1, max: 0.6 },
  g: { min: 1, max: 25 },
  b: { min: 0, max: 20 },
  v0: { min: -3, max: 3 },
} as const;

export const finite = (x: number) => Number.isFinite(x);

// --- Loi de Hooke -------------------------------------------------------------------------------------------------

/** Force algébrique de rappel F_x = −k x (N), x étant la déformation algébrique (allongement si x > 0). */
export const forceRappel = (k: number, x: number) => -k * x;
/** Valeur absolue (intensité) de la force : toujours positive. */
export const intensiteForce = (k: number, x: number) => Math.abs(k * x);
/** Énergie potentielle élastique ½ k x² (J), nulle à la longueur à vide. */
export const energieElastique = (k: number, x: number) => 0.5 * k * x * x;
/** Longueur instantanée ℓ = ℓ0 + x (m). */
export const longueurRessort = (l0: number, x: number) => l0 + x;

/** Déformations admissibles : compression jusqu'aux spires jointives, allongement jusqu'à ℓ0 (limite d'élasticité du modèle). */
export function deformationAdmissible(l0: number) {
  return { min: -(1 - RATIO_SPIRES) * l0, max: l0 };
}
export function bornerDeformation(l0: number, x: number): number {
  const { min, max } = deformationAdmissible(l0);
  return Math.min(max, Math.max(min, x));
}

export interface PointMesure {
  x: number;
  F: number;
}
export interface Regression {
  pente: number;
  ordonneeOrigine: number;
  /** raideur déduite : k = −pente (la force algébrique décroît avec x) */
  k: number;
  r2: number;
}
/** Droite F_x = pente·x + b par moindres carrés ; nécessite au moins deux abscisses distinctes. */
export function regressionHooke(points: PointMesure[]): Regression | null {
  const pts = points.filter((p) => finite(p.x) && finite(p.F));
  if (pts.length < 2) return null;
  const n = pts.length;
  const mx = pts.reduce((s, p) => s + p.x, 0) / n;
  const my = pts.reduce((s, p) => s + p.F, 0) / n;
  const sxx = pts.reduce((s, p) => s + (p.x - mx) ** 2, 0);
  if (sxx < EPS) return null;
  const sxy = pts.reduce((s, p) => s + (p.x - mx) * (p.F - my), 0);
  const syy = pts.reduce((s, p) => s + (p.F - my) ** 2, 0);
  const pente = sxy / sxx;
  const ordonneeOrigine = my - pente * mx;
  const r2 = syy < EPS ? 1 : (sxy * sxy) / (sxx * syy);
  return { pente, ordonneeOrigine, k: -pente, r2 };
}

// --- Oscillateur harmonique libre (horizontal, et vertical autour de l'équilibre) --------------------------------------

export interface Libre {
  m: number;
  k: number;
  x0: number;
  v0: number;
}

export const omega0 = (m: number, k: number) => Math.sqrt(k / m);
export const periodePropre = (m: number, k: number) => 2 * Math.PI * Math.sqrt(m / k);
export const frequencePropre = (m: number, k: number) => 1 / periodePropre(m, k);

export function amplitude(p: Libre): number {
  const w = omega0(p.m, p.k);
  return Math.hypot(p.x0, p.v0 / w);
}
/** Phase initiale φ dans ]−π ; π] (x = A cos(ω0 t + φ)) ; null quand A = 0 : elle n'est alors pas déterminée. */
export function phaseInitiale(p: Libre): number | null {
  if (amplitude(p) < EPS) return null;
  const w = omega0(p.m, p.k);
  const y = -p.v0 / w;
  return Math.atan2(y === 0 ? 0 : y, p.x0);
}
export function elongation(p: Libre, t: number): number {
  const w = omega0(p.m, p.k);
  return p.x0 * Math.cos(w * t) + (p.v0 / w) * Math.sin(w * t) + 0; // + 0 : évite −0
}
export function vitesse(p: Libre, t: number): number {
  const w = omega0(p.m, p.k);
  return -p.x0 * w * Math.sin(w * t) + p.v0 * Math.cos(w * t) + 0;
}
export function acceleration(p: Libre, t: number): number {
  const w = omega0(p.m, p.k);
  return -w * w * elongation(p, t);
}
export const vitesseMaximale = (p: Libre) => amplitude(p) * omega0(p.m, p.k);
export const accelerationMaximale = (p: Libre) => amplitude(p) * omega0(p.m, p.k) ** 2;

export interface Energies {
  ec: number;
  ep: number;
  em: number;
}
export function energies(p: Libre, t: number): Energies {
  const v = vitesse(p, t);
  const x = elongation(p, t);
  const ec = 0.5 * p.m * v * v;
  const ep = 0.5 * p.k * x * x;
  return { ec, ep, em: ec + ep };
}
export const energieMecanique = (p: Libre) => 0.5 * p.k * amplitude(p) ** 2;

/** Positions où Ec = Ep : x = ± A/√2. */
export const positionsEcEgalEp = (p: Libre) => amplitude(p) / Math.SQRT2;

/** Instants (t ≥ 0, t ≤ tmax) de passage par l'équilibre ; liste vide si A = 0 (le solide n'y « passe » pas, il y reste). */
export function passagesEquilibre(p: Libre, tmax: number): number[] {
  const phi = phaseInitiale(p);
  if (phi === null) return [];
  const w = omega0(p.m, p.k);
  const res: number[] = [];
  for (let n = Math.ceil((phi - Math.PI / 2) / Math.PI - 1e-12); ; n++) {
    const t = (Math.PI / 2 + n * Math.PI - phi) / w;
    if (t > tmax + 1e-12) break;
    if (t >= -1e-12) res.push(Math.max(0, t));
  }
  return res;
}
/** Instants des positions extrêmes (x = ±A, v = 0). */
export function instantsExtremes(p: Libre, tmax: number): number[] {
  const phi = phaseInitiale(p);
  if (phi === null) return [];
  const w = omega0(p.m, p.k);
  const res: number[] = [];
  for (let n = Math.ceil(phi / Math.PI - 1e-12); ; n++) {
    const t = (n * Math.PI - phi) / w;
    if (t > tmax + 1e-12) break;
    if (t >= -1e-12) res.push(Math.max(0, t));
  }
  return res;
}


/** Instants (0 ≤ t ≤ tmax) où Ec = Ep, c'est-à-dire |x| = A/√2 : ω0 t + φ = π/4 + n π/2. */
export function instantsEcEgalEp(p: Libre, tmax: number): number[] {
  const phi = phaseInitiale(p);
  if (phi === null) return [];
  const w = omega0(p.m, p.k);
  const res: number[] = [];
  for (let n = Math.ceil((phi - Math.PI / 4) / (Math.PI / 2) - 1e-12); ; n++) {
    const t = (Math.PI / 4 + (n * Math.PI) / 2 - phi) / w;
    if (t > tmax + 1e-12) break;
    if (t >= -1e-12) res.push(Math.max(0, t));
  }
  return res;
}

/** Durée affichée : trois périodes propres (au moins), jamais nulle. */
export const dureeLibre = (m: number, k: number, periodes = 3) => periodes * periodePropre(m, k);

/** Ramène (x0, v0) à une amplitude ≤ aMax en conservant le rapport x0 / (v0/ω0) ; `borne` indique si un ajustement a eu lieu. */
export function bornerAmplitude(p: Libre, aMax: number): { p: Libre; borne: boolean } {
  const A = amplitude(p);
  if (!(A > aMax) || A < EPS) return { p, borne: false };
  const f = aMax / A;
  return { p: { ...p, x0: p.x0 * f, v0: p.v0 * f }, borne: true };
}

export type IdScenarioInitial = "extremite-positive" | "extremite-negative" | "equilibre-vitesse-positive" | "equilibre-vitesse-negative" | "quelconque" | "immobile";
/** Conditions initiales des six scénarios, à partir d'une amplitude A et de ω0. */
export function scenarioInitial(id: IdScenarioInitial, A: number, w: number): { x0: number; v0: number } {
  switch (id) {
    case "extremite-positive":
      return { x0: A, v0: 0 };
    case "extremite-negative":
      return { x0: -A, v0: 0 };
    case "equilibre-vitesse-positive":
      return { x0: 0, v0: A * w };
    case "equilibre-vitesse-negative":
      return { x0: 0, v0: -A * w };
    case "quelconque":
      return { x0: 0.6 * A, v0: 0.5 * A * w };
    default:
      return { x0: 0, v0: 0 };
  }
}

// --- Oscillateur vertical -----------------------------------------------------------------------------------------------

export interface Vertical {
  m: number;
  k: number;
  l0: number;
  g: number;
  /** écart initial par rapport à l'équilibre statique, compté vers le bas (m) */
  x0: number;
  v0: number;
}
export const allongementStatique = (p: { m: number; k: number; g: number }) => (p.m * p.g) / p.k;
export const longueurEquilibre = (p: Vertical) => p.l0 + allongementStatique(p);
export const libreDeVertical = (p: Vertical): Libre => ({ m: p.m, k: p.k, x0: p.x0, v0: p.v0 });

export interface BilanVertical {
  poids: number;
  rappel: number;
  resultante: number;
  longueur: number;
  allongement: number;
}
/** Axe vers le bas : poids +mg, force du ressort −k(ℓ − ℓ0) = −k(Δℓe + x), résultante −k x. */
export function bilanVertical(p: Vertical, x: number): BilanVertical {
  const dle = allongementStatique(p);
  const longueur = p.l0 + dle + x;
  const allongement = longueur - p.l0;
  const poids = p.m * p.g;
  const rappel = -p.k * allongement;
  return { poids, rappel, resultante: poids + rappel, longueur, allongement };
}

/**
 * Amplitude maximale compatible avec le montage : le ressort ne peut pas descendre sous 30 % de sa longueur à vide
 * (spires jointives) ; s'il ne travaille qu'en traction, il ne peut pas non plus devenir plus court que sa longueur à vide.
 */
export function amplitudeMaxVertical(p: { m: number; k: number; l0: number; g: number }, tractionSeule: boolean): { max: number; cause: "spires" | "traction" } {
  const dle = allongementStatique(p);
  const spires = dle + p.l0 * (1 - RATIO_SPIRES);
  if (tractionSeule && dle <= spires) return { max: dle, cause: "traction" };
  return { max: spires, cause: "spires" };
}
export function bornerVertical(p: Vertical, tractionSeule: boolean): { p: Vertical; borne: boolean; cause: "spires" | "traction" } {
  const lim = amplitudeMaxVertical(p, tractionSeule);
  const r = bornerAmplitude(libreDeVertical(p), lim.max * 0.999);
  return { p: { ...p, x0: r.p.x0, v0: r.p.v0 }, borne: r.borne, cause: lim.cause };
}


export interface EnergiesVertical {
  ec: number;
  /** énergie potentielle élastique du ressort seul : ½ k (Δℓe + x)² (référence : ressort à vide) */
  epElastique: number;
  /** énergie potentielle de pesanteur −m g x (référence : équilibre statique, axe vers le bas) */
  epPesanteur: number;
  /** énergie potentielle totale relative à l'équilibre : élastique + pesanteur − ½ k Δℓe² = ½ k x² */
  epTotale: number;
  em: number;
}
export function energiesVertical(p: Vertical, t: number): EnergiesVertical {
  const l = libreDeVertical(p);
  const x = elongation(l, t);
  const v = vitesse(l, t);
  const dle = allongementStatique(p);
  const ec = 0.5 * p.m * v * v;
  const epElastique = 0.5 * p.k * (dle + x) ** 2;
  const epPesanteur = -p.m * p.g * x;
  const epTotale = epElastique + epPesanteur - 0.5 * p.k * dle * dle;
  return { ec, epElastique, epPesanteur, epTotale, em: ec + epTotale };
}

// --- Associations de ressorts --------------------------------------------------------------------------------------------

export type Montage = "serie" | "parallele" | "opposes";
export const MONTAGES: Montage[] = ["serie", "parallele", "opposes"];

export function raideurEquivalente(montage: Montage, k1: number, k2: number): number {
  return montage === "serie" ? (k1 * k2) / (k1 + k2) : k1 + k2;
}
export interface EtatAssociation {
  /** déformations algébriques de chaque ressort (variation de longueur, m) */
  d1: number;
  d2: number;
  /** forces exercées par chaque ressort sur le solide (ou, en série, tension algébrique transmise), selon l'axe x (N) */
  F1: number;
  F2: number;
  resultante: number;
  ep1: number;
  ep2: number;
  epTotale: number;
}
/** x : déplacement du solide par rapport à l'équilibre (tous les ressorts sont à leur longueur à vide en x = 0). */
export function etatAssociation(montage: Montage, k1: number, k2: number, x: number): EtatAssociation {
  const keq = raideurEquivalente(montage, k1, k2);
  let d1 = x;
  let d2 = x;
  let F1 = -k1 * x;
  let F2 = -k2 * x;
  if (montage === "serie") {
    d1 = (keq * x) / k1;
    d2 = (keq * x) / k2;
    F1 = -keq * x;
    F2 = -keq * x;
  } else if (montage === "opposes") {
    d2 = -x;
  }
  const ep1 = 0.5 * k1 * d1 * d1;
  const ep2 = 0.5 * k2 * d2 * d2;
  const resultante = montage === "serie" ? -keq * x : F1 + F2;
  return { d1, d2, F1, F2, resultante, ep1, ep2, epTotale: ep1 + ep2 };
}

// --- Oscillations amorties : m x'' + b x' + k x = 0 -----------------------------------------------------------------------

export interface Amorti {
  m: number;
  k: number;
  b: number;
  x0: number;
  v0: number;
}
export type Regime = "non-amorti" | "pseudo-periodique" | "critique" | "suramorti";

export const lambdaAmortissement = (p: Amorti) => p.b / (2 * p.m);
export const amortissementCritique = (m: number, k: number) => 2 * Math.sqrt(k * m);
/** Écart relatif au régime critique en dessous duquel on parle d'amortissement critique. */
const TOL_CRITIQUE = 1e-9;
export function regime(p: Amorti): Regime {
  if (p.b <= 0) return "non-amorti";
  const w0 = omega0(p.m, p.k);
  const lam = lambdaAmortissement(p);
  const delta = (w0 * w0 - lam * lam) / (w0 * w0);
  if (Math.abs(delta) <= TOL_CRITIQUE) return "critique";
  return delta > 0 ? "pseudo-periodique" : "suramorti";
}
/** Pseudo-pulsation ω = √(ω0² − λ²) (régime pseudo-périodique uniquement, sinon null). */
export function pseudoPulsation(p: Amorti): number | null {
  if (regime(p) !== "pseudo-periodique") return null;
  const w0 = omega0(p.m, p.k);
  const lam = lambdaAmortissement(p);
  return Math.sqrt(w0 * w0 - lam * lam);
}
export const pseudoPeriode = (p: Amorti): number | null => {
  const w = pseudoPulsation(p);
  return w === null ? null : (2 * Math.PI) / w;
};
export function decrementLogarithmique(p: Amorti): number | null {
  const T = pseudoPeriode(p);
  return T === null ? null : lambdaAmortissement(p) * T;
}

/** Fonctions e^{-λt}·C(t) et e^{-λt}·S(t) où S' = C et C' = −Δ S, Δ = ω0² − λ². Continues au passage par le régime critique. */
function fondamentales(p: Amorti, t: number): { eC: number; eS: number; delta: number; lam: number } {
  const w0 = omega0(p.m, p.k);
  const lam = lambdaAmortissement(p);
  const delta = w0 * w0 - lam * lam;
  const amort = Math.exp(-lam * t);
  if (delta > 0) {
    const w = Math.sqrt(delta);
    const u = w * t;
    const sinc = Math.abs(u) < 1e-4 ? 1 - (u * u) / 6 : Math.sin(u) / u;
    return { eC: amort * Math.cos(u), eS: amort * t * sinc, delta, lam };
  }
  const beta = Math.sqrt(-delta);
  const u = beta * t;
  if (u <= 1) {
    const sinhc = Math.abs(u) < 1e-4 ? 1 + (u * u) / 6 : Math.sinh(u) / u;
    return { eC: amort * Math.cosh(u), eS: amort * t * sinhc, delta, lam };
  }
  const ep = Math.exp(u - lam * t);
  const em = Math.exp(-u - lam * t);
  return { eC: (ep + em) / 2, eS: (ep - em) / (2 * beta), delta, lam };
}
export function elongationAmortie(p: Amorti, t: number): number {
  const { eC, eS, lam } = fondamentales(p, t);
  return p.x0 * eC + (p.v0 + lam * p.x0) * eS;
}
export function vitesseAmortie(p: Amorti, t: number): number {
  const { eC, eS, delta, lam } = fondamentales(p, t);
  const K = p.v0 + lam * p.x0;
  return -lam * (p.x0 * eC + K * eS) - delta * p.x0 * eS + K * eC;
}
export function accelerationAmortie(p: Amorti, t: number): number {
  return -(p.b * vitesseAmortie(p, t) + p.k * elongationAmortie(p, t)) / p.m;
}
export function energieAmortie(p: Amorti, t: number): Energies {
  const v = vitesseAmortie(p, t);
  const x = elongationAmortie(p, t);
  const ec = 0.5 * p.m * v * v;
  const ep = 0.5 * p.k * x * x;
  return { ec, ep, em: ec + ep };
}
/** Enveloppe ± A e^{−λt} du régime pseudo-périodique (null dans les autres régimes). */
export function enveloppe(p: Amorti, t: number): number | null {
  const w = pseudoPulsation(p);
  if (w === null) return null;
  const lam = lambdaAmortissement(p);
  const A = Math.hypot(p.x0, (p.v0 + lam * p.x0) / w);
  return A * Math.exp(-lam * t);
}
export function dureeAmortie(p: Amorti): number {
  const T0 = periodePropre(p.m, p.k);
  const lam = lambdaAmortissement(p);
  if (lam <= 0) return 3 * T0;
  const w0 = omega0(p.m, p.k);
  const delta = w0 * w0 - lam * lam;
  const tauLent = delta >= 0 ? 1 / lam : 1 / (lam - Math.sqrt(-delta));
  return Math.min(15 * T0, Math.max(3 * T0, 4 * tauLent));
}

// --- Validation (blocs Markdown et paramètres venant de l'extérieur) ----------------------------------------------------

const dans = (v: number, b: { min: number; max: number }) => finite(v) && v >= b.min && v <= b.max;
export function validerLibre(p: Libre): string | null {
  if (!dans(p.m, BORNES.m)) return `La masse doit être comprise entre ${BORNES.m.min} et ${BORNES.m.max} kg.`;
  if (!dans(p.k, BORNES.k)) return `La raideur doit être comprise entre ${BORNES.k.min} et ${BORNES.k.max} N/m.`;
  if (!finite(p.x0) || Math.abs(p.x0) > A_MAX_HORIZONTAL) return `La position initiale doit être comprise entre −${A_MAX_HORIZONTAL.toFixed(2)} et ${A_MAX_HORIZONTAL.toFixed(2)} m.`;
  if (!dans(p.v0, BORNES.v0)) return `La vitesse initiale doit être comprise entre ${BORNES.v0.min} et ${BORNES.v0.max} m/s.`;
  if (amplitude(p) > A_MAX_HORIZONTAL + 1e-12) return `L'amplitude (${amplitude(p).toFixed(3)} m) dépasse ${A_MAX_HORIZONTAL.toFixed(2)} m : le ressort du banc serait comprimé jusqu'aux spires jointives.`;
  return null;
}
export function validerVertical(p: Vertical, tractionSeule = false): string | null {
  if (!dans(p.m, BORNES.m)) return `La masse doit être comprise entre ${BORNES.m.min} et ${BORNES.m.max} kg.`;
  if (!dans(p.k, BORNES.k)) return `La raideur doit être comprise entre ${BORNES.k.min} et ${BORNES.k.max} N/m.`;
  if (!dans(p.l0, BORNES.l0)) return `La longueur à vide doit être comprise entre ${BORNES.l0.min} et ${BORNES.l0.max} m (une longueur ne peut pas être négative).`;
  if (!dans(p.g, BORNES.g)) return `L'intensité de la pesanteur doit être comprise entre ${BORNES.g.min} et ${BORNES.g.max} N/kg.`;
  if (!finite(p.x0) || !dans(p.v0, BORNES.v0)) return "Conditions initiales invalides.";
  const lim = amplitudeMaxVertical(p, tractionSeule);
  if (amplitude(libreDeVertical(p)) > lim.max + 1e-12) {
    return lim.cause === "traction"
      ? `Le ressort ne travaille qu'en traction : l'amplitude ne peut pas dépasser l'allongement statique (${lim.max.toFixed(3)} m).`
      : `L'amplitude dépasse ${lim.max.toFixed(3)} m : le ressort serait comprimé jusqu'aux spires jointives.`;
  }
  return null;
}
export function validerAmorti(p: Amorti): string | null {
  if (!dans(p.m, BORNES.m)) return `La masse doit être comprise entre ${BORNES.m.min} et ${BORNES.m.max} kg.`;
  if (!dans(p.k, BORNES.k)) return `La raideur doit être comprise entre ${BORNES.k.min} et ${BORNES.k.max} N/m.`;
  if (!dans(p.b, BORNES.b)) return `Le coefficient d'amortissement doit être compris entre ${BORNES.b.min} et ${BORNES.b.max} kg/s.`;
  if (!finite(p.x0) || Math.abs(p.x0) > A_MAX_HORIZONTAL) return `La position initiale doit être comprise entre −${A_MAX_HORIZONTAL.toFixed(2)} et ${A_MAX_HORIZONTAL.toFixed(2)} m.`;
  if (!dans(p.v0, BORNES.v0)) return `La vitesse initiale doit être comprise entre ${BORNES.v0.min} et ${BORNES.v0.max} m/s.`;
  return null;
}
export function validerAssociation(k1: number, k2: number, m: number): string | null {
  if (!dans(k1, BORNES.k) || !dans(k2, BORNES.k)) return `Les raideurs doivent être comprises entre ${BORNES.k.min} et ${BORNES.k.max} N/m.`;
  if (!dans(m, BORNES.m)) return `La masse doit être comprise entre ${BORNES.m.min} et ${BORNES.m.max} kg.`;
  return null;
}
export function validerHooke(k: number, l0: number, x: number): string | null {
  if (!dans(k, BORNES.k)) return `La raideur doit être comprise entre ${BORNES.k.min} et ${BORNES.k.max} N/m.`;
  if (!dans(l0, BORNES.l0)) return `La longueur à vide doit être comprise entre ${BORNES.l0.min} et ${BORNES.l0.max} m.`;
  const b = deformationAdmissible(l0);
  if (!finite(x) || x < b.min - 1e-12 || x > b.max + 1e-12) return `La déformation doit être comprise entre ${b.min.toFixed(3)} et ${b.max.toFixed(3)} m pour ce ressort.`;
  return null;
}
