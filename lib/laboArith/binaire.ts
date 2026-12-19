/**
 * Logique pure de l'expérience « Interrupteurs binaires » du laboratoire d'arithmétique (aucun React).
 * Les entiers (≤ 2^16 − 1) sont de petits `number` exacts. Convention : les tableaux de bits sont écrits
 * du bit de poids FORT (à gauche) vers le bit de poids FAIBLE (à droite), comme à l'écran.
 */

import { lireEntier } from "@/lib/arithmetique";
import { creerAlea } from "./alea";

export const OPTIONS_BITS = [4, 8, 16] as const;
export type NbBits = (typeof OPTIONS_BITS)[number];

/** Plus grand entier représentable sur n bits (sans signe). */
export const maxPourBits = (n: number): number => 2 ** n - 1;

/** Bits de v sur n positions, poids fort d'abord. Usage : `bitsDe(5, 4)` vaut [0, 1, 0, 1]. */
export function bitsDe(v: number, n: number): number[] {
  return Array.from({ length: n }, (_, i) => Math.floor(v / 2 ** (n - 1 - i)) % 2);
}

export function valeurDeBits(bits: readonly number[]): number {
  return bits.reduce((s, b) => s * 2 + b, 0);
}

/** Poids des interrupteurs : [2^(n−1), …, 2, 1]. */
export function poidsBits(n: number): number[] {
  return Array.from({ length: n }, (_, i) => 2 ** (n - 1 - i));
}

/** Écriture binaire : sur `n` positions (zéros de tête) si n est donné, sinon écriture minimale. */
export function binaireTexte(v: number, n?: number): string {
  return n === undefined ? v.toString(2) : bitsDe(v, n).join("");
}

/** Nombre minimal de bits pour écrire v (0 s'écrit avec 1 bit). */
export function nbBitsNecessaires(v: number): number {
  return v === 0 ? 1 : v.toString(2).length;
}

export interface SommePuissances {
  /** `128+32+8+4+1 = 173` (formule KaTeX identique). */
  tex: string;
  actifs: number[];
}

/** Somme explicite des puissances de 2 allumées. Usage : `sommePuissances([1,0,1])` donne « 4+1 = 5 ». */
export function sommePuissances(bits: readonly number[]): SommePuissances {
  const poids = poidsBits(bits.length);
  const actifs = poids.filter((_, i) => bits[i] === 1);
  const v = valeurDeBits(bits);
  return { tex: actifs.length === 0 ? "0 = 0" : `${actifs.join("+")} = ${v}`, actifs };
}

export type LectureDecimal = { ok: true; valeur: number } | { ok: false; erreur: string };

/** Lecture tolérante d'un entier décimal de [0, 2^n − 1]. */
export function lireDecimal(texte: string, n: number): LectureDecimal {
  const nettoye = texte.replace(/[\s  ]/g, "");
  if (nettoye === "") return { ok: false, erreur: "Écris un nombre entier." };
  if (/^[-−–]/.test(nettoye)) return { ok: false, erreur: "Ici on écrit seulement des entiers positifs ou nuls (les négatifs viendront plus tard)." };
  const l = lireEntier(nettoye, 7);
  if (!l.ok) return { ok: false, erreur: l.erreur };
  const v = Number(l.valeur);
  if (v > maxPourBits(n)) return { ok: false, erreur: `Avec ${n} bits, on écrit de 0 à ${maxPourBits(n)}. Passe à ${n === 4 ? 8 : 16} bits pour aller plus loin.` };
  return { ok: true, valeur: v };
}

/** Normalise une réponse binaire saisie : espaces, suffixe « _2 » ou « (2) » ignorés, zéros de tête supprimés. Retourne null si ce n'est pas du binaire. */
export function normaliserBinaire(texte: string): string | null {
  const t = texte.replace(/[\s  ]/g, "").replace(/(_2|_\{2\}|\(2\)|₂)$/, "");
  if (!/^[01]+$/.test(t)) return null;
  const s = t.replace(/^0+(?=.)/, "");
  return s;
}

// --- Conversion décimal → binaire par divisions successives -------------------------------------------------

export interface DivisionSucc {
  dividende: number;
  quotient: number;
  reste: number;
}

