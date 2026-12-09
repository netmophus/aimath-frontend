/**
 * Modèles mathématiques du Laboratoire de pesanteur (Physique Terminale D, leçon « Mouvement dans le champ de pesanteur
 * terrestre »). Calculs purs en unités SI, sans dépendance à l'interface : les graphiques, les animations et les
 * indicateurs lisent TOUS ces fonctions (aucune formule dupliquée dans les composants).
 *
 * Conventions : actions de l'air négligées, Terre à répartition sphérique de masse, référentiel géocentrique ou terrestre
 * supposé galiléen. Toutes les fonctions renvoient des nombres finis pour les entrées bornées de l'interface.
 */

export const G_UNIV = 6.67e-11; // N·m²·kg⁻²
export const M_TERRE = 5.98e24; // kg
export const R_TERRE = 6.4e6; // m
export const T_SIDERALE = 86164; // s (période de rotation sidérale de la Terre)
export const GM_TERRE = G_UNIV * M_TERRE; // m³·s⁻²

export const PESANTEURS = [
  { id: "terre", libelle: "Terre", g: 9.8 },
  { id: "lune", libelle: "Lune", g: 1.62 },
  { id: "mars", libelle: "Mars", g: 3.71 },
] as const;

/**
 * Jeu de constantes du laboratoire. « td » (par défaut) = valeurs historiques de la leçon 71 (Terminale D), inchangées ;
 * « tc » = valeurs du cours de Terminale C (leçon 96) : G = 6,674×10⁻¹¹, M_T = 5,972×10²⁴ kg, R_T = 6371 km,
 * paramètre gravitationnel conventionnel μ_T = G M_T = 3,986×10¹⁴ m³/s², rayon équatorial 6378 km, g = 10 ou 9,81 m/s².
 */
export interface ModeleTerre {
  id: "td" | "tc";
  /** constante de gravitation (N·m²·kg⁻²) */
  G: number;
  /** masse de la Terre (kg) */
  M: number;
  /** rayon terrestre moyen (m) */
  R: number;
  /** rayon équatorial (m), utilisé pour l'altitude géostationnaire conventionnelle */
  Req: number;
  /** paramètre gravitationnel μ = G M (m³/s²) */
  GM: number;
  /** période sidérale (s) */
  Tsid: number;
  /** pesanteurs proposées aux expériences locales */
  pesanteurs: ReadonlyArray<{ id: string; libelle: string; g: number }>;
}

export const MODELE_TD: ModeleTerre = { id: "td", G: G_UNIV, M: M_TERRE, R: R_TERRE, Req: R_TERRE, GM: GM_TERRE, Tsid: T_SIDERALE, pesanteurs: PESANTEURS };

export const MODELE_TC: ModeleTerre = {
  id: "tc",
  G: 6.674e-11,
  M: 5.972e24,
  R: 6.371e6,
  Req: 6.378e6,
  GM: 3.986e14,
  Tsid: 86164,
  pesanteurs: [
    { id: "scolaire", libelle: "Terre (10 m/s²)", g: 10 },
    { id: "terre", libelle: "Terre (9,81 m/s²)", g: 9.81 },
    { id: "lune", libelle: "Lune", g: 1.62 },
    { id: "mars", libelle: "Mars", g: 3.71 },
  ],
};

export const modeleTerre = (id: "td" | "tc"): ModeleTerre => (id === "tc" ? MODELE_TC : MODELE_TD);

const fini = (x: number, repli = 0) => (Number.isFinite(x) ? x : repli);
const rad = (deg: number) => (deg * Math.PI) / 180;

// --- 1. Gravitation universelle ----------------------------------------------------------------------------------------

/** Intensité de la force gravitationnelle entre deux masses ponctuelles : F = G m₁ m₂ / r² (N). */
export function forceGravitation(m1: number, m2: number, r: number, mod: ModeleTerre = MODELE_TD): number {
  if (!(r > 0) || !(m1 > 0) || !(m2 > 0)) return 0;
  return fini((mod.G * m1 * m2) / (r * r));
}

// --- 2. Champ de gravitation terrestre ------------------------------------------------------------------------------

