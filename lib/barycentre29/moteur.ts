/**
 * Moteur mathématique du laboratoire « Barycentre de n points » (leçon 29, Terminale C) : fonctions pures, exactes (rationnels),
 * sans React. Aucune fonction ne renvoie NaN, Infinity ni une valeur « neutre » à la place d'un cas indéfini :
 * un cas mathématiquement impossible (somme nulle, groupe de somme nulle, droite non définie…) est un résultat explicite.
 */

import { ZERO, add, div, egal, estNul, mul, neg, q, signe, sub, somme as sommeQ, UN, type Q } from "./rationnel";

export interface Pt {
  x: Q;
  y: Q;
}
/** Point pondéré (nom, position, coefficient). */
export interface PP extends Pt {
  nom: string;
  a: Q;
}

export const pt = (x: Q | number, y: Q | number): Pt => ({ x: typeof x === "number" ? q(x) : x, y: typeof y === "number" ? q(y) : y });
export const pp = (nom: string, x: Q | number, y: Q | number, a: Q | number): PP => ({ nom, ...pt(x, y), a: typeof a === "number" ? q(a) : a });
export const egalPt = (A: Pt, B: Pt): boolean => egal(A.x, B.x) && egal(A.y, B.y);
export const vec = (A: Pt, B: Pt): Pt => ({ x: sub(B.x, A.x), y: sub(B.y, A.y) });
export const plus = (A: Pt, v: Pt): Pt => ({ x: add(A.x, v.x), y: add(A.y, v.y) });
export const fois = (k: Q, v: Pt): Pt => ({ x: mul(k, v.x), y: mul(k, v.y) });
export const O: Pt = { x: ZERO, y: ZERO };
export const milieu = (A: Pt, B: Pt): Pt => ({ x: div(add(A.x, B.x), q(2)), y: div(add(A.y, B.y), q(2)) });
/** Déterminant de deux vecteurs. */
export const det = (u: Pt, v: Pt): Q => sub(mul(u.x, v.y), mul(u.y, v.x));
/** Produit scalaire. */
export const scal = (u: Pt, v: Pt): Q => add(mul(u.x, v.x), mul(u.y, v.y));
export const norme2 = (u: Pt): Q => scal(u, u);
export const colineaires = (u: Pt, v: Pt): boolean => estNul(det(u, v));
/** A, B, C sont-ils alignés (au sens large : deux points confondus comptent) ? */
export const alignes = (A: Pt, B: Pt, C: Pt): boolean => colineaires(vec(A, B), vec(A, C));
/** Triangle non dégénéré : les trois sommets ne sont pas alignés. */
export const triangleNonDegenere = (A: Pt, B: Pt, C: Pt): boolean => !alignes(A, B, C);

// ─── Système de points pondérés ───────────────────────────────────────────────────────────────────────────────────

export const sommeCoeffs = (ps: readonly PP[]): Q => sommeQ(ps.map((p) => p.a));

/** Somme des vecteurs pondérés Σ αᵢ·OAᵢ (O quelconque). */
export function vecteurPondere(ps: readonly PP[], origine: Pt = O): Pt {
  let x = ZERO;
  let y = ZERO;
  for (const p of ps) {
    x = add(x, mul(p.a, sub(p.x, origine.x)));
    y = add(y, mul(p.a, sub(p.y, origine.y)));
  }
  return { x, y };
}

/**
 * Σ αᵢ·MAᵢ pour un point M. Si la somme S est nulle, ce vecteur ne dépend pas de M (c'est le « vecteur constant »).
 */
export const membreGauche = (ps: readonly PP[], M: Pt): Pt => vecteurPondere(ps, M);

export type Barycentre =
  | { type: "unique"; S: Q; G: Pt }
  | { type: "somme-nulle-constant-non-nul"; vecteur: Pt }
  | { type: "somme-nulle-constant-nul" }
  | { type: "vide" };

/**
 * Barycentre d'un système de points pondérés.
 *  - S ≠ 0 : un point unique G, OG = (1/S) Σ αᵢ OAᵢ ;
 *  - S = 0 et vecteur constant non nul : aucun point ne convient ;
 *  - S = 0 et vecteur constant nul : tout point convient (il n'y a pas de barycentre).
 */
