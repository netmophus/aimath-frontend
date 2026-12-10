/**
 * Moteur physique du laboratoire « labo-champ-electrique » (particules chargées dans un champ électrique uniforme,
 * Physique Terminale C leçon 98 et Terminale D leçon 97). Fonctions pures en unités SI, sans React, sans réseau.
 *
 * Conventions : Ox vers la droite, Oy vers le haut, O au milieu de l'entrée des plaques ; plaque haute en y = +d/2, plaque
 * basse en y = −d/2 ; U_d = V_bas − V_haut ; E_y = U_d / d (le champ pointe du potentiel élevé vers le potentiel bas).
 * Modèle newtonien (classique) ; avertissement à 0,1 c, blocage à v ≥ c. Les événements (arrêt, plaque, sortie, écran)
 * sont calculés analytiquement : aucun pas de temps, donc aucun effet tunnel entre deux images.
 */

// --- Constantes (source unique) ------------------------------------------------------------------------------------------

export interface Constantes {
  e: number;
  me: number;
  mp: number;
  mn: number;
  malpha: number;
  c: number;
  g: number;
}

/** Valeurs de référence (CODATA 2018 pour e, m_e, m_p, m_n ; m_α = masse du noyau d'hélium 4). */
export const CONSTANTES_EXACTES: Constantes = {
  e: 1.602176634e-19,
  me: 9.1093837e-31,
  mp: 1.6726219e-27,
  mn: 1.6749275e-27,
  malpha: 6.644657e-27,
  c: 299792458,
  g: 9.81,
};

/** Valeurs arrondies de cours (jamais mélangées silencieusement aux valeurs exactes : le mode est un choix explicite). */
export const CONSTANTES_ECOLE: Constantes = {
  e: 1.6e-19,
  me: 9.1e-31,
  mp: 1.67e-27,
  mn: 1.67e-27,
  malpha: 6.64e-27,
  c: 3e8,
  g: 9.81,
};

export type ModeConstantes = "exactes" | "ecole";
export const constantes = (mode: ModeConstantes = "exactes"): Constantes => (mode === "ecole" ? CONSTANTES_ECOLE : CONSTANTES_EXACTES);

// --- Particules ---------------------------------------------------------------------------------------------------------------

export type IdParticule = "electron" | "proton" | "neutron" | "alpha" | "na+" | "ca2+" | "cl-" | "perso";

export interface Particule {
  id: IdParticule;
  nom: string;
  symbole: string;
  q: number;
  m: number;
  /** Masse approchée (ion : masse atomique moins/plus les électrons négligés, voir DOC_IONS). */
  approchee: boolean;
}

const U_MASSE = 1.66053906660e-27;
/** Masses des ions : masse atomique en u × 1,660 539 066 60e-27 kg ; la masse des électrons échangés (≈ 5,5e-4 u) est négligée. */
export const DOC_IONS = "Masses d'ions approchées : masse atomique × u (1,660 539e-27 kg), masse des électrons échangés négligée.";

export function catalogue(mode: ModeConstantes = "exactes"): Particule[] {
  const k = constantes(mode);
  return [
    { id: "electron", nom: "Électron", symbole: "e⁻", q: -k.e, m: k.me, approchee: false },
    { id: "proton", nom: "Proton", symbole: "p⁺", q: k.e, m: k.mp, approchee: false },
    { id: "neutron", nom: "Neutron", symbole: "n", q: 0, m: k.mn, approchee: false },
    { id: "alpha", nom: "Particule alpha", symbole: "α", q: 2 * k.e, m: k.malpha, approchee: false },
    { id: "na+", nom: "Ion sodium", symbole: "Na⁺", q: k.e, m: 22.98976928 * U_MASSE, approchee: true },
    { id: "ca2+", nom: "Ion calcium", symbole: "Ca²⁺", q: 2 * k.e, m: 40.078 * U_MASSE, approchee: true },
    { id: "cl-", nom: "Ion chlorure", symbole: "Cl⁻", q: -k.e, m: 35.45 * U_MASSE, approchee: true },
  ];
}

