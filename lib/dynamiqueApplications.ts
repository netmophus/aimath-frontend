/**
 * Moteur physique des simulations d'application du laboratoire de dynamique (phase 2) : fonctions pures, unités SI,
 * indépendantes de React.
 *
 *  1. ascenseur : poids réel et poids apparent (réaction normale d'une balance) pour un mouvement vertical à accélération
 *     constante par morceaux ;
 *  2. poulies : machine d'Atwood et chariot relié à une masse suspendue (avec frottement statique / cinétique) ;
 *  3. virage : adhérence d'un véhicule sur une route horizontale (mouvement circulaire uniforme) ;
 *  4. pendule conique : mouvement circulaire uniforme produit par le poids et la tension du fil.
 *
 * Les anciens modèles (`lib/dynamique.ts`) restent inchangés : ils servent aux blocs et aux onglets historiques.
 */
import { deg, rad } from "@/lib/dynamique";
import { simulerRectiligne, type Trajet1D } from "@/lib/dynamiqueSolide";

const EPS = 1e-9;
export const KMH_PAR_MS = 3.6;
export const kmhVersMs = (v: number) => v / KMH_PAR_MS;
export const msVersKmh = (v: number) => v * KMH_PAR_MS;
const fini = (x: number) => (Number.isFinite(x) ? x : 0);

// ===========================================================================================================================
// 1. Ascenseur : poids réel et poids apparent
// ===========================================================================================================================

/** Sens du déplacement : +1 vers le haut, −1 vers le bas (axe vertical orienté vers le haut). */
export type SensAscenseur = 1 | -1;

export interface ParamsAscenseur {
  /** masse de la personne (kg) */
  m: number;
  /** intensité de l'accélération pendant les phases d'accélération et de freinage (m/s²), 0 ≤ a ≤ g */
  a: number;
  /** vitesse maximale en valeur absolue (m/s) */
  vmax: number;
  sens: SensAscenseur;
  /** durée MAXIMALE de la phase d'accélération (s) : elle s'arrête plus tôt si la vitesse maximale est atteinte */
  tA: number;
  /** durée de la phase à vitesse constante (s) */
  tB: number;
  /** durée MAXIMALE de la phase de freinage (s) : elle s'arrête plus tôt si la cabine s'immobilise */
  tC: number;
  g: number;
}

export const ASCENSEUR_DEFAUT: ParamsAscenseur = { m: 70, a: 2, vmax: 4, sens: 1, tA: 2, tB: 3, tC: 2, g: 10 };
/** durée d'observation d'un ascenseur qui ne bouge pas (s) */
export const DUREE_ASCENSEUR_REPOS = 4;

export type IdPhaseAscenseur = "acceleration" | "uniforme" | "freinage";

export interface PhaseAscenseur {
  id: IdPhaseAscenseur;
  t0: number;
  t1: number;
  /** accélération verticale a_y de la cabine (m/s², algébrique, axe vers le haut) */
  ay: number;
  /** y et v_y au début de la phase */
  y0: number;
  v0: number;
}

/** Intensité d'accélération effectivement utilisée : bornée par g (au-delà, la personne quitterait le plancher en descendant). */
export const accelerationEffective = (p: ParamsAscenseur) => Math.max(0, Math.min(p.a, p.g));

/**
 * Phases successives : accélération (a_y = sens·a jusqu'à la vitesse maximale ou pendant tA), vitesse constante (tB), puis freinage
 * (a_y opposée à la vitesse, jusqu'à l'arrêt ou pendant tC). Positions et vitesses sont continues aux jonctions.
 */
export function phasesAscenseur(p: ParamsAscenseur): PhaseAscenseur[] {
  const a = accelerationEffective(p);
  const phases: PhaseAscenseur[] = [];
  let t = 0;
  let y = 0;
  let v = 0;
  const ajouter = (id: IdPhaseAscenseur, d: number, ay: number) => {
    if (!(d > EPS)) return;
    phases.push({ id, t0: t, t1: t + d, ay, y0: y, v0: v });
    y += v * d + 0.5 * ay * d * d;
    v += ay * d;
    t += d;
  };
  if (a > EPS && p.vmax > EPS) ajouter("acceleration", Math.min(p.tA, p.vmax / a), p.sens * a);
  if (Math.abs(v) > EPS) ajouter("uniforme", p.tB, 0);
  if (a > EPS && Math.abs(v) > EPS) ajouter("freinage", Math.min(p.tC, Math.abs(v) / a), -Math.sign(v) * a);
  return phases;
}