export function barycentre(ps: readonly PP[]): Barycentre {
  if (ps.length === 0) return { type: "vide" };
  const S = sommeCoeffs(ps);
  const v = vecteurPondere(ps, O);
  if (estNul(S)) return estNul(v.x) && estNul(v.y) ? { type: "somme-nulle-constant-nul" } : { type: "somme-nulle-constant-non-nul", vecteur: v };
  return { type: "unique", S, G: { x: div(v.x, S), y: div(v.y, S) } };
}

/** Le barycentre G (ou null s'il n'existe pas) : pratique pour le dessin, jamais utilisé pour masquer une anomalie. */
export function pointBarycentre(ps: readonly PP[]): Pt | null {
  const b = barycentre(ps);
  return b.type === "unique" ? b.G : null;
}

/** G ∈ barycentre depuis une origine quelconque : OG = (1/S) Σ αᵢ OAᵢ (vecteur OG, pour l'expérience « existence et unicité »). */
export function vecteurOG(ps: readonly PP[], origine: Pt): Pt | null {
  const S = sommeCoeffs(ps);
  if (estNul(S)) return null;
  const v = vecteurPondere(ps, origine);
  return { x: div(v.x, S), y: div(v.y, S) };
}

/** Sommes partielles des vecteurs pondérés (pour animer l'addition) : [α₁OA₁, α₁OA₁+α₂OA₂, …]. */
export function sommesPartielles(ps: readonly PP[], origine: Pt): Pt[] {
  const res: Pt[] = [];
  let acc: Pt = { x: ZERO, y: ZERO };
  for (const p of ps) {
    acc = { x: add(acc.x, mul(p.a, sub(p.x, origine.x))), y: add(acc.y, mul(p.a, sub(p.y, origine.y))) };
    res.push(acc);
  }
  return res;
}

/** Relation fondamentale : Σ αᵢ·MAᵢ = S·MG. Renvoie les deux membres pour comparaison (G doit exister). */
export function relationFondamentale(ps: readonly PP[], M: Pt): { gauche: Pt; droit: Pt; egaux: boolean } | null {
  const b = barycentre(ps);
  if (b.type !== "unique") return null;
  const gauche = membreGauche(ps, M);
  const droit = fois(b.S, vec(M, b.G));
  return { gauche, droit, egaux: egalPt(gauche, droit) };
}

/** Relation barycentrique Σ αᵢ·GAᵢ = 0⃗ (G le barycentre). */
export function relationBarycentrique(ps: readonly PP[]): { vecteur: Pt; nul: boolean } | null {
  const b = barycentre(ps);
  if (b.type !== "unique") return null;
  const v = membreGauche(ps, b.G);
  return { vecteur: v, nul: estNul(v.x) && estNul(v.y) };
}

/** Homogénéité : tous les coefficients multipliés par k. */
export const multiplier = (ps: readonly PP[], k: Q): PP[] => ps.map((p) => ({ ...p, a: mul(k, p.a) }));

/** Normalisation λᵢ = αᵢ / S (null si S = 0). */
export function normaliser(ps: readonly PP[]): PP[] | null {
  const S = sommeCoeffs(ps);
  if (estNul(S)) return null;
  return ps.map((p) => ({ ...p, a: div(p.a, S) }));
}

// ─── Deux points ────────────────────────────────────────────────────────────────────────────────────────────────

/** Paramètre t = β / (α + β) tel que AG = t·AB (null si α + β = 0). */
export function parametreT(alpha: Q, beta: Q): Q | null {
  const S = add(alpha, beta);
  return estNul(S) ? null : div(beta, S);
}

export type PositionSurDroite = "avant-A" | "en-A" | "entre" | "en-B" | "apres-B" | "indefinie";
/** Position de G sur la droite (AB) selon t (A ≠ B supposé). */
export function positionT(t: Q | null): PositionSurDroite {
  if (t === null) return "indefinie";
  if (signe(t) < 0) return "avant-A";
  if (estNul(t)) return "en-A";
  const d = sub(t, UN);
  if (signe(d) < 0) return "entre";
  return estNul(d) ? "en-B" : "apres-B";
}

export const LIBELLE_POSITION: Record<PositionSurDroite, string> = {
  "avant-A": "à l'extérieur du segment, du côté de A (G est « avant » A)",
  "en-A": "en A",
  entre: "à l'intérieur du segment [AB]",
  "en-B": "en B",
  "apres-B": "à l'extérieur du segment, du côté de B (G est « après » B)",
  indefinie: "indéfinie : α + β = 0, il n'y a pas de barycentre",
};

