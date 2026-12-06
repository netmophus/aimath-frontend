import type { IdChromosome } from "./moteur";

/** Images clés (7 étapes) du modèle 2n = 4, interpolées linéairement : toutes les grandeurs sont numériques. */
const K = {
  chromatineCentre: [1, 1, 0.25, 0, 0, 0, 0],
  chromatineFilles: [0, 0, 0, 0, 0, 0.5, 1],
  duplication: [0, 1, 1, 1, 1, 1, 1],
  chromosomes: [0, 0, 1, 1, 1, 0.75, 0],
  largeur: [1, 1, 1, 1, 1, 0.7, 0.7],
  enveloppeCentre: [1, 1, 0.55, 0, 0, 0, 0],
  enveloppeFilles: [0, 0, 0, 0, 0, 0.85, 1],
  fuseau: [0, 0, 0.45, 1, 1, 0.35, 0],
  poles: [0, 0, 1, 1, 1, 1, 0],
  sillon: [0, 0, 0, 0, 0, 0.3, 1],
  separation: [0, 0, 0, 0, 1, 1, 1],
  compression: [1, 1, 1, 1, 1, 0.7, 0.7],
} as const;

export const NB_ETAPES = 7;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
function val(serie: readonly number[], p: number): number {
  const i = Math.max(0, Math.min(NB_ETAPES - 1, Math.floor(p)));
  const j = Math.min(NB_ETAPES - 1, i + 1);
  return lerp(serie[i], serie[j], Math.max(0, Math.min(1, p - i)));
}

/** Positions de dispersion en prophase (centre de paire, angle). */
export const DISPERSION: Record<IdChromosome, { x: number; y: number; rot: number }> = {
  A1: { x: 262, y: 128, rot: -28 },
  B1: { x: 338, y: 140, rot: 22 },
  A2: { x: 270, y: 226, rot: 32 },
  B2: { x: 340, y: 232, rot: -30 },
};
/** Alignement à l'équateur, abscisse 300. */
export const PLAQUE_Y: Record<IdChromosome, number> = { A1: 91, B1: 154, A2: 217, B2: 280 };
const DECALAGE_POLE: Record<IdChromosome, number> = { A1: 136, B1: 156, A2: 146, B2: 164 };
export const ORDRE: readonly IdChromosome[] = ["A1", "B1", "A2", "B2"];

export interface ChromatideAnim {
  id: IdChromosome;
  copie: 0 | 1;
  x: number;
  y: number;
  rot: number;
}

export interface EtatAnim {
  chromatineCentre: number;
  chromatineFilles: number;
  duplication: number;
  chromosomes: number;
  largeur: number;
  enveloppeCentre: number;
  enveloppeFilles: number;
  fuseau: number;
  poles: number;
  sillon: number;
  chromatides: ChromatideAnim[];
}

/** `p` : étape continue (0 = interphase avant duplication … 6 = cytodiérèse). */
export function etatAnimation(p: number): EtatAnim {
  const sep = val(K.separation, p);
  const comp = val(K.compression, p);
  const chromatides: ChromatideAnim[] = [];
  for (const id of ORDRE) {
    // centre de la paire : dispersion (étape 2) -> plaque (3) ; avant l'étape 2, position de dispersion
    const d = DISPERSION[id];
    const t23 = Math.max(0, Math.min(1, p - 2));
    const t3 = Math.min(1, t23);
    const cx = p <= 2 ? d.x : lerp(d.x, 300, Math.min(1, p - 2));
    const cyPlaque = PLAQUE_Y[id];
    const cy0 = p <= 2 ? d.y : lerp(d.y, cyPlaque, t3);
    const cy = 180 + (cy0 - 180) * comp;
    const rot = p <= 2 ? d.rot : lerp(d.rot, 0, t3);
    for (const copie of [0, 1] as const) {
      const sens = copie === 0 ? -1 : 1;
      const dec = 4.5 * sens;
      const rad = (rot * Math.PI) / 180;
      chromatides.push({
        id,
        copie,
        x: cx + dec * Math.cos(rad) + sens * sep * DECALAGE_POLE[id],
        y: cy + dec * Math.sin(rad),
        rot,
      });
    }
  }
  return {
    chromatineCentre: val(K.chromatineCentre, p),
    chromatineFilles: val(K.chromatineFilles, p),
    duplication: val(K.duplication, p),
    chromosomes: val(K.chromosomes, p),
    largeur: val(K.largeur, p),
    enveloppeCentre: val(K.enveloppeCentre, p),
    enveloppeFilles: val(K.enveloppeFilles, p),
    fuseau: val(K.fuseau, p),
    poles: val(K.poles, p),
    sillon: val(K.sillon, p),
    chromatides,
  };
}
