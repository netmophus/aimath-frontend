/**
 * Moteur physique des simulations « solide » du laboratoire de dynamique (Physique Terminale D) : fonctions pures, unités SI,
 * indépendantes de React.
 *
 *  1. mouvement rectiligne avec frottement statique / cinétique (résolution EXACTE par segments à accélération constante) ;
 *  2. force et masse (deuxième loi de Newton, force appliquée pendant une durée) ;
 *  3. plan incliné avec ou sans frottement ;
 *  4. collisions et séparations de deux mobiles (conservation de la quantité de mouvement, coefficient de restitution) ;
 *  5. solide indéformable en translation et rotation (cinématique du solide, théorème de König).
 *
 * Conventions : axe x orienté positivement dans le sens du mouvement « naturel » (vers la droite ; le long de la pente vers le bas
 * pour le plan). Les grandeurs algébriques portent leur signe.
 */
import { deg, rad } from "@/lib/dynamique";

export const G_DEFAUT = 10;
const EPS = 1e-9;
const sgn = (x: number) => (x > EPS ? 1 : x < -EPS ? -1 : 0);

// ===========================================================================================================================
// 1. Mouvement rectiligne avec frottement
// ===========================================================================================================================

export type Regime = "repos" | "glissement" | "bloque";

export interface Segment {
  t0: number;
  t1: number;
  x0: number;
  v0: number;
  /** accélération constante sur le segment */
  a: number;
  /** force motrice appliquée (algébrique, selon +x) */
  F: number;
  /** force de frottement exercée par le support (algébrique, selon +x) */
  f: number;
  regime: Regime;
}

export type FinMouvement = "duree" | "butee-min" | "butee-max";

export interface Params1D {
  m: number;
  /** réaction normale (N) : c'est elle qui limite le frottement */
  N: number;
  mus: number;
  muk: number;
  x0: number;
  v0: number;
  /** forces motrices constantes par morceaux : F vaut `F` à partir de l'instant `t` (triées par t croissant, la première à t = 0) */
  forces: Array<{ t: number; F: number }>;
  /** butées éventuelles de la position (extrémités du plan) */
  min?: number;
  max?: number;
  duree: number;
}

export interface Trajet1D {
  segments: Segment[];
  fin: FinMouvement;
  tFin: number;
  segmentA: (t: number) => Segment;
  x: (t: number) => number;
  v: (t: number) => number;
  a: (t: number) => number;
  frottement: (t: number) => number;
  regime: (t: number) => Regime;
}

function forceA(p: Params1D, t: number): { F: number; tSuivant: number } {
  let F = 0;
  let suivant = Infinity;
  for (const f of p.forces) {
    if (f.t <= t + EPS) F = f.F;
    else {
      suivant = f.t;
      break;
    }
  }
  return { F, tSuivant: suivant };
}

/**
 * Résolution exacte : tant que la force motrice est constante et que le signe de la vitesse ne change pas, l'accélération est
 * constante ; les événements (arrêt, changement de force, butée) découpent le mouvement. Au repos, le frottement STATIQUE
 * équilibre la force motrice tant que |F| ≤ μs N ; au-delà (ou en mouvement) le frottement est CINÉTIQUE : μk N, opposé à la vitesse.
 */