export function divisionsSuccessives(v: number): DivisionSucc[] {
  if (v === 0) return [{ dividende: 0, quotient: 0, reste: 0 }];
  const r: DivisionSucc[] = [];
  let d = v;
  while (d > 0) {
    r.push({ dividende: d, quotient: Math.floor(d / 2), reste: d % 2 });
    d = Math.floor(d / 2);
  }
  return r;
}

export interface EtapeConversion {
  tex: string;
  texte: string;
  /** Nombre de divisions visibles dans la colonne. */
  lignes: number;
  /** Dernière étape : lecture des restes de bas en haut. */
  lecture: boolean;
}

/** Étapes de la conversion : une par division, puis la lecture des restes de bas en haut. */
export function etapesConversion(v: number): EtapeConversion[] {
  const divs = divisionsSuccessives(v);
  const etapes: EtapeConversion[] = divs.map((d, i) => ({
    tex: `${d.dividende} = 2\\times ${d.quotient} + ${d.reste}`,
    texte: `On divise ${d.dividende} par 2 : le quotient est ${d.quotient} et le reste est ${d.reste}.${d.quotient === 0 ? " Le quotient est nul : on s'arrête." : ` On recommence avec le quotient ${d.quotient}.`}`,
    lignes: i + 1,
    lecture: false,
  }));
  const restes = divs.map((d) => d.reste).reverse();
  etapes.push({
    tex: `${v} = ${restes.join("")}_2`,
    texte: `On lit les restes de bas en haut (le dernier reste obtenu est le bit de gauche) : ${restes.join(" ")}. Donc ${v} s'écrit ${restes.join("")} en base 2.`,
    lignes: divs.length,
    lecture: true,
  });
  return etapes;
}

// --- Décalages et opérations élémentaires -------------------------------------------------------------------

export type OpBinaire = "plus1" | "moins1" | "fois2" | "div2";

export interface ResultatOperation {
  valeur: number;
  tex: string;
  explication: string;
  /** Un bit est sorti à gauche (ou la retenue a débordé) : calcul modulo 2^n. */
  debordement: boolean;
  /** Rien n'a changé (0 − 1 impossible). */
  inchange: boolean;
}

function zerosFinaux(v: number): number {
  let t = 0;
  while (v > 0 && v % 2 === 0) {
    t++;
    v = v / 2;
  }
  return t;
}
function unsFinaux(v: number): number {
  let t = 0;
  while (v % 2 === 1) {
    t++;
    v = Math.floor(v / 2);
  }
  return t;
}