export class ChampElectriqueErreur extends Error {}

export function particule(id: IdParticule, mode: ModeConstantes = "exactes", perso?: { q: number; m: number }): Particule {
  if (id === "perso") {
    if (!perso || !Number.isFinite(perso.q) || !Number.isFinite(perso.m) || !(perso.m > 0)) {
      throw new ChampElectriqueErreur("Particule personnalisée : la masse doit être finie et strictement positive, la charge doit être un nombre fini.");
    }
    return { id, nom: "Particule personnalisée", symbole: "X", q: perso.q, m: perso.m, approchee: false };
  }
  const p = catalogue(mode).find((x) => x.id === id);
  if (!p) throw new ChampElectriqueErreur(`Particule inconnue : ${id}.`);
  return p;
}

// --- Champ, force, accélération ----------------------------------------------------------------------------------------------

const fini = (...v: number[]) => v.every((x) => Number.isFinite(x));

/** E_y = U_d / d (V/m). d doit être fini et strictement positif. */
export function champY(Ud: number, d: number): number {
  if (!fini(Ud, d) || !(d > 0)) return NaN;
  return Ud / d;
}

/** U_d = V_bas − V_haut. */
export const tensionDepuisPotentiels = (Vbas: number, Vhaut: number) => Vbas - Vhaut;

export const forceY = (q: number, Ey: number) => q * Ey;
export const accelerationY = (q: number, m: number, Ey: number) => (m > 0 ? (q / m) * Ey : NaN);
export const poidsN = (m: number, g = CONSTANTES_EXACTES.g) => m * g;
/** Rapport |F|/P ; +Infinity si P = 0 est impossible ici (m > 0). */
export const rapportForcePoids = (q: number, m: number, Ey: number, g = CONSTANTES_EXACTES.g) => Math.abs(q * Ey) / (m * g);

/** Travail de la force électrique W = q (V_A − V_B). */
export const travailElectrique = (q: number, VA: number, VB: number) => q * (VA - VB);

/** Énergie cinétique ½ m v² (J). */
export const energieCinetique = (m: number, v: number) => 0.5 * m * v * v;

/** Joules → électron-volts. */
export const joulesEnEv = (E: number, e = CONSTANTES_EXACTES.e) => E / e;

/** v_f = √(v_i² + 2 q (V_A − V_B) / m) ; NaN si le radicande est négatif (la particule s'arrête avant d'arriver). */
export function vitesseFinale(vi: number, q: number, m: number, VA_moins_VB: number): number {
  const r = vi * vi + (2 * q * VA_moins_VB) / m;
  return r >= 0 ? Math.sqrt(r) : NaN;
}

// --- Domaine classique ------------------------------------------------------------------------------------------------------

export const SEUIL_AVERTISSEMENT = 0.1;

export type DomaineVitesse = "classique" | "avertissement" | "bloque";

/** v/c < 0,1 : classique ; 0,1 ≤ v/c < 1 : avertissement (modèle newtonien de moins en moins fiable) ; v ≥ c : bloqué. */
export function domaineVitesse(v: number, c = CONSTANTES_EXACTES.c): DomaineVitesse {
  const a = Math.abs(v);
  if (!Number.isFinite(a) || a >= c) return "bloque";
  return a >= SEUIL_AVERTISSEMENT * c ? "avertissement" : "classique";
}

/** Domaine le plus défavorable atteint sur toute la trajectoire (|v|² est convexe : maximum aux extrémités de chaque phase). */
export function pireDomaine(vitesses: number[], c = CONSTANTES_EXACTES.c): DomaineVitesse {
  let pire: DomaineVitesse = "classique";
  for (const v of vitesses) {
    const d = domaineVitesse(v, c);
    if (d === "bloque") return "bloque";
    if (d === "avertissement") pire = "avertissement";
  }
  return pire;
}

// --- Module 3 : mouvement rectiligne uniformément varié ---------------------------------------------------------------

