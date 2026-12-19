/**
 * Logique pure de l'expérience « Couples de diviseurs » (aucun React). n est un entier de 1 à 200 (petit `number` exact).
 * On teste d = 1, 2, 3… jusqu'à la racine entière de n : au-delà, chaque couple (d, n/d) a déjà été trouvé dans l'autre sens.
 */

import { creerAlea } from "./alea";
import { lireReponseEntier } from "./multiples";

export const N_MIN_DIV = 1;
export const N_MAX_DIV = 200;

export type LectureN = { ok: true; valeur: number } | { ok: false; erreur: string };

/** Lecture tolérante d'un entier de 1 à 200. */
export function lireN(texte: string): LectureN {
  const l = lireReponseEntier(texte);
  if (!l.ok) return l;
  if (l.valeur < N_MIN_DIV || l.valeur > N_MAX_DIV) return { ok: false, erreur: `Choisis un entier entre ${N_MIN_DIV} et ${N_MAX_DIV}.` };
  return { ok: true, valeur: l.valeur };
}

/** Plus grand entier s tel que s² ≤ n (calcul entier, sans flottant). */
export function racineEntiere(n: number): number {
  let s = 0;
  while ((s + 1) * (s + 1) <= n) s++;
  return s;
}

export const estCarreParfait = (n: number): boolean => racineEntiere(n) ** 2 === n;

/** Diviseurs positifs de n, dans l'ordre croissant. */
export function diviseursDe(n: number): number[] {
  const r: number[] = [];
  for (let d = 1; d <= n; d++) if (n % d === 0) r.push(d);
  return r;
}

export interface Couple {
  d: number;
  e: number;
  carre: boolean;
}

/** Couples (d, n/d) avec d ≤ n/d, d croissant. */
export function couplesDe(n: number): Couple[] {
  const r: Couple[] = [];
  for (let d = 1; d * d <= n; d++) if (n % d === 0) r.push({ d, e: n / d, carre: d * d === n });
  return r;
}

export interface EtapeDiviseurs {
  /** Valeur de d testée (0 pour l'introduction, s+1 pour l'arrêt, null pour la synthèse). */
  d: number | null;
  /** Nombre de couples déjà trouvés après cette étape. */
  nbCouples: number;
  /** d divise n à cette étape. */
  trouve: boolean;
  tex: string;
  explication: string;
}

/** Étapes : introduction, un test par d de 1 à ⌊√n⌋, explication de l'arrêt, synthèse. */
export function construireEtapes(n: number): EtapeDiviseurs[] {
  const s = racineEntiere(n);
  const etapes: EtapeDiviseurs[] = [
    {
      d: 0,
      nbCouples: 0,
      trouve: false,
      tex: `n=${n}\\qquad \\lfloor\\sqrt{${n}}\\rfloor=${s}`,
      explication: `On cherche tous les diviseurs de ${n}. Un diviseur d va toujours avec son compagnon n/d : d × (n/d) = ${n}. Il suffit de tester d = 1, 2, 3… jusqu'à ${s}, car ${s}² = ${s * s} ≤ ${n} < ${(s + 1) * (s + 1)} = ${s + 1}².`,
    },
  ];
  let trouves = 0;
  for (let d = 1; d <= s; d++) {
    const q = Math.floor(n / d);
    const r = n % d;
    if (r === 0) {
      trouves++;
      etapes.push({
        d,
        nbCouples: trouves,
        trouve: true,
        tex: `${n}=${d}\\times ${n / d}`,
        explication:
          d * d === n
            ? `${n} = ${d} × ${d} : le reste est 0, donc ${d} divise ${n}. Son compagnon est lui-même : ${n} est un carré parfait, le rectangle ${d} × ${d} est un carré.`
            : `${n} = ${d} × ${n / d} : le reste est 0, donc ${d} divise ${n}. On obtient le couple (${d} ; ${n / d}) : deux diviseurs d'un coup, rectangle ${d} × ${n / d} d'aire ${n}.`,
      });
    } else {
      etapes.push({
        d,
        nbCouples: trouves,
        trouve: false,
        tex: `${n}=${d}\\times ${q}+${r}`,
        explication: `${n} = ${d} × ${q} + ${r} : le reste est ${r}, différent de 0, donc ${d} ne divise pas ${n}. Pas de couple pour ce d.`,
      });
    }
  }
  etapes.push({
    d: s + 1,
    nbCouples: trouves,
    trouve: false,
    tex: `${s + 1}^2=${(s + 1) * (s + 1)}>${n}`,
    explication: `On s'arrête : ${s + 1}² = ${(s + 1) * (s + 1)} dépasse ${n}. Si un diviseur d était supérieur à ${s}, son compagnon ${n}/d serait inférieur à ${s + 1} : on l'aurait déjà trouvé en testant les petits nombres.`,
  });
  const divs = diviseursDe(n);
  etapes.push({
    d: null,
    nbCouples: trouves,
    trouve: false,
    tex: `D(${n})=\\{${divs.slice(0, 8).join(",")}${divs.length > 8 ? ",\\dots" : ""}\\}`,
    explication: `${n} a ${divs.length} diviseur${divs.length > 1 ? "s" : ""} : ${divs.join(", ")}.${divs.length === 2 ? ` ${n} n'a que deux diviseurs : 1 et lui-même.` : ""}${divs.length === 1 ? " Le seul diviseur est 1." : ""}${estCarreParfait(n) ? ` Le nombre de diviseurs est impair parce que le couple (${s} ; ${s}) ne compte qu'une fois.` : divs.length > 1 ? " Les diviseurs vont par paires : leur nombre est pair." : ""}`,
  });
  return etapes;
}

