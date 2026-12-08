/**
 * Compléments du laboratoire de cinématique (Terminale C) : mouvement à équations horaires polynomiales, rencontre de deux
 * mobiles (départ retardé), freinage, déplacements successifs, analyse vectorielle de Frenet, mouvement circulaire à
 * accélération angulaire constante, enregistrements paramétrables. Fonctions pures, sans eval, testées dans
 * lib/__tests__/cinematiqueTc.test.ts. Complète lib/cinematique.ts sans le modifier.
 */
import { difference, norme, polaire, produit, somme, type Vec, type ParamsMRUV, positionMRUV, vitesseMRUV, instantArret, mouvementMCU, mouvementMRU, mouvementMRUV, type MouvementPlan } from "@/lib/cinematique";

// ------------------------------------------------------------------ 1. Équations horaires polynomiales -------------

export interface CoefPoly {
  Ax: number;
  Bx: number;
  Cx: number;
  Ay: number;
  By: number;
  Cy: number;
}

export interface EtatPoly {
  position: Vec;
  vitesse: Vec;
  acceleration: Vec;
  v: number;
  a: number;
  /** dv/dt = v⃗·a⃗ / v ; null si la vitesse est nulle (direction indéfinie). */
  dvdt: number | null;
}

export function etatPoly(c: CoefPoly, t: number): EtatPoly {
  const position = { x: c.Ax * t * t + c.Bx * t + c.Cx, y: c.Ay * t * t + c.By * t + c.Cy };
  const vitesse = { x: 2 * c.Ax * t + c.Bx, y: 2 * c.Ay * t + c.By };
  const acceleration = { x: 2 * c.Ax, y: 2 * c.Ay };
  const v = norme(vitesse);
  const dvdt = v < 1e-12 ? null : (vitesse.x * acceleration.x + vitesse.y * acceleration.y) / v;
  return { position, vitesse, acceleration, v, a: norme(acceleration), dvdt };
}

export type NatureTrajectoire = "point" | "droite" | "parabole";

/** Immobile ; rectiligne (v0 et a colinéaires, éventuellement avec changement de sens) ; sinon arc de parabole. */
export function natureTrajectoire(c: CoefPoly): NatureTrajectoire {
  const a = { x: 2 * c.Ax, y: 2 * c.Ay };
  const v0 = { x: c.Bx, y: c.By };
  if (norme(a) < 1e-12) return norme(v0) < 1e-12 ? "point" : "droite";
  return Math.abs(a.x * v0.y - a.y * v0.x) < 1e-9 ? "droite" : "parabole";
}

/** Si x(t) est affine (Ax = 0, Bx ≠ 0) : trajectoire y = α x² + β x + γ (éliminer t). Sinon null. */
export function equationTrajectoire(c: CoefPoly): { alpha: number; beta: number; gamma: number } | null {
  if (c.Ax !== 0 || c.Bx === 0) return null;
  // t = (x − Cx)/Bx ; y = Ay t² + By t + Cy
  const k = 1 / c.Bx;
  return { alpha: c.Ay * k * k, beta: c.By * k - 2 * c.Ay * k * k * c.Cx, gamma: c.Ay * k * k * c.Cx * c.Cx - c.By * k * c.Cx + c.Cy };
}

export const EXEMPLES_POLY: Array<{ id: string; libelle: string; coef: CoefPoly; duree: number }> = [
  { id: "mru", libelle: "MRU", coef: { Ax: 0, Bx: 2, Cx: 0, Ay: 0, By: 1, Cy: 0 }, duree: 6 },
  { id: "mruv", libelle: "MRUV", coef: { Ax: 1, Bx: 0, Cx: 0, Ay: 0, By: 0, Cy: 0 }, duree: 5 },
  { id: "parabole", libelle: "Parabolique (x = 3t, y = t²)", coef: { Ax: 0, Bx: 3, Cx: 0, Ay: 1, By: 0, Cy: 0 }, duree: 4 },
  { id: "sens", libelle: "Changement de sens", coef: { Ax: 1, Bx: -6, Cx: 0, Ay: 0, By: 0, Cy: 0 }, duree: 6 },
];

// ------------------------------------------------------------------ 2. Rencontre de deux mobiles --------------------

export interface ParamsRencontre {
  xA0: number;
  vA: number;
  xB0: number;
  vB: number;
  /** Retard de départ de B (s) ≥ 0 : B reste en xB0 jusqu'à cet instant, puis part avec la vitesse vB. */
  retard: number;
}

export const positionA = (p: ParamsRencontre, t: number): number => p.xA0 + p.vA * t;
export const positionB = (p: ParamsRencontre, t: number): number => (t <= p.retard ? p.xB0 : p.xB0 + p.vB * (t - p.retard));

export type ResultatRencontre =
  | { type: "rencontre"; t: number; x: number }
  | { type: "aucune"; raison: "vitesses-egales" | "hors-intervalle" | "passe" }
  | { type: "confondus"; t0: number; t1: number };

/**
 * Première rencontre sur [0, duree]. B est immobile avant son départ (équation par morceaux) ; deux mobiles confondus
 * pendant tout l'intervalle sont signalés (« confondus »). Aucune division par zéro.
 */