export interface ConfigRectiligne {
  /** Accélération a (m/s²) le long de Ox. */
  a: number;
  /** Vitesse initiale v₀ (m/s). */
  v0: number;
  /** Longueur de la zone accélératrice (m), > 0. */
  L: number;
}

export type EvenementRect = "traverse" | "arret" | "retour" | "invalide";

export interface TrajetRect {
  evenement: EvenementRect;
  /** Instant de l'événement principal (s) : sortie de la zone, ou arrêt. */
  tFin: number;
  /** Instant d'arrêt (v = 0) s'il existe avec t > 0. */
  tArret: number | null;
  /** Abscisse maximale atteinte avant le demi-tour. */
  xMax: number | null;
  /** Instant de retour à x = 0 s'il y a demi-tour. */
  tRetour: number | null;
  /** Vitesse à la fin (sortie de zone, ou au retour en x = 0). */
  vFin: number;
  message: string;
}

export const xRect = (c: ConfigRectiligne, t: number) => c.v0 * t + 0.5 * c.a * t * t;
export const vRect = (c: ConfigRectiligne, t: number) => c.v0 + c.a * t;

/** Premier instant t > 0 tel que x(t) = X, ou null. */
function premiereRacine(a: number, v0: number, X: number): number | null {
  const A = 0.5 * a;
  const B = v0;
  const C = -X;
  const racines: number[] = [];
  if (Math.abs(A) < 1e-300) {
    if (B !== 0) racines.push(-C / B);
  } else {
    const disc = B * B - 4 * A * C;
    if (disc < 0) return null;
    const s = Math.sqrt(disc);
    const q = -0.5 * (B + Math.sign(B || 1) * s);
    racines.push(q / A);
    if (q !== 0) racines.push(C / q);
  }
  const pos = racines.filter((r) => Number.isFinite(r) && r > 1e-300).sort((u, v) => u - v);
  return pos.length ? pos[0] : null;
}

export function trajetRectiligne(c: ConfigRectiligne): TrajetRect {
  const vide = (message: string): TrajetRect => ({ evenement: "invalide", tFin: 0, tArret: null, xMax: null, tRetour: null, vFin: NaN, message });
  if (!fini(c.a, c.v0, c.L) || !(c.L > 0)) return vide("Paramètres invalides : a, v₀ finis et L > 0 sont requis.");
  const tArret = c.a !== 0 && c.v0 * c.a < 0 ? -c.v0 / c.a : null;
  const xArret = tArret === null ? null : xRect(c, tArret);
  // Arrivée en x = L avant l'arrêt ?
  const tL = premiereRacine(c.a, c.v0, c.L);
  if (tL !== null && (tArret === null || tL <= tArret + 1e-300)) {
    return { evenement: "traverse", tFin: tL, tArret, xMax: null, tRetour: null, vFin: vRect(c, tL), message: "La particule traverse la zone." };
  }
  if (tArret !== null && xArret !== null && xArret > 0) {
    const tRet = 2 * tArret;
    return {
      evenement: "retour",
      tFin: tArret,
      tArret,
      xMax: xArret,
      tRetour: tRet,
      vFin: vRect(c, tRet),
      message: "La particule s'arrête puis repart en arrière (champ retardateur).",
    };
  }
  if (c.v0 === 0 && c.a === 0) return { evenement: "arret", tFin: 0, tArret: null, xMax: 0, tRetour: null, vFin: 0, message: "Particule immobile : aucune accélération." };
  // Cas restants : recule dès le départ (v0 < 0 ou départ du repos avec a < 0) : sort par x = 0.
  return { evenement: "arret", tFin: 0, tArret: null, xMax: 0, tRetour: null, vFin: c.v0, message: "La particule part vers l'arrière : elle ne traverse pas la zone." };
}

// --- Modules 4 et 5 : déviation et écran ------------------------------------------------------------------------------------

