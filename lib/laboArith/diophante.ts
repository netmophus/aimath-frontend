/**
 * Logique pure de l'expérience « Équation ax + by = c dans ℤ² » (aucun React).
 * |a|, |b|, |c| ≤ 9999 : tous les calculs se font en `number` exact.
 */

import { creerAlea } from "./alea";
import { ceilDiv, egcd, divisionsEuclide, floorDiv, lireCouple, lireBorne, pgcd, texAffine, texDivisions, texLineaire } from "./entiersC";

export const COEF_MAX = 9999;

export interface SolutionDio {
  a: number;
  b: number;
  c: number;
  d: number;
  /** d divise c. */
  divise: boolean;
  /** Coefficients de Bézout : a·u + b·v = d. */
  u: number;
  v: number;
  /** Solution particulière normalisée (x0 dans [0, |b/d|[ si b ≠ 0), null si d ∤ c. */
  particuliere: { x0: number; y0: number } | null;
  /** Pas : x = x0 + sx·k, y = y0 + sy·k. */
  sx: number;
  sy: number;
}

/** Résout ax + by = c ; null si a = b = 0. */
export function resoudre(a: number, b: number, c: number): SolutionDio | null {
  if (a === 0 && b === 0) return null;
  const { d, u, v } = egcd(a, b);
  const divise = c % d === 0;
  const sx = b / d;
  const sy = -a / d;
  let particuliere: SolutionDio["particuliere"] = null;
  if (divise) {
    let x0 = (u * c) / d;
    let y0 = (v * c) / d;
    if (sx !== 0) {
      const k0 = floorDiv(x0, Math.abs(sx)) * Math.sign(sx);
      x0 -= k0 * sx;
      y0 -= k0 * sy;
    } else if (sy !== 0) {
      const k0 = floorDiv(y0, Math.abs(sy)) * Math.sign(sy);
      x0 -= k0 * sx;
      y0 -= k0 * sy;
    }
    particuliere = { x0: x0 + 0, y0: y0 + 0 };
  }
  return { a, b, c, d, divise, u, v, particuliere, sx, sy };
}

export function point(s: SolutionDio, k: number): { x: number; y: number } {
  const p = s.particuliere ?? { x0: 0, y0: 0 };
  return { x: p.x0 + s.sx * k + 0, y: p.y0 + s.sy * k + 0 };
}

// --- Contraintes ------------------------------------------------------------------------------------------

export type Contrainte =
  | { type: "aucune" }
  | { type: "naturels" }
  | { type: "positifs" }
  | { type: "intervalles"; xmin: number; xmax: number; ymin: number; ymax: number };

export interface Bornes {
  lx: number;
  hx: number;
  ly: number;
  hy: number;
}

export function bornesDe(c: Contrainte): Bornes {
  switch (c.type) {
    case "aucune":
      return { lx: -Infinity, hx: Infinity, ly: -Infinity, hy: Infinity };
    case "naturels":
      return { lx: 0, hx: Infinity, ly: 0, hy: Infinity };
    case "positifs":
      return { lx: 1, hx: Infinity, ly: 1, hy: Infinity };
    case "intervalles":
      return { lx: c.xmin, hx: c.xmax, ly: c.ymin, hy: c.ymax };
  }
}

/** Valeurs de k telles que l ≤ x0 + s·k ≤ h (bornes éventuellement infinies). */
function intervalleK1(x0: number, s: number, l: number, h: number): [number, number] {
  if (s === 0) return x0 >= l && x0 <= h ? [-Infinity, Infinity] : [1, 0];
  const t = Math.abs(s);
  if (s > 0) return [Number.isFinite(l) ? ceilDiv(l - x0, t) : -Infinity, Number.isFinite(h) ? floorDiv(h - x0, t) : Infinity];
  // s < 0 : x ≥ l ⇔ k ≤ (x0 − l)/t ; x ≤ h ⇔ k ≥ (x0 − h)/t
  return [Number.isFinite(h) ? ceilDiv(x0 - h, t) : -Infinity, Number.isFinite(l) ? floorDiv(x0 - l, t) : Infinity];
}