export function simulerRectiligne(p: Params1D): Trajet1D {
  const segments: Segment[] = [];
  let t = 0;
  let x = p.x0;
  let v = p.v0;
  let fin: FinMouvement = "duree";
  const Nmax = Math.max(0, p.N);
  for (let iter = 0; iter < 60 && t < p.duree - EPS; iter++) {
    const { F, tSuivant } = forceA(p, t);
    const finSeg = Math.min(p.duree, tSuivant);
    if (Math.abs(v) < EPS) {
      v = 0;
      if (Math.abs(F) <= p.mus * Nmax + EPS) {
        // le solide reste (ou est) immobile : frottement statique −F
        segments.push({ t0: t, t1: finSeg, x0: x, v0: 0, a: 0, F, f: -F, regime: Math.abs(F) > EPS ? "bloque" : "repos" });
        t = finSeg;
        continue;
      }
      // mise en mouvement
    }
    const s = v !== 0 ? sgn(v) : sgn(F);
    const f = -s * p.muk * Nmax;
    const a = (F + f) / p.m;
    // prochain événement
    let dt = finSeg - t;
    let evt: "seg" | "arret" | "min" | "max" = "seg";
    if (v !== 0 && a * s < -EPS) {
      const ta = -v / a;
      if (ta < dt - EPS) {
        dt = ta;
        evt = "arret";
      }
    }
    for (const [borne, nom] of [[p.min, "min"], [p.max, "max"]] as const) {
      if (borne === undefined) continue;
      // résout x + v dt + a dt²/2 = borne pour le plus petit dt > 0
      const A = a / 2;
      const Bq = v;
      const Cq = x - borne;
      let racine = Infinity;
      if (Math.abs(A) < 1e-12) {
        if (Math.abs(Bq) > EPS) {
          const r = -Cq / Bq;
          if (r > EPS) racine = r;
        }
      } else {
        const disc = Bq * Bq - 4 * A * Cq;
        if (disc >= 0) {
          const sq = Math.sqrt(disc);
          for (const r of [(-Bq - sq) / (2 * A), (-Bq + sq) / (2 * A)]) if (r > EPS && r < racine) racine = r;
        }
      }
      // on ne retient la butée que si le solide la franchit (vitesse dirigée vers l'extérieur à l'instant du contact)
      const vContact = v + a * (Number.isFinite(racine) ? racine : 0);
      const approche = nom === "min" ? vContact < -EPS : vContact > EPS;
      if (racine < dt - EPS && approche) {
        dt = racine;
        evt = nom;
      }
    }
    if (dt < 0) dt = 0;
    segments.push({ t0: t, t1: t + dt, x0: x, v0: v, a, F, f, regime: "glissement" });
    x += v * dt + 0.5 * a * dt * dt;
    v += a * dt;
    t += dt;
    if (evt === "arret") v = 0;
    if (evt === "min" || evt === "max") {
      x = evt === "min" ? (p.min as number) : (p.max as number);
      fin = evt === "min" ? "butee-min" : "butee-max";
      break;
    }
  }
  const tFin = fin === "duree" ? p.duree : t;
  const dernier = segments[segments.length - 1];
  const xFin = dernier ? dernier.x0 + dernier.v0 * (dernier.t1 - dernier.t0) + 0.5 * dernier.a * (dernier.t1 - dernier.t0) ** 2 : p.x0;
  const segmentA = (tt: number): Segment => {
    if (segments.length === 0) return { t0: 0, t1: p.duree, x0: p.x0, v0: p.v0, a: 0, F: 0, f: 0, regime: "repos" };
    const c = Math.min(Math.max(tt, 0), tFin);
    for (const sg of segments) if (c <= sg.t1 + EPS) return sg;
    return dernier;
  };
  const x_ = (tt: number) => {
    const c = Math.min(Math.max(tt, 0), tFin);
    if (fin !== "duree" && c >= tFin - EPS) return xFin;
    const sg = segmentA(c);
    const d = c - sg.t0;
    return sg.x0 + sg.v0 * d + 0.5 * sg.a * d * d;
  };
  const v_ = (tt: number) => {
    const c = Math.min(Math.max(tt, 0), tFin);
    const sg = segmentA(c);
    return sg.v0 + sg.a * (c - sg.t0);
  };
  return {
    segments,
    fin,
    tFin,
    segmentA,
    x: x_,
    v: v_,
    a: (tt) => segmentA(tt).a,
    frottement: (tt) => segmentA(tt).f,
    regime: (tt) => segmentA(tt).regime,
  };
}

// ===========================================================================================================================
// 2. Force et masse
// ===========================================================================================================================

