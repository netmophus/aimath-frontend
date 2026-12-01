/**
 * Moteur « travail et énergie cinétique » (laboratoire de dynamique enrichi, phase 3) : fonctions pures, unités SI.
 *
 * Trois configurations : plan horizontal avec force oblique, plan incliné, mouvement circulaire uniforme.
 * Le mouvement vient des moteurs existants (`simulerRectiligne` pour les deux premières, cinématique du cercle pour la troisième).
 * Le bilan est ensuite construit de manière INDÉPENDANTE :
 *   - E_c(t) = ½ m v² à partir de la vitesse fournie par le moteur dynamique ;
 *   - chaque travail W_F(t) = ∫ F·v dt est intégré à partir des VECTEURS force et vitesse (produit scalaire), sans jamais utiliser E_c.
 * L'écart ε(t) = ΔE_c − ΣW est donc une vraie vérification numérique du théorème de l'énergie cinétique.
 *
 * L'intégrale est exacte : sur chaque sous-intervalle, la force (évaluée au milieu) est constante et la vitesse est affine (accélération
 * constante par morceaux) ; la grille contient tous les changements de régime.
 */
import { rad } from "@/lib/dynamique";
import { G_DEFAUT, simulerRectiligne, type ParamsPlanFrottement, type Trajet1D } from "@/lib/dynamiqueSolide";
import { accelerationCentripeteApp } from "@/lib/dynamiqueApplications";

const EPS = 1e-9;

export type ConfigurationEnergie = "horizontal" | "incline" | "circulaire";
export const CONFIGURATIONS_ENERGIE: ConfigurationEnergie[] = ["horizontal", "incline", "circulaire"];
export const estConfigurationEnergie = (c: string): c is ConfigurationEnergie => (CONFIGURATIONS_ENERGIE as string[]).includes(c);

export interface ParamsHorizontal {
  m: number;
  /** vitesse initiale algébrique (m/s, > 0 vers la droite) */
  v0: number;
  /** norme de la force appliquée (N, ≥ 0) */
  F: number;
  /** angle de la force avec l'horizontale (°, positif vers le haut), de −80 à 80 */
  beta: number;
  mus: number;
  muk: number;
  g: number;
  /** distance disponible de part et d'autre de la position initiale (m) */
  d: number;
}
export const HORIZONTAL_DEFAUT: ParamsHorizontal = { m: 2, v0: 0, F: 6, beta: 0, mus: 0, muk: 0, g: G_DEFAUT, d: 5 };

export interface ParamsInclineE extends ParamsPlanFrottement {
  /** force supplémentaire parallèle au plan, algébrique (N, > 0 vers le bas de la pente) */
  Fplan: number;
}
export const INCLINE_ENERGIE_DEFAUT: ParamsInclineE = { m: 4, alpha: 30, g: 9.81, mus: 0, muk: 0, v0: 0, L: 9.81, x0: 0, Fplan: 0 };
/** Exemple numérique du cours : 4 kg, 30°, sans frottement, lâché sans vitesse, 9,81 m parcourus. */
export const INCLINE_COURS_ENERGIE: ParamsInclineE = { ...INCLINE_ENERGIE_DEFAUT };

export interface ParamsCirculaire {
  m: number;
  R: number;
  /** vitesse (m/s, > 0), constante en norme */
  v: number;
  g: number;
}
export const CIRCULAIRE_DEFAUT: ParamsCirculaire = { m: 1, R: 2, v: 4, g: G_DEFAUT };

export interface InitialEnergie {
  horizontal?: ParamsHorizontal;
  incline?: ParamsInclineE;
  circulaire?: ParamsCirculaire;
  configuration?: ConfigurationEnergie;
}

export interface Vec2 {
  x: number;
  y: number;
}

export type IdForce = "F" | "P" | "N" | "f" | "Rres";
export const SYMBOLE_FORCE: Record<IdForce, string> = { F: "F", P: "P", N: "R_N", f: "f", Rres: "ΣF" };
export const LIBELLE_FORCE: Record<IdForce, string> = {
  F: "force appliquée",
  P: "poids",
  N: "réaction normale",
  f: "frottement",
  Rres: "résultante",
};