export function rencontre(p: ParamsRencontre, duree: number): ResultatRencontre {
  const eps = 1e-9;
  const r = Math.max(0, p.retard);
  // Phase 1 : [0, min(r, duree)] — B immobile en xB0.
  const fin1 = Math.min(r, duree);
  if (r > 0) {
    if (p.vA === 0) {
      if (Math.abs(p.xA0 - p.xB0) < eps) return { type: "confondus", t0: 0, t1: fin1 };
    } else {
      const t = (p.xB0 - p.xA0) / p.vA;
      if (t >= -eps && t <= fin1 + eps) return { type: "rencontre", t: Math.max(0, t), x: p.xB0 };
    }
  }
  // Phase 2 : [r, duree] — (vA − vB) t = xB0 − vB r − xA0.
  if (r > duree) return { type: "aucune", raison: "hors-intervalle" };
  const dv = p.vA - p.vB;
  const second = p.xB0 - p.vB * r - p.xA0;
  if (Math.abs(dv) < eps) {
    if (Math.abs(second) < eps) return { type: "confondus", t0: r, t1: duree };
    return { type: "aucune", raison: "vitesses-egales" };
  }
  const t = second / dv;
  if (t < r - eps) return { type: "aucune", raison: "passe" };
  if (t > duree + eps) return { type: "aucune", raison: "hors-intervalle" };
  const tt = Math.max(r, t);
  return { type: "rencontre", t: tt, x: positionA(p, tt) };
}

// ------------------------------------------------------------------ 3. MRUV : freinage et déplacements successifs ----

/** Freinage : le modèle s'arrête quand la vitesse s'annule (pas de marche arrière) si v0 et a sont de signes contraires. */
export function instantArretFreinage(p: ParamsMRUV): number | null {
  const ta = instantArret(p);
  return ta !== null && p.v0 !== 0 && p.v0 * p.a < 0 ? ta : null;
}
export function positionFreinage(p: ParamsMRUV, t: number): number {
  const ta = instantArretFreinage(p);
  return positionMRUV(p, ta !== null && t > ta ? ta : t);
}
export function vitesseFreinage(p: ParamsMRUV, t: number): number {
  const ta = instantArretFreinage(p);
  return ta !== null && t >= ta ? 0 : vitesseMRUV(p, t);
}

export interface LigneSuccessive {
  n: number;
  xDebut: number;
  xFin: number;
  deplacement: number;
  distance: number;
}

/** Déplacements successifs Δxₙ = v0 τ + ½ a (2n−1) τ² (n ≥ 1) et distances correspondantes (modèle : accélération constante). */
export function tableauSuccessifs(p: ParamsMRUV, tau: number, n: number): LigneSuccessive[] {
  const lignes: LigneSuccessive[] = [];
  for (let k = 1; k <= n; k++) {
    const t0 = (k - 1) * tau;
    const t1 = k * tau;
    const xDebut = positionMRUV(p, t0);
    const xFin = positionMRUV(p, t1);
    const deplacement = p.v0 * tau + 0.5 * p.a * (2 * k - 1) * tau * tau;
    const ta = instantArret(p);
    const distance = ta !== null && ta > t0 && ta < t1 ? Math.abs(positionMRUV(p, ta) - xDebut) + Math.abs(xFin - positionMRUV(p, ta)) : Math.abs(deplacement);
    lignes.push({ n: k, xDebut, xFin, deplacement, distance });
  }
  return lignes;
}

/** Raison de la progression arithmétique des déplacements algébriques : a τ². */
export const raisonProgression = (p: ParamsMRUV, tau: number): number => p.a * tau * tau;

/** Le mobile change-t-il de sens strictement entre 0 et n τ ? (alors les distances ne forment plus une progression arithmétique.) */
export function changeDeSens(p: ParamsMRUV, tau: number, n: number): boolean {
  const ta = instantArret(p);
  return ta !== null && ta < n * tau - 1e-12 && p.v0 !== 0;
}

// ------------------------------------------------------------------ 4. Frenet : analyse vectorielle ------------------

export type AnalyseFrenet =
  | { cas: "vitesse-nulle" }
  | { cas: "rectiligne"; v: number; T: Vec; aT: number; aN: 0; a: number }
  | { cas: "courbe"; v: number; T: Vec; N: Vec; aT: number; aN: number; a: number; R: number };

export function analyseFrenet(v: Vec, a: Vec): AnalyseFrenet {
  const nv = norme(v);
  if (nv < 1e-12) return { cas: "vitesse-nulle" };
  const T = produit(1 / nv, v);
  const aT = (v.x * a.x + v.y * a.y) / nv;
  const na = norme(a);
  const aN = Math.sqrt(Math.max(0, na * na - aT * aT));
  if (aN < 1e-9 * Math.max(1, na)) return { cas: "rectiligne", v: nv, T, aT, aN: 0, a: na };
  const N = produit(1 / aN, difference(a, produit(aT, T)));
  return { cas: "courbe", v: nv, T, N, aT, aN, a: na, R: (nv * nv) / aN };
}

