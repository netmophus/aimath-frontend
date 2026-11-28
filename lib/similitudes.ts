/**
 * Moteur mathématique du laboratoire des similitudes planes directes (Terminale C et D). Module pur, sans React :
 * il s'appuie sur lib/complexes.ts (affixes, argument, tolérances) et ne duplique aucun calcul.
 *
 * Une similitude plane directe s'écrit z' = a z + b avec a ≠ 0 :
 *   rapport k = |a| ; angle θ = arg a (modulo 2π) ; si a ≠ 1, centre ω = b / (1 − a) (unique point invariant).
 * Paramétrage « géométrique » : z' = ω + k e^{iθ}(z − ω), soit a = k e^{iθ} et b = (1 − a) ω.
 *
 * Politique numérique : égalités à la tolérance relative TOL (1e-9) de lib/complexes.ts, jamais sur une valeur arrondie.
 */

import { TOL, add, confondus, cx, depuisPolaire, div, estFini, expI, modC, mul, normaliserAngle, sub, argument, type Cx } from "@/lib/complexes";

export interface Similitude {
  a: Cx;
  b: Cx;
}

/** Paramètres géométriques : centre Ω, rapport k > 0, angle θ en radians (non réduit : l'élève peut saisir 400° ou −30°). */
export interface ParamsSimilitude {
  centre: Cx;
  k: number;
  theta: number;
}

export type NatureSimilitude = "identite" | "translation" | "rotation" | "homothetie" | "similitude";

export interface AnalyseSimilitude {
  nature: NatureSimilitude;
  /** k = |a| */
  rapport: number;
  /** Argument principal de a, dans ]−π, π]. */
  angle: number;
  /** Centre ω = b/(1 − a) ; null pour l'identité (tout point est invariant) et la translation (aucun point invariant). */
  centre: Cx | null;
  /** Vecteur de la translation (affixe b) ; null sinon. */
  vecteur: Cx | null;
  /** Homothétie de rapport −1 : symétrie centrale (rotation d'angle π). */
  symetrieCentrale: boolean;
  /** Rapport algébrique de l'homothétie (a réel), sinon null. */
  rapportAlgebrique: number | null;
}

export const COEF_SIM_MAX = 1e6;

const proche = (x: number, y: number) => Math.abs(x - y) <= TOL * Math.max(1, Math.abs(x), Math.abs(y));

/** Vrai si z' = a z + b est bien une similitude directe : a fini, non nul. */
export function estSimilitudeValide(s: Similitude): boolean {
  return estFini(s.a) && estFini(s.b) && modC(s.a) > TOL;
}

export function appliquer(s: Similitude, z: Cx): Cx {
  return add(mul(s.a, z), s.b);
}

/** Similitude de centre Ω, rapport k, angle θ : a = k e^{iθ}, b = (1 − a) Ω. */
export function depuisParametres(p: ParamsSimilitude): Similitude {
  const a = depuisPolaire(p.k, p.theta);
  return { a, b: mul(sub(cx(1), a), p.centre) };
}

/** Composée « s1 puis s2 » : z ↦ s2(s1(z)) = a2 a1 z + (a2 b1 + b2). */
export function composer(s1: Similitude, s2: Similitude): Similitude {
  return { a: mul(s2.a, s1.a), b: add(mul(s2.a, s1.b), s2.b) };
}

/** Centre ω = b/(1 − a) quand a ≠ 1 (à la tolérance), sinon null. */
export function centreDe(s: Similitude): Cx | null {
  if (confondus(s.a, cx(1))) return null;
  return div(s.b, sub(cx(1), s.a));
}

/** Nature, rapport, angle, centre, vecteur. null si a = 0 (pas une similitude) ou si les coefficients ne sont pas finis. */
export function analyser(s: Similitude): AnalyseSimilitude | null {
  if (!estSimilitudeValide(s)) return null;
  const rapport = modC(s.a);
  const angle = argument(s.a) as number;
  const aEgalUn = confondus(s.a, cx(1));
  const bNul = modC(s.b) <= TOL * Math.max(1, modC(s.a));
  const base = { rapport, angle, rapportAlgebrique: null as number | null };

  if (aEgalUn) {
    if (bNul) return { ...base, rapport: 1, angle: 0, nature: "identite", centre: null, vecteur: null, symetrieCentrale: false };
    return { ...base, rapport: 1, angle: 0, nature: "translation", centre: null, vecteur: s.b, symetrieCentrale: false };
  }

  const centre = centreDe(s);
  const reel = Math.abs(s.a.im) <= TOL * Math.max(1, rapport);
  if (reel) {
    const r = s.a.re;
    return { ...base, angle: r > 0 ? 0 : Math.PI, nature: "homothetie", centre, vecteur: null, symetrieCentrale: proche(r, -1), rapportAlgebrique: r };
  }
  if (proche(rapport, 1)) return { ...base, rapport: 1, nature: "rotation", centre, vecteur: null, symetrieCentrale: false };
  return { ...base, nature: "similitude", centre, vecteur: null, symetrieCentrale: false };
}

export const LIBELLE_NATURE: Record<NatureSimilitude, string> = {
  identite: "identité",
  translation: "translation",
  rotation: "rotation",
  homothetie: "homothétie",
  similitude: "similitude directe quelconque",
};

// --- Détermination à partir de deux points et de leurs images ----------------------------------------------------