// ─── Trois points : position dans le triangle ────────────────────────────────────────────────────────────────────

export type PositionTriangle =
  | { type: "degenere" }
  | { type: "sans-barycentre" }
  | { type: "interieur"; lambdas: Q[] }
  | { type: "sur-un-cote"; lambdas: Q[]; cote: number }
  | { type: "sommet"; lambdas: Q[]; sommet: number }
  | { type: "exterieur"; lambdas: Q[] };

/**
 * Position de G = bar{(A,α),(B,β),(C,γ)} par rapport au triangle ABC, d'après les coefficients normalisés λ = α/S, β/S, γ/S.
 * Exige un triangle non dégénéré (sinon « degenere » : le critère n'a plus de sens) et S ≠ 0.
 *  - tous les λ > 0 : intérieur ; un λ nul et les deux autres > 0 : sur le côté opposé au sommet de λ nul ;
 *  - deux λ nuls : G est un sommet ; sinon : extérieur.
 */
export function positionTriangle(A: Pt, B: Pt, C: Pt, coeffs: readonly [Q, Q, Q]): PositionTriangle {
  if (!triangleNonDegenere(A, B, C)) return { type: "degenere" };
  const S = sommeQ(coeffs);
  if (estNul(S)) return { type: "sans-barycentre" };
  const l = coeffs.map((c) => div(c, S));
  const pos = l.filter((x) => signe(x) > 0).length;
  const nuls = l.filter((x) => estNul(x)).length;
  if (pos === 3) return { type: "interieur", lambdas: l };
  if (nuls === 2) return { type: "sommet", lambdas: l, sommet: l.findIndex((x) => !estNul(x)) };
  if (nuls === 1 && pos === 2) return { type: "sur-un-cote", lambdas: l, cote: l.findIndex((x) => estNul(x)) };
  return { type: "exterieur", lambdas: l };
}

/** Le point G est-il dans le triangle fermé (intérieur ou bord) ? Calcul direct par les coordonnées barycentriques normalisées. */
export const dansTriangleFerme = (p: PositionTriangle): boolean => p.type === "interieur" || p.type === "sur-un-cote" || p.type === "sommet";

// ─── Triangle : milieux, médianes, centre de gravité ────────────────────────────────────────────────────────────

export interface Mediane {
  sommet: Pt;
  milieuOppose: Pt;
}
export function centreGravite(A: Pt, B: Pt, C: Pt): Pt {
  return { x: div(add(add(A.x, B.x), C.x), q(3)), y: div(add(add(A.y, B.y), C.y), q(3)) };
}
export function medianes(A: Pt, B: Pt, C: Pt): Mediane[] {
  return [
    { sommet: A, milieuOppose: milieu(B, C) },
    { sommet: B, milieuOppose: milieu(C, A) },
    { sommet: C, milieuOppose: milieu(A, B) },
  ];
}
/** Vérifie AG = (2/3)·AI pour les trois médianes (propriété du centre de gravité). */
export function verifierDeuxTiers(A: Pt, B: Pt, C: Pt): boolean {
  const G = centreGravite(A, B, C);
  return medianes(A, B, C).every((m) => egalPt(vec(m.sommet, G), fois(q(2, 3), vec(m.sommet, m.milieuOppose))));
}

export type NatureTriangle = "degenere" | "equilateral" | "isocele-rectangle" | "rectangle" | "isocele" | "isocele-obtusangle" | "obtusangle" | "acutangle";
/** Nature d'un triangle, par les carrés des longueurs (exact). */
export function natureTriangle(A: Pt, B: Pt, C: Pt): NatureTriangle {
  if (!triangleNonDegenere(A, B, C)) return "degenere";
  const [a, b, c] = [norme2(vec(B, C)), norme2(vec(C, A)), norme2(vec(A, B))].sort((x, y) => signe(sub(x, y)));
  const pyth = signe(sub(add(a, b), c));
  const isoc = egal(a, b) || egal(b, c);
  if (egal(a, b) && egal(b, c)) return "equilateral";
  if (pyth === 0) return isoc ? "isocele-rectangle" : "rectangle";
  if (pyth < 0) return isoc ? "isocele-obtusangle" : "obtusangle";
  return isoc ? "isocele" : "acutangle";
}

// ─── Associativité, regroupements ─────────────────────────────────────────────────────────────────────────────────