export interface ConfigDeviation {
  q: number;
  m: number;
  /** Composantes de la vitesse initiale en O' (entrée des plaques). */
  v0x: number;
  v0y: number;
  /** Ordonnée d'entrée (0 = milieu de l'entrée). */
  y0: number;
  /** U_d = V_bas − V_haut (V). */
  Ud: number;
  /** Distance entre plaques (m). */
  d: number;
  /** Longueur des plaques (m). */
  l: number;
  /** Distance du milieu… voir `D` : distance entre la sortie des plaques et l'écran (m) ; null = pas d'écran. */
  D: number | null;
  /** Hauteur de l'écran (m) centré sur Ox ; Infinity = écran idéal infini. */
  hEcran: number;
}

export type EvenementDev = "sortie" | "plaque_haute" | "plaque_basse" | "immobile" | "invalide";
export type EtatEcran = "collision" | "ecran_manque" | "ecran_atteint" | "sans_ecran" | "invalide";

export interface TrajetDeviation {
  evenement: EvenementDev;
  etat: EtatEcran;
  Ey: number;
  ay: number;
  /** Instant de l'événement dans les plaques (sortie ou contact). */
  tEvt: number;
  xEvt: number;
  yEvt: number;
  vxEvt: number;
  vyEvt: number;
  /** Instant de sortie théorique t_S = l / v0x (Infinity si v0x ≤ 0). */
  tS: number;
  /** Instant théorique de contact avec une plaque (Infinity s'il n'y en a pas avant sortie). */
  tImpact: number;
  /** Au point de sortie (si sortie). */
  yS: number;
  vSy: number;
  tanBeta: number;
  /** Écran : instant d'arrivée à x = l + D, ordonnée Y = y_S + D tanβ. */
  tEcran: number;
  Y: number;
  domaine: DomaineVitesse;
  message: string;
}

const NaNs = (message: string, partiel: Partial<TrajetDeviation> = {}): TrajetDeviation => ({
  evenement: "invalide",
  etat: "invalide",
  Ey: NaN,
  ay: NaN,
  tEvt: 0,
  xEvt: 0,
  yEvt: 0,
  vxEvt: 0,
  vyEvt: 0,
  tS: Infinity,
  tImpact: Infinity,
  yS: NaN,
  vSy: NaN,
  tanBeta: NaN,
  tEcran: NaN,
  Y: NaN,
  domaine: "classique",
  message,
  ...partiel,
});

/** Position de la particule dans les plaques à l'instant t (phase 1, parabole). */
export const etatPlaques = (c: ConfigDeviation, ay: number, t: number) => ({
  x: c.v0x * t,
  y: c.y0 + c.v0y * t + 0.5 * ay * t * t,
  vx: c.v0x,
  vy: c.v0y + ay * t,
});