export interface ParamsForceMasse {
  m: number;
  /** force motrice horizontale ALGÉBRIQUE (N, > 0 vers la droite), appliquée de t = 0 à `tF` */
  F: number;
  tF: number;
  /** coefficient de frottement statique μs (seuil de démarrage) ; 0 = surface lisse */
  mus: number;
  /** coefficient de frottement cinétique μc, 0 ≤ μc ≤ μs */
  muk: number;
  g: number;
  /** vitesse initiale algébrique (m/s) */
  v0: number;
}
export const FORCE_MASSE_DEFAUT: ParamsForceMasse = { m: 2, F: 6, tF: 4, mus: 0, muk: 0, g: G_DEFAUT, v0: 0 };

export const dureeForceMasse = (p: ParamsForceMasse) => Math.min(12, Math.max(5, p.tF + 2));

export function trajetForceMasse(p: ParamsForceMasse): Trajet1D {
  return simulerRectiligne({
    m: p.m,
    N: p.m * p.g,
    mus: p.mus,
    muk: Math.min(p.muk, p.mus),
    x0: 0,
    v0: p.v0,
    forces: [{ t: 0, F: p.F }, { t: p.tF, F: 0 }],
    duree: dureeForceMasse(p),
  });
}

/** Seuil de mise en mouvement depuis le repos : μs m g. */
export const seuilDemarrageMasse = (p: ParamsForceMasse) => p.mus * p.m * p.g;

/** Accélération au début de l'expérience (pendant l'application de la force) : a = (F + f)/m en glissement, 0 si le solide est maintenu au repos. */
export function accelerationForceMasse(p: ParamsForceMasse): number {
  const sg = trajetForceMasse(p).segments[0];
  return sg && sg.regime === "glissement" ? sg.a : 0;
}
export const forceResultanteMasse = (p: ParamsForceMasse) => p.m * accelerationForceMasse(p);

// ===========================================================================================================================
// 3. Plan incliné avec ou sans frottement
// ===========================================================================================================================

export interface ParamsPlanFrottement {
  m: number;
  /** angle du plan (°), 0 à 80 */
  alpha: number;
  g: number;
  /** coefficients d'adhérence (statique) et de glissement (cinétique), μk ≤ μs */
  mus: number;
  muk: number;
  /** vitesse initiale le long de la pente, algébrique : > 0 vers le bas, < 0 vers le haut */
  v0: number;
  /** longueur du plan (m) ; x = 0 au sommet, x = L en bas */
  L: number;
  /** position initiale (m depuis le sommet) */
  x0: number;
}
export const PLAN_FROTTEMENT_DEFAUT: ParamsPlanFrottement = { m: 2, alpha: 30, g: G_DEFAUT, mus: 0, muk: 0, v0: 0, L: 6, x0: 0.5 };
/** Préréglage du cours : m = 4 kg, α = 30°, g = 9,81 m/s², sans frottement, lâché sans vitesse du sommet d'un plan assez long (> 9,81 m pour 2 s). */
export const PLAN_COURS: ParamsPlanFrottement = { m: 4, alpha: 30, g: 9.81, mus: 0, muk: 0, v0: 0, L: 15, x0: 0 };

export function trajetPlanFrottement(p: ParamsPlanFrottement): Trajet1D {
  const al = rad(p.alpha);
  return simulerRectiligne({
    m: p.m,
    N: p.m * p.g * Math.cos(al),
    mus: p.mus,
    muk: p.muk,
    x0: p.x0,
    v0: p.v0,
    forces: [{ t: 0, F: p.m * p.g * Math.sin(al) }],
    min: 0,
    max: p.L,
    duree: 12,
  });
}

/** Durée utile de l'animation : jusqu'à l'arrêt, la butée, ou 4 s si le solide reste immobile ; au plus 12 s. */
export function dureePlanFrottement(p: ParamsPlanFrottement): number {
  const tr = trajetPlanFrottement(p);
  if (tr.fin !== "duree") return Math.max(0.5, tr.tFin);
  const dernier = tr.segments[tr.segments.length - 1];
  if (!dernier) return 4;
  if (dernier.regime !== "glissement") return Math.max(4, Math.min(12, dernier.t0 + 2));
  return 12;
}