export type ProblemeGroupe =
  | { type: "somme-nulle"; groupe: number }
  | { type: "recouvrement"; indice: number; groupes: number[] }
  | { type: "oublie"; indice: number }
  | { type: "groupe-vide"; groupe: number }
  | { type: "indice-invalide"; groupe: number; indice: number };

export interface AnalyseRegroupement {
  valide: boolean;
  problemes: ProblemeGroupe[];
  /** Barycentres partiels (un par groupe valide), avec la somme du groupe comme coefficient. */
  partiels: Array<{ groupe: number; pointPondere: PP }>;
  /** Système obtenu en remplaçant chaque groupe par son barycentre partiel (+ les points non groupés si `exhaustif` est faux). */
  systemeReduit: PP[] | null;
}

/**
 * Analyse d'un regroupement de points pondérés (indices dans `ps`).
 *  - un groupe de somme nulle est interdit (pas de barycentre partiel) ;
 *  - un point dans deux groupes est signalé (« recouvrement ») ;
 *  - si `exhaustif`, un point dans aucun groupe est signalé (« oublié ») ; sinon il reste tel quel dans le système réduit.
 */
export function analyserRegroupement(ps: readonly PP[], groupes: readonly (readonly number[])[], exhaustif = false, nomsPartiels?: readonly string[]): AnalyseRegroupement {
  const problemes: ProblemeGroupe[] = [];
  const vus = new Map<number, number[]>();
  groupes.forEach((g, gi) => {
    if (g.length === 0) problemes.push({ type: "groupe-vide", groupe: gi });
    g.forEach((i) => {
      if (!Number.isInteger(i) || i < 0 || i >= ps.length) problemes.push({ type: "indice-invalide", groupe: gi, indice: i });
      else vus.set(i, [...(vus.get(i) ?? []), gi]);
    });
  });
  for (const [i, gs] of vus) if (gs.length > 1) problemes.push({ type: "recouvrement", indice: i, groupes: gs });
  if (exhaustif) for (let i = 0; i < ps.length; i++) if (!vus.has(i)) problemes.push({ type: "oublie", indice: i });
  const partiels: AnalyseRegroupement["partiels"] = [];
  groupes.forEach((g, gi) => {
    const membres = g.filter((i) => Number.isInteger(i) && i >= 0 && i < ps.length).map((i) => ps[i]);
    if (membres.length === 0) return;
    const b = barycentre(membres);
    if (b.type !== "unique") {
      problemes.push({ type: "somme-nulle", groupe: gi });
      return;
    }
    partiels.push({ groupe: gi, pointPondere: { nom: nomsPartiels?.[gi] ?? `H${gi + 1}`, x: b.G.x, y: b.G.y, a: b.S } });
  });
  const valide = problemes.length === 0;
  let systemeReduit: PP[] | null = null;
  if (valide) {
    const dansUnGroupe = new Set<number>(groupes.flat());
    systemeReduit = [...partiels.map((x) => x.pointPondere), ...ps.filter((_, i) => !dansUnGroupe.has(i))];
  }
  return { valide, problemes, partiels, systemeReduit };
}

/** Le barycentre obtenu par regroupement égale-t-il le barycentre direct ? (valeur de contrôle ; vrai pour tout regroupement valide). */
export function memeBarycentre(ps: readonly PP[], groupes: readonly (readonly number[])[]): boolean | null {
  const an = analyserRegroupement(ps, groupes);
  if (!an.valide || !an.systemeReduit) return null;
  const direct = pointBarycentre(ps);
  const reduit = pointBarycentre(an.systemeReduit);
  if (direct === null || reduit === null) return null;
  return egalPt(direct, reduit);
}

/** Tous les groupes de deux ou trois points (indices) dont la somme est non nulle : pour proposer des regroupements valides. */
export function groupesValidesPossibles(ps: readonly PP[], tailleMax = 3): number[][] {
  const res: number[][] = [];
  const n = ps.length;
  for (let m = 1; m < 1 << n; m++) {
    const idx: number[] = [];
    for (let i = 0; i < n; i++) if (m & (1 << i)) idx.push(i);
    if (idx.length < 2 || idx.length > Math.min(tailleMax, n - 1)) continue;
    if (!estNul(sommeCoeffs(idx.map((i) => ps[i])))) res.push(idx);
  }
  return res;
}

