/**
 * Logique pure de l'expérience « Sous-groupes de ℤ » (aucun React). m est un entier de 0 à 12 ; les éléments choisis
 * sont des petits entiers exacts (|x|, |y| ≤ 60). Un sous-groupe de ℤ est une partie qui contient 0 et reste stable
 * par somme et par passage à l'opposé (donc par différence).
 */

import { creerAlea } from "./alea";
import { lireReponseEntier } from "./multiples";

export const M_MAX = 12;
export const LIM_ELEMENT = 60;

export const dansMZ = (m: number, x: number): boolean => (m === 0 ? x === 0 : x % m === 0);
/** m' divise m (convention : 0 ne divise que 0). */
export const divise = (mp: number, m: number): boolean => (mp === 0 ? m === 0 : m % mp === 0);
/** mℤ ⊂ m'ℤ si et seulement si m' divise m. */
export const inclus = (m: number, mp: number): boolean => divise(mp, m);

export const txt = (n: number): string => (n < 0 ? `−${-n}` : `${n}`);
const par = (n: number): string => (n < 0 ? `(${n})` : `${n}`);

export type LectureElement = { ok: true; valeur: number } | { ok: false; erreur: string };

/** Lit un élément x de mℤ saisi par l'élève : entier, |x| ≤ 60, multiple de m. */
export function lireElement(texte: string, m: number, nom: string): LectureElement {
  const l = lireReponseEntier(texte);
  if (!l.ok) return l;
  if (Math.abs(l.valeur) > LIM_ELEMENT) return { ok: false, erreur: `Choisis ${nom} entre −${LIM_ELEMENT} et ${LIM_ELEMENT} pour que la droite reste lisible.` };
  if (!dansMZ(m, l.valeur)) {
    return { ok: false, erreur: m === 0 ? `${nom} = ${txt(l.valeur)} n'est pas dans 0ℤ = {0} : le seul élément est 0.` : `${nom} = ${txt(l.valeur)} n'est pas dans ${m}ℤ : ce n'est pas un multiple de ${m} (reste ${((l.valeur % m) + m) % m}).` };
  }
  return { ok: true, valeur: l.valeur };
}

/** Éléments de mℤ dans [−R, R]. */
export function elementsDans(m: number, R: number): number[] {
  const r: number[] = [];
  for (let v = -R; v <= R; v++) if (dansMZ(m, v)) r.push(v);
  return r;
}

/** Plus proche élément de mℤ d'un entier donné (pour le clic sur la droite). */
export function elementLePlusProche(m: number, v: number): number {
  if (m === 0) return 0;
  return Math.round(v / m) * m;
}

// --- Test de stabilité --------------------------------------------------------------------------------------

export interface EtapeSG {
  /** Position du jeton à cette étape. */
  position: number;
  tex: string;
  explication: string;
  /** Points à marquer : valeur, rôle, étiquette. */
  marques: Array<{ valeur: number; role: "x" | "y" | "res" | "oppose" | "zero"; etiquette: string }>;
  saut?: { de: number; vers: number; etiquette: string; symetrie?: boolean };
  /** Résultat vérifié dans mℤ (affiche une coche). */
  verifie?: boolean;
}