export interface IntervalleK {
  kmin: number;
  kmax: number;
  vide: boolean;
  /** Nombre de solutions admissibles (Infinity si non borné). */
  nombre: number;
}

export function intervalleK(s: SolutionDio, c: Contrainte): IntervalleK {
  if (!s.particuliere) return { kmin: 1, kmax: 0, vide: true, nombre: 0 };
  const { x0, y0 } = s.particuliere;
  const b = bornesDe(c);
  const [a1, a2] = intervalleK1(x0, s.sx, b.lx, b.hx);
  const [b1, b2] = intervalleK1(y0, s.sy, b.ly, b.hy);
  const kmin = Math.max(a1, b1);
  const kmax = Math.min(a2, b2);
  if (kmin > kmax) return { kmin, kmax, vide: true, nombre: 0 };
  return { kmin, kmax, vide: false, nombre: kmax - kmin + 1 };
}

/** Au plus `max` solutions admissibles, k croissant (en partant de kmin, ou de kmax − max + 1 si kmin est infini). */
export function listeAdmissibles(s: SolutionDio, c: Contrainte, max = 40): Array<{ k: number; x: number; y: number }> {
  const I = intervalleK(s, c);
  if (I.vide) return [];
  const debut = Number.isFinite(I.kmin) ? I.kmin : Number.isFinite(I.kmax) ? I.kmax - max + 1 : -Math.floor(max / 2);
  const fin = Math.min(Number.isFinite(I.kmax) ? I.kmax : Infinity, debut + max - 1);
  const r: Array<{ k: number; x: number; y: number }> = [];
  for (let k = debut; k <= fin; k++) r.push({ k, ...point(s, k) });
  return r;
}

/** Formule KaTeX des inégalités sur x et y, puis de l'encadrement de k. */
export function texInegalites(s: SolutionDio, c: Contrainte): { x: string; y: string; k: string } | null {
  if (!s.particuliere || c.type === "aucune") return null;
  const b = bornesDe(c);
  const { x0, y0 } = s.particuliere;
  const ineg = (expr: string, l: number, h: number) =>
    Number.isFinite(l) && Number.isFinite(h) ? `${l}\\leqslant ${expr}\\leqslant ${h}` : Number.isFinite(l) ? `${expr}\\geqslant ${l}` : Number.isFinite(h) ? `${expr}\\leqslant ${h}` : expr;
  const I = intervalleK(s, c);
  const k = I.vide ? "\\text{aucune valeur de }k" : Number.isFinite(I.kmin) && Number.isFinite(I.kmax) ? `${I.kmin}\\leqslant k\\leqslant ${I.kmax}` : Number.isFinite(I.kmin) ? `k\\geqslant ${I.kmin}` : Number.isFinite(I.kmax) ? `k\\leqslant ${I.kmax}` : "k\\in\\mathbb{Z}";
  return { x: ineg(texAffine(x0, s.sx), b.lx, b.hx), y: ineg(texAffine(y0, s.sy), b.ly, b.hy), k };
}

// --- Étapes expliquées ------------------------------------------------------------------------------------

export interface EtapeDio {
  tex: string;
  explication: string;
}

const signe = (v: number) => (v < 0 ? `(${v})` : `${v}`);

