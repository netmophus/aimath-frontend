/**
 * Logique pure de l'expérience « Classes sur le cercle » (aucun React) : classes modulo n, membres d'une classe,
 * addition et multiplication de classes par rotation sur le cercle, placement d'une liste d'entiers, exemples et défis.
 */

import { creerAlea } from "./alea";
import { divEucl, lireEntierBorne, par, txt } from "./division";

export { divEucl, lireEntierBorne, par, txt };

export const N_MIN_CL = 2;
export const N_MAX_CL = 24;
export const REP_MIN = -99;
export const REP_MAX = 99;
export const MAX_LISTE = 12;

export type ModeClasses = "explorer" | "addition" | "multiplication" | "saisie";

export const MODES_CLASSES: ReadonlyArray<{ id: ModeClasses; libelle: string }> = [
  { id: "explorer", libelle: "Explorer une classe" },
  { id: "addition", libelle: "Additionner" },
  { id: "multiplication", libelle: "Multiplier" },
  { id: "saisie", libelle: "Placer mes entiers" },
];

/** Reste de x modulo n dans [0, n−1]. */
export function classeDe(x: number, n: number): number {
  return divEucl(x, n).r;
}

/** Couleur de la classe r : teintes régulièrement réparties sur le cercle chromatique (toujours doublée d'un numéro). */
export function couleurClasse(r: number, n: number): string {
  return `hsl(${Math.round((360 * r) / n)} 72% 38%)`;
}

/** Membres de la classe de r dans [lo, hi] (ordre croissant). */
export function membres(r: number, n: number, lo: number, hi: number): number[] {
  const res: number[] = [];
  const c = classeDe(r, n);
  for (let v = lo + classeDe(c - lo, n); v <= hi; v += n) res.push(v);
  return res;
}

/** Fenêtre de la droite pour la classe modulo n : [−3n, 3n]. */
export function fenetreClasses(n: number): { lo: number; hi: number } {
  return { lo: -3 * n, hi: 3 * n };
}

/** Écriture TeX de la classe de r modulo n : `\overline{r}`. */
export const barre = (r: number): string => `\\overline{${r}}`;

// --- Rotation sur le cercle --------------------------------------------------------------------------------

export interface EtapeCercle {
  /** Position (non réduite) du jeton sur le cercle : le cercle ne montre que sa classe, mais le jeton tourne vraiment. */
  pos: number;
  tex: string;
  explication: string;
  /** Arc balayé pendant l'étape : de la classe `de` en avançant de `delta` classes dans le sens horaire. */
  arc?: { de: number; delta: number };
}

export interface PlanCercle {
  etapes: EtapeCercle[];
  resultat: number;
}

/** Addition de classes : on part de x et on tourne de y crans dans le sens horaire. */
export function planAddition(x: number, y: number, n: number): PlanCercle {
  const s = classeDe(x + y, n);
  const tours = Math.floor((x + y) / n);
  return {
    resultat: s,
    etapes: [
      { pos: x, tex: `${barre(x)}`, explication: `On place le jeton sur la classe de ${x}, c'est-à-dire sur ${x}.` },
      {
        pos: x + y,
        tex: `${barre(x)}+${barre(y)}=\\overline{${x}+${y}}=\\overline{${x + y}}`,
        explication: `On tourne de ${y} cran${y > 1 ? "s" : ""} dans le sens des aiguilles d'une montre.${tours > 0 ? ` On passe par 0 : on a fait ${tours} tour${tours > 1 ? "s" : ""} complet${tours > 1 ? "s" : ""} (${n} crans par tour).` : " On ne passe pas par 0."}`,
        arc: { de: x, delta: y },
      },
      {
        pos: s,
        tex: `${barre(x)}+${barre(y)}=${barre(s)}\\quad(\\text{dans }\\mathbb{Z}/${n}\\mathbb{Z})`,
        explication: `Le jeton s'arrête sur la classe ${s} : ${x} + ${y} = ${x + y} = ${n} × ${tours} + ${s}.`,
      },
    ],
  };
}