/** Analyse complète : événements dans les plaques puis zone libre et écran. */
export function trajetDeviation(c: ConfigDeviation, g = CONSTANTES_EXACTES.c): TrajetDeviation {
  if (!fini(c.q, c.m, c.v0x, c.v0y, c.y0, c.Ud, c.d, c.l) || !(c.m > 0) || !(c.d > 0) || !(c.l > 0)) {
    return NaNs("Paramètres invalides : masse > 0, d > 0, l > 0 et valeurs finies sont requis.");
  }
  if (c.D !== null && (!Number.isFinite(c.D) || c.D < 0)) return NaNs("Distance à l'écran invalide (D ≥ 0 requis).");
  const demi = c.d / 2;
  const Ey = c.Ud / c.d;
  const ay = (c.q / c.m) * Ey;
  if (Math.abs(c.y0) > demi) return NaNs("Entrée hors des plaques : |y₀| doit être ≤ d/2.", { Ey, ay });
  const vit0 = Math.hypot(c.v0x, c.v0y);
  if (domaineVitesse(vit0, g) === "bloque") return NaNs("Vitesse initiale ≥ c : le modèle classique est inapplicable.", { Ey, ay, domaine: "bloque" });

  // Une particule qui ne va pas vers la droite ne traverse jamais les plaques.
  const tS = c.v0x > 0 ? c.l / c.v0x : Infinity;

  // Contact avec une plaque : plus petit t ≥ 0 tel que y = ±d/2 (contact de bord inclus), avec y0 compris.
  const racines = (yp: number): number | null => {
    const A = 0.5 * ay;
    const B = c.v0y;
    const C = c.y0 - yp;
    if (C === 0 && (B * Math.sign(yp) > 0 || (B === 0 && A * Math.sign(yp) > 0))) return 0; // déjà posée sur la plaque et poussée dedans
    if (C === 0 && B === 0 && A === 0) return null;
    if (Math.abs(A) < 1e-300) return B !== 0 && -C / B > 0 ? -C / B : null;
    const disc = B * B - 4 * A * C;
    if (disc < 0) return null;
    const s = Math.sqrt(disc);
    const q = -0.5 * (B + Math.sign(B || 1) * s);
    const cand = [q / A, q !== 0 ? C / q : NaN].filter((r) => Number.isFinite(r) && r > 0).sort((u, v) => u - v);
    return cand.length ? cand[0] : null;
  };
  const tHaut = racines(demi);
  const tBas = racines(-demi);
  let tImpact = Infinity;
  let plaque: "haute" | "basse" | null = null;
  if (tHaut !== null && tHaut < tImpact) {
    tImpact = tHaut;
    plaque = "haute";
  }
  if (tBas !== null && tBas < tImpact) {
    tImpact = tBas;
    plaque = "basse";
  }

  const base: Partial<TrajetDeviation> = { Ey, ay, tS, tImpact };

  if (c.v0x <= 0) {
    // Pas d'entrée vers la droite : mouvement transversal seul jusqu'au contact éventuel.
    if (plaque === null) {
      return NaNs("Vitesse horizontale nulle ou négative : la particule ne traverse pas les plaques et ne touche aucune plaque.", {
        ...base,
        evenement: "immobile",
        etat: "invalide",
      });
    }
    const e = etatPlaques(c, ay, tImpact);
    return {
      ...NaNs("", base),
      evenement: plaque === "haute" ? "plaque_haute" : "plaque_basse",
      etat: "collision",
      tEvt: tImpact,
      xEvt: e.x,
      yEvt: plaque === "haute" ? demi : -demi,
      vxEvt: e.vx,
      vyEvt: e.vy,
      domaine: domaineVitesse(Math.hypot(e.vx, e.vy), g),
      message: "Collision avec une plaque avant toute traversée.",
    };
  }

  if (plaque !== null && tImpact <= tS * (1 + 1e-9)) {
    const e = etatPlaques(c, ay, tImpact);
    return {
      ...NaNs("", base),
      evenement: plaque === "haute" ? "plaque_haute" : "plaque_basse",
      etat: "collision",
      tEvt: tImpact,
      xEvt: e.x,
      yEvt: plaque === "haute" ? demi : -demi,
      vxEvt: e.vx,
      vyEvt: e.vy,
      domaine: pireDomaine([vit0, Math.hypot(e.vx, e.vy)], g),
      message: `Collision avec la plaque ${plaque === "haute" ? "supérieure" : "inférieure"} avant la sortie.`,
    };
  }

  // Sortie des plaques.
  const s = etatPlaques(c, ay, tS);
  const tanBeta = s.vy / s.vx;
  const vitS = Math.hypot(s.vx, s.vy);
  const domaine = pireDomaine([vit0, vitS], g);
  const sortie: TrajetDeviation = {
    ...NaNs("", base),
    evenement: "sortie",
    etat: "sans_ecran",
    tEvt: tS,
    xEvt: c.l,
    yEvt: s.y,
    vxEvt: s.vx,
    vyEvt: s.vy,
    yS: s.y,
    vSy: s.vy,
    tanBeta,
    Y: s.y,
    tEcran: NaN,
    domaine,
    message: "La particule sort des plaques.",
  };
  if (c.D === null) return sortie;
  const Y = s.y + c.D * tanBeta;
  const tEcran = tS + c.D / s.vx;
  const atteint = Math.abs(Y) <= c.hEcran / 2 + 1e-12 * Math.max(1, Math.abs(Y));
  return {
    ...sortie,
    etat: atteint ? "ecran_atteint" : "ecran_manque",
    Y,
    tEcran,
    message: atteint ? "La particule atteint l'écran." : "La particule sort de l'écran sans l'atteindre.",
  };
}