export const poidsPlanF = (p: ParamsPlanFrottement) => p.m * p.g;
export const normalePlanF = (p: ParamsPlanFrottement) => p.m * p.g * Math.cos(rad(p.alpha));
export const composanteMotricePlanF = (p: ParamsPlanFrottement) => p.m * p.g * Math.sin(rad(p.alpha));
/** Le solide lâché sans vitesse reste-t-il immobile ? Condition d'adhérence : tan α ≤ μs. */
export const resteImmobile = (p: ParamsPlanFrottement) => Math.tan(rad(p.alpha)) <= p.mus + 1e-12;
/** Angle limite d'adhérence : tan α_lim = μs. */
export const angleLimiteAdherence = (mus: number) => deg(Math.atan(mus));
/** Accélération du glissement vers le bas : a = g (sin α − μk cos α). */
export const accelerationDescente = (p: ParamsPlanFrottement) => p.g * (Math.sin(rad(p.alpha)) - p.muk * Math.cos(rad(p.alpha)));
/** Décélération d'une montée : a = −g (sin α + μk cos α) (algébrique selon x orienté vers le bas). */
export const accelerationMontee = (p: ParamsPlanFrottement) => p.g * (Math.sin(rad(p.alpha)) + p.muk * Math.cos(rad(p.alpha)));
/** Réaction totale du plan R = √(N² + f²) et angle φ qu'elle fait avec la normale (tan φ = |f| / N). */
export function reactionTotale(N: number, f: number): { R: number; phi: number } {
  return { R: Math.hypot(N, f), phi: deg(Math.atan2(Math.abs(f), N)) };
}

// ===========================================================================================================================
// 4. Collisions et séparations (quantité de mouvement)
// ===========================================================================================================================

export type ModeChoc = "collision" | "separation";

export interface ParamsChoc {
  mode: ModeChoc;
  m1: number;
  m2: number;
  /** vitesses avant l'interaction (algébriques) ; en mode séparation, v1 = v2 = vitesse commune v1 */
  v1: number;
  v2: number;
  /** coefficient de restitution 0 (choc mou) à 1 (choc élastique) */
  e: number;
  /** énergie libérée par le ressort (séparation), J */
  E: number;
  /** distance initiale entre les faces en regard (collision), m */
  ecart: number;
}
export const LARGEUR_MOBILE = 0.8;
/** Démonstration 6 : B (4 kg) à gauche, A (2 kg) à droite, repos, ressort de 13,5 J : v_A = 3 m/s, v_B = −1,5 m/s. */
export const CHOC_DEMO6: ParamsChoc = { mode: "separation", m1: 4, m2: 2, v1: 0, v2: 0, e: 1, E: 13.5, ecart: 2 };
export const CHOC_DEFAUT: ParamsChoc = { mode: "collision", m1: 2, m2: 4, v1: 3, v2: 0, e: 1, E: 18, ecart: 2 };
/** instant de la libération du ressort en mode séparation */
export const T_LIBERATION = 0.5;

export interface BilanChoc {
  /** instant de l'interaction (∞ s'il n'y a pas de choc) */
  tc: number;
  existe: boolean;
  v1avant: number;
  v2avant: number;
  v1apres: number;
  v2apres: number;
  pAvant: number;
  pApres: number;
  EcAvant: number;
  EcApres: number;
  deltaEc: number;
  vG: number;
  nature: "elastique" | "inelastique" | "parfaitement-inelastique" | "separation" | "aucun-choc";
}