/** Étapes du test : 0 ∈ mℤ, x et y, x+y, x−y, −x, conclusion. x et y doivent être dans mℤ. */
export function etapesTest(m: number, x: number, y: number): EtapeSG[] {
  const Z = `${m}\\mathbb{Z}`;
  const kx = m === 0 ? 0 : x / m;
  const ky = m === 0 ? 0 : y / m;
  const facteur = (v: number, k: number) => (m === 0 ? `0` : `${m}\\times ${par(k)}=${v}`);
  const marquesXY: EtapeSG["marques"] = [
    { valeur: x, role: "x", etiquette: "x" },
    { valeur: y, role: "y", etiquette: "y" },
  ];
  const somme = x + y;
  const diff = x - y;
  return [
    {
      position: 0,
      tex: `0=${m}\\times 0\\in ${Z}`,
      explication: `Première vérification : 0 est dans ${m}ℤ, car 0 = ${m} × 0 est un multiple de ${m}. L'ensemble n'est donc pas vide.`,
      marques: [{ valeur: 0, role: "zero", etiquette: "0" }],
      verifie: true,
    },
    {
      position: x,
      tex: `x=${facteur(x, kx)}\\qquad y=${facteur(y, ky)}`,
      explication: `On choisit deux éléments de ${m}ℤ : x = ${txt(x)}${m === 0 ? "" : ` = ${m} × ${txt(kx)}`} et y = ${txt(y)}${m === 0 ? "" : ` = ${m} × ${txt(ky)}`}. Le jeton est sur x.`,
      marques: marquesXY,
    },
    {
      position: somme,
      tex: m === 0 ? `x+y=${x}+${y}=0\\in ${Z}` : `x+y=${m}\\times ${par(kx)}+${m}\\times ${par(ky)}=${m}\\times ${par(kx + ky)}=${somme}\\in ${Z}`,
      explication: `Somme : on part de x et on fait un saut de y. On arrive en ${txt(somme)}. En factorisant, x + y = ${m} × (${txt(kx)} + ${ky < 0 ? `(${txt(ky)})` : ky}) = ${m} × ${txt(kx + ky)} : c'est encore un multiple de ${m}.`,
      marques: [...marquesXY, { valeur: somme, role: "res", etiquette: "x+y" }],
      saut: { de: x, vers: somme, etiquette: ky >= 0 ? `+${y}` : `−${-y}` },
      verifie: dansMZ(m, somme),
    },
    {
      position: diff,
      tex: m === 0 ? `x-y=0\\in ${Z}` : `x-y=${m}\\times ${par(kx)}-${m}\\times ${par(ky)}=${m}\\times ${par(kx - ky)}=${diff}\\in ${Z}`,
      explication: `Différence : on part de x et on fait un saut de −y (soustraire y). On arrive en ${txt(diff)} = ${m} × ${txt(kx - ky)} : toujours dans ${m}ℤ.`,
      marques: [...marquesXY, { valeur: diff, role: "res", etiquette: "x−y" }],
      saut: { de: x, vers: diff, etiquette: y <= 0 ? `+${-y}` : `−${y}` },
      verifie: dansMZ(m, diff),
    },
    {
      position: -x,
      tex: m === 0 ? `-x=0\\in ${Z}` : `-x=-${par(x)}=${m}\\times ${par(-kx)}=${-x}\\in ${Z}`,
      explication: `Opposé : −x est le symétrique de x par rapport à 0 : −x = ${txt(-x)} = ${m} × ${txt(-kx)}. Il est dans ${m}ℤ, et x + (−x) = 0.`,
      marques: [{ valeur: x, role: "x", etiquette: "x" }, { valeur: -x, role: "oppose", etiquette: "−x" }, { valeur: 0, role: "zero", etiquette: "0" }],
      saut: { de: x, vers: -x, etiquette: "symétrie", symetrie: true },
      verifie: dansMZ(m, -x),
    },
    {
      position: 0,
      tex: `0\\in ${Z}\\ ;\\ x+y\\in ${Z}\\ ;\\ -x\\in ${Z}`,
      explication: `Bilan : ${m}ℤ contient 0, il est stable par addition et par passage à l'opposé (donc par soustraction) : c'est un sous-groupe de ℤ. Ce raisonnement marche pour tous x et y de ${m}ℤ, pas seulement pour ceux choisis.`,
      marques: [{ valeur: 0, role: "zero", etiquette: "0" }],
      verifie: true,
    },
  ];
}

// --- Ensembles de contre-exemples -----------------------------------------------------------------------------

export interface EnsembleTest {
  id: string;
  libelle: string;
  tex: string;
  appartient: (n: number) => boolean;
}

export const ENSEMBLES: readonly EnsembleTest[] = [
  { id: "naturels", libelle: "ℕ", tex: "\\mathbb{N}", appartient: (n) => n >= 0 },
  { id: "zero-2plus", libelle: "{0, 2, 3, 4, …}", tex: "\\{0,2,3,4,\\dots\\}", appartient: (n) => n === 0 || n >= 2 },
  { id: "union", libelle: "2ℤ ∪ 3ℤ", tex: "2\\mathbb{Z}\\cup 3\\mathbb{Z}", appartient: (n) => n % 2 === 0 || n % 3 === 0 },
  { id: "impairs", libelle: "Entiers impairs", tex: "\\{\\dots,-3,-1,1,3,\\dots\\}", appartient: (n) => Math.abs(n) % 2 === 1 },
];

export type CritereViolation = "zero" | "somme" | "oppose";

export interface Violation {
  critere: CritereViolation;
  x: number;
  y: number;
  /** Nombre qui sort de l'ensemble : x+y ou −x (0 pour le critère « zero »). */
  resultat: number;
}