/** Position à l'instant t sur la trajectoire complète (plaques, puis ligne droite), arrêtée au premier événement. */
export function positionDeviation(c: ConfigDeviation, tr: TrajetDeviation, t: number): { x: number; y: number; vx: number; vy: number; phase: "plaques" | "libre" | "fin" } {
  if (tr.evenement === "invalide") return { x: 0, y: 0, vx: 0, vy: 0, phase: "fin" };
  if (t <= tr.tEvt || tr.evenement !== "sortie") {
    const tt = Math.min(Math.max(t, 0), tr.tEvt);
    const e = etatPlaques(c, tr.ay, tt);
    return { ...e, phase: tt >= tr.tEvt && tr.evenement !== "sortie" ? "fin" : "plaques" };
  }
  const fin = c.D === null ? t : Math.min(t, tr.tEcran);
  const dt = fin - tr.tEvt;
  return { x: c.l + tr.vxEvt * dt, y: tr.yS + tr.vyEvt * dt, vx: tr.vxEvt, vy: tr.vyEvt, phase: c.D !== null && t >= tr.tEcran ? "fin" : "libre" };
}

/** Formule de cours Y = q U_d l (D + l/2) / (m d v₀²) (entrée horizontale au milieu, v₀y = 0, y₀ = 0). */
export const deviationYFormule = (q: number, m: number, Ud: number, l: number, d: number, D: number, v0: number) => (q * Ud * l * (D + l / 2)) / (m * d * v0 * v0);

/** Cas de l'électron accéléré sous U_a : Y = −U_d l L / (2 d U_a) avec L = D + l/2. */
export const deviationYElectron = (Ud: number, l: number, d: number, L: number, Ua: number) => -(Ud * l * L) / (2 * d * Ua);

/** Vitesse d'un électron (ou autre particule de charge q) accéléré du repos sous U_a : v = √(2 |q| U_a / m). */
export const vitesseApresAcceleration = (q: number, m: number, Ua: number) => Math.sqrt((2 * Math.abs(q) * Math.abs(Ua)) / m);

// --- Module 6 : oscillographe ---------------------------------------------------------------------------------------------

export type TypeSignal = "constant" | "sinus" | "triangle" | "carre" | "dent";

export interface Signal {
  type: TypeSignal;
  /** Composante continue (V). */
  offset: number;
  /** Tension maximale U_m (V). */
  Um: number;
  /** Fréquence (Hz). */
  f: number;
  /** Phase initiale (rad). */
  phi: number;
}

export function valeurSignal(s: Signal, t: number): number {
  if (!fini(s.offset, s.Um, s.f, s.phi, t)) return NaN;
  if (s.type === "constant") return s.offset;
  const cycles = s.f * t + s.phi / (2 * Math.PI);
  const frac = cycles - Math.floor(cycles);
  switch (s.type) {
    case "sinus":
      return s.offset + s.Um * Math.sin(2 * Math.PI * cycles);
    case "triangle":
      return s.offset + s.Um * (frac < 0.5 ? 4 * frac - 1 : 3 - 4 * frac);
    case "carre":
      return s.offset + (frac < 0.5 ? s.Um : -s.Um);
    default:
      return s.offset + s.Um * (2 * frac - 1);
  }
}

export const periode = (s: Signal): number | null => (s.type === "constant" || !(s.f > 0) ? null : 1 / s.f);

export interface ReglageScope {
  /** Calibre vertical (V/div) > 0. */
  voltsParDiv: number;
  /** Base de temps (s/div) > 0. */
  tempsParDiv: number;
  /** Position verticale (div). */
  position: number;
  inverse: boolean;
  /** Divisions de l'écran : 10 horizontalement, 8 verticalement. */
  nx: number;
  ny: number;
}

