/** Géométrie de la double hélice (forme B, modèle scolaire) : projection pseudo-3D calculée, sans moteur 3D. */
import { COMPLEMENT, type Base } from "./sequences";

export const RAYON_NM = 1; // diamètre 2 nm
export const PAS_AXIAL = 0.34;
export const PB_PAR_TOUR = 10;
export const ANGLE_PAIRE = (2 * Math.PI) / PB_PAR_TOUR; // 36° par paire de bases
/** Décalage angulaire du second brin (même hélice, phase décalée) : 150°. */
export const DECALAGE_BRINS = (150 * Math.PI) / 180;

export interface Point3 {
  x: number;
  y: number;
  z: number;
}

/**
 * Point du brin pour une phase `t` (radians) et une hauteur `y` (nm).
 * Repère direct : x vers la droite, y vers le haut, z vers l'observateur.
 * (R cos t, y, −R sin t) avec y croissant avec t décrit une hélice DROITE (rotation positive autour de +y avec avancée vers +y).
 */
export function pointBrin(t: number, y: number, decalage = 0): Point3 {
  return { x: RAYON_NM * Math.cos(t + decalage), y, z: -RAYON_NM * Math.sin(t + decalage) };
}

export interface PositionPaire {
  indice: number;
  /** Phase du brin 1 (radians). */
  t: number;
  y: number;
  brin1: Point3;
  brin2: Point3;
}

/** La paire d'indice 0 est au sommet (extrémité 5′ du brin 1) ; la hauteur et la phase décroissent avec l'indice. */
export function positionPaire(i: number, n: number): PositionPaire {
  const k = n - 1 - i;
  const t = k * ANGLE_PAIRE;
  const y = k * PAS_AXIAL;
  return { indice: i, t, y, brin1: pointBrin(t, y), brin2: pointBrin(t, y, DECALAGE_BRINS) };
}

export interface Orientation {
  /** Rotation autour de l'axe vertical (radians). */
  lacet: number;
  /** Inclinaison (radians). */
  tangage: number;
}

export interface Projete {
  x: number;
  y: number;
  profondeur: number;
}

/** Rotation (lacet puis tangage) et projection orthographique ; y de l'écran vers le bas. */
export function projeter(p: Point3, o: Orientation, zoom: number, centre: { x: number; y: number }, unite: number): Projete {
  const c = Math.cos(o.lacet);
  const s = Math.sin(o.lacet);
  const x1 = p.x * c + p.z * s;
  const z1 = -p.x * s + p.z * c;
  const ct = Math.cos(o.tangage);
  const st = Math.sin(o.tangage);
  const y2 = p.y * ct - z1 * st;
  const z2 = p.y * st + z1 * ct;
  return { x: centre.x + x1 * unite * zoom, y: centre.y - y2 * unite * zoom, profondeur: z2 };
}

export interface Segment {
  a: Projete;
  b: Projete;
  profondeur: number;
}

/** Points intermédiaires d'un squelette (sous-échantillonnage pour une hélice lisse). */
export function squelette(n: number, brin: 1 | 2, sousPas = 8): Point3[] {
  const total = (n - 1) * sousPas;
  const pts: Point3[] = [];
  for (let j = 0; j <= total; j += 1) {
    const k = (n - 1) - j / sousPas; // hauteur décroissante avec l'indice (j = 0 au sommet)
    const t = k * ANGLE_PAIRE;
    pts.push(pointBrin(t, k * PAS_AXIAL, brin === 1 ? 0 : DECALAGE_BRINS));
  }
  return pts;
}

/**
 * Torsion de la courbe (R cos t, k t, −R sin t) calculée par produit mixte des dérivées analytiques :
 * r′ = (−R sin t, k, −R cos t), r″ = (−R cos t, 0, R sin t), r‴ = (R sin t, 0, R cos t).
 * Positive pour une hélice droite dans un repère direct.
 */
export function torsion(t = 1.234): number {
  const k = PAS_AXIAL / ANGLE_PAIRE;
  const R = RAYON_NM;
  const r1 = { x: -R * Math.sin(t), y: k, z: -R * Math.cos(t) };
  const r2 = { x: -R * Math.cos(t), y: 0, z: R * Math.sin(t) };
  const r3 = { x: R * Math.sin(t), y: 0, z: R * Math.cos(t) };
  const c = { x: r1.y * r2.z - r1.z * r2.y, y: r1.z * r2.x - r1.x * r2.z, z: r1.x * r2.y - r1.y * r2.x };
  return (c.x * r3.x + c.y * r3.y + c.z * r3.z) / (c.x * c.x + c.y * c.y + c.z * c.z);
}

export const COMPLEMENT_BASE = (b: Base): Base => COMPLEMENT[b];

/** Fraction de tour décrite par un fragment de n paires. */
export const toursFragment = (n: number): number => n / PB_PAR_TOUR;
export const hauteurFragment = (n: number): number => (n - 1) * PAS_AXIAL;
