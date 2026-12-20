/**
 * Logique pure de l'expérience « Irrigation intelligente » (aucun React).
 * Parcelle i : période p (1 à 48 h), durée d (1 à p h), première mise en route t0 (0 à p − 1).
 * Le système fonctionne pendant [t0 + k·p, t0 + k·p + d) pour k ≥ 0 ; il DÉMARRE aux instants t0 + k·p.
 * Modèle simplifié : pas de panne, mise en route instantanée, heures entières.
 * Généralise `synchro.ts` (deux événements) à trois parcelles avec décalages.
 */

import { creerAlea } from "./alea";
import { lireEntier } from "@/lib/arithmetique";
import { pgcd, ppcm } from "./synchro";

export { pgcd, ppcm };

export const P_MIN = 1;
export const P_MAX = 48;
export const H_MIN = 12;
export const H_MAX = 240;
export const NOMS = ["A", "B", "C"] as const;

export interface Parcelle {
  p: number;
  d: number;
  t0: number;
}

const entierBorne = (v: number, min: number, max: number): number => {
  if (!Number.isFinite(v)) return min;
  return Math.max(min, Math.min(max, Math.round(v)));
};

/** Ramène (p, d, t0) dans les bornes : 1 ≤ p ≤ 48, 1 ≤ d ≤ p, 0 ≤ t0 ≤ p − 1. */
export function normaliser(par: Parcelle): Parcelle {
  const p = entierBorne(par.p, P_MIN, P_MAX);
  return { p, d: entierBorne(par.d, 1, p), t0: entierBorne(par.t0, 0, p - 1) };
}

export const horizonBorne = (H: number): number => entierBorne(H, H_MIN, H_MAX);

/** Le système démarre à l'instant t (t ≥ t0 et t ≡ t0 mod p). */
export const demarreA = (par: Parcelle, t: number): boolean => t >= par.t0 && (t - par.t0) % par.p === 0;

/** Le système fonctionne pendant l'heure [t, t + 1). */
export const estActive = (par: Parcelle, t: number): boolean => t >= par.t0 && (t - par.t0) % par.p < par.d;

/** Intervalles [début, fin) de fonctionnement, limités à [0, H]. */
export function intervallesActifs(par: Parcelle, H: number): Array<[number, number]> {
  const r: Array<[number, number]> = [];
  for (let s = par.t0; s < H; s += par.p) r.push([s, Math.min(H, s + par.d)]);
  return r;
}

// --- Congruences ------------------------------------------------------------------------------------------

const mod = (a: number, n: number): number => ((a % n) + n) % n;

function inverseModulaire(a: number, n: number): number {
  if (n === 1) return 0;
  let [r0, r1, u0, u1] = [mod(a, n), n, 1, 0];
  while (r1 !== 0) {
    const q = Math.floor(r0 / r1);
    [r0, r1] = [r1, r0 - q * r1];
    [u0, u1] = [u1, u0 - q * u1];
  }
  return mod(u0, n);
}

export interface Classe {
  /** Représentant dans [0, m − 1]. */
  a: number;
  m: number;
}

/** Fusionne t ≡ a (mod m) et t ≡ b (mod n) ; null si PGCD(m, n) ne divise pas b − a. */
export function fusionner(c: Classe, b: number, n: number): Classe | null {
  const g = pgcd(c.m, n);
  const diff = b - c.a;
  if (mod(diff, g) !== 0) return null;
  const n2 = n / g;
  const k = mod((diff / g) * inverseModulaire(c.m / g, n2), n2);
  const m = (c.m / g) * n;
  return { a: mod(c.a + c.m * k, m), m };
}

export interface SolutionDemarrage {
  existe: boolean;
  /** Premier instant où tous les systèmes du sous-ensemble démarrent ensemble (≥ max des t0). */
  premier: number | null;
  /** Période des démarrages simultanés (PPCM des périodes), null si aucune solution. */
  periode: number | null;
}