export const REGLAGE_PAR_DEFAUT: ReglageScope = { voltsParDiv: 2, tempsParDiv: 1e-3, position: 0, inverse: false, nx: 10, ny: 8 };

/** Ordonnée du spot en divisions (0 au centre, + vers le haut) pour la tension u ; NaN si réglage invalide. */
export function divisionsVerticales(u: number, r: ReglageScope): number {
  if (!fini(u) || !(r.voltsParDiv > 0)) return NaN;
  return (r.inverse ? -u : u) / r.voltsParDiv + r.position;
}

export const horsEcran = (divY: number, r: ReglageScope) => !(Math.abs(divY) <= r.ny / 2);

export interface MesuresScope {
  /** U_m lue = n_y × C_Y (V) ; null si hors écran ou constant. */
  Um: number | null;
  Upp: number | null;
  T: number | null;
  f: number | null;
  /** Nombre de périodes visibles. */
  periodesVisibles: number | null;
  /** Amplitude en divisions n_y et période en divisions n_x. */
  ny: number | null;
  nx: number | null;
  messages: string[];
}

/** Lectures théoriques sur un signal périodique : n_y, n_x, U_m = n_y C_Y, T = n_x C_t, f = 1/T. */
export function mesuresScope(s: Signal, r: ReglageScope): MesuresScope {
  const messages: string[] = [];
  if (!(r.voltsParDiv > 0) || !(r.tempsParDiv > 0)) return { Um: null, Upp: null, T: null, f: null, periodesVisibles: null, ny: null, nx: null, messages: ["Réglages invalides : V/div et temps/div doivent être > 0."] };
  if (s.type === "constant") {
    return { Um: null, Upp: null, T: null, f: null, periodesVisibles: null, ny: null, nx: null, messages: ["Signal constant : pas de période ni de fréquence ; la tension se lit comme un décalage vertical."] };
  }
  const T = periode(s);
  const ny = s.Um / r.voltsParDiv;
  const nx = T === null ? null : T / r.tempsParDiv;
  const haut = Math.abs(s.offset + s.Um) / r.voltsParDiv + Math.abs(r.position);
  const bas = Math.abs(s.offset - s.Um) / r.voltsParDiv + Math.abs(r.position);
  if (haut > r.ny / 2 || bas > r.ny / 2) messages.push("Le signal sort de l'écran verticalement : augmente le calibre (V/div) ou recentre la trace.");
  if (nx !== null && nx < 0.5) messages.push("Période inférieure à une demi-division : base de temps trop lente pour la lire ; diminue le temps/div.");
  if (nx !== null && nx > r.nx) messages.push("Moins d'une période est visible : augmente le temps/div.");
  const lisible = messages.length === 0 || (messages.length === 1 && nx !== null && nx > r.nx);
  return {
    Um: lisible || haut <= r.ny / 2 ? ny * r.voltsParDiv : null,
    Upp: 2 * s.Um,
    T: nx === null ? null : nx * r.tempsParDiv,
    f: T === null ? null : 1 / (nx! * r.tempsParDiv),
    periodesVisibles: nx === null ? null : r.nx / nx,
    ny,
    nx,
    messages,
  };
}

/** Balayage en dents de scie : position horizontale normalisée 0..1 et extinction pendant le retour (retour non nul). */
export function balayage(t: number, Tb: number, fractionRetour = 0.1): { pos: number; eteint: boolean } {
  if (!(Tb > 0) || !Number.isFinite(t)) return { pos: 0, eteint: false };
  const fr = Math.min(Math.max(fractionRetour, 0.01), 0.5);
  const c = t / Tb;
  const f = c - Math.floor(c);
  const montee = 1 - fr;
  if (f < montee) return { pos: f / montee, eteint: false };
  return { pos: 1 - (f - montee) / fr, eteint: true };
}

/** Modèle physique : Y = S_Y · U_d (S_Y en m/V, peut être négatif) — distinct de l'échelle d'un oscilloscope calibré. */
export const deflexionPhysique = (SY: number, Ud: number) => SY * Ud;