export function bilanChoc(p: ParamsChoc): BilanChoc {
  const { m1, m2 } = p;
  const M = m1 + m2;
  if (p.mode === "separation") {
    const V = p.v1;
    const u1 = -Math.sqrt((2 * p.E * m2) / (m1 * M));
    const u2 = Math.sqrt((2 * p.E * m1) / (m2 * M));
    const v1a = V + u1;
    const v2a = V + u2;
    return {
      tc: T_LIBERATION,
      existe: true,
      v1avant: V,
      v2avant: V,
      v1apres: v1a,
      v2apres: v2a,
      pAvant: M * V,
      pApres: m1 * v1a + m2 * v2a,
      EcAvant: 0.5 * M * V * V,
      EcApres: 0.5 * m1 * v1a * v1a + 0.5 * m2 * v2a * v2a,
      deltaEc: p.E,
      vG: V,
      nature: "separation",
    };
  }
  const approche = p.v1 - p.v2 > EPS;
  const pAvant = m1 * p.v1 + m2 * p.v2;
  const vG = pAvant / M;
  const EcAvant = 0.5 * m1 * p.v1 * p.v1 + 0.5 * m2 * p.v2 * p.v2;
  if (!approche) {
    return { tc: Infinity, existe: false, v1avant: p.v1, v2avant: p.v2, v1apres: p.v1, v2apres: p.v2, pAvant, pApres: pAvant, EcAvant, EcApres: EcAvant, deltaEc: 0, vG, nature: "aucun-choc" };
  }
  const v1a = vG - (p.e * m2 * (p.v1 - p.v2)) / M;
  const v2a = vG + (p.e * m1 * (p.v1 - p.v2)) / M;
  const EcApres = 0.5 * m1 * v1a * v1a + 0.5 * m2 * v2a * v2a;
  return {
    tc: p.ecart / (p.v1 - p.v2),
    existe: true,
    v1avant: p.v1,
    v2avant: p.v2,
    v1apres: v1a,
    v2apres: v2a,
    pAvant,
    pApres: m1 * v1a + m2 * v2a,
    EcAvant,
    EcApres,
    deltaEc: EcApres - EcAvant,
    vG,
    nature: p.e >= 1 - 1e-9 ? "elastique" : p.e <= 1e-9 ? "parfaitement-inelastique" : "inelastique",
  };
}

/** Perte d'énergie cinétique d'un choc : ΔEc = −½ μ (1 − e²) (v1 − v2)², μ = m1 m2 / (m1 + m2). */
export const perteEnergieChoc = (p: ParamsChoc) => 0.5 * ((p.m1 * p.m2) / (p.m1 + p.m2)) * (1 - p.e * p.e) * (p.v1 - p.v2) ** 2;

export const dureeChoc = (p: ParamsChoc) => {
  const b = bilanChoc(p);
  const tc = Number.isFinite(b.tc) ? b.tc : 3;
  return Math.min(14, tc + 3);
};

export interface EtatChoc {
  t: number;
  /** positions des CENTRES des mobiles (m) ; le mobile 1 est à gauche */
  c1: number;
  c2: number;
  v1: number;
  v2: number;
  p1: number;
  p2: number;
  p: number;
  Ec: number;
  /** vrai après l'interaction */
  apres: boolean;
  /** vrai pendant le contact des deux mobiles (collé) */
  enContact: boolean;
}

/** Position initiale des centres : faces en regard séparées de `ecart` (collision) ou au contact (séparation), centrées sur 0. */
export function positionsInitiales(p: ParamsChoc): { c1: number; c2: number } {
  const w = LARGEUR_MOBILE;
  const ecart = p.mode === "collision" ? p.ecart : 0;
  return { c1: -ecart / 2 - w / 2, c2: ecart / 2 + w / 2 };
}