export function dureeAscenseur(p: ParamsAscenseur): number {
  const ph = phasesAscenseur(p);
  const fin = ph.length ? ph[ph.length - 1].t1 : 0;
  return fin > EPS ? fin : DUREE_ASCENSEUR_REPOS;
}

export interface EtatAscenseur {
  /** altitude du plancher de la cabine par rapport au départ (m) */
  y: number;
  /** vitesse verticale (m/s, > 0 vers le haut) */
  v: number;
  /** accélération verticale (m/s²) */
  ay: number;
  /** poids réel P = m g (N) */
  P: number;
  /** réaction normale du plancher R_N = m (g + a_y) (N), jamais négative */
  R: number;
  /** indication de la balance étalonnée avec la valeur de g du modèle : R_N / g (kg) */
  mApparente: number;
  /** rapport R_N / P */
  rapport: number;
  phase: IdPhaseAscenseur | "repos" | "vitesse-constante";
  /** vrai si R_N = 0 (impesanteur apparente) */
  impesanteur: boolean;
}

export function etatAscenseur(p: ParamsAscenseur, t: number, phases: PhaseAscenseur[] = phasesAscenseur(p)): EtatAscenseur {
  const P = p.m * p.g;
  let y = 0;
  let v = 0;
  let ay = 0;
  let phase: EtatAscenseur["phase"] = "repos";
  const dernier = phases[phases.length - 1];
  const tt = Math.max(0, t);
  if (dernier && tt >= dernier.t1) {
    const d = dernier.t1 - dernier.t0;
    y = dernier.y0 + dernier.v0 * d + 0.5 * dernier.ay * d * d;
    v = dernier.v0 + dernier.ay * d;
    // après la dernière phase : mouvement uniforme à la vitesse atteinte (ou repos)
    y += v * (tt - dernier.t1);
    phase = Math.abs(v) > EPS ? "vitesse-constante" : "repos";
  } else {
    const sg = phases.find((q) => tt <= q.t1 + EPS);
    if (sg) {
      const d = tt - sg.t0;
      y = sg.y0 + sg.v0 * d + 0.5 * sg.ay * d * d;
      v = sg.v0 + sg.ay * d;
      ay = sg.ay;
      phase = sg.id;
    }
  }
  const R = Math.max(0, p.m * (p.g + ay));
  return { y: fini(y), v: fini(v), ay, P, R, mApparente: R / p.g, rapport: P > 0 ? R / P : 0, phase, impesanteur: R < 1e-9 };
}

/** Réaction normale (poids apparent) pour une accélération verticale donnée : R_N = m (g + a_y) ≥ 0. */
export const reactionAscenseur = (m: number, g: number, ay: number) => Math.max(0, m * (g + ay));
/** Accélération verticale pour laquelle la balance indique `mApp` (kg) : a_y = g (mApp / m − 1). */
export const accelerationPourBalance = (m: number, g: number, mApp: number) => g * (mApp / m - 1);

/** Étendue verticale parcourue pendant toute l'expérience (m) : sert à cadrer la gaine de façon stable. */
export function etendueAscenseur(p: ParamsAscenseur): { ymin: number; ymax: number } {
  const ph = phasesAscenseur(p);
  const d = dureeAscenseur(p);
  let ymin = 0;
  let ymax = 0;
  for (let i = 0; i <= 80; i++) {
    const y = etatAscenseur(p, (d * i) / 80, ph).y;
    ymin = Math.min(ymin, y);
    ymax = Math.max(ymax, y);
  }
  return { ymin, ymax };
}

// ===========================================================================================================================
// 2. Poulies
// ===========================================================================================================================

// --- 2.A Machine d'Atwood (axe orienté vers le bas pour m2) ---------------------------------------------------------------

export interface ParamsAtwoodApp {
  m1: number;
  m2: number;
  g: number;
  /** distance que chaque solide peut parcourir avant de rencontrer le sol ou la poulie (m) */
  course: number;
}
export const ATWOOD_APP_DEFAUT: ParamsAtwoodApp = { m1: 0.5, m2: 0.8, g: 10, course: 1 };