/** Durée pendant laquelle le modèle v = v0 + aT t reste strictement positif (Infinity si aT ≥ 0). */
export const dureeVitessePositive = (v0: number, aT: number): number => (aT < 0 ? v0 / -aT : Infinity);

// ------------------------------------------------------------------ 5. Cercle : accélération angulaire constante -----

export interface ParamsCercleAlpha {
  R: number;
  omega0: number;
  alpha: number;
  theta0: number;
}

export function etatCercleAlpha(p: ParamsCercleAlpha, t: number) {
  const omega = p.omega0 + p.alpha * t;
  const theta = p.theta0 + p.omega0 * t + 0.5 * p.alpha * t * t;
  const er = { x: Math.cos(theta), y: Math.sin(theta) };
  const et = { x: -Math.sin(theta), y: Math.cos(theta) };
  const vitesse = produit(p.R * omega, et);
  const acceleration = somme(produit(-p.R * omega * omega, er), produit(p.R * p.alpha, et));
  return { theta, omega, position: produit(p.R, er), er, et, vitesse, acceleration, aN: p.R * omega * omega, aT: p.R * p.alpha };
}

/** Liens entre ω (rad/s, algébrique), fréquence f (Hz) et nombre de tours par minute. Période absente si ω = 0. */
export const omegaDepuisFrequence = (f: number, sens: 1 | -1): number => sens * 2 * Math.PI * f;
export const frequenceDepuisOmega = (omega: number): number => Math.abs(omega) / (2 * Math.PI);
export const toursParMinute = (omega: number): number => 60 * frequenceDepuisOmega(omega);
export const omegaDepuisToursParMinute = (tpm: number, sens: 1 | -1): number => omegaDepuisFrequence(tpm / 60, sens);

// ------------------------------------------------------------------ 6. Enregistrements paramétrables ----------------

export type TypeEnreg = "mru" | "accelere" | "retarde" | "mcu";
export interface ParamsEnreg {
  type: TypeEnreg;
  /** Vitesse initiale (MRU : vitesse ; MRUV : v0) en m/s ; rectiligne le long de l'axe x. */
  v0: number;
  a: number;
  /** MCU */
  R: number;
  omega: number;
  theta0: number;
}

/** Mouvement exact utilisé pour générer l'enregistrement : rectiligne selon x (MRU/MRUV) ou circulaire (MCU). */
export function mouvementEnreg(p: ParamsEnreg): MouvementPlan {
  if (p.type === "mru") return mouvementMRU({ x: 0, y: 0 }, { x: p.v0, y: 0 });
  if (p.type === "mcu") return mouvementMCU({ R: p.R, omega: p.omega, theta0: p.theta0 });
  return mouvementMRUV({ x: 0, y: 0 }, { x: p.v0, y: 0 }, { x: p.a, y: 0 });
}

/** Exemples de la consigne : rectiligne τ = 0,5 s (x = 2t + 2t²) et circulaire R = 2 m, τ = 0,25 s (angles −90° … 90°). */
export const EXEMPLES_ENREG = {
  rectiligne: { params: { type: "accelere", v0: 2, a: 4, R: 2, omega: Math.PI, theta0: 0 } as ParamsEnreg, tau: 0.5, n: 5, i: 2, t0: 0 },
  circulaire: { params: { type: "mcu", v0: 0, a: 0, R: 2, omega: Math.PI, theta0: -Math.PI / 2 } as ParamsEnreg, tau: 0.25, n: 5, i: 2, t0: 0 },
};

/** Générateur déterministe (graine entière) pour le mode entraînement. */
export function aleatoire(graine: number): () => number {
  let s = graine >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export interface DefiEnreg {
  params: ParamsEnreg;
  tau: number;
  n: number;
  i: number;
  vraiType: TypeEnreg;
}

export function genererDefi(graine: number): DefiEnreg {
  const r = aleatoire(graine);
  const types: TypeEnreg[] = ["mru", "accelere", "retarde", "mcu"];
  const type = types[Math.floor(r() * 4)];
  const tau = [0.25, 0.5, 1][Math.floor(r() * 3)];
  const entier = (a: number, b: number) => a + Math.floor(r() * (b - a + 1));
  let params: ParamsEnreg;
  if (type === "mru") params = { type, v0: entier(2, 8), a: 0, R: 0, omega: 0, theta0: 0 };
  else if (type === "accelere") params = { type, v0: entier(0, 3), a: entier(1, 4), R: 0, omega: 0, theta0: 0 };
  else if (type === "retarde") {
    const a = -entier(1, 4);
    // v0 assez grand pour que le mobile ne s'arrête pas pendant les 7 positions (6 intervalles) : pas de changement de sens.
    params = { type, v0: Math.ceil(-a * 6 * tau) + entier(2, 5), a, R: 0, omega: 0, theta0: 0 };
  }
  else params = { type, v0: 0, a: 0, R: entier(1, 4), omega: Math.PI / (tau * 4) * entier(1, 2), theta0: 0 };
  return { params, tau, n: 7, i: 3, vraiType: type };
}

export { polaire };