export function etatChoc(p: ParamsChoc, t: number): EtatChoc {
  const b = bilanChoc(p);
  const { c1: c10, c2: c20 } = positionsInitiales(p);
  const tc = b.tc;
  const apres = t >= tc;
  const tau = Math.max(0, t - tc);
  let c1: number;
  let c2: number;
  let v1: number;
  let v2: number;
  if (!apres) {
    c1 = c10 + b.v1avant * t;
    c2 = c20 + b.v2avant * t;
    v1 = b.v1avant;
    v2 = b.v2avant;
  } else {
    const c1c = c10 + b.v1avant * tc;
    const c2c = c20 + b.v2avant * tc;
    c1 = c1c + b.v1apres * tau;
    c2 = c2c + b.v2apres * tau;
    v1 = b.v1apres;
    v2 = b.v2apres;
  }
  const enContact = apres && p.mode === "collision" && Math.abs(b.v1apres - b.v2apres) < 1e-9;
  return { t, c1, c2, v1, v2, p1: p.m1 * v1, p2: p.m2 * v2, p: p.m1 * v1 + p.m2 * v2, Ec: 0.5 * p.m1 * v1 * v1 + 0.5 * p.m2 * v2 * v2, apres, enContact };
}

// ===========================================================================================================================
// 5. Solide indéformable en translation et rotation
// ===========================================================================================================================

export type FormeSolide = "triangle" | "barre";

export interface PointMateriel {
  nom: string;
  m: number;
  /** coordonnées par rapport à G dans le repère lié au solide (m) */
  x: number;
  y: number;
}

export const FORMES: Record<FormeSolide, { libelle: string; points: PointMateriel[] }> = {
  triangle: {
    libelle: "Triangle de trois masses",
    points: [
      { nom: "A1", m: 1, x: -1, y: -1 / 3 },
      { nom: "A2", m: 1, x: 1, y: -1 / 3 },
      { nom: "A3", m: 1, x: 0, y: 2 / 3 },
    ],
  },
  barre: {
    libelle: "Barre de trois masses (1, 2, 1 kg)",
    points: [
      { nom: "A1", m: 1, x: -1.2, y: 0 },
      { nom: "A2", m: 2, x: 0, y: 0 },
      { nom: "A3", m: 1, x: 1.2, y: 0 },
    ],
  },
};

export interface ParamsSolide {
  forme: FormeSolide;
  /** vitesse initiale de G (m/s) */
  vGx: number;
  vGy: number;
  /** accélération de G (m/s²) : constante, vaut ΣF_ext / M */
  aGx: number;
  aGy: number;
  /** vitesse angulaire (rad/s), algébrique : > 0 sens trigonométrique ; constante (somme des moments nulle) */
  omega: number;
  /** orientation initiale (°) */
  theta0: number;
}
export const SOLIDE_DEFAUT: ParamsSolide = { forme: "triangle", vGx: 3, vGy: 0, aGx: 0, aGy: 0, omega: 2, theta0: 0 };

export const masseSolide = (forme: FormeSolide) => FORMES[forme].points.reduce((a, q) => a + q.m, 0);
/** Moment d'inertie par rapport à l'axe passant par G : J = Σ m_i r_i². */
export const momentInertieG = (forme: FormeSolide) => FORMES[forme].points.reduce((a, q) => a + q.m * (q.x * q.x + q.y * q.y), 0);
/** Position du centre d'inertie dans le repère lié au solide (doit être l'origine). */
export function centreInertieLie(forme: FormeSolide): { x: number; y: number } {
  const M = masseSolide(forme);
  const pts = FORMES[forme].points;
  return { x: pts.reduce((a, q) => a + q.m * q.x, 0) / M, y: pts.reduce((a, q) => a + q.m * q.y, 0) / M };
}

export const dureeSolide = () => 3;

export interface EtatPointSolide {
  nom: string;
  m: number;
  /** position, vitesse et accélération dans le repère du laboratoire */
  x: number;
  y: number;
  vx: number;
  vy: number;
  ax: number;
  ay: number;
  /** vecteur GA dans le repère du laboratoire */
  rx: number;
  ry: number;
  /** vitesse relative à G : ω ∧ GA */
  vrx: number;
  vry: number;
}
export interface EtatSolide {
  t: number;
  G: { x: number; y: number };
  vG: { x: number; y: number };
  aG: { x: number; y: number };
  theta: number;
  points: EtatPointSolide[];
  /** quantité de mouvement totale = M v_G */
  p: { x: number; y: number };
  /** énergie cinétique : translation, rotation (König) et somme */
  EcTrans: number;
  EcRot: number;
  Ec: number;
}