/** a = (m2 − m1) g / (m1 + m2) : algébrique, > 0 quand m2 descend. */
export const accelerationAtwoodApp = (p: ParamsAtwoodApp) => ((p.m2 - p.m1) * p.g) / (p.m1 + p.m2);
/** T = 2 m1 m2 g / (m1 + m2) */
export const tensionAtwoodApp = (p: ParamsAtwoodApp) => (2 * p.m1 * p.m2 * p.g) / (p.m1 + p.m2);

export interface TrajetAtwoodApp {
  a: number;
  T: number;
  tFin: number;
  /** vrai si le mouvement s'arrête sur la course disponible */
  butee: boolean;
  /** déplacement vers le bas de m2 (= déplacement vers le haut de m1), borné à la course (m) */
  x: (t: number) => number;
  v: (t: number) => number;
}

export function trajetAtwoodApp(p: ParamsAtwoodApp, duree = 4): TrajetAtwoodApp {
  const a = accelerationAtwoodApp(p);
  const T = tensionAtwoodApp(p);
  const tButee = Math.abs(a) > EPS ? Math.sqrt((2 * p.course) / Math.abs(a)) : Infinity;
  const butee = tButee <= duree;
  const tFin = butee ? tButee : duree;
  const c = (t: number) => Math.min(Math.max(t, 0), tFin);
  return { a, T, tFin, butee, x: (t) => 0.5 * a * c(t) ** 2, v: (t) => a * c(t) };
}

// --- 2.B Chariot sur une table et masse suspendue ----------------------------------------------------------------------------

export interface ParamsChariot {
  /** masse du chariot A (kg) */
  m1: number;
  /** masse du solide suspendu B (kg) */
  m2: number;
  mus: number;
  muk: number;
  g: number;
  /** distance du chariot à la poulie au départ (m) : butée avant */
  longueur: number;
  /** hauteur de chute disponible pour B (m) */
  hauteur: number;
  /** vitesse initiale algébrique (m/s), > 0 vers la poulie */
  v0: number;
}
export const CHARIOT_DEFAUT: ParamsChariot = { m1: 0.5, m2: 0.2, mus: 0, muk: 0, g: 10, longueur: 2, hauteur: 1.5, v0: 0 };
/** longueur de table disponible derrière la position de départ du chariot (m) : butée arrière */
export const RECUL_TABLE = 1.5;
export const DUREE_CHARIOT = 6;

/** Course maximale vers la poulie : limitée par la table et par la hauteur de chute de B (le fil garde une longueur constante). */
export const courseAvantChariot = (p: ParamsChariot) => Math.min(p.longueur, p.hauteur);

export interface TrajetChariot {
  base: Trajet1D;
  /** déplacement x du chariot vers la poulie = descente de B (m) */
  x: (t: number) => number;
  v: (t: number) => number;
  a: (t: number) => number;
  /** tension du fil T = m2 (g − a), ≥ 0 si μ ≤ 1 (N) */
  T: (t: number) => number;
  /** frottement exercé par la table sur le chariot (N, algébrique selon +x) */
  f: (t: number) => number;
  regime: (t: number) => "repos" | "bloque" | "glissement";
  tFin: number;
  fin: "duree" | "butee-min" | "butee-max";
}

/**
 * Le système {chariot + masse suspendue} avec un fil tendu inextensible se comporte comme un seul solide de masse m1 + m2 sur une
 * trajectoire « dépliée » : la force motrice est le poids m2 g, la réaction normale du chariot m1 g limite le frottement.
 */
export function trajetChariot(p: ParamsChariot, duree = DUREE_CHARIOT): TrajetChariot {
  const muk = Math.min(p.muk, p.mus);
  const base = simulerRectiligne({
    m: p.m1 + p.m2,
    N: p.m1 * p.g,
    mus: p.mus,
    muk,
    x0: 0,
    v0: p.v0,
    forces: [{ t: 0, F: p.m2 * p.g }],
    min: -RECUL_TABLE,
    max: courseAvantChariot(p),
    duree,
  });
  return {
    base,
    x: base.x,
    v: base.v,
    a: base.a,
    T: (t) => p.m2 * (p.g - base.a(t)),
    f: base.frottement,
    regime: base.regime,
    tFin: base.tFin,
    fin: base.fin,
  };
}