/** Résout t ≡ t0_i (mod p_i) pour les parcelles d'indices donnés, avec t ≥ max t0_i. */
export function resoudreDemarrages(ps: readonly Parcelle[], indices: readonly number[]): SolutionDemarrage {
  const vide: SolutionDemarrage = { existe: false, premier: null, periode: null };
  if (indices.length === 0) return vide;
  const premiere = ps[indices[0]];
  let c: Classe | null = { a: mod(premiere.t0, premiere.p), m: premiere.p };
  for (const i of indices.slice(1)) {
    c = fusionner(c, ps[i].t0, ps[i].p);
    if (c === null) return vide;
  }
  const tmax = Math.max(...indices.map((i) => ps[i].t0));
  const premier = c.a >= tmax ? c.a : c.a + Math.ceil((tmax - c.a) / c.m) * c.m;
  return { existe: true, premier, periode: c.m };
}

export interface CompatPaire {
  i: number;
  j: number;
  g: number;
  ecart: number;
  ok: boolean;
}

/** Condition de compatibilité PGCD(p_i ; p_j) | t0_j − t0_i. */
export function compatibilite(ps: readonly Parcelle[], i: number, j: number): CompatPaire {
  const g = pgcd(ps[i].p, ps[j].p);
  const ecart = ps[j].t0 - ps[i].t0;
  return { i, j, g, ecart, ok: mod(ecart, g) === 0 };
}

export const PAIRES: ReadonlyArray<readonly [number, number]> = [
  [0, 1],
  [0, 2],
  [1, 2],
];

export const tousT0Egaux = (ps: readonly Parcelle[]): boolean => ps.every((x) => x.t0 === ps[0].t0);
export const ppcmTrois = (ps: readonly Parcelle[]): number => ppcm(ppcm(ps[0].p, ps[1].p), ps[2].p);

export interface DemarrageSimultane {
  t: number;
  /** Indices des parcelles qui démarrent à cet instant (au moins 2). */
  qui: number[];
}

/** Démarrages simultanés (au moins deux systèmes) dans [0, H], calculés à partir des solutions des congruences. */
export function demarragesSimultanes(ps: readonly Parcelle[], H: number): DemarrageSimultane[] {
  const instants = new Set<number>();
  for (const [i, j] of PAIRES) {
    const s = resoudreDemarrages(ps, [i, j]);
    if (s.existe && s.premier !== null && s.periode !== null) for (let t = s.premier; t <= H; t += s.periode) instants.add(t);
  }
  return [...instants]
    .sort((a, b) => a - b)
    .map((t) => ({ t, qui: [0, 1, 2].filter((i) => demarreA(ps[i], t)) }));
}

/** Même résultat par force brute (pour les tests). */
export function demarragesSimultanesBrute(ps: readonly Parcelle[], H: number): DemarrageSimultane[] {
  const r: DemarrageSimultane[] = [];
  for (let t = 0; t <= H; t++) {
    const qui = [0, 1, 2].filter((i) => demarreA(ps[i], t));
    if (qui.length >= 2) r.push({ t, qui });
  }
  return r;
}

// --- Chevauchements ---------------------------------------------------------------------------------------

export interface Chevauchement {
  debut: number;
  fin: number;
  /** 2 ou 3 systèmes en marche en même temps. */
  niveau: 2 | 3;
}

export interface BilanChevauchements {
  intervalles: Chevauchement[];
  /** Heures avec au moins deux systèmes en marche. */
  total: number;
  /** Heures avec les trois systèmes en marche. */
  total3: number;
}

export const nbActifs = (ps: readonly Parcelle[], t: number): number => ps.filter((x) => estActive(x, t)).length;

export function chevauchements(ps: readonly Parcelle[], H: number): BilanChevauchements {
  const intervalles: Chevauchement[] = [];
  let total = 0;
  let total3 = 0;
  for (let h = 0; h < H; h++) {
    const n = nbActifs(ps, h);
    if (n < 2) continue;
    total++;
    if (n === 3) total3++;
    const niveau = n === 3 ? 3 : 2;
    const dernier = intervalles[intervalles.length - 1];
    if (dernier && dernier.fin === h && dernier.niveau === niveau) dernier.fin = h + 1;
    else intervalles.push({ debut: h, fin: h + 1, niveau });
  }
  return { intervalles, total, total3 };
}