export function construireEtapes(s: SolutionDio, c: Contrainte): EtapeDio[] {
  const eq = `${texLineaire(s.a, s.b)}=${s.c}`;
  const etapes: EtapeDio[] = [{ tex: eq, explication: "" }];
  etapes[0].explication = `On cherche tous les couples d'entiers relatifs (x ; y) qui vérifient cette équation. Les coefficients sont a = ${s.a} et b = ${s.b}, le second membre est c = ${s.c}.`;
  if (s.a === 0 || s.b === 0) {
    const non = s.a === 0 ? s.b : s.a;
    etapes.push({
      tex: `\\mathrm{PGCD}(${s.a},${s.b})=${s.d}`,
      explication: `Un des coefficients est nul : l'équation se réduit à ${non}${s.a === 0 ? "y" : "x"} = ${s.c}, et l'autre inconnue est libre. Le PGCD est la valeur absolue du coefficient non nul : d = ${s.d}.`,
    });
  } else {
    const lignes = divisionsEuclide(s.a, s.b);
    etapes.push({
      tex: texDivisions(lignes),
      explication: `On calcule d = PGCD(${s.a} ; ${s.b}) par l'algorithme d'Euclide (sur les valeurs absolues) : le dernier reste non nul est ${s.d}.`,
    });
  }
  etapes.push({
    tex: `${s.d}\\mid ${s.c}\\ ?\\quad ${s.c}=${s.d}\\times ${Math.floor(s.c / s.d)}${s.c % s.d === 0 ? "" : `+${s.c % s.d}`}`,
    explication: s.divise
      ? `d = ${s.d} divise c = ${s.c} : l'équation a des solutions entières, et même une infinité.`
      : `d = ${s.d} ne divise pas c = ${s.c} (reste ${((s.c % s.d) + s.d) % s.d}). Le membre de gauche ax + by est toujours un multiple de ${s.d}, jamais égal à ${s.c} : aucune solution entière.`,
  });
  if (!s.divise || !s.particuliere) return etapes;
  const { x0, y0 } = s.particuliere;
  etapes.push({
    tex: `${s.a}\\times ${signe(s.u)}+${s.b < 0 ? `(${s.b})` : s.b}\\times ${signe(s.v)}=${s.d}`,
    explication: `Le théorème de Bézout (algorithme d'Euclide étendu) fournit des entiers u = ${s.u} et v = ${s.v} tels que a·u + b·v = d.`,
  });
  const m = s.c / s.d;
  etapes.push({
    tex: `${s.a}\\times ${signe(s.u * m)}+${s.b < 0 ? `(${s.b})` : s.b}\\times ${signe(s.v * m)}=${s.c}`,
    explication: `On multiplie par c/d = ${m} : le couple (${s.u * m} ; ${s.v * m}) est une solution particulière.${x0 !== s.u * m ? ` En retirant des multiples du pas, on obtient une solution plus petite : (x₀ ; y₀) = (${x0} ; ${y0}).` : ""}`,
  });
  etapes.push({
    tex: `\\begin{cases}x=${texAffine(x0, s.sx)}\\\\ y=${texAffine(y0, s.sy)}\\end{cases}\\quad k\\in\\mathbb{Z}`,
    explication: `Solution générale : x = x₀ + (b/d)k et y = y₀ − (a/d)k, avec b/d = ${s.sx} et a/d = ${-s.sy}. Deux solutions consécutives diffèrent de (${s.sx} ; ${s.sy}).`,
  });
  const ineg = texInegalites(s, c);
  if (ineg) {
    const I = intervalleK(s, c);
    etapes.push({
      tex: `${ineg.x}\\qquad ${ineg.y}\\qquad \\Rightarrow\\ ${ineg.k}`,
      explication: I.vide
        ? "Aucune valeur entière de k ne satisfait les deux conditions : pas de solution admissible."
        : Number.isFinite(I.nombre)
          ? `Chaque condition donne un encadrement de k ; on garde les entiers k qui vérifient les deux : il y a ${I.nombre} solution${I.nombre > 1 ? "s" : ""} admissible${I.nombre > 1 ? "s" : ""}.`
          : "Les conditions ne bornent k que d'un côté (ou pas du tout) : il y a une infinité de solutions admissibles.",
    });
  }
  return etapes;
}

// --- Fenêtre du repère ------------------------------------------------------------------------------------

export interface Fenetre {
  cx: number;
  cy: number;
  /** Demi-largeur (en unités). */
  r: number;
}