/** Distance au centre de la Terre pour une altitude h (m). */
export const rayonOrbital = (h: number, mod: ModeleTerre = MODELE_TD) => mod.R + Math.max(0, h);

/** Norme du champ de gravitation à l'altitude h (m) : 𝒢(h) = G M_T / (R_T + h)² (N·kg⁻¹). */
export function champGravitation(h: number, mod: ModeleTerre = MODELE_TD): number {
  const r = rayonOrbital(h, mod);
  return fini(mod.GM / (r * r));
}

/** 𝒢₀ : champ à la surface de la Terre. */
export const champSol = (mod: ModeleTerre = MODELE_TD) => champGravitation(0, mod);

/** Rapport 𝒢(h)/𝒢₀ = (R_T / (R_T + h))². */
export function rapportChamp(h: number, mod: ModeleTerre = MODELE_TD): number {
  const q = mod.R / rayonOrbital(h, mod);
  return q * q;
}

/** Altitude (m) à laquelle 𝒢 vaut la fraction `f` de 𝒢₀ (0 < f ≤ 1) : h = R_T (1/√f − 1). */
export function altitudePourFractionChamp(f: number, mod: ModeleTerre = MODELE_TD): number {
  if (!(f > 0 && f <= 1)) return NaN;
  return mod.R * (1 / Math.sqrt(f) - 1);
}

// --- 3. Satellites ---------------------------------------------------------------------------------------------------

export interface Orbite {
  /** altitude (m) */
  h: number;
  /** rayon orbital (m) */
  r: number;
  /** vitesse orbitale (m/s) */
  v: number;
  /** période (s) */
  T: number;
  /** accélération centripète (m/s²) */
  a: number;
  /** vitesse angulaire (rad/s) */
  omega: number;
  /** constante de Kepler T²/r³ (s²/m³) */
  kepler: number;
}

/** Orbite circulaire d'altitude h (m). La masse du satellite n'intervient pas. */
export function orbiteCirculaire(h: number, mod: ModeleTerre = MODELE_TD): Orbite {
  const r = rayonOrbital(h, mod);
  const v = Math.sqrt(mod.GM / r);
  const T = 2 * Math.PI * Math.sqrt((r * r * r) / mod.GM);
  return { h: r - mod.R, r, v, T, a: mod.GM / (r * r), omega: (2 * Math.PI) / T, kepler: (T * T) / (r * r * r) };
}

/** Constante théorique de la troisième loi de Kepler : 4π² / (G M_T). */
export const constanteKepler = (mod: ModeleTerre = MODELE_TD) => (4 * Math.PI * Math.PI) / mod.GM;

/** Rayon de l'orbite de période T (s) : r = (G M_T T² / 4π²)^(1/3). */
export function rayonPourPeriode(T: number, mod: ModeleTerre = MODELE_TD): number {
  return Math.cbrt((mod.GM * T * T) / (4 * Math.PI * Math.PI));
}

/** Orbite géostationnaire (période sidérale). */
export const orbiteGeostationnaire = (mod: ModeleTerre = MODELE_TD): Orbite => orbiteCirculaire(rayonPourPeriode(mod.Tsid, mod) - mod.R, mod);

/** Altitude géostationnaire conventionnelle, comptée depuis le rayon équatorial (m). */
export const altitudeGeostationnaireEquatoriale = (mod: ModeleTerre = MODELE_TD): number => rayonPourPeriode(mod.Tsid, mod) - mod.Req;

/** Position d'un satellite en orbite circulaire dans son plan : x = r cos(ωt + θ₀), y = r sin(ωt + θ₀). */
export function positionOrbitale(o: Orbite, t: number, theta0 = 0): { x: number; y: number; theta: number } {
  const theta = o.omega * t + theta0;
  return { x: o.r * Math.cos(theta), y: o.r * Math.sin(theta), theta };
}

// --- 4. Chute libre ------------------------------------------------------------------------------------------------------

export interface ChuteLibre {
  /** durée de chute (s) */
  duree: number;
  /** vitesse d'arrivée (m/s) */
  vImpact: number;
}