// --- Horizon, lecture, exemples ----------------------------------------------------------------------------

export function horizonConseille(ps: readonly Parcelle[]): number {
  const L = ppcmTrois(ps);
  const tmax = Math.max(...ps.map((x) => x.t0));
  return Math.min(H_MAX, Math.max(24, tmax + 2 * L));
}

/** Instants de lecture : 0, chaque démarrage simultané, puis la fin de l'horizon. */
export function instantsLecture(ps: readonly Parcelle[], H: number): number[] {
  const r = new Set<number>([0, H]);
  for (const s of demarragesSimultanes(ps, H)) r.add(s.t);
  return [...r].sort((a, b) => a - b);
}

export interface PresetIrrigation {
  id: string;
  libelle: string;
  parcelles: [Parcelle, Parcelle, Parcelle];
  H: number;
}

export const EXEMPLES_IRRIGATION: readonly PresetIrrigation[] = [
  { id: "i6810", libelle: "6, 8, 10 h sans décalage", parcelles: [{ p: 6, d: 2, t0: 0 }, { p: 8, d: 3, t0: 0 }, { p: 10, d: 4, t0: 0 }], H: 240 },
  { id: "i121830", libelle: "12, 18, 30 h", parcelles: [{ p: 12, d: 3, t0: 0 }, { p: 18, d: 4, t0: 0 }, { p: 30, d: 5, t0: 0 }], H: 180 },
  { id: "iaucun", libelle: "4 et 6 h décalés : aucun démarrage commun", parcelles: [{ p: 4, d: 1, t0: 0 }, { p: 6, d: 2, t0: 1 }, { p: 12, d: 3, t0: 3 }], H: 48 },
  { id: "ichev", libelle: "Chevauchements fréquents", parcelles: [{ p: 6, d: 4, t0: 0 }, { p: 8, d: 5, t0: 2 }, { p: 9, d: 5, t0: 1 }], H: 72 },
  { id: "idepasse", libelle: "Durée plus longue que la période d'une autre", parcelles: [{ p: 10, d: 8, t0: 0 }, { p: 4, d: 1, t0: 0 }, { p: 12, d: 6, t0: 3 }], H: 60 },
  { id: "ilimite", libelle: "Limite : même période, arrosage continu", parcelles: [{ p: 12, d: 12, t0: 0 }, { p: 12, d: 4, t0: 0 }, { p: 12, d: 6, t0: 5 }], H: 48 },
];

export function presetIrrigation(id: string | undefined): PresetIrrigation {
  return EXEMPLES_IRRIGATION.find((e) => e.id === id) ?? EXEMPLES_IRRIGATION[0];
}

// --- Défis ------------------------------------------------------------------------------------------------

export interface DefiIrrigation {
  niveau: 1 | 2 | 3;
  type: "nombre";
  enonce: string;
  indice: string;
  attendu: string;
  explication: string;
}

const PERIODES_N3 = [4, 6, 8, 9, 10, 12, 15] as const;