/** Applique +1, −1, ×2 ou ÷2 à v sur n bits et explique l'effet sur les bits. */
export function appliquerOperation(v: number, n: number, op: OpBinaire): ResultatOperation {
  const max = maxPourBits(n);
  const b = (x: number) => x.toString(2);
  switch (op) {
    case "plus1": {
      if (v === max) {
        return {
          valeur: 0,
          tex: `${b(v)}_2 + 1 \\equiv 0 \\pmod{2^{${n}}}`,
          explication: `Tous les bits sont à 1 : la retenue traverse tout le nombre et sort à gauche, où il n'y a plus de place. Le compteur repasse à 0 : on calcule modulo 2^${n} = ${max + 1}.`,
          debordement: true,
          inchange: false,
        };
      }
      const t = unsFinaux(v);
      return {
        valeur: v + 1,
        tex: `${b(v)}_2 + 1 = ${b(v + 1)}_2`,
        explication:
          t === 0
            ? "Le bit de droite vaut 0 : il passe à 1, rien d'autre ne bouge."
            : `Les ${t} bit${t > 1 ? "s" : ""} de droite valent 1 : ${t > 1 ? "ils passent" : "il passe"} à 0 (1 + 1 = 10, on retient 1) et la retenue allume le bit suivant. C'est le principe du compteur kilométrique.`,
        debordement: false,
        inchange: false,
      };
    }
    case "moins1": {
      if (v === 0) {
        return { valeur: 0, tex: "0_2 - 1 \\;\\text{impossible}", explication: "0 est le plus petit nombre représentable (entiers sans signe) : on ne peut pas descendre plus bas.", debordement: false, inchange: true };
      }
      const t = zerosFinaux(v);
      return {
        valeur: v - 1,
        tex: `${b(v)}_2 - 1 = ${b(v - 1)}_2`,
        explication:
          t === 0
            ? "Le bit de droite vaut 1 : il passe à 0, rien d'autre ne bouge."
            : `Les ${t} bit${t > 1 ? "s" : ""} de droite valent 0 : on emprunte au premier bit à 1 situé plus à gauche, qui passe à 0, et ${t > 1 ? "les bits à 0 deviennent des 1" : "le bit à 0 devient 1"}.`,
        debordement: false,
        inchange: false,
      };
    }
    case "fois2": {
      const deborde = v * 2 > max;
      const r = (v * 2) % (max + 1);
      return {
        valeur: r,
        tex: deborde ? `${b(v)}_2 \\times 2 \\equiv ${b(r)}_2 \\pmod{2^{${n}}}` : `${b(v)}_2 \\times 2 = ${b(r)}_2`,
        explication: deborde
          ? `Multiplier par 2 décale tous les bits d'un rang vers la gauche et ajoute un 0 à droite. Ici le bit de gauche (un 1) sort du nombre et est perdu : le résultat est calculé modulo 2^${n} = ${max + 1}.`
          : `Multiplier par 2 décale tous les bits d'un rang vers la gauche et ajoute un 0 à droite : chaque bit pèse deux fois plus. ${v} × 2 = ${r}.`,
        debordement: deborde,
        inchange: false,
      };
    }
    case "div2": {
      const r = Math.floor(v / 2);
      const perdu = v % 2;
      return {
        valeur: r,
        tex: `${b(v)}_2 \\div 2 = ${b(r)}_2 \\quad(\\text{reste } ${perdu})`,
        explication: `Diviser par 2 décale tous les bits d'un rang vers la droite. Le bit de droite (${perdu}) sort du nombre : c'est le reste de la division euclidienne de ${v} par 2, donc ${perdu === 0 ? "le nombre est pair" : "le nombre est impair"}.`,
        debordement: false,
        inchange: false,
      };
    }
  }
}

// --- Exemples ----------------------------------------------------------------------------------------------

export interface PresetBinaire {
  id: string;
  libelle: string;
  valeur: number;
  bits: NbBits;
}

export const EXEMPLES_BINAIRE: readonly PresetBinaire[] = [
  { id: "n13", libelle: "13", valeur: 13, bits: 8 },
  { id: "n45", libelle: "45", valeur: 45, bits: 8 },
  { id: "n255", libelle: "255", valeur: 255, bits: 8 },
  { id: "n128", libelle: "128", valeur: 128, bits: 8 },
  { id: "n1000", libelle: "1000 (16 bits)", valeur: 1000, bits: 16 },
];

export const PRESET_BINAIRE_INITIAL = EXEMPLES_BINAIRE[0];

export function presetBinaire(id: string | undefined): PresetBinaire {
  return EXEMPLES_BINAIRE.find((e) => e.id === id) ?? PRESET_BINAIRE_INITIAL;
}

// --- Défis -------------------------------------------------------------------------------------------------

export type GenreDefiBinaire = "convertir" | "lire" | "bits" | "decaler" | "parite";

export interface DefiBinaire {
  genre: GenreDefiBinaire;
  type: "nombre" | "texte" | "choix";
  enonce: string;
  choix?: string[];
  indice: string;
  /** Réponse attendue, CALCULÉE : écriture binaire normalisée, entier ou l'un des choix. */
  attendu: string;
  explication: string;
}

const GENRES: readonly GenreDefiBinaire[] = ["convertir", "lire", "bits", "decaler", "parite"];