// --- Exemples ---------------------------------------------------------------------------------------------

export interface PresetDiviseurs {
  id: string;
  libelle: string;
  n: number;
}

export const EXEMPLES_DIVISEURS: readonly PresetDiviseurs[] = [
  { id: "n36", libelle: "36 (carré parfait)", n: 36 },
  { id: "n30", libelle: "30", n: 30 },
  { id: "n17", libelle: "17 (deux diviseurs)", n: 17 },
  { id: "n1", libelle: "1", n: 1 },
  { id: "n180", libelle: "180 (beaucoup)", n: 180 },
];

export function presetDiviseurs(id: string | undefined): PresetDiviseurs {
  return EXEMPLES_DIVISEURS.find((e) => e.id === id) ?? EXEMPLES_DIVISEURS[0];
}

// --- Défis ------------------------------------------------------------------------------------------------

export type GenreDiviseurs = "nombre" | "compagnon" | "carre" | "arret";

export interface DefiDiviseurs {
  genre: GenreDiviseurs;
  type: "nombre" | "choix";
  enonce: string;
  choix?: string[];
  indice: string;
  attendu: string;
  explication: string;
}

const GENRES: readonly GenreDiviseurs[] = ["nombre", "compagnon", "carre", "arret"];

export function genererDefiDiviseurs(graine: number): DefiDiviseurs {
  const al = creerAlea(graine);
  const genre = GENRES[(Math.abs(Math.floor(graine)) + al.entier(0, 3)) % GENRES.length];
  switch (genre) {
    case "nombre": {
      const n = al.entier(6, 120);
      const divs = diviseursDe(n);
      return {
        genre,
        type: "nombre",
        enonce: `Combien le nombre $${n}$ a-t-il de diviseurs positifs ?`,
        indice: `Teste d = 1, 2, … jusqu'à ${racineEntiere(n)} et compte deux diviseurs pour chaque couple trouvé (un seul si d = n/d).`,
        attendu: String(divs.length),
        explication: `Les diviseurs de ${n} sont ${divs.join(", ")} : il y en a ${divs.length}.`,
      };
    }
    case "compagnon": {
      const n = al.entier(12, 200);
      const divs = diviseursDe(n).filter((d) => d > 1 && d < n);
      const d = divs.length > 0 ? al.parmi(divs) : 1;
      return {
        genre,
        type: "nombre",
        enonce: `$${d}$ est un diviseur de $${n}$. Quel est son compagnon, c'est-à-dire l'entier $e$ tel que $${d} \\times e = ${n}$ ?`,
        indice: `Divise ${n} par ${d}.`,
        attendu: String(n / d),
        explication: `${n} ÷ ${d} = ${n / d}, donc ${d} × ${n / d} = ${n} : le compagnon est ${n / d}.`,
      };
    }
    case "carre": {
      const n = al.suivant() < 0.5 ? al.entier(2, 14) ** 2 : al.entier(10, 190);
      const oui = estCarreParfait(n);
      const s = racineEntiere(n);
      return {
        genre,
        type: "choix",
        enonce: `Le nombre $${n}$ possède-t-il un couple de diviseurs $(d\\,;\\,d)$ avec deux fois le même nombre ?`,
        choix: ["Oui", "Non"],
        indice: `Cherche un entier d tel que d × d = ${n}, autour de ${s}.`,
        attendu: oui ? "Oui" : "Non",
        explication: oui ? `${s} × ${s} = ${n} : le couple (${s} ; ${s}) existe, ${n} est un carré parfait.` : `${s}² = ${s * s} et ${s + 1}² = ${(s + 1) * (s + 1)} encadrent ${n} : aucun entier au carré ne vaut ${n}, donc pas de couple (d ; d).`,
      };
    }
    case "arret": {
      const n = al.entier(20, 200);
      const s = racineEntiere(n);
      return {
        genre,
        type: "nombre",
        enonce: `Pour trouver tous les diviseurs de $${n}$, jusqu'à quelle valeur maximale de $d$ suffit-il de tester ? (le plus grand entier $d$ tel que $d \\times d \\leqslant ${n}$)`,
        indice: `Cherche le plus grand entier dont le carré ne dépasse pas ${n}.`,
        attendu: String(s),
        explication: `${s}² = ${s * s} ≤ ${n} mais ${s + 1}² = ${(s + 1) * (s + 1)} > ${n} : on teste d de 1 à ${s}.`,
      };
    }
  }
}

export function verifierDefiDiviseurs(defi: DefiDiviseurs, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  if (defi.type === "choix") {
    if (reponse === "") return { ok: false, explication: "Choisis une réponse avant de vérifier.", saisieInvalide: true };
    return { ok: reponse === defi.attendu, explication: defi.explication };
  }
  const l = lireReponseEntier(reponse);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  return { ok: String(l.valeur) === defi.attendu, explication: defi.explication };
}