export function etatSolide(p: ParamsSolide, t: number): EtatSolide {
  const pts = FORMES[p.forme].points;
  const th = rad(p.theta0) + p.omega * t;
  const c = Math.cos(th);
  const s = Math.sin(th);
  const G = { x: p.vGx * t + 0.5 * p.aGx * t * t, y: p.vGy * t + 0.5 * p.aGy * t * t };
  const vG = { x: p.vGx + p.aGx * t, y: p.vGy + p.aGy * t };
  const aG = { x: p.aGx, y: p.aGy };
  const M = masseSolide(p.forme);
  const points = pts.map((q) => {
    const rx = c * q.x - s * q.y;
    const ry = s * q.x + c * q.y;
    const vrx = -p.omega * ry;
    const vry = p.omega * rx;
    return {
      nom: q.nom,
      m: q.m,
      x: G.x + rx,
      y: G.y + ry,
      vx: vG.x + vrx,
      vy: vG.y + vry,
      // a_i = a_G + α ∧ r − ω² r  (α = 0 : rotation uniforme)
      ax: aG.x - p.omega * p.omega * rx,
      ay: aG.y - p.omega * p.omega * ry,
      rx,
      ry,
      vrx,
      vry,
    };
  });
  const J = momentInertieG(p.forme);
  const EcTrans = 0.5 * M * (vG.x * vG.x + vG.y * vG.y);
  const EcRot = 0.5 * J * p.omega * p.omega;
  return { t, G, vG, aG, theta: th, points, p: { x: M * vG.x, y: M * vG.y }, EcTrans, EcRot, Ec: EcTrans + EcRot };
}

/** Énergie cinétique calculée directement : Σ ½ m_i v_i² (doit égaler EcTrans + EcRot : théorème de König). */
export const energieCinetiqueDirecte = (e: EtatSolide) => e.points.reduce((a, q) => a + 0.5 * q.m * (q.vx * q.vx + q.vy * q.vy), 0);
/** Quantité de mouvement calculée directement : Σ m_i v_i. */
export const quantiteMouvementDirecte = (e: EtatSolide) => ({ x: e.points.reduce((a, q) => a + q.m * q.vx, 0), y: e.points.reduce((a, q) => a + q.m * q.vy, 0) });
export const distancePoints = (e: EtatSolide, i: number, j: number) => Math.hypot(e.points[i].x - e.points[j].x, e.points[i].y - e.points[j].y);
export const normeVitesse = (q: { vx: number; vy: number }) => Math.hypot(q.vx, q.vy);

/** Période de rotation (s), ou null si ω = 0. */
export const periodeRotation = (omega: number) => (Math.abs(omega) < EPS ? null : (2 * Math.PI) / Math.abs(omega));

// ===========================================================================================================================
// 5. Lancer d'une règle : G en chute libre parabolique, rotation uniforme autour de G
// ===========================================================================================================================

export interface ParamsRegle {
  /** longueur AB (m) */
  L: number;
  /** masse (kg) : sans influence sur le mouvement, utilisée pour le poids */
  m: number;
  /** altitude initiale de G (m) au-dessus du sol (y = 0) */
  y0: number;
  v0: number;
  /** angle de lancement de G au-dessus de l'horizontale (degrés) */
  beta: number;
  /** angle initial de la règle avec l'horizontale (degrés) */
  theta0: number;
  /** vitesse angulaire (rad/s, > 0 : sens trigonométrique) */
  omega: number;
  g: number;
}
/** Proportions relevées sur le schéma « trajectoire-centre-inertie » du cours : L = 0,70 m, G part avec (7 ; 5) m/s en 1 s, θ0 = 20°, un tour par seconde. */
export const REGLE_DEFAUT: ParamsRegle = { L: 0.7, m: 0.2, y0: 0.5, v0: 8.6, beta: 35.5, theta0: 20, omega: 6.28, g: G_DEFAUT };
export const T_MAX_REGLE = 10;