/** Axe vertical vers le bas, origine au point de lâcher : z = ½ g t², v = g t. */
export function chuteLibre(h: number, g: number): ChuteLibre {
  if (!(h > 0) || !(g > 0)) return { duree: 0, vImpact: 0 };
  return { duree: Math.sqrt((2 * h) / g), vImpact: Math.sqrt(2 * g * h) };
}

/** État à l'instant t (borné à la durée de chute : le corps s'arrête exactement au sol). */
export function etatChute(h: number, g: number, t: number) {
  const { duree } = chuteLibre(h, g);
  const tt = Math.min(Math.max(0, t), duree);
  const z = 0.5 * g * tt * tt;
  const au_sol = duree > 0 && t >= duree - 1e-12;
  return { t: tt, z: Math.min(z, h), v: au_sol ? g * duree : g * tt, a: g, restante: Math.max(0, h - z), auSol: au_sol };
}

/** Poids P = m g (N). */
export const poids = (m: number, g: number) => fini(m * g);

// --- 5. Lancer vertical ---------------------------------------------------------------------------------------------

export interface LancerVertical {
  tSommet: number;
  /** montée au-dessus de la hauteur initiale : H = v₀²/(2g) */
  fleche: number;
  /** hauteur maximale au-dessus du sol */
  yMax: number;
  /** instant d'arrivée au sol */
  tSol: number;
  /** vitesse algébrique à l'arrivée au sol (axe ascendant) */
  vSol: number;
  /** durée de descente depuis le sommet */
  tDescente: number;
}

export function lancerVertical(v0: number, g: number, h0: number): LancerVertical {
  const H = (v0 * v0) / (2 * g);
  const tS = v0 / g;
  const tP = (v0 + Math.sqrt(v0 * v0 + 2 * g * h0)) / g;
  return { tSommet: tS, fleche: H, yMax: h0 + H, tSol: tP, vSol: v0 - g * tP, tDescente: tP - tS };
}

export function etatVertical(v0: number, g: number, h0: number, t: number) {
  const L = lancerVertical(v0, g, h0);
  const tt = Math.min(Math.max(0, t), L.tSol);
  const fin = t >= L.tSol - 1e-12;
  const y = fin ? 0 : h0 + v0 * tt - 0.5 * g * tt * tt;
  const v = fin ? L.vSol : v0 - g * tt;
  const phase: "montee" | "sommet" | "descente" | "sol" = fin ? "sol" : Math.abs(tt - L.tSommet) < 0.02 * Math.max(L.tSol, 1e-9) ? "sommet" : tt < L.tSommet ? "montee" : "descente";
  return { t: tt, y: Math.max(0, y), v, a: -g, phase };
}

// --- 6. Mouvement parabolique -------------------------------------------------------------------------------------------

export interface ParamsProjectile {
  v0: number;
  /** angle de lancement (degrés), 0 = horizontal, 90 = vertical */
  alpha: number;
  h0: number;
  g: number;
}

export interface BilanProjectile {
  vx0: number;
  vy0: number;
  tSommet: number;
  fleche: number;
  yMax: number;
  xSommet: number;
  duree: number;
  portee: number;
  vImpact: number;
  /** angle du vecteur vitesse à l'impact sous l'horizontale (degrés), 90 pour une chute verticale */
  betaImpact: number;
  /** vitesse au sommet (norme) */
  vSommet: number;
  /** la trajectoire y(x) est-elle définie (v₀ cos α ≠ 0) ? */
  trajectoireDefinie: boolean;
}

/** Composante horizontale : 0 EXACTEMENT à 90° (évite 6·10⁻¹⁷ de cos(π/2) et toute division par un cosinus nul). */
export function composantesInitiales(p: ParamsProjectile) {
  const vx0 = p.alpha >= 90 ? 0 : p.v0 * Math.cos(rad(p.alpha));
  const vy0 = p.v0 * Math.sin(rad(Math.min(90, Math.max(0, p.alpha))));
  return { vx0, vy0 };
}