/** Multiplication de classes : x · y = x + x + … + x (y fois), un cran d'addition par étape. */
export function planMultiplication(x: number, y: number, n: number): PlanCercle {
  const p = classeDe(x * y, n);
  const etapes: EtapeCercle[] = [{ pos: 0, tex: `${barre(x)}\\times ${barre(y)}=${y}\\text{ fois }${barre(x)}`, explication: `${x} × ${y} se lit « ${y} fois ${x} » : on part de la classe 0 et on ajoute ${y} fois ${x}.` }];
  for (let k = 1; k <= y; k++) {
    const avant = (k - 1) * x;
    etapes.push({
      pos: k * x,
      tex: `${k}\\times ${x}=${k * x}\\equiv ${classeDe(k * x, n)}\\pmod{${n}}`,
      explication: `Ajout n°${k} : on avance de ${x} crans, de ${classeDe(avant, n)} à ${classeDe(k * x, n)}.`,
      arc: { de: classeDe(avant, n), delta: x },
    });
  }
  etapes.push({
    pos: p,
    tex: `${barre(x)}\\times ${barre(y)}=${barre(p)}\\quad(\\text{dans }\\mathbb{Z}/${n}\\mathbb{Z})`,
    explication: `${x} × ${y} = ${x * y} = ${n} × ${Math.floor((x * y) / n)} + ${p} : le résultat est la classe ${p}.${p === 0 && x !== 0 && y !== 0 ? " Attention : le produit de deux classes non nulles peut être nul !" : ""}`,
  });
  return { etapes, resultat: p };
}

// --- Liste d'entiers ---------------------------------------------------------------------------------------

export type LectureListe = { ok: true; valeurs: number[] } | { ok: false; erreur: string };

/** Lit une liste d'entiers séparés par des espaces, virgules ou points-virgules (« − » ou « - »). */
export function lireListe(texte: string): LectureListe {
  const morceaux = texte.split(/[\s,;]+/).filter((m) => m !== "");
  if (morceaux.length === 0) return { ok: false, erreur: "Tape au moins un entier (par exemple : −5, 3, 7, 10)." };
  if (morceaux.length > MAX_LISTE) return { ok: false, erreur: `Au plus ${MAX_LISTE} entiers à la fois.` };
  const valeurs: number[] = [];
  for (const m of morceaux) {
    const l = lireEntierBorne(m, -999, 999);
    if (!l.ok) return { ok: false, erreur: `« ${m} » : ${l.erreur}` };
    valeurs.push(l.valeur);
  }
  return { ok: true, valeurs };
}

/** Regroupe les entiers par classe : tableau de longueur n, la case r contient les entiers de reste r. */
export function grouperParClasse(valeurs: readonly number[], n: number): number[][] {
  const g: number[][] = Array.from({ length: n }, () => []);
  for (const v of valeurs) g[classeDe(v, n)].push(v);
  return g;
}

// --- Exemples ----------------------------------------------------------------------------------------------

export interface PresetClasses {
  id: string;
  libelle: string;
  n: number;
  mode: ModeClasses;
  sel: number;
  x: number;
  y: number;
  r1: number;
  r2: number;
  liste: string;
}

const BASE: Omit<PresetClasses, "id" | "libelle"> = { n: 5, mode: "explorer", sel: 3, x: 3, y: 4, r1: -7, r2: 13, liste: "−5, 3, 7, 10, −1, 12" };

export const EXEMPLES_CLASSES: readonly PresetClasses[] = [
  { id: "mod5", libelle: "Modulo 5", ...BASE },
  { id: "addition", libelle: "5 + 4 (mod 7)", ...BASE, n: 7, mode: "addition", x: 5, y: 4 },
  { id: "multiplication", libelle: "2 × 3 (mod 6)", ...BASE, n: 6, mode: "multiplication", x: 2, y: 3 },
  { id: "saisie", libelle: "Mes entiers (mod 4)", ...BASE, n: 4, mode: "saisie", x: 1, y: 2, sel: 3 },
  { id: "mod12", libelle: "Modulo 12 (horloge)", ...BASE, n: 12, sel: 2, x: 5, y: 9, r1: 14, r2: -10 },
];

export const PRESET_INITIAL_CLASSES: PresetClasses = EXEMPLES_CLASSES[0];

export function presetClasses(id: string | undefined): PresetClasses {
  return EXEMPLES_CLASSES.find((e) => e.id === id) ?? PRESET_INITIAL_CLASSES;
}

// --- Défis -------------------------------------------------------------------------------------------------

export type GenreDefiClasses = "classe" | "somme" | "produit" | "opposee" | "meme";

export interface DefiClasses {
  genre: GenreDefiClasses;
  type: "nombre" | "choix";
  enonce: string;
  choix?: string[];
  indice: string;
  attendu: string;
  explication: string;
}

const GENRES: readonly GenreDefiClasses[] = ["classe", "somme", "produit", "opposee", "meme"];