export interface Vec2 {
  x: number;
  y: number;
}
export interface EtatRegle {
  t: number;
  G: Vec2;
  vG: Vec2;
  aG: Vec2;
  /** angle de la règle avec l'horizontale (rad) */
  theta: number;
  A: Vec2;
  B: Vec2;
  vA: Vec2;
  vB: Vec2;
  /** longueur AB calculée à partir des positions */
  AB: number;
  /** poids P = m g (N), vertical vers le bas */
  poids: number;
}

export function etatRegle(p: ParamsRegle, t: number): EtatRegle {
  const b = rad(p.beta);
  const th = rad(p.theta0) + p.omega * t;
  const vx0 = p.v0 * Math.cos(b);
  const vy0 = p.v0 * Math.sin(b);
  const G = { x: vx0 * t, y: p.y0 + vy0 * t - 0.5 * p.g * t * t };
  const vG = { x: vx0, y: vy0 - p.g * t };
  const h = p.L / 2;
  const c = Math.cos(th);
  const sn = Math.sin(th);
  const A = { x: G.x - h * c, y: G.y - h * sn };
  const B = { x: G.x + h * c, y: G.y + h * sn };
  // v = vG + ω ∧ GA, avec ω∧(rx, ry) = ω(−ry, rx)
  const vA = { x: vG.x + p.omega * h * sn, y: vG.y - p.omega * h * c };
  const vB = { x: vG.x - p.omega * h * sn, y: vG.y + p.omega * h * c };
  return { t, G, vG, aG: { x: 0, y: -p.g }, theta: th, A, B, vA, vB, AB: Math.hypot(B.x - A.x, B.y - A.y), poids: p.m * p.g };
}

/** Altitude de l'extrémité la plus basse. */
export const altitudeMinRegle = (p: ParamsRegle, t: number) => {
  const e = etatRegle(p, t);
  return Math.min(e.A.y, e.B.y);
};

/** Premier instant où une extrémité touche le sol (y = 0) ; 0 si la règle touche déjà le sol au départ ; null si aucun contact avant T_MAX_REGLE. */
export function instantContactRegle(p: ParamsRegle): number | null {
  if (altitudeMinRegle(p, 0) <= 0) return 0;
  const dt = 0.002;
  let prec = 0;
  for (let t = dt; t <= T_MAX_REGLE + 1e-9; t += dt) {
    if (altitudeMinRegle(p, t) <= 0) {
      let lo = prec;
      let hi = t;
      for (let i = 0; i < 60; i++) {
        const mid = (lo + hi) / 2;
        if (altitudeMinRegle(p, mid) <= 0) hi = mid;
        else lo = mid;
      }
      return hi;
    }
    prec = t;
  }
  return null;
}
/** Durée de l'animation : jusqu'au premier contact avec le sol (aucun modèle de choc n'est développé). */
export const dureeRegle = (p: ParamsRegle) => instantContactRegle(p) ?? T_MAX_REGLE;
/** Vrai si la règle touche le sol dès l'instant initial : réglage à corriger. */
export const regleAuSolDepart = (p: ParamsRegle) => altitudeMinRegle(p, 0) <= 0;

/** Positions de la règle à intervalles de temps égaux `dt` (chronophotographie), jusqu'au contact avec le sol. */
export function chronophotographieRegle(p: ParamsRegle, dt: number, tMax = dureeRegle(p)): EtatRegle[] {
  const n = Math.min(60, Math.floor(tMax / dt + 1e-9));
  return Array.from({ length: n + 1 }, (_, k) => etatRegle(p, k * dt));
}
