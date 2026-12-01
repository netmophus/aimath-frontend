/**
 * Sphère enrichie (phase 3) : bilans énergétique et dynamique construits sur le moteur historique `simulerSphere`
 * (RK4 de θ'' = (g/R) sin θ jusqu'à N = 0, puis projectile continu en position et vitesse).
 *
 * Domaine pris en charge : solide posé sur la face EXTÉRIEURE d'une sphère fixe, lancé vers le bas de la sphère
 * (θ croissant, vitesse tangentielle initiale ≥ 0) ; θ est mesuré depuis la verticale ascendante, 0 ≤ θ₀ < 90°.
 * Le sol est le plan tangent au bas de la sphère (y = −R) : le vol s'arrête à son contact (aucun rebond).
 */
import { deg, rad, simulerSphere, etatSphere, reactionSphere, vitesse2Sphere, angleDetachement, ANGLE_LIMITE_IDEAL, SPHERE_DEFAUT, type ParamsSphere, type TrajetSphere, type EtatSphere } from "@/lib/dynamique";

export { SPHERE_DEFAUT, ANGLE_LIMITE_IDEAL, angleDetachement, reactionSphere, vitesse2Sphere, simulerSphere };
export type { ParamsSphere, TrajetSphere };

export const THETA0_MAX = 89;
export const V0_MAX = 20;

/** Paramètres du préréglage « départ du sommet » : perturbation initiale très faible (θ₀ = 0,5°, v₀ = 0). */
export const SPHERE_SOMMET: ParamsSphere = { m: 1, R: 2, g: 10, theta0: 0.5, v0: 0 };

/** Vérifie le domaine pris en charge ; renvoie un message d'erreur en français ou null. */
export function verifierSphere(p: ParamsSphere): string | null {
  if (!(p.m > 0) || !(p.R > 0) || !(p.g > 0)) return "La masse, le rayon et la pesanteur doivent être strictement positifs.";
  if (p.theta0 < 0 || p.theta0 > THETA0_MAX) return `L'angle initial doit être compris entre 0° et ${THETA0_MAX}° (solide sur la partie supérieure de la sphère).`;
  if (p.v0 < 0 || p.v0 > V0_MAX) return `La vitesse initiale (tangentielle, vers le bas de la sphère) doit être comprise entre 0 et ${V0_MAX} m/s.`;
  if (p.theta0 === 0 && p.v0 === 0) {
    return "Un solide exactement immobile au sommet reste en équilibre instable : donne-lui une petite perturbation (angle initial > 0° ou vitesse initiale > 0).";
  }
  return null;
}

/** Réaction normale initiale (N) ; négative ⇒ le contact est impossible dès le départ (le solide part en vol libre). */
export const reactionInitialeSphere = (p: ParamsSphere) => reactionSphere(p, p.theta0);

/**
 * cos θ_d = 2 cos θ₀ / 3 + v₀² / (3 g R). Démonstration : N = 0 donne g cos θ = v²/R, et v² = v₀² + 2 g R (cos θ₀ − cos θ).
 * Le signe de v₀² est POSITIF : plus le solide est lancé vite, plus il quitte la sphère tôt (θ_d plus petit).
 */
export const cosDetachement = (p: ParamsSphere) => (2 * Math.cos(rad(p.theta0))) / 3 + (p.v0 * p.v0) / (3 * p.g * p.R);

export interface BilanSphere extends EtatSphere {
  t: number;
  /** vitesse (norme) */
  v: number;
  /** poids */
  P: number;
  /** accélération tangentielle g sin θ (contact seulement) */
  aT: number;
  /** accélération normale v²/R, vers le centre (contact seulement) */
  aN: number;
  /** vecteur accélération totale (repère centré sur la sphère, y vers le haut) */
  acc: { x: number; y: number };
  Ec: number;
  Ep: number;
  Em: number;
}

/** Ep = m g (y + R) : référence au point de la sphère le plus bas (sol tangent). */
export function bilanSphere(p: ParamsSphere, tr: TrajetSphere, t: number): BilanSphere {
  const e = etatSphere(p, tr, t);
  const v = Math.hypot(e.vitesse.x, e.vitesse.y);
  const P = p.m * p.g;
  let aT = 0;
  let aN = 0;
  let acc = { x: 0, y: -p.g };
  if (e.enContact && e.theta !== null) {
    const r = rad(e.theta);
    aT = p.g * Math.sin(r);
    aN = (v * v) / p.R;
    // accélération = a_T (tangente, sens des θ croissants) + a_N (vers le centre)
    const tang = { x: Math.cos(r), y: -Math.sin(r) };
    const centre = { x: -Math.sin(r), y: -Math.cos(r) };
    acc = { x: aT * tang.x + aN * centre.x, y: aT * tang.y + aN * centre.y };
  }
  const Ec = 0.5 * p.m * v * v;
  const Ep = p.m * p.g * (e.pos.y + p.R);
  return { ...e, t, v, P, aT, aN, acc, Ec, Ep, Em: Ec + Ep };
}

/** Plus grand écart relatif de l'énergie mécanique pendant tout le mouvement (contrôle de l'intégration). */
export function ecartEnergieSphere(p: ParamsSphere, tr: TrajetSphere): number {
  const b0 = bilanSphere(p, tr, 0);
  let max = 0;
  const n = 400;
  for (let i = 0; i <= n; i++) {
    const b = bilanSphere(p, tr, (tr.duree * i) / n);
    max = Math.max(max, Math.abs(b.Em - b0.Em));
  }
  return b0.Em !== 0 ? max / Math.abs(b0.Em) : max;
}

/** Angle de séparation (°) réellement calculé pour ces paramètres, ou null (départ en vol libre ou jamais de séparation). */
export const angleSeparation = (p: ParamsSphere): number | null => angleDetachement(p);

export { deg };