export function genererDefiClasses(graine: number): DefiClasses {
  const al = creerAlea(graine);
  const genre = GENRES[(Math.abs(Math.floor(graine)) + al.entier(0, 1)) % GENRES.length];
  const n = al.entier(3, 12);
  const x = al.entier(-40, 40);
  switch (genre) {
    case "classe": {
      const c = classeDe(x, n);
      return {
        genre, type: "nombre",
        enonce: `Dans $\\mathbb{Z}/${n}\\mathbb{Z}$, quel entier de $[0,\\,${n - 1}]$ représente la classe de $${x}$ ?`,
        indice: "Cherche le reste de la division euclidienne de x par n.",
        attendu: String(c),
        explication: `${txt(x)} = ${n} × ${par2(divEucl(x, n).q)} + ${c}, donc ${txt(x)} est dans la classe de ${c}.`,
      };
    }
    case "somme": {
      const a = al.entier(0, n - 1);
      const b = al.entier(1, n - 1);
      const s = classeDe(a + b, n);
      return {
        genre, type: "nombre",
        enonce: `Dans $\\mathbb{Z}/${n}\\mathbb{Z}$, calcule $\\overline{${a}}+\\overline{${b}}$ (réponse dans $[0,\\,${n - 1}]$).`,
        indice: "Additionne, puis retire n autant de fois que nécessaire (un tour du cercle).",
        attendu: String(s),
        explication: `${a} + ${b} = ${a + b}, et ${a + b} ≡ ${s} (mod ${n}) : sur le cercle, on tourne de ${b} crans depuis ${a} et on s'arrête en ${s}.`,
      };
    }
    case "produit": {
      const a = al.entier(2, n - 1);
      const b = al.entier(2, n - 1);
      const p = classeDe(a * b, n);
      return {
        genre, type: "nombre",
        enonce: `Dans $\\mathbb{Z}/${n}\\mathbb{Z}$, calcule $\\overline{${a}}\\times\\overline{${b}}$ (réponse dans $[0,\\,${n - 1}]$).`,
        indice: "Multiplie, puis cherche le reste de la division du produit par n.",
        attendu: String(p),
        explication: `${a} × ${b} = ${a * b} = ${n} × ${Math.floor((a * b) / n)} + ${p}, donc le produit vaut la classe ${p}.`,
      };
    }
    case "opposee": {
      const a = al.entier(1, n - 1);
      const o = classeDe(-a, n);
      return {
        genre, type: "nombre",
        enonce: `Dans $\\mathbb{Z}/${n}\\mathbb{Z}$, quelle est la classe opposée de $\\overline{${a}}$, c'est-à-dire l'entier $y\\in[0,\\,${n - 1}]$ tel que $\\overline{${a}}+\\overline{y}=\\overline{0}$ ?`,
        indice: "Il faut a + y multiple de n : y = n − a si a ≠ 0.",
        attendu: String(o),
        explication: `${a} + ${o} = ${a + o} = ${n} × ${(a + o) / n}, donc l'opposée de ${a} est ${o}.`,
      };
    }
    case "meme": {
      const same = al.entier(0, 1) === 0;
      const y = same ? x + n * al.entierSauf(-4, 4, 0) : x + al.entierSauf(-n + 1, n - 1, 0);
      const ok = classeDe(x, n) === classeDe(y, n);
      return {
        genre, type: "choix",
        enonce: `Modulo $${n}$, les entiers $${x}$ et $${y}$ sont-ils dans la même classe ?`,
        choix: ["Oui", "Non"],
        indice: "Deux entiers sont dans la même classe quand ils ont le même reste.",
        attendu: ok ? "Oui" : "Non",
        explication: `${txt(x)} a pour reste ${classeDe(x, n)} et ${txt(y)} a pour reste ${classeDe(y, n)} : ${ok ? "même classe" : "classes différentes"}.`,
      };
    }
  }
}

function par2(n: number): string {
  return n < 0 ? `(${txt(n)})` : `${n}`;
}

export function verifierDefiClasses(defi: DefiClasses, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  if (defi.type === "choix") {
    if (reponse === "") return { ok: false, explication: "Choisis une réponse avant de vérifier.", saisieInvalide: true };
    return { ok: reponse === defi.attendu, explication: defi.explication };
  }
  const l = lireEntierBorne(reponse, -2000, 2000);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  return { ok: String(l.valeur) === defi.attendu, explication: defi.explication };
}