export function genererDefiBinaire(graine: number): DefiBinaire {
  const al = creerAlea(graine);
  const genre = GENRES[Math.abs(Math.floor(graine)) % GENRES.length];
  switch (genre) {
    case "convertir": {
      const v = al.entier(9, 120);
      const divs = divisionsSuccessives(v);
      return {
        genre,
        type: "texte",
        enonce: `Convertis $${v}$ en binaire (écris seulement les 0 et les 1, par exemple 1011).`,
        indice: "Divise par 2 jusqu'à obtenir 0 ; lis les restes de bas en haut. Ou décompose en puissances de 2 : 64, 32, 16, 8, 4, 2, 1.",
        attendu: v.toString(2),
        explication: `${divs.map((d) => `${d.dividende} = 2×${d.quotient}+${d.reste}`).join(" ; ")}. Restes lus de bas en haut : ${v.toString(2)}, donc ${v} = ${v.toString(2)}_2.`,
      };
    }
    case "lire": {
      const v = al.entier(9, 200);
      const bits = bitsDe(v, nbBitsNecessaires(v));
      const s = sommePuissances(bits);
      return {
        genre,
        type: "nombre",
        enonce: `Quel nombre décimal est écrit $${v.toString(2)}_2$ ? Les interrupteurs allumés valent les puissances de 2 correspondantes.`,
        indice: "Additionne les puissances de 2 des positions où il y a un 1 (de droite à gauche : 1, 2, 4, 8, 16…).",
        attendu: String(v),
        explication: `${s.tex} : ${v.toString(2)}_2 = ${v}.`,
      };
    }
    case "bits": {
      const v = al.entier(5, 1000);
      const nb = nbBitsNecessaires(v);
      return {
        genre,
        type: "nombre",
        enonce: `Combien de bits faut-il au minimum pour écrire $${v}$ en binaire ?`,
        indice: "Cherche la plus grande puissance de 2 qui ne dépasse pas ce nombre : si c'est 2^k, il faut k + 1 bits.",
        attendu: String(nb),
        explication: `2^${nb - 1} = ${2 ** (nb - 1)} ≤ ${v} < 2^${nb} = ${2 ** nb}, donc ${v} s'écrit ${v.toString(2)}_2 avec ${nb} bits.`,
      };
    }
    case "decaler": {
      const v = al.entier(3, 60);
      const vers = al.parmi(["gauche", "droite"] as const);
      const r = vers === "gauche" ? v * 2 : Math.floor(v / 2);
      return {
        genre,
        type: "nombre",
        enonce: `On décale d'un rang vers la ${vers} tous les bits de $${v.toString(2)}_2$ (on ${vers === "gauche" ? "ajoute un 0 à droite" : "supprime le bit de droite"}). Quel nombre décimal obtient-on ?`,
        indice: vers === "gauche" ? "Décaler vers la gauche revient à multiplier par 2." : "Décaler vers la droite revient à faire une division euclidienne par 2 (on garde le quotient).",
        attendu: String(r),
        explication: `${v.toString(2)}_2 devient ${r.toString(2)}_2 : ${vers === "gauche" ? `${v} × 2 = ${r}` : `quotient de ${v} par 2 = ${r}`}.`,
      };
    }
    case "parite": {
      const v = al.entier(10, 250);
      const dernier = v % 2;
      return {
        genre,
        type: "choix",
        enonce: `Sans convertir, le nombre $${v.toString(2)}_2$ est-il pair ou impair ?`,
        choix: ["pair", "impair"],
        indice: "Regarde l'interrupteur de droite : il pèse 1. Tous les autres pèsent des nombres pairs (2, 4, 8…).",
        attendu: dernier === 0 ? "pair" : "impair",
        explication: `Le bit de droite vaut ${dernier} : tous les autres poids sont pairs, donc le nombre est ${dernier === 0 ? "pair" : "impair"} (en effet ${v} ${dernier === 0 ? "est divisible par 2" : "= 2 × " + (v - 1) / 2 + " + 1"}).`,
      };
    }
  }
}

export function verifierDefiBinaire(defi: DefiBinaire, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  if (defi.type === "choix") {
    if (reponse === "") return { ok: false, explication: "Choisis une réponse avant de vérifier.", saisieInvalide: true };
    return { ok: reponse === defi.attendu, explication: defi.explication };
  }
  if (defi.type === "texte") {
    const n = normaliserBinaire(reponse);
    if (n === null) return { ok: false, explication: "Une écriture binaire ne contient que des 0 et des 1 (par exemple 1011).", saisieInvalide: true };
    return { ok: n === defi.attendu, explication: defi.explication };
  }
  const l = lireEntier(reponse.replace(/[\s  ]/g, ""), 7);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  return { ok: String(l.valeur) === defi.attendu, explication: defi.explication };
}