export interface ModeleEnergie {
  configuration: ConfigurationEnergie;
  m: number;
  g: number;
  duree: number;
  /** vitesse vectorielle de G à l'instant t */
  vitesse: (t: number) => Vec2;
  /** position de G (repère du dessin : x vers la droite, y vers le haut) */
  position: (t: number) => Vec2;
  /** forces vectorielles agissant à l'instant t ; `sous` = instant milieu d'un sous-intervalle (forces constantes sur ce sous-intervalle) */
  forces: (t: number) => Partial<Record<IdForce, Vec2>>;
  /** instants où la force ou le régime change (pour découper l'intégration) */
  ruptures: number[];
  /** coordonnée curviligne algébrique (m) : x (plan horizontal), position sur la pente, arc parcouru */
  abscisse: (t: number) => number;
  /** régime lisible : "glissement" | "maintenu" | "repos" | "mouvement circulaire" | "butée" */
  regime: (t: number) => string;
  /** message d'arrêt de l'expérience (butée, arrêt) ou null */
  fin: "duree" | "butee" | "arret";
  tFin: number;
  /** réaction normale initiale (N) pour contrôle */
  N: number;
  /** le modèle de contact est-il valide ? (réaction normale ≥ 0) */
  contactValide: boolean;
}

// ===========================================================================================================================
// Construction des modèles
// ===========================================================================================================================

/** Réaction normale d'un plan horizontal soumis à une force oblique : R_N = m g − F sin β (contact maintenu, a_y = 0). */
export const reactionHorizontale = (p: ParamsHorizontal) => p.m * p.g - p.F * Math.sin(rad(p.beta));
/** Force minimale qui fait décoller le solide du plan (R_N = 0) : F = m g / sin β (β > 0). null si β ≤ 0. */
export const forceDecollage = (p: ParamsHorizontal) => (p.beta > EPS ? (p.m * p.g) / Math.sin(rad(p.beta)) : null);

function dureeUtile(tr: Trajet1D, plafond: number): number {
  if (tr.fin !== "duree") return Math.max(0.5, tr.tFin);
  const dernier = tr.segments[tr.segments.length - 1];
  if (dernier && dernier.regime !== "glissement") return Math.max(2, Math.min(plafond, dernier.t0 + 1.5));
  return plafond;
}

function ruptures1D(tr: Trajet1D): number[] {
  return tr.segments.flatMap((s) => [s.t0, s.t1]);
}

export function modeleHorizontal(p: ParamsHorizontal): ModeleEnergie {
  const N = reactionHorizontale(p);
  const contactValide = N >= -EPS;
  const Nc = Math.max(0, N);
  const b = rad(p.beta);
  const Fx = p.F * Math.cos(b);
  const Fy = p.F * Math.sin(b);
  const tr = simulerRectiligne({
    m: p.m,
    N: Nc,
    mus: p.mus,
    muk: Math.min(p.muk, p.mus),
    x0: 0,
    v0: p.v0,
    forces: [{ t: 0, F: Fx }],
    min: -p.d,
    max: p.d,
    duree: 8,
  });
  const duree = dureeUtile(tr, 8);
  return {
    configuration: "horizontal",
    m: p.m,
    g: p.g,
    duree,
    vitesse: (t) => ({ x: tr.v(t), y: 0 }),
    position: (t) => ({ x: tr.x(t), y: 0 }),
    forces: (t) => {
      const s = tr.segmentA(t);
      return { F: { x: Fx, y: Fy }, P: { x: 0, y: -p.m * p.g }, N: { x: 0, y: Nc }, f: { x: s.f, y: 0 } };
    },
    ruptures: ruptures1D(tr),
    abscisse: tr.x,
    regime: (t) => {
      const r = tr.regime(t);
      return r === "glissement" ? "glissement" : r === "bloque" ? "maintenu au repos" : "repos";
    },
    fin: tr.fin === "duree" ? "duree" : "butee",
    tFin: Math.min(duree, tr.fin === "duree" ? duree : tr.tFin),
    N: Nc,
    contactValide,
  };
}

export function modeleIncline(p: ParamsInclineE): ModeleEnergie {
  const al = rad(p.alpha);
  const N = p.m * p.g * Math.cos(al);
  const Pt = p.m * p.g * Math.sin(al);
  const tr = simulerRectiligne({
    m: p.m,
    N,
    mus: p.mus,
    muk: p.muk,
    x0: p.x0,
    v0: p.v0,
    forces: [{ t: 0, F: Pt + p.Fplan }],
    min: 0,
    max: p.L,
    duree: 12,
  });
  const duree = dureeUtile(tr, 12);
  // vecteurs unitaires : u le long de la pente vers le bas, n normal sortant
  const u: Vec2 = { x: Math.cos(al), y: -Math.sin(al) };
  const n: Vec2 = { x: Math.sin(al), y: Math.cos(al) };
  const mul = (v: Vec2, k: number): Vec2 => ({ x: v.x * k, y: v.y * k });
  return {
    configuration: "incline",
    m: p.m,
    g: p.g,
    duree,
    vitesse: (t) => mul(u, tr.v(t)),
    position: (t) => mul(u, tr.x(t) - p.x0),
    forces: (t) => {
      const s = tr.segmentA(t);
      return { F: mul(u, p.Fplan), P: { x: 0, y: -p.m * p.g }, N: mul(n, N), f: mul(u, s.f) };
    },
    ruptures: ruptures1D(tr),
    abscisse: tr.x,
    regime: (t) => {
      const r = tr.regime(t);
      return r === "glissement" ? "glissement" : r === "bloque" ? "maintenu au repos" : "repos";
    },
    fin: tr.fin === "duree" ? "duree" : "butee",
    tFin: Math.min(duree, tr.fin === "duree" ? duree : tr.tFin),
    N,
    contactValide: true,
  };
}