export function bilanProjectile(p: ParamsProjectile): BilanProjectile {
  const { vx0, vy0 } = composantesInitiales(p);
  const g = p.g;
  const tS = vy0 / g;
  const H = (vy0 * vy0) / (2 * g);
  const tP = (vy0 + Math.sqrt(vy0 * vy0 + 2 * g * p.h0)) / g;
  const vyP = vy0 - g * tP;
  const vImpact = Math.hypot(vx0, vyP);
  return {
    vx0,
    vy0,
    tSommet: tS,
    fleche: H,
    yMax: p.h0 + H,
    xSommet: vx0 * tS,
    duree: tP,
    portee: vx0 * tP,
    vImpact,
    betaImpact: vImpact > 0 ? (Math.atan2(Math.abs(vyP), vx0) * 180) / Math.PI : 0,
    vSommet: Math.abs(vx0),
    trajectoireDefinie: vx0 > 1e-9,
  };
}

export function etatProjectile(p: ParamsProjectile, t: number) {
  const b = bilanProjectile(p);
  const tt = Math.min(Math.max(0, t), b.duree);
  const fin = t >= b.duree - 1e-12 && b.duree > 0;
  const x = fin ? b.portee : b.vx0 * tt;
  const y = fin ? 0 : Math.max(0, p.h0 + b.vy0 * tt - 0.5 * p.g * tt * tt);
  const vx = b.vx0;
  const vy = b.vy0 - p.g * tt;
  return { t: tt, x, y, vx, vy, v: Math.hypot(vx, vy), auSol: fin };
}

/** Équation cartésienne y(x) = h₀ + x tan α − g x² / (2 v₀² cos² α) ; indéfinie (NaN) si v₀ cos α = 0. */
export function trajectoireCartesienne(p: ParamsProjectile, x: number): number {
  const { vx0 } = composantesInitiales(p);
  if (!(vx0 > 1e-9)) return NaN;
  return p.h0 + x * (composantesInitiales(p).vy0 / vx0) - (p.g * x * x) / (2 * vx0 * vx0);
}

/** Points de la trajectoire (échantillonnage en temps, jusqu'à l'impact). */
export function pointsTrajectoire(p: ParamsProjectile, n = 120): Array<{ x: number; y: number; t: number }> {
  const b = bilanProjectile(p);
  const pts: Array<{ x: number; y: number; t: number }> = [];
  for (let i = 0; i <= n; i++) {
    const t = (b.duree * i) / n;
    const e = etatProjectile(p, t);
    pts.push({ x: e.x, y: e.y, t });
  }
  return pts;
}

/** Angle donnant la portée maximale pour h₀ = 0 : 45°. Pour h₀ > 0 : tan α* = v₀ / √(v₀² + 2 g h₀) (< 45°). */
export function angleDePorteeMaximale(v0: number, g: number, h0: number): number {
  return (Math.atan(v0 / Math.sqrt(v0 * v0 + 2 * g * h0)) * 180) / Math.PI;
}

// --- Formatage -------------------------------------------------------------------------------------------------------------

/** Mantisse à `chiffres` chiffres significatifs, zéros inutiles supprimés (4,0020 → 4,002 ; 1,0005 reste 1,0005). */
function mantisseEtExposant(x: number, chiffres: number): { m: string; exp: number } {
  const [m, e] = x.toExponential(chiffres - 1).split("e");
  const net = m.includes(".") ? m.replace(/0+$/, "").replace(/\.$/, "") : m;
  return { m: net, exp: Number(e) };
}

/** Notation scientifique lisible en français (ex. « 4,002×10⁻¹⁰ »), 5 chiffres significatifs au plus. */
export function sci(x: number, chiffres = 5): string {
  if (!Number.isFinite(x)) return "—";
  if (x === 0) return "0";
  const { m, exp } = mantisseEtExposant(x, chiffres);
  const sup = String(exp).replace("-", "⁻").replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)]);
  return `${m.replace(".", ",")}×10${sup}`;
}

/** Même nombre en LaTeX (ex. « 4{,}002\times10^{-10} »), pour KaTeX. */
export function texSci(x: number, chiffres = 5): string {
  if (!Number.isFinite(x)) return "\\text{—}";
  if (x === 0) return "0";
  const { m, exp } = mantisseEtExposant(x, chiffres);
  const mant = m.replace(".", "{,}");
  return exp === 0 ? mant : `${mant}\\times10^{${exp}}`;
}