/** Premier critère de sous-groupe violé par E, avec un contre-exemple minimal ; null si aucun n'est violé sur [−borne, borne]. */
export function chercherViolation(E: (n: number) => boolean, borne = 12): Violation | null {
  if (!E(0)) return { critere: "zero", x: 0, y: 0, resultat: 0 };
  for (let s = 0; s <= 2 * borne; s++) {
    for (let x = 0; x <= s; x++) {
      const y = s - x;
      if (x <= borne && y <= borne && E(x) && E(y) && !E(x + y)) return { critere: "somme", x, y, resultat: x + y };
    }
  }
  for (let s = 0; s <= 2 * borne; s++) {
    for (let x = -borne; x <= borne; x++) {
      const y = s - Math.abs(x);
      if (y < 0 || y > borne) continue;
      if (E(x) && E(y) && !E(x + y)) return { critere: "somme", x, y, resultat: x + y };
    }
  }
  for (let k = 1; k <= borne; k++) {
    for (const x of [k, -k]) if (E(x) && !E(-x)) return { critere: "oppose", x, y: 0, resultat: -x };
  }
  return null;
}

/** Vrai si E vérifie, sur [−borne, borne], 0 ∈ E et la stabilité par somme et par opposé. */
export const estSousGroupeFenetre = (E: (n: number) => boolean, borne = 12): boolean => chercherViolation(E, borne) === null;

/** Étapes de la démonstration par contre-exemple pour l'ensemble E. */
export function etapesContreExemple(e: EnsembleTest): EtapeSG[] {
  const v = chercherViolation(e.appartient);
  const intro: EtapeSG = {
    position: 0,
    tex: `E=${e.tex}`,
    explication: `On teste l'ensemble E = ${e.libelle}. Pour être un sous-groupe de ℤ, E doit contenir 0 et rester stable par somme et par opposé. Les points verts sont dans E, les croix roses n'y sont pas.`,
    marques: [],
  };
  if (v === null) return [intro];
  if (v.critere === "zero") {
    return [
      intro,
      { position: 0, tex: `0\\notin E`, explication: `0 n'appartient pas à E : dès le premier critère, E n'est pas un sous-groupe de ℤ. (Un sous-groupe contient toujours 0.)`, marques: [{ valeur: 0, role: "res", etiquette: "0 ∉ E" }], verifie: false },
    ];
  }
  if (v.critere === "somme") {
    return [
      intro,
      { position: 0, tex: `0\\in E`, explication: `0 appartient à E : le premier critère est satisfait. Cherchons un contre-exemple à la stabilité par addition.`, marques: [{ valeur: 0, role: "zero", etiquette: "0" }], verifie: true },
      {
        position: v.x,
        tex: `x=${v.x}\\in E\\qquad y=${v.y}\\in E`,
        explication: `On prend x = ${txt(v.x)} et y = ${txt(v.y)}, tous deux dans E.`,
        marques: [{ valeur: v.x, role: "x", etiquette: "x" }, { valeur: v.y, role: "y", etiquette: "y" }],
      },
      {
        position: v.resultat,
        tex: `x+y=${v.x}+${par(v.y)}=${v.resultat}\\notin E`,
        explication: `Mais x + y = ${txt(v.resultat)} n'est pas dans E : la somme sort de l'ensemble. E n'est pas stable par addition, donc ce n'est pas un sous-groupe.`,
        marques: [{ valeur: v.x, role: "x", etiquette: "x" }, { valeur: v.y, role: "y", etiquette: "y" }, { valeur: v.resultat, role: "res", etiquette: "x+y ∉ E" }],
        saut: { de: v.x, vers: v.resultat, etiquette: v.y >= 0 ? `+${v.y}` : `−${-v.y}` },
        verifie: false,
      },
    ];
  }
  return [
    intro,
    { position: 0, tex: `0\\in E`, explication: `0 appartient à E. E est stable par addition sur ces exemples, mais il reste à tester le passage à l'opposé.`, marques: [{ valeur: 0, role: "zero", etiquette: "0" }], verifie: true },
    { position: v.x, tex: `x=${v.x}\\in E`, explication: `On prend x = ${txt(v.x)}, qui est dans E.`, marques: [{ valeur: v.x, role: "x", etiquette: "x" }] },
    {
      position: v.resultat,
      tex: `-x=${v.resultat}\\notin E`,
      explication: `Son opposé −x = ${txt(v.resultat)} n'est pas dans E : E n'est pas stable par passage à l'opposé, donc ce n'est pas un sous-groupe de ℤ.`,
      marques: [{ valeur: v.x, role: "x", etiquette: "x" }, { valeur: v.resultat, role: "res", etiquette: "−x ∉ E" }, { valeur: 0, role: "zero", etiquette: "0" }],
      saut: { de: v.x, vers: v.resultat, etiquette: "symétrie", symetrie: true },
      verifie: false,
    },
  ];
}