/** Accélération sans frottement : a = m2 g / (m1 + m2). */
export const accelerationChariotSansFrottement = (p: ParamsChariot) => (p.m2 * p.g) / (p.m1 + p.m2);
/** Tension sans frottement : T = m1 m2 g / (m1 + m2). */
export const tensionChariotSansFrottement = (p: ParamsChariot) => (p.m1 * p.m2 * p.g) / (p.m1 + p.m2);
/** Le système démarre-t-il depuis le repos ? Condition : m2 g > μs m1 g, soit m2 > μs m1. */
export const chariotDemarre = (p: ParamsChariot) => p.m2 > p.mus * p.m1 + EPS;
/** Masse minimale du solide suspendu pour mettre le chariot en mouvement : m2 > μs m1. */
export const masseMinimaleSuspendue = (p: ParamsChariot) => p.mus * p.m1;
/** Accélération en glissement vers la poulie : a = (m2 g − μc m1 g) / (m1 + m2). */
export const accelerationChariotGlissement = (p: ParamsChariot) => ((p.m2 - Math.min(p.muk, p.mus) * p.m1) * p.g) / (p.m1 + p.m2);

// ===========================================================================================================================
// 3. Virage : adhérence sur une route horizontale
// ===========================================================================================================================

export interface ParamsVirageApp {
  /** masse du véhicule (kg) */
  m: number;
  /** vitesse (m/s) : l'interface la présente en km/h */
  v: number;
  /** rayon de la trajectoire du centre d'inertie (m) */
  R: number;
  /** coefficient maximal d'adhérence μs (sans unité) */
  mu: number;
  g: number;
}
export const VIRAGE_APP_DEFAUT: ParamsVirageApp = { m: 1000, v: kmhVersMs(54), R: 50, mu: 0.7, g: 10 };

export type EtatAdherence = "suffisante" | "limite" | "insuffisante";
/** seuil à partir duquel la limite d'adhérence est dite « atteinte » (rapport force nécessaire / force maximale) */
export const SEUIL_LIMITE_ADHERENCE = 0.98;

export interface BilanVirage {
  /** accélération centripète a_N = v²/R (m/s²) */
  aN: number;
  /** force horizontale nécessaire m v²/R (N) */
  Fnec: number;
  /** force maximale d'adhérence μs m g (N) */
  Fmax: number;
  /** rapport Fnec / Fmax */
  rapport: number;
  etat: EtatAdherence;
  /** vitesse limite théorique du modèle idéal sqrt(μs g R) (m/s) */
  vlim: number;
  vlimKmh: number;
  /** poids et réaction normale (N) : verticaux, de somme nulle */
  P: number;
  N: number;
  /** vitesse angulaire v/R (rad/s) et période 2πR/v (s) */
  omega: number;
  periode: number;
  /** vrai si le véhicule peut suivre la trajectoire circulaire */
  suit: boolean;
}

export function bilanVirage(p: ParamsVirageApp): BilanVirage {
  const aN = (p.v * p.v) / p.R;
  const Fnec = p.m * aN;
  const Fmax = p.mu * p.m * p.g;
  const rapport = Fmax > 0 ? Fnec / Fmax : Fnec > 0 ? Infinity : 0;
  // marge de 1e-9 : à la limite exacte, l'adhérence est tout juste suffisante
  const etat: EtatAdherence = rapport > 1 + 1e-9 ? "insuffisante" : rapport >= SEUIL_LIMITE_ADHERENCE ? "limite" : "suffisante";
  const vlim = Math.sqrt(p.mu * p.g * p.R);
  return {
    aN,
    Fnec,
    Fmax,
    rapport,
    etat,
    vlim,
    vlimKmh: msVersKmh(vlim),
    P: p.m * p.g,
    N: p.m * p.g,
    omega: p.v / p.R,
    periode: p.v > 0 ? (2 * Math.PI * p.R) / p.v : Infinity,
    suit: etat !== "insuffisante",
  };
}

/** Vitesse limite en fonction du rayon (courbe v_lim(R) à μs et g fixés). */
export const vitesseLimiteVirage = (mu: number, g: number, R: number) => Math.sqrt(mu * g * R);
/** Accélération centripète en fonction de la vitesse (m/s) pour un rayon donné. */
export const accelerationCentripeteApp = (v: number, R: number) => (v * v) / R;

