/**
 * Modèles scientifiques du parcours « Simuler pour comprendre » de la leçon « Mouvement du centre d'inertie d'un solide »
 * (Terminale C) qui ne sont pas déjà couverts par les modules `dynamique*.ts` : centre d'inertie de points matériels et
 * solide glissant sur une sphère (vitesse initiale quelconque, sans mouvement libre après la perte de contact).
 * Fonctions pures, unités SI, angles en radians dans le moteur.
 */

const EPS = 1e-9;
export const rad = (d: number) => (d * Math.PI) / 180;
export const deg = (r: number) => (r * 180) / Math.PI;

// --- Centre d'inertie -----------------------------------------------------------------------------------------------------

export interface PointMateriel {
  m: number;
  x: number;
  y: number;
}

export const masseTotale = (pts: PointMateriel[]) => pts.reduce((s, q) => s + q.m, 0);

/** Barycentre pondéré par les masses ; `null` si la masse totale n'est pas strictement positive. */
export function centreInertie(pts: PointMateriel[]): { x: number; y: number; M: number } | null {
  const M = masseTotale(pts);
  if (!(M > 0)) return null;
  return { x: pts.reduce((s, q) => s + q.m * q.x, 0) / M, y: pts.reduce((s, q) => s + q.m * q.y, 0) / M, M };
}

/** Centre géométrique (isobarycentre) : tous les points comptent pour la même masse. */
export function centreGeometrique(pts: PointMateriel[]): { x: number; y: number } | null {
  if (pts.length === 0) return null;
  return { x: pts.reduce((s, q) => s + q.x, 0) / pts.length, y: pts.reduce((s, q) => s + q.y, 0) / pts.length };
}

/** Somme Σ mᵢ GAᵢ (doit être le vecteur nul : relation barycentrique). */
export function sommeBarycentrique(pts: PointMateriel[]): { x: number; y: number } | null {
  const G = centreInertie(pts);
  if (!G) return null;
  return { x: pts.reduce((s, q) => s + q.m * (q.x - G.x), 0), y: pts.reduce((s, q) => s + q.m * (q.y - G.y), 0) };
}

export const PRESETS_CENTRE: Array<{ id: string; libelle: string; points: PointMateriel[] }> = [
  { id: "deux-egales", libelle: "Deux masses égales", points: [{ m: 4, x: -3, y: 0 }, { m: 4, x: 3, y: 0 }] },
  { id: "deux-differentes", libelle: "Deux masses différentes", points: [{ m: 2, x: 0, y: 0 }, { m: 6, x: 6, y: 0 }] },
  { id: "trois-alignees", libelle: "Trois masses alignées", points: [{ m: 2, x: -4, y: 1 }, { m: 3, x: 0, y: 1 }, { m: 5, x: 5, y: 1 }] },
  { id: "trois-non-alignees", libelle: "Trois masses non alignées", points: [{ m: 2, x: 0, y: 0 }, { m: 3, x: 6, y: 0 }, { m: 5, x: 2, y: 4 }] },
  { id: "symetrique", libelle: "Configuration symétrique", points: [{ m: 3, x: -4, y: -2 }, { m: 3, x: 4, y: -2 }, { m: 3, x: -4, y: 2 }, { m: 3, x: 4, y: 2 }] },
  { id: "asymetrique", libelle: "Configuration asymétrique", points: [{ m: 1, x: -5, y: 3 }, { m: 8, x: 3, y: -2 }, { m: 2, x: 6, y: 5 }, { m: 4, x: -2, y: -4 }, { m: 1, x: 0, y: 0 }] },
];

// --- Solide sur une sphère ---------------------------------------------------------------------------------------------------

export interface ParamsSphereMci {
  m: number;
  R: number;
  g: number;
  /** vitesse initiale au sommet, horizontale et tangente (m/s) */
  v0: number;
}
export const SPHERE_MCI_DEFAUT: ParamsSphereMci = { m: 0.6, R: 4.5, g: 10, v0: 3 };