// --- Comparaison de mℤ et m'ℤ -----------------------------------------------------------------------------------

export interface Comparaison {
  inclus: boolean;
  /** Élément de mℤ qui n'est pas dans m'ℤ (le plus petit positif), si mℤ ⊄ m'ℤ. */
  contreExemple: number | null;
  phrase: string;
}

export function comparerSG(m: number, mp: number): Comparaison {
  const ok = inclus(m, mp);
  let contre: number | null = null;
  if (!ok) contre = m;
  const phrase = ok
    ? m === 0
      ? `0ℤ = {0} est inclus dans ${mp}ℤ, car 0 est multiple de tout entier.`
      : `${mp}ℤ contient ${m}ℤ : ${mp} divise ${m} (${m} = ${mp} × ${m / mp}), donc tout multiple de ${m} est aussi un multiple de ${mp}. On écrit ${m}ℤ ⊂ ${mp}ℤ.`
    : `${m}ℤ n'est pas inclus dans ${mp}ℤ : ${m} est dans ${m}ℤ mais ${mp === 0 ? `${m} n'est pas nul` : `${m} n'est pas un multiple de ${mp} (reste ${m % mp})`}. Il faudrait que ${mp} divise ${m}.`;
  return { inclus: ok, contreExemple: contre, phrase };
}

// --- Exemples ---------------------------------------------------------------------------------------------

export type ModeSG = "test" | "contre" | "comparer";

export interface PresetSG {
  id: string;
  libelle: string;
  mode: ModeSG;
  m: number;
  x: number;
  y: number;
  mp: number;
  ensemble: string;
}

export const EXEMPLES_SG: readonly PresetSG[] = [
  { id: "trois", libelle: "3ℤ", mode: "test", m: 3, x: 6, y: -9, mp: 3, ensemble: "naturels" },
  { id: "cinq", libelle: "5ℤ", mode: "test", m: 5, x: 15, y: 10, mp: 5, ensemble: "naturels" },
  { id: "zero", libelle: "0ℤ = {0}", mode: "test", m: 0, x: 0, y: 0, mp: 3, ensemble: "naturels" },
  { id: "un", libelle: "1ℤ = ℤ", mode: "test", m: 1, x: 7, y: -4, mp: 3, ensemble: "naturels" },
  { id: "union", libelle: "2ℤ ∪ 3ℤ", mode: "contre", m: 2, x: 4, y: 6, mp: 3, ensemble: "union" },
  { id: "inclusion", libelle: "6ℤ ⊂ 3ℤ", mode: "comparer", m: 6, x: 6, y: 0, mp: 3, ensemble: "naturels" },
];

export function presetSG(id: string | undefined): PresetSG {
  return EXEMPLES_SG.find((e) => e.id === id) ?? EXEMPLES_SG[0];
}

// --- Défis ------------------------------------------------------------------------------------------------

export type GenreSG = "compter" | "facteur" | "sousgroupe" | "inclusion";

export interface DefiSG {
  genre: GenreSG;
  type: "nombre" | "choix";
  enonce: string;
  choix?: string[];
  indice: string;
  attendu: string;
  explication: string;
}

const GENRES: readonly GenreSG[] = ["compter", "facteur", "sousgroupe", "inclusion"];