export const ZOOMS = [5, 8, 12, 20, 30, 50, 80] as const;

/** Centre automatique : milieu des solutions admissibles si elles sont bornées, sinon origine (ou point 0 s'il est lointain). */
export function centreAuto(s: SolutionDio, c: Contrainte, r: number): { cx: number; cy: number } {
  if (!s.particuliere) return { cx: 0, cy: 0 };
  const I = intervalleK(s, c);
  if (!I.vide && Number.isFinite(I.nombre)) {
    const k1 = I.kmin;
    const k2 = I.kmax;
    const p1 = point(s, k1);
    const p2 = point(s, k2);
    return { cx: Math.round((p1.x + p2.x) / 2), cy: Math.round((p1.y + p2.y) / 2) };
  }
  const p = s.particuliere;
  return Math.abs(p.x0) > r || Math.abs(p.y0) > r ? { cx: p.x0, cy: p.y0 } : { cx: 0, cy: 0 };
}

/** Zoom automatique : la plus petite demi-largeur contenant toutes les solutions admissibles bornées (sinon 12). */
export function zoomAuto(s: SolutionDio, c: Contrainte): number {
  if (!s.particuliere) return 12;
  const I = intervalleK(s, c);
  if (!I.vide && Number.isFinite(I.nombre) && I.nombre <= 400) {
    const p1 = point(s, I.kmin);
    const p2 = point(s, I.kmax);
    const need = Math.max(Math.abs(p1.x - p2.x), Math.abs(p1.y - p2.y)) / 2 + 2;
    return ZOOMS.find((z) => z >= need) ?? ZOOMS[ZOOMS.length - 1];
  }
  return 12;
}

/** Points entiers de la droite dans la fenêtre (au plus `max`). */
export function pointsDansFenetre(s: SolutionDio, f: Fenetre, max = 400): Array<{ k: number; x: number; y: number }> {
  if (!s.particuliere) return [];
  const xl = f.cx - f.r;
  const xh = f.cx + f.r;
  const yl = f.cy - f.r;
  const yh = f.cy + f.r;
  const { x0, y0 } = s.particuliere;
  const [a1, a2] = intervalleK1(x0, s.sx, xl, xh);
  const [b1, b2] = intervalleK1(y0, s.sy, yl, yh);
  const kmin = Math.max(a1, b1);
  const kmax = Math.min(a2, b2);
  if (!Number.isFinite(kmin) || !Number.isFinite(kmax) || kmin > kmax) return [];
  const r: Array<{ k: number; x: number; y: number }> = [];
  for (let k = kmin; k <= kmax && r.length < max; k++) r.push({ k, ...point(s, k) });
  return r;
}

/** Quand d ∤ c : points entiers de la fenêtre les plus proches de la droite (écart |ax + by − c| minimal), au plus `max`. */
export function pointsProches(s: SolutionDio, f: Fenetre, max = 40): Array<{ x: number; y: number }> {
  const reste = ((s.c % s.d) + s.d) % s.d;
  const ecart = Math.min(reste, s.d - reste);
  const r: Array<{ x: number; y: number; dist: number }> = [];
  for (let x = f.cx - f.r; x <= f.cx + f.r; x++) {
    for (let y = f.cy - f.r; y <= f.cy + f.r; y++) {
      if (Math.abs(s.a * x + s.b * y - s.c) === ecart) r.push({ x, y, dist: (x - f.cx) ** 2 + (y - f.cy) ** 2 });
    }
  }
  r.sort((p, q) => p.dist - q.dist);
  return r.slice(0, max);
}

// --- Saisie ------------------------------------------------------------------------------------------------

export function lireCoefficient(texte: string, nom: string) {
  return lireBorne(texte, COEF_MAX, nom);
}

// --- Exemples ----------------------------------------------------------------------------------------------

export interface PresetDio {
  id: string;
  libelle: string;
  a: number;
  b: number;
  c: number;
  contrainte: Contrainte["type"];
}