export type MotifImpossible =
  /** A = B et A' ≠ B' : aucune similitude (une similitude conserve les rapports de distances). */
  | "A-B-confondus-images-distinctes"
  /** A = B et A' = B' : une infinité de similitudes conviennent (a n'est pas déterminé). */
  | "A-B-confondus-images-confondues"
  /** A ≠ B et A' = B' : il faudrait a = 0, l'application serait constante, ce n'est pas une similitude. */
  | "images-confondues";

export type Determination =
  | { ok: true; a: Cx; b: Cx; similitude: Similitude; analyse: AnalyseSimilitude; zBmA: Cx; zBpmApp: Cx }
  | { ok: false; motif: MotifImpossible };

/**
 * Similitude directe qui envoie A sur A' et B sur B' : a = (z_B' − z_A')/(z_B − z_A), b = z_A' − a z_A.
 * Les cas dégénérés sont reconnus AVANT toute division : jamais de NaN ni d'Infinity en sortie.
 */
export function determiner(A: Cx, B: Cx, Ap: Cx, Bp: Cx): Determination {
  const ABconfondus = confondus(A, B);
  const imagesConfondues = confondus(Ap, Bp);
  if (ABconfondus) return { ok: false, motif: imagesConfondues ? "A-B-confondus-images-confondues" : "A-B-confondus-images-distinctes" };
  if (imagesConfondues) return { ok: false, motif: "images-confondues" };
  const zBmA = sub(B, A);
  const zBpmApp = sub(Bp, Ap);
  const a = div(zBpmApp, zBmA);
  if (a === null) return { ok: false, motif: "A-B-confondus-images-distinctes" };
  const b = sub(Ap, mul(a, A));
  const similitude = { a, b };
  const analyse = analyser(similitude);
  if (analyse === null) return { ok: false, motif: "images-confondues" };
  return { ok: true, a, b, similitude, analyse, zBmA, zBpmApp };
}

// --- Composition -----------------------------------------------------------------------------------------------

export interface ResultatComposition {
  similitude: Similitude;
  analyse: AnalyseSimilitude;
  /** k1·k2 */
  rapport: number;
  /** θ1 + θ2 non réduit. */
  sommeAngles: number;
  /** θ1 + θ2 ramené dans ]−π, π]. */
  sommeReduite: number;
}

export function composition(p1: ParamsSimilitude, p2: ParamsSimilitude): ResultatComposition | null {
  const s = composer(depuisParametres(p1), depuisParametres(p2));
  const analyse = analyser(s);
  if (analyse === null) return null;
  const somme = p1.theta + p2.theta;
  return { similitude: s, analyse, rapport: p1.k * p2.k, sommeAngles: somme, sommeReduite: normaliserAngle(somme) };
}

// --- Figures -------------------------------------------------------------------------------------------------

export type Triangle = readonly [Cx, Cx, Cx];

export const imageTriangle = (s: Similitude, t: Triangle): Triangle => [appliquer(s, t[0]), appliquer(s, t[1]), appliquer(s, t[2])];

/**
 * Position intermédiaire (0 ≤ t ≤ 1) d'un point pendant l'animation d'une similitude de centre Ω, rapport k, angle θ :
 * z_t = Ω + k^t e^{itθ}(z − Ω). Pour t = 1 c'est exactement l'image. Utilisé seulement pour l'animation.
 */
export function pointIntermediaire(p: ParamsSimilitude, z: Cx, t: number): Cx {
  const u = Math.min(1, Math.max(0, t));
  if (u >= 1) return appliquer(depuisParametres(p), z);
  const facteur = depuisPolaire(Math.pow(p.k, u), u * p.theta);
  return add(p.centre, mul(facteur, sub(z, p.centre)));
}

/** Même chose pour une translation de vecteur v : z_t = z + t v. */
export function translationIntermediaire(v: Cx, z: Cx, t: number): Cx {
  const u = Math.min(1, Math.max(0, t));
  return add(z, cx(v.re * u, v.im * u));
}

/** Emplacement d'un sommet et de son image par rapport au centre : longueurs ΩM, ΩM' et angle orienté (ΩM ; ΩM'). */
export interface MesuresSommet {
  longueur: number | null;
  longueurImage: number | null;
  rapport: number | null;
  /** Angle orienté (ΩM ; ΩM') dans ]−π, π] ; null si M = Ω. */
  angle: number | null;
}

export function mesuresSommet(centre: Cx, m: Cx, mp: Cx): MesuresSommet {
  if (confondus(m, centre)) return { longueur: 0, longueurImage: modC(sub(mp, centre)), rapport: null, angle: null };
  const l = modC(sub(m, centre));
  const lp = modC(sub(mp, centre));
  const q = div(sub(mp, centre), sub(m, centre));
  const angle = q === null || (q.re === 0 && q.im === 0) ? null : argument(q);
  return { longueur: l, longueurImage: lp, rapport: lp / l, angle };
}

/** Niveau de zoom : demi-largeur L du repère ±L, plus petit niveau qui contient tous les points avec 15 % de marge. */
export const NIVEAUX_ZOOM = [6, 8, 10, 12, 16, 20, 30, 50, 100, 200, 500] as const;

export function niveauZoom(points: readonly Cx[], minimum = 6): number {
  let m = 0;
  for (const p of points) {
    if (!estFini(p)) continue;
    m = Math.max(m, Math.abs(p.re), Math.abs(p.im));
  }
  const besoin = m * 1.15;
  for (const n of NIVEAUX_ZOOM) if (n >= Math.max(besoin, minimum)) return n;
  return NIVEAUX_ZOOM[NIVEAUX_ZOOM.length - 1];
}

/** cos θ + i sin θ avec les angles de cadran exacts (réexport pratique pour les composants). */
export { expI };