/** Période d'un tour : T = 2πR / v. */
export const periodeCirculaire = (p: ParamsCirculaire) => (2 * Math.PI * p.R) / p.v;

export function modeleCirculaire(p: ParamsCirculaire): ModeleEnergie {
  const w = p.v / p.R;
  const Fc = p.m * accelerationCentripeteApp(p.v, p.R);
  const T = periodeCirculaire(p);
  const duree = Math.min(T, 12);
  return {
    configuration: "circulaire",
    m: p.m,
    g: p.g,
    duree,
    vitesse: (t) => ({ x: -p.v * Math.sin(w * t), y: p.v * Math.cos(w * t) }),
    position: (t) => ({ x: p.R * Math.cos(w * t), y: p.R * Math.sin(w * t) }),
    forces: (t) => ({ Rres: { x: -Fc * Math.cos(w * t), y: -Fc * Math.sin(w * t) } }),
    ruptures: [0, duree],
    abscisse: (t) => p.v * t,
    regime: () => "mouvement circulaire uniforme",
    fin: "duree",
    tFin: duree,
    N: 0,
    contactValide: true,
  };
}

// ===========================================================================================================================
// Analyse énergétique indépendante
// ===========================================================================================================================

export interface AnalyseEnergie {
  modele: ModeleEnergie;
  t: number[];
  /** travail cumulé de chaque force (J) aux instants de la grille */
  W: Partial<Record<IdForce, number[]>>;
  /** distance réellement parcourue ∫|v|dt (m) */
  s: number[];
  Ec: number[];
}

const NB = 900;

export function analyserEnergie(modele: ModeleEnergie): AnalyseEnergie {
  const T = modele.tFin;
  const instants = new Set<number>();
  for (let i = 0; i <= NB; i++) instants.add((T * i) / NB);
  for (const r of modele.ruptures) if (r > EPS && r < T - EPS) instants.add(r);
  const t = [...instants].sort((a, b) => a - b);
  const ids = Object.keys(modele.forces(Math.min(T / 2, 1e-3))) as IdForce[];
  const W: Partial<Record<IdForce, number[]>> = {};
  for (const id of ids) W[id] = [0];
  const s = [0];
  const Ec: number[] = [];
  const vNorme = (t0: number) => Math.hypot(modele.vitesse(t0).x, modele.vitesse(t0).y);
  Ec.push(0.5 * modele.m * vNorme(0) ** 2);
  for (let i = 1; i < t.length; i++) {
    const a = t[i - 1];
    const b = t[i];
    const dt = b - a;
    const va = modele.vitesse(a);
    const vb = modele.vitesse(b);
    const vm = { x: (va.x + vb.x) / 2, y: (va.y + vb.y) / 2 };
    const F = modele.forces((a + b) / 2);
    for (const id of ids) {
      const f = F[id] ?? { x: 0, y: 0 };
      W[id]!.push(W[id]![i - 1] + (f.x * vm.x + f.y * vm.y) * dt);
    }
    // distance parcourue : la vitesse est affine par morceaux, on intègre |v| (le signe ne change qu'aux arrêts, qui sont des ruptures)
    s.push(s[i - 1] + (Math.hypot(va.x, va.y) + Math.hypot(vb.x, vb.y)) * 0.5 * dt);
    Ec.push(0.5 * modele.m * vNorme(b) ** 2);
  }
  return { modele, t, W, s, Ec };
}

export interface EtatEnergie {
  t: number;
  position: Vec2;
  vitesse: Vec2;
  v: number;
  abscisse: number;
  distance: number;
  Ec0: number;
  Ec: number;
  dEc: number;
  /** travaux cumulés depuis t = 0 */
  W: Partial<Record<IdForce, number>>;
  Wtot: number;
  /** puissances instantanées F·v */
  puissance: Partial<Record<IdForce, number>>;
  Ptot: number;
  /** écart ε = ΔE_c − ΣW */
  ecart: number;
  forces: Partial<Record<IdForce, Vec2>>;
  regime: string;
}

/** Indice i tel que t[i] ≤ x < t[i+1] (grille croissante). */
function indice(t: number[], x: number): number {
  let lo = 0;
  let hi = t.length - 1;
  if (x >= t[hi]) return hi;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (t[mid] <= x) lo = mid;
    else hi = mid;
  }
  return lo;
}