export const EXEMPLES_DIO: readonly PresetDio[] = [
  { id: "e1", libelle: "3x + 2y = 12", a: 3, b: 2, c: 12, contrainte: "aucune" },
  { id: "e2", libelle: "5x + 7y = 1", a: 5, b: 7, c: 1, contrainte: "aucune" },
  { id: "e3", libelle: "6x + 9y = 5 (impossible)", a: 6, b: 9, c: 5, contrainte: "aucune" },
  { id: "e4", libelle: "20x + 15y = 1000 (pièces)", a: 20, b: 15, c: 1000, contrainte: "naturels" },
  { id: "e5", libelle: "7x + 11y = 100 dans ℕ²", a: 7, b: 11, c: 100, contrainte: "naturels" },
];

export function presetDio(id: string | undefined): PresetDio {
  return EXEMPLES_DIO.find((e) => e.id === id) ?? EXEMPLES_DIO[0];
}

// --- Défis -------------------------------------------------------------------------------------------------

export type GenreDio = "existence" | "particuliere" | "autre" | "compter";

export interface DefiDio {
  genre: GenreDio;
  type: "nombre" | "texte" | "choix";
  enonce: string;
  choix?: string[];
  indice: string;
  a: number;
  b: number;
  c: number;
  /** Solution déjà donnée (genre « autre »). */
  donnee?: { x: number; y: number };
  explication: string;
  attenduChoix?: string;
  attenduNombre?: number;
}

const GENRES: readonly GenreDio[] = ["existence", "particuliere", "autre", "compter"];