/** Vitesse initiale maximale pour que le solide soit en contact au sommet : N₀ = mg − mv₀²/R ≥ 0. */
export const vitesseInitialeMax = (p: Pick<ParamsSphereMci, "R" | "g">) => Math.sqrt(p.g * p.R);

export const sphereHauteurDescendue = (R: number, theta: number) => R * (1 - Math.cos(theta));
export const sphereVitesse2 = (p: ParamsSphereMci, theta: number) => p.v0 * p.v0 + 2 * p.g * p.R * (1 - Math.cos(theta));
/** N(θ) = mg(3cosθ − 2) − m v₀²/R, valeur algébrique du modèle (non physique si négative). */
export const sphereReaction = (p: ParamsSphereMci, theta: number) => p.m * p.g * (3 * Math.cos(theta) - 2) - (p.m * p.v0 * p.v0) / p.R;
export const sphereAccTangentielle = (p: ParamsSphereMci, theta: number) => p.g * Math.sin(theta);
export const sphereAccNormale = (p: ParamsSphereMci, theta: number) => sphereVitesse2(p, theta) / p.R;
export const sphereEnergieCinetique = (p: ParamsSphereMci, theta: number) => 0.5 * p.m * sphereVitesse2(p, theta);
/** Énergie potentielle de pesanteur, origine au sommet A : Ep = −mgh. */
export const sphereEnergiePotentielle = (p: ParamsSphereMci, theta: number) => -p.m * p.g * sphereHauteurDescendue(p.R, theta);

export type EtatContactSphere = "impossible" | "immediat" | "detache";
export interface DetachementSphere {
  etat: EtatContactSphere;
  cosD: number;
  /** angle de perte de contact (rad) ; 0 si le contact est impossible ou immédiat */
  thetaD: number;
  vD: number;
  hD: number;
  N0: number;
}

/** Condition de perte de contact N = 0 : cos θd = (2 + v₀²/(gR))/3, calculée sans angle arrondi. */
export function detachementSphere(p: ParamsSphereMci): DetachementSphere {
  const rapport = (p.v0 * p.v0) / (p.g * p.R);
  const N0 = p.m * p.g * (1 - rapport);
  if (rapport > 1 + EPS) return { etat: "impossible", cosD: 1, thetaD: 0, vD: 0, hD: 0, N0 };
  const cosD = Math.min(1, (2 + rapport) / 3);
  if (rapport >= 1 - EPS) return { etat: "immediat", cosD: 1, thetaD: 0, vD: p.v0, hD: 0, N0: 0 };
  const thetaD = Math.acos(cosD);
  return { etat: "detache", cosD, thetaD, vD: Math.sqrt(p.g * p.R * cosD), hD: p.R * (1 - cosD), N0 };
}

export interface EchantillonSphere {
  t: number;
  theta: number;
  v: number;
  N: number;
}
export interface TrajetSphereMci {
  etat: EtatContactSphere;
  /** perturbation angulaire initiale utilisée pour sortir de l'équilibre instable (0 si v₀ > 0) */
  perturbation: number;
  echantillons: EchantillonSphere[];
  /** instant et état exacts de la perte de contact (détectés par bissection sur N = 0) */
  tD: number;
  thetaD: number;
  vD: number;
}

export const PERTURBATION_DEFAUT = rad(0.5);

/**
 * Intégration temporelle (RK4, pas 1 ms) de dθ/dt = v/R et dv/dt = g sin θ, à partir de θ₀ (0 si v₀ > 0, sinon une petite
 * perturbation explicite) ; N est évaluée à chaque pas à partir de l'ÉTAT (N = mg cosθ − mv²/R), indépendamment de la formule
 * fermée. L'intégration s'arrête exactement à N = 0 (bissection). Aucun mouvement libre n'est simulé.
 */