// ─── Droites : alignement et concours ──────────────────────────────────────────────────────────────────────────────

export type Droite = { P: Pt; Q: Pt } | null;
/** La droite (PQ) : null si P = Q (la droite n'est pas définie par deux points confondus). */
export const droite = (P: Pt, Q2: Pt): Droite => (egalPt(P, Q2) ? null : { P, Q: Q2 });

export type Intersection = { type: "point"; M: Pt } | { type: "paralleles" } | { type: "confondues" } | { type: "indefinie" };
/** Intersection de deux droites (exacte). « indefinie » si l'une des droites n'est pas définie. */
export function intersection(d1: Droite, d2: Droite): Intersection {
  if (d1 === null || d2 === null) return { type: "indefinie" };
  const u = vec(d1.P, d1.Q);
  const v = vec(d2.P, d2.Q);
  const D = det(u, v);
  const w = vec(d1.P, d2.P);
  if (estNul(D)) return estNul(det(u, w)) ? { type: "confondues" } : { type: "paralleles" };
  const t = div(det(w, v), D);
  return { type: "point", M: plus(d1.P, fois(t, u)) };
}

export interface ConfigurationConcours {
  /** Pieds D ∈ (BC), E ∈ (CA), F ∈ (AB) : barycentres partiels définis par les coefficients. */
  pieds: { D: Pt | null; E: Pt | null; F: Pt | null };
  G: Pt | null;
  droites: [Droite, Droite, Droite];
  /** Vrai si les trois droites (AD), (BE), (CF) passent toutes par G. */
  concourantes: boolean | null;
  problemes: string[];
}

/**
 * Concours de (AD), (BE), (CF) avec D = bar{(B,b),(C,c)}, E = bar{(C,c),(A,a)}, F = bar{(A,a),(B,b)} et G = bar{(A,a),(B,b),(C,c)}.
 * Les cas non définis (somme partielle nulle, point confondu avec un sommet) sont signalés, jamais « arrondis ».
 */
export function concoursTriangle(A: Pt, B: Pt, C: Pt, a: Q, b: Q, c: Q): ConfigurationConcours {
  const problemes: string[] = [];
  const bar2 = (P1: Pt, x1: Q, P2: Pt, x2: Q, nom: string): Pt | null => {
    const S = add(x1, x2);
    if (estNul(S)) {
      problemes.push(`${nom} n'existe pas : la somme des deux coefficients est nulle.`);
      return null;
    }
    return { x: div(add(mul(x1, P1.x), mul(x2, P2.x)), S), y: div(add(mul(x1, P1.y), mul(x2, P2.y)), S) };
  };
  const D = bar2(B, b, C, c, "D");
  const E = bar2(C, c, A, a, "E");
  const F = bar2(A, a, B, b, "F");
  const Gb = barycentre([pp("A", A.x, A.y, a), pp("B", B.x, B.y, b), pp("C", C.x, C.y, c)]);
  const G = Gb.type === "unique" ? Gb.G : null;
  if (G === null) problemes.push("G n'existe pas : la somme a + b + c est nulle.");
  const dA = D ? droite(A, D) : null;
  const dB = E ? droite(B, E) : null;
  const dC = F ? droite(C, F) : null;
  if (D && !dA) problemes.push("La droite (AD) n'est pas définie : D est confondu avec A.");
  if (E && !dB) problemes.push("La droite (BE) n'est pas définie : E est confondu avec B.");
  if (F && !dC) problemes.push("La droite (CF) n'est pas définie : F est confondu avec C.");
  let concourantes: boolean | null = null;
  if (G && dA && dB && dC) {
    const sur = (d: NonNullable<Droite>) => alignes(d.P, d.Q, G);
    concourantes = sur(dA) && sur(dB) && sur(dC);
  }
  return { pieds: { D, E, F }, G, droites: [dA, dB, dC], concourantes, problemes };
}

// ─── Quadrilatère et milieux ────────────────────────────────────────────────────────────────────────────────────────