export function genererDefiDio(graine: number): DefiDio {
  const al = creerAlea(graine);
  const genre = GENRES[(Math.abs(Math.floor(graine)) + al.entier(0, 3)) % GENRES.length];
  const eqTex = (a: number, b: number, c: number) => `${texLineaire(a, b)}=${c}`;
  switch (genre) {
    case "existence": {
      const d = al.entier(2, 6);
      const a = d * al.entier(2, 6);
      const b = d * al.entier(2, 6);
      const oui = al.suivant() < 0.5;
      let c = d * al.entier(2, 12);
      if (!oui) c += al.entier(1, d - 1);
      const s = resoudre(a, b, c)!;
      return {
        genre,
        type: "choix",
        enonce: `L'équation $${eqTex(a, b, c)}$ admet-elle des solutions dans $\\mathbb{Z}^2$ ?`,
        choix: ["Oui", "Non"],
        indice: `Calcule d = PGCD(${a} ; ${b}) puis regarde si d divise ${c}.`,
        a,
        b,
        c,
        attenduChoix: s.divise ? "Oui" : "Non",
        explication: s.divise ? `d = PGCD(${a} ; ${b}) = ${s.d} divise ${c} : il y a des solutions.` : `d = PGCD(${a} ; ${b}) = ${s.d} ne divise pas ${c} : aucune solution.`,
      };
    }
    case "particuliere": {
      let a = al.entier(2, 12);
      let b = al.entier(2, 12);
      if (al.suivant() < 0.3) b = -b;
      while (pgcd(a, b) > 3) a = al.entier(2, 12);
      const c = pgcd(a, b) * al.entier(1, 9) * (al.suivant() < 0.2 ? -1 : 1);
      const s = resoudre(a, b, c)!;
      const p = s.particuliere!;
      return {
        genre,
        type: "texte",
        enonce: `Donne un couple d'entiers $(x\\,;\\,y)$ solution de $${eqTex(a, b, c)}$ (écris-le sous la forme « x ; y »).`,
        indice: `Cherche à tâtons, ou utilise Bézout : ${a}u + ${b < 0 ? `(${b})` : b}v = ${s.d}, puis multiplie par ${c / s.d}.`,
        a,
        b,
        c,
        explication: `Par exemple (${p.x0} ; ${p.y0}) convient : ${a}×${signe(p.x0)} + ${signe(b)}×${signe(p.y0)} = ${a * p.x0 + b * p.y0}.`,
      };
    }
    case "autre": {
      const a = al.entier(2, 9);
      let b = al.entier(2, 9);
      while (a === b) b = al.entier(2, 9);
      const c0 = pgcd(a, b) * al.entier(2, 8);
      const s = resoudre(a, b, c0)!;
      const k = al.entier(-2, 2);
      const donnee = point(s, k);
      return {
        genre,
        type: "texte",
        enonce: `Le couple $(${donnee.x}\\,;\\,${donnee.y})$ est solution de $${eqTex(a, b, c0)}$. Donne une AUTRE solution entière (« x ; y »).`,
        indice: `Ajoute ${s.sx} à x et retire ${-s.sy} de y (b/d et a/d), ou l'inverse.`,
        a,
        b,
        c: c0,
        donnee,
        explication: `Les solutions sont (x₀ + ${s.sx}k ; y₀ ${s.sy < 0 ? "−" : "+"} ${Math.abs(s.sy)}k). À partir de (${donnee.x} ; ${donnee.y}), on obtient par exemple (${donnee.x + s.sx} ; ${donnee.y + s.sy}).`,
      };
    }
    case "compter": {
      const a = al.entier(2, 9);
      let b = al.entier(2, 9);
      while (pgcd(a, b) > 2 || b === a) b = al.entier(2, 9);
      const c = pgcd(a, b) * al.entier(3, 14) * 2;
      const s = resoudre(a, b, c)!;
      const I = intervalleK(s, { type: "naturels" });
      return {
        genre,
        type: "nombre",
        enonce: `Combien de couples $(x\\,;\\,y)$ d'entiers naturels (x ≥ 0 et y ≥ 0) vérifient $${eqTex(a, b, c)}$ ?`,
        indice: `Écris la solution générale (x₀ + ${s.sx}k ; y₀ ${s.sy < 0 ? "−" : "+"} ${Math.abs(s.sy)}k), puis impose x ≥ 0 et y ≥ 0 : cela encadre k.`,
        a,
        b,
        c,
        attenduNombre: I.nombre,
        explication: `Solution générale : (${texAffine(s.particuliere!.x0, s.sx).replace(/\\/g, "")} ; ${texAffine(s.particuliere!.y0, s.sy)}). Les conditions x ≥ 0, y ≥ 0 donnent ${I.vide ? "aucun k" : `${I.kmin} ≤ k ≤ ${I.kmax}`} : ${I.nombre} solution${I.nombre > 1 ? "s" : ""}.`,
      };
    }
  }
}

export function verifierDefiDio(defi: DefiDio, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  if (defi.type === "choix") {
    if (reponse === "") return { ok: false, explication: "Choisis une réponse avant de vérifier.", saisieInvalide: true };
    return { ok: reponse === defi.attenduChoix, explication: defi.explication };
  }
  if (defi.type === "nombre") {
    const l = lireBorne(reponse, 999999, "un entier");
    if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
    return { ok: l.valeur === defi.attenduNombre, explication: defi.explication };
  }
  const p = lireCouple(reponse);
  if (!p) return { ok: false, explication: "Écris deux entiers séparés par un point-virgule, par exemple « 3 ; -2 ».", saisieInvalide: true };
  const vrai = defi.a * p.x + defi.b * p.y === defi.c;
  if (!vrai) return { ok: false, explication: `${defi.explication} Avec ton couple : ${defi.a}×${signe(p.x)} + ${signe(defi.b)}×${signe(p.y)} = ${defi.a * p.x + defi.b * p.y}, différent de ${defi.c}.` };
  if (defi.donnee && defi.donnee.x === p.x && defi.donnee.y === p.y) return { ok: false, explication: "C'est le couple donné dans l'énoncé : il en faut un autre. " + defi.explication };
  return { ok: true, explication: `${defi.a}×${signe(p.x)} + ${signe(defi.b)}×${signe(p.y)} = ${defi.c}. ${defi.explication}` };
}