export function simulerSphereMci(p: ParamsSphereMci, pertu = PERTURBATION_DEFAUT, tMax = 60, pasEch = 0.01): TrajetSphereMci {
  const det = detachementSphere(p);
  if (det.etat === "impossible") return { etat: "impossible", perturbation: 0, echantillons: [], tD: 0, thetaD: 0, vD: 0 };
  const eps = p.v0 > EPS ? 0 : pertu;
  const N = (th: number, v: number) => p.m * p.g * Math.cos(th) - (p.m * v * v) / p.R;
  const f = (th: number, v: number): [number, number] => [v / p.R, p.g * Math.sin(th)];
  let th = eps;
  // énergie : à θ₀ = ε, la vitesse compatible avec l'énergie initiale vaut v₀ (départ avec v₀) ou celle d'une chute depuis ε
  let v = p.v0;
  const echantillons: EchantillonSphere[] = [{ t: 0, theta: th, v, N: N(th, v) }];
  if (det.etat === "immediat") return { etat: "immediat", perturbation: eps, echantillons, tD: 0, thetaD: 0, vD: p.v0 };
  const h = 0.001;
  let t = 0;
  let prochain = pasEch;
  const pas = (th0: number, v0: number, dt: number): [number, number] => {
    const [a1, b1] = f(th0, v0);
    const [a2, b2] = f(th0 + (dt / 2) * a1, v0 + (dt / 2) * b1);
    const [a3, b3] = f(th0 + (dt / 2) * a2, v0 + (dt / 2) * b2);
    const [a4, b4] = f(th0 + dt * a3, v0 + dt * b3);
    return [th0 + (dt / 6) * (a1 + 2 * a2 + 2 * a3 + a4), v0 + (dt / 6) * (b1 + 2 * b2 + 2 * b3 + b4)];
  };
  while (t < tMax) {
    const [th1, v1] = pas(th, v, h);
    if (N(th1, v1) <= 0) {
      let lo = 0;
      let hi = h;
      for (let i = 0; i < 60; i++) {
        const mid = (lo + hi) / 2;
        const [a, b] = pas(th, v, mid);
        if (N(a, b) > 0) lo = mid;
        else hi = mid;
      }
      const [a, b] = pas(th, v, lo);
      const tD = t + lo;
      echantillons.push({ t: tD, theta: a, v: b, N: Math.max(0, N(a, b)) });
      return { etat: "detache", perturbation: eps, echantillons, tD, thetaD: a, vD: b };
    }
    th = th1;
    v = v1;
    t += h;
    if (t >= prochain - 1e-12) {
      echantillons.push({ t, theta: th, v, N: N(th, v) });
      prochain += pasEch;
    }
  }
  return { etat: "detache", perturbation: eps, echantillons, tD: t, thetaD: th, vD: v };
}

/** Écart relatif d'énergie mécanique le long d'un trajet intégré (contrôle d'invariant). */
export function ecartEnergieMci(p: ParamsSphereMci, tr: TrajetSphereMci): number {
  const e0 = tr.echantillons[0];
  if (!e0) return 0;
  const Em = (e: EchantillonSphere) => 0.5 * p.m * e.v * e.v + p.m * p.g * p.R * Math.cos(e.theta);
  const ref = Em(e0);
  return tr.echantillons.reduce((mx, e) => Math.max(mx, Math.abs(Em(e) - ref)), 0) / Math.max(Math.abs(ref), 1e-12);
}

/** État interpolé linéairement à l'instant t (borné à [0, tD]). */
export function etatSphereMciA(tr: TrajetSphereMci, t: number): EchantillonSphere {
  const e = tr.echantillons;
  if (e.length === 0) return { t: 0, theta: 0, v: 0, N: 0 };
  if (t <= e[0].t) return e[0];
  if (t >= e[e.length - 1].t) return e[e.length - 1];
  let lo = 0;
  let hi = e.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (e[mid].t <= t) lo = mid;
    else hi = mid;
  }
  const a = e[lo];
  const b = e[hi];
  const w = (t - a.t) / (b.t - a.t || 1);
  return { t, theta: a.theta + w * (b.theta - a.theta), v: a.v + w * (b.v - a.v), N: a.N + w * (b.N - a.N) };
}