export interface Varignon {
  cotes: [Pt, Pt, Pt, Pt]; // milieux de [AB], [BC], [CD], [DA]
  diagonales: [Pt, Pt]; // milieux de [AC], [BD]
  /** Milieu commun des segments joignant les milieux des côtés opposés et du segment des milieux des diagonales. */
  centre: Pt;
  isobarycentre: Pt;
  /** Les trois segments ([PR], [QS], [UV]) ont bien le même milieu (toujours vrai : propriété du barycentre). */
  milieuxCommuns: boolean;
  parallelogrammeDesMilieux: boolean;
  /** Degré de dégénérescence : points confondus. */
  sommetsConfondus: boolean;
}
export function varignon(A: Pt, B: Pt, C: Pt, D: Pt): Varignon {
  const P = milieu(A, B);
  const Q2 = milieu(B, C);
  const R = milieu(C, D);
  const S = milieu(D, A);
  const U = milieu(A, C);
  const V = milieu(B, D);
  const G = pointBarycentre([pp("A", A.x, A.y, 1), pp("B", B.x, B.y, 1), pp("C", C.x, C.y, 1), pp("D", D.x, D.y, 1)])!;
  const m1 = milieu(P, R);
  const m2 = milieu(Q2, S);
  const m3 = milieu(U, V);
  const pts = [A, B, C, D];
  const confondus = pts.some((p, i) => pts.some((r, j) => j > i && egalPt(p, r)));
  return {
    cotes: [P, Q2, R, S],
    diagonales: [U, V],
    centre: m1,
    isobarycentre: G,
    milieuxCommuns: egalPt(m1, m2) && egalPt(m2, m3) && egalPt(m3, G),
    parallelogrammeDesMilieux: egalPt(vec(P, Q2), vec(S, R)),
    sommetsConfondus: confondus,
  };
}

// ─── Une dimension : la planche ──────────────────────────────────────────────────────────────────────────────────────

export interface Charge {
  x: Q;
  m: Q;
}
/** Position d'équilibre (barycentre des charges, masses > 0) ; null si la masse totale n'est pas strictement positive. */
export function positionEquilibre(charges: readonly Charge[]): Q | null {
  const M = sommeQ(charges.map((c) => c.m));
  if (signe(M) <= 0) return null;
  return div(sommeQ(charges.map((c) => mul(c.m, c.x))), M);
}
/** Moments m·(x − appui) de chaque charge et leur somme : > 0 la planche tourne du côté droit, < 0 du côté gauche, 0 équilibre. */
export function moments(charges: readonly Charge[], appui: Q): { parCharge: Q[]; total: Q; etat: "equilibre" | "penche-droite" | "penche-gauche" } {
  const parCharge = charges.map((c) => mul(c.m, sub(c.x, appui)));
  const total = sommeQ(parCharge);
  const s = signe(total);
  return { parCharge, total, etat: s === 0 ? "equilibre" : s > 0 ? "penche-droite" : "penche-gauche" };
}

// ─── Construction de Thalès ────────────────────────────────────────────────────────────────────────────────────────────

export interface ConstructionThales {
  /** Point de la demi-droite auxiliaire à la distance (α+β)·u de A, et point à la distance β·u de A. */
  P: Pt;
  Q: Pt;
  G: Pt;
  /** (QG) ∥ (PB), propriété qui justifie la construction. */
  paralleles: boolean;
}
/** Construction de G = bar{(A,α),(B,β)} par le théorème de Thalès (α + β ≠ 0). `u` : vecteur directeur auxiliaire (non colinéaire à AB). */
export function thales(A: Pt, B: Pt, alpha: Q, beta: Q, u: Pt): ConstructionThales | null {
  const S = add(alpha, beta);
  if (estNul(S) || egalPt(A, B) || colineaires(vec(A, B), u)) return null;
  const P = plus(A, fois(S, u));
  const Q2 = plus(A, fois(beta, u));
  const G = plus(A, fois(div(beta, S), vec(A, B)));
  return { P, Q: Q2, G, paralleles: colineaires(vec(Q2, G), vec(P, B)) || egalPt(Q2, G) };
}

// ─── Complexes (leçon 15 seulement) ───────────────────────────────────────────────────────────────────────────────────────

/** Affixe z = x + iy d'un point : même couple de rationnels. */
export const affixe = (P: Pt): { re: Q; im: Q } => ({ re: P.x, im: P.y });

/** Valeur absolue de la différence de deux points en nombre flottant (dessin et tolérance de défis « placer le point »). */
export const distanceApprochee = (A: Pt, B: Pt): number => Math.hypot(Number(sub(A.x, B.x).n) / Number(sub(A.x, B.x).d), Number(sub(A.y, B.y).n) / Number(sub(A.y, B.y).d));

export { neg };