/** Durée d'un tour (s), bornée pour garder une animation raisonnable. */
export function dureeVirage(p: ParamsVirageApp): number {
  const b = bilanVirage(p);
  if (!b.suit || !Number.isFinite(b.periode)) return 0.01;
  return Math.min(Math.max(b.periode, 2), 14);
}

/** Position angulaire (rad) du véhicule sur le cercle à l'instant t ; vaut 0 si l'adhérence est insuffisante (véhicule à l'arrêt de l'expérience). */
export function angleVirage(p: ParamsVirageApp, t: number): number {
  const b = bilanVirage(p);
  return b.suit ? b.omega * t : 0;
}

// ===========================================================================================================================
// 4. Pendule conique
// ===========================================================================================================================

export interface ParamsPenduleApp {
  m: number;
  /** longueur du fil (m) */
  L: number;
  /** angle du fil avec la verticale (degrés), 0 < α < 90 */
  alpha: number;
  g: number;
}
export const PENDULE_APP_DEFAUT: ParamsPenduleApp = { m: 0.1, L: 0.5, alpha: 30, g: 10 };
export const ALPHA_MIN = 1;
export const ALPHA_MAX = 85;

export interface BilanPendule {
  /** rayon du cercle R = L sin α (m) */
  R: number;
  /** profondeur du solide sous le point de suspension L cos α (m) */
  h: number;
  /** tension T = m g / cos α (N) */
  T: number;
  /** composantes de la tension : verticale T cos α (= m g) et radiale T sin α (= m v²/R) */
  Tz: number;
  Tr: number;
  P: number;
  /** vitesse v = sqrt(g R tan α) (m/s) */
  v: number;
  aN: number;
  omega: number;
  /** période T_p = 2π sqrt(L cos α / g) (s) et fréquence f = 1/T_p (Hz) */
  periode: number;
  frequence: number;
}

/** Bilan du mouvement circulaire uniforme ; les angles 0° et 90° sont exclus (pas de mouvement conique). */
export function bilanPendule(p: ParamsPenduleApp): BilanPendule {
  const a = rad(Math.min(Math.max(p.alpha, ALPHA_MIN), ALPHA_MAX));
  const R = p.L * Math.sin(a);
  const T = (p.m * p.g) / Math.cos(a);
  const v = Math.sqrt(p.g * R * Math.tan(a));
  const omega = Math.sqrt(p.g / (p.L * Math.cos(a)));
  const periode = 2 * Math.PI * Math.sqrt((p.L * Math.cos(a)) / p.g);
  return { R, h: p.L * Math.cos(a), T, Tz: T * Math.cos(a), Tr: T * Math.sin(a), P: p.m * p.g, v, aN: (v * v) / R, omega, periode, frequence: 1 / periode };
}

/** Angle correspondant à une vitesse angulaire donnée : cos α = g / (L ω²), possible seulement si ω² > g / L et 1° ≤ α ≤ 85°. */
export function alphaDepuisOmega(L: number, g: number, omega: number): number | null {
  const c = g / (L * omega * omega);
  if (!(c < 1) || !(c > 0)) return null;
  const alpha = deg(Math.acos(c));
  // 0° et 90° sont exclus : pas de mouvement conique (fil vertical ou horizontal)
  return alpha < ALPHA_MIN || alpha > ALPHA_MAX ? null : alpha;
}

/** Courbes paramétriques : une seule grandeur varie, les autres restent constantes (voir les légendes de l'interface). */
export const tensionSelonAngle = (m: number, g: number, alphaDeg: number) => (m * g) / Math.cos(rad(alphaDeg));
export const vitesseSelonAngle = (L: number, g: number, alphaDeg: number) => Math.sqrt(g * L * Math.sin(rad(alphaDeg)) * Math.tan(rad(alphaDeg)));
export const periodeSelonLongueur = (L: number, g: number, alphaDeg: number) => 2 * Math.PI * Math.sqrt((L * Math.cos(rad(alphaDeg))) / g);

/** Durée d'animation : deux tours, bornée (s). */
export const dureePendule = (p: ParamsPenduleApp) => Math.min(Math.max(2 * bilanPendule(p).periode, 3), 16);
/** Phase (rad) du solide sur son cercle à l'instant t. */
export const phasePendule = (p: ParamsPenduleApp, t: number) => bilanPendule(p).omega * t;