export function genererDefiSG(graine: number): DefiSG {
  const al = creerAlea(graine);
  const genre = GENRES[(Math.abs(Math.floor(graine)) + al.entier(0, 3)) % GENRES.length];
  switch (genre) {
    case "compter": {
      const m = al.entier(2, 9);
      const R = al.entier(15, 40);
      const els = elementsDans(m, R);
      return {
        genre,
        type: "nombre",
        enonce: `Combien d'éléments de $${m}\\mathbb{Z}$ y a-t-il entre $-${R}$ et $${R}$ (bornes comprises, $0$ compris) ?`,
        indice: `Il y a ${Math.floor(R / m)} multiples positifs, autant de négatifs, et 0.`,
        attendu: String(els.length),
        explication: `${R} = ${m} × ${Math.floor(R / m)} + ${R % m} : il y a ${Math.floor(R / m)} multiples strictement positifs, autant de strictement négatifs, et 0, soit ${els.length} éléments.`,
      };
    }
    case "facteur": {
      const m = al.entier(2, 9);
      const p = al.entierSauf(-9, 9, 0);
      const q = al.entierSauf(-9, 9, 0);
      return {
        genre,
        type: "nombre",
        enonce: `Dans $${m}\\mathbb{Z}$, on prend $x = ${m}\\times ${p < 0 ? `(${p})` : p}$ et $y = ${m}\\times ${q < 0 ? `(${q})` : q}$. Écris $x + y = ${m}\\times k$ : quelle est la valeur de $k$ ?`,
        indice: `Factorise ${m} : x + y = ${m} × (${p} + ${q < 0 ? `(${q})` : q}).`,
        attendu: String(p + q),
        explication: `x + y = ${m}p + ${m}q = ${m} × (${txt(p)} + ${q < 0 ? `(${txt(q)})` : q}) = ${m} × ${txt(p + q)}, donc k = ${txt(p + q)} : la somme est bien dans ${m}ℤ.`,
      };
    }
    case "sousgroupe": {
      const candidats = [
        ...[2, 3, 4, 5, 6, 7].map((m) => ({ lib: `${m}ℤ`, tex: `${m}\\mathbb{Z}`, E: (n: number) => dansMZ(m, n) })),
        ...ENSEMBLES.map((e) => ({ lib: e.libelle, tex: e.tex, E: e.appartient })),
        { lib: "ℤ", tex: "\\mathbb{Z}", E: () => true },
      ];
      const c = al.parmi(candidats);
      const ok = estSousGroupeFenetre(c.E);
      const v = chercherViolation(c.E);
      return {
        genre,
        type: "choix",
        enonce: `L'ensemble $${c.tex}$ est-il un sous-groupe de $\\mathbb{Z}$ ?`,
        choix: ["Oui", "Non"],
        indice: "Il faut 0 dans l'ensemble, la stabilité par somme et par opposé. Cherche un contre-exemple.",
        attendu: ok ? "Oui" : "Non",
        explication: ok
          ? `${c.lib} contient 0 et reste stable par somme et par opposé : c'est un sous-groupe de ℤ.`
          : v?.critere === "zero"
            ? `0 n'est pas dans ${c.lib} : ce n'est pas un sous-groupe.`
            : v?.critere === "somme"
              ? `${txt(v.x)} et ${txt(v.y)} sont dans ${c.lib}, mais leur somme ${txt(v.resultat)} n'y est pas : ce n'est pas un sous-groupe.`
              : `${v ? txt(v.x) : ""} est dans ${c.lib} mais son opposé ${v ? txt(v.resultat) : ""} n'y est pas : ce n'est pas un sous-groupe.`,
      };
    }
    case "inclusion": {
      const m = al.entier(2, 12);
      const mp = al.entier(2, 12);
      const ok = inclus(m, mp);
      return {
        genre,
        type: "choix",
        enonce: `A-t-on $${m}\\mathbb{Z} \\subset ${mp}\\mathbb{Z}$ ? (tout multiple de $${m}$ est-il un multiple de $${mp}$ ?)`,
        choix: ["Oui", "Non"],
        indice: `Regarde si ${mp} divise ${m}.`,
        attendu: ok ? "Oui" : "Non",
        explication: ok ? `${mp} divise ${m} (${m} = ${mp} × ${m / mp}) : oui, ${m}ℤ ⊂ ${mp}ℤ.` : `${m} = ${mp} × ${Math.floor(m / mp)} + ${m % mp} : ${mp} ne divise pas ${m}, donc ${m} est dans ${m}ℤ mais pas dans ${mp}ℤ.`,
      };
    }
  }
}

export function verifierDefiSG(defi: DefiSG, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  if (defi.type === "choix") {
    if (reponse === "") return { ok: false, explication: "Choisis une réponse avant de vérifier.", saisieInvalide: true };
    return { ok: reponse === defi.attendu, explication: defi.explication };
  }
  const l = lireReponseEntier(reponse);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  return { ok: String(l.valeur) === defi.attendu, explication: defi.explication };
}