export function etatEnergie(a: AnalyseEnergie, tt: number): EtatEnergie {
  const m = a.modele;
  const t = Math.min(Math.max(0, tt), m.tFin);
  const v = m.vitesse(t);
  const norme = Math.hypot(v.x, v.y);
  const forces = m.forces(t);
  const W: Partial<Record<IdForce, number>> = {};
  const puissance: Partial<Record<IdForce, number>> = {};
  let Wtot = 0;
  let Ptot = 0;
  // Intégrale exacte jusqu'à t : valeur cumulée au dernier point de grille + dernier sous-intervalle (force constante, vitesse affine).
  const i0 = indice(a.t, t);
  const t0 = a.t[i0];
  const dtp = t - t0;
  const v0 = m.vitesse(t0);
  const vmoy = { x: (v0.x + v.x) / 2, y: (v0.y + v.y) / 2 };
  const Fmilieu = dtp > 0 ? m.forces(t0 + dtp / 2) : {};
  for (const id of Object.keys(forces) as IdForce[]) {
    const fm = Fmilieu[id] ?? { x: 0, y: 0 };
    W[id] = a.W[id]![i0] + (fm.x * vmoy.x + fm.y * vmoy.y) * dtp;
    const f = forces[id]!;
    puissance[id] = f.x * v.x + f.y * v.y;
    Wtot += W[id]!;
    Ptot += puissance[id]!;
  }
  const Ec = 0.5 * m.m * norme * norme;
  const Ec0 = a.Ec[0];
  return {
    t,
    position: m.position(t),
    vitesse: v,
    v: norme,
    abscisse: m.abscisse(t),
    distance: a.s[i0] + ((Math.hypot(v0.x, v0.y) + norme) / 2) * dtp,
    Ec0,
    Ec,
    dEc: Ec - Ec0,
    W,
    Wtot,
    puissance,
    Ptot,
    ecart: Ec - Ec0 - Wtot,
    forces,
    regime: m.regime(t),
  };
}

/** Plus grand écart |ΔE_c − ΣW| sur toute l'expérience (contrôle numérique). */
export function ecartMaxEnergie(a: AnalyseEnergie): number {
  let max = 0;
  for (let i = 0; i < a.t.length; i++) {
    let w = 0;
    for (const id of Object.keys(a.W) as IdForce[]) w += a.W[id]![i];
    max = Math.max(max, Math.abs(a.Ec[i] - a.Ec[0] - w));
  }
  return max;
}

export interface BarreCascade {
  id: string;
  libelle: string;
  /** niveau de départ et d'arrivée de la barre (J) : le signe du travail se lit dans le sens de la barre */
  y0: number;
  y1: number;
  type: "energie" | "travail";
}

/** Diagramme en cascade : E_c initiale, puis chaque travail (positif : barre montante, négatif : barre descendante), puis E_c finale. */
export function cascadeEnergie(e: EtatEnergie): BarreCascade[] {
  const barres: BarreCascade[] = [{ id: "Ec0", libelle: "E_c initiale", y0: 0, y1: e.Ec0, type: "energie" }];
  let niveau = e.Ec0;
  for (const id of Object.keys(e.W) as IdForce[]) {
    const w = e.W[id]!;
    barres.push({ id, libelle: `W(${SYMBOLE_FORCE[id]})`, y0: niveau, y1: niveau + w, type: "travail" });
    niveau += w;
  }
  barres.push({ id: "Ec", libelle: "E_c finale", y0: 0, y1: e.Ec, type: "energie" });
  return barres;
}

// ===========================================================================================================================
// Aides pédagogiques
// ===========================================================================================================================

/** Travail du poids sur une descente rectiligne de longueur d : W = m g d sin α. */
export const travailPoidsPente = (m: number, g: number, d: number, alphaDeg: number) => m * g * d * Math.sin(rad(alphaDeg));
/** Travail d'une force constante sur un déplacement rectiligne : W = F d cos β. */
export const travailForceConstante = (F: number, d: number, betaDeg: number) => F * d * Math.cos(rad(betaDeg));
export const energieCinetique = (m: number, v: number) => 0.5 * m * v * v;

export function modeleDepuis(configuration: ConfigurationEnergie, init: InitialEnergie): ModeleEnergie {
  if (configuration === "horizontal") return modeleHorizontal(init.horizontal ?? HORIZONTAL_DEFAUT);
  if (configuration === "incline") return modeleIncline(init.incline ?? INCLINE_ENERGIE_DEFAUT);
  return modeleCirculaire(init.circulaire ?? CIRCULAIRE_DEFAUT);
}