export function genererDefiIrrigation(graine: number): DefiIrrigation {
  const niveau = ((((Math.floor(graine) - 1) % 3) + 3) % 3 + 1) as 1 | 2 | 3;
  const al = creerAlea(graine);
  if (niveau === 1) {
    const p = al.entier(3, 12);
    const q = al.entierSauf(3, 12, p);
    const g = pgcd(p, q);
    const m = ppcm(p, q);
    return {
      niveau,
      type: "nombre",
      enonce: `Niveau 1 : deux parcelles de mil sont arrosées, la première toutes les $${p}$ heures, la seconde toutes les $${q}$ heures. Les deux systèmes démarrent ensemble à l'heure 0. Après combien d'heures démarrent-ils de nouveau ensemble ?`,
      indice: `Cherche le plus petit multiple commun strictement positif de ${p} et ${q}.`,
      attendu: String(m),
      explication: `$\\mathrm{PGCD}(${p},${q})=${g}$ donc $\\mathrm{PPCM}=${p}\\times ${q}\\div ${g}=${m}$ heures.`,
    };
  }
  if (niveau === 2) {
    const p = al.entier(4, 12);
    const q = al.entierSauf(4, 12, p);
    const t0 = al.entier(1, q - 1);
    const ps = [{ p, d: 1, t0: 0 }, { p: q, d: 1, t0 }];
    const s = resoudreDemarrages(ps, [0, 1]);
    const g = pgcd(p, q);
    return {
      niveau,
      type: "nombre",
      enonce: `Niveau 2 : sur une parcelle de niébé, le système A démarre à l'heure 0 puis toutes les $${p}$ heures ; le système B démarre à l'heure $${t0}$ puis toutes les $${q}$ heures. À quelle heure démarrent-ils ensemble pour la première fois ? Réponds $0$ s'ils ne démarrent jamais ensemble.`,
      indice: `Résous t ≡ 0 (mod ${p}) et t ≡ ${t0} (mod ${q}) ; il faut d'abord que PGCD(${p}, ${q}) divise ${t0}.`,
      attendu: String(s.premier ?? 0),
      explication: s.existe
        ? `$\\mathrm{PGCD}(${p},${q})=${g}$ divise $${t0}$ : la première solution est $t=${s.premier}$ (puis tous les $${s.periode}$ h).`
        : `$\\mathrm{PGCD}(${p},${q})=${g}$ ne divise pas $${t0}$ : aucun démarrage commun, la réponse est $0$.`,
    };
  }
  const ps3 = [al.entier(0, PERIODES_N3.length - 1)];
  while (ps3.length < 3) {
    const k = al.entier(0, PERIODES_N3.length - 1);
    if (!ps3.includes(k)) ps3.push(k);
  }
  const periodes = ps3.map((k) => PERIODES_N3[k]);
  let tStar = al.entier(6, 40);
  const construire = (ts: number): Parcelle[] => periodes.map((p) => ({ p, d: 1, t0: ts % p }));
  // Au moins un décalage non nul, sinon le premier démarrage commun serait l'heure 0.
  while (construire(tStar).every((x) => x.t0 === 0)) tStar++;
  const ps = construire(tStar);
  const s = resoudreDemarrages(ps, [0, 1, 2]);
  const liste = ps.map((x, i) => `${NOMS[i]} (toutes les $${x.p}$ h, première mise en route à l'heure $${x.t0}$)`).join(", ");
  return {
    niveau: 3,
    type: "nombre",
    enonce: `Niveau 3 : trois systèmes : ${liste}. À quelle heure démarrent-ils tous les trois ensemble pour la première fois ?`,
    indice: `Résous le système t ≡ ${ps[0].t0} (mod ${ps[0].p}), t ≡ ${ps[1].t0} (mod ${ps[1].p}), t ≡ ${ps[2].t0} (mod ${ps[2].p}), avec t ≥ ${Math.max(...ps.map((x) => x.t0))}.`,
    attendu: String(s.premier),
    explication: `Le système est compatible (une solution existe) ; sa période est $\\mathrm{PPCM}=${s.periode}$ et la première solution (avec $t\\geqslant ${Math.max(...ps.map((x) => x.t0))}$) est $t=${s.premier}$.`,
  };
}

export function verifierDefiIrrigation(defi: DefiIrrigation, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  const l = lireEntier(reponse.replace(/[\s  ]/g, ""), 7);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  return { ok: String(l.valeur) === defi.attendu, explication: defi.explication };
}

/** Premier démarrage commun strictement après l'heure 0 (ou null) : si la solution est 0, on prend la suivante. */
export function premierApresZero(sol: SolutionDemarrage): number | null {
  if (!sol.existe || sol.premier === null || sol.periode === null) return null;
  return sol.premier > 0 ? sol.premier : sol.premier + sol.periode;
}

/** Lecture tolérante d'une réponse numérique de guide (espaces et virgule décimale entière acceptés). */
export function lireReponseNombre(saisie: string): { ok: true; valeur: number } | { ok: false; erreur: string } {
  const l = lireEntier(saisie.replace(/[\s  ]/g, ""), 7);
  if (!l.ok) return { ok: false, erreur: l.erreur };
  return { ok: true, valeur: Number(l.valeur) };
}
