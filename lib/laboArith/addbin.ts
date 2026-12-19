/**
 * Logique pure de l'expérience « Addition binaire » (aucun React). L'addition posée est décrite colonne par colonne :
 * rang 0 = colonne de droite (poids 1). Les entiers (≤ 2^8) sont de petits `number` exacts.
 */

import { lireEntier } from "@/lib/arithmetique";
import { creerAlea } from "./alea";
import { bitsDe, normaliserBinaire } from "./binaire";

export const OPTIONS_BITS_ADD = [4, 8] as const;

export type LectureBinaire = { ok: true; valeur: number } | { ok: false; erreur: string };

/** Lit un nombre écrit en binaire (espaces et « _ » ignorés), au plus n chiffres. */
export function lireBinaire(texte: string, n: number): LectureBinaire {
  const t = texte.replace(/[\s  _]/g, "");
  if (t === "") return { ok: false, erreur: "Écris au moins un chiffre (0 ou 1)." };
  if (!/^[01]+$/.test(t)) return { ok: false, erreur: "Un nombre binaire ne contient que des 0 et des 1." };
  if (t.length > n) return { ok: false, erreur: `Au plus ${n} chiffres sur ${n} bits${n === 4 ? " (passe à 8 bits pour en écrire davantage)" : ""}.` };
  return { ok: true, valeur: parseInt(t, 2) };
}

export interface Colonne {
  /** 0 = colonne de droite. */
  rang: number;
  bitA: number;
  bitB: number;
  retenueEntrante: number;
  somme: number;
  bitEcrit: number;
  retenueSortante: number;
  tex: string;
  explication: string;
}

export interface ResultatAddition {
  n: number;
  a: number;
  b: number;
  colonnes: Colonne[];
  /** Bits du résultat, poids faible d'abord, n + 1 éléments (le dernier est la retenue finale). */
  bitsResultat: number[];
  valeur: number;
  retenueFinale: number;
  depassement: boolean;
  /** Résultat conservé dans un registre de n bits : (a + b) mod 2^n. */
  valeurSurN: number;
  nbRetenues: number;
}

const bin = (s: number) => s.toString(2);

/** Addition posée de a et b sur n bits. */
export function additionner(a: number, b: number, n: number): ResultatAddition {
  const ba = bitsDe(a, n).reverse();
  const bb = bitsDe(b, n).reverse();
  const colonnes: Colonne[] = [];
  let r = 0;
  let nbRetenues = 0;
  for (let i = 0; i < n; i++) {
    const s = ba[i] + bb[i] + r;
    const ecrit = s % 2;
    const sortante = s >= 2 ? 1 : 0;
    const ecriture = bin(s);
    colonnes.push({
      rang: i,
      bitA: ba[i],
      bitB: bb[i],
      retenueEntrante: r,
      somme: s,
      bitEcrit: ecrit,
      retenueSortante: sortante,
      tex: `${ba[i]}+${bb[i]}+${r} = ${ecriture}_2`,
      explication: `${ba[i]}+${bb[i]}+retenue ${r} = $${ecriture}_2$${s >= 2 ? ` (c'est ${s} en décimal)` : ""} : on écrit ${ecrit}${sortante ? ", on retient 1 pour la colonne de gauche" : ", pas de retenue"}.`,
    });
    if (sortante) nbRetenues++;
    r = sortante;
  }
  const valeur = a + b;
  return {
    n,
    a,
    b,
    colonnes,
    bitsResultat: [...colonnes.map((c) => c.bitEcrit), r],
    valeur,
    retenueFinale: r,
    depassement: r === 1,
    valeurSurN: valeur % 2 ** n,
    nbRetenues,
  };
}

export interface EtapeAddition {
  tex: string;
  texte: string;
  /** Colonnes déjà traitées (de la droite). */
  traitees: number;
  /** Colonne en cours (rang), sinon null. */
  courante: number | null;
  bilan: boolean;
}

/** Étapes : 0 = pose de l'addition, 1…n = colonnes, n + 1 = bilan et vérification décimale. */
export function etapesAddition(res: ResultatAddition): EtapeAddition[] {
  const { n, a, b } = res;
  const etapes: EtapeAddition[] = [
    {
      tex: `${bin(a)}_2 + ${bin(b)}_2`,
      texte: `On pose l'addition en alignant les deux nombres à droite sur ${n} colonnes. On additionne colonne par colonne, de droite à gauche, comme en base 10 : mais ici 1 + 1 s'écrit $10_2$ en base 2, donc on écrit 0 et on retient 1.`,
      traitees: 0,
      courante: null,
      bilan: false,
    },
  ];
  res.colonnes.forEach((c, i) => etapes.push({ tex: c.tex, texte: `Colonne ${i + 1} (poids ${2 ** i}) : ${c.explication}`, traitees: i + 1, courante: i, bilan: false }));
  const total = bin(res.valeur);
  etapes.push({
    tex: `${bin(a)}_2 + ${bin(b)}_2 = ${total}_2`,
    texte: res.depassement
      ? `La dernière retenue sort à gauche : le résultat $${total}_2$ a ${n + 1} chiffres. Vérification en décimal : ${a} + ${b} = ${res.valeur} et $${total}_2 = ${res.valeur}$. Dans un registre de ${n} bits, le chiffre de gauche n'existe pas : on garde ${res.valeurSurN}, c'est le reste de ${res.valeur} dans la division par 2^${n} = ${2 ** n}.`
      : `Plus de retenue à la fin. Vérification en décimal : ${a} + ${b} = ${res.valeur} et $${total}_2 = ${res.valeur}$. Le calcul est juste.`,
    traitees: n,
    courante: null,
    bilan: true,
  });
  return etapes;
}

// --- Exemples ----------------------------------------------------------------------------------------------

export interface PresetAdd {
  id: string;
  libelle: string;
  a: number;
  b: number;
  bits: 4 | 8;
}

export const EXEMPLES_ADDBIN: readonly PresetAdd[] = [
  { id: "sans", libelle: "Sans retenue", a: 0b0101, b: 0b0010, bits: 4 },
  { id: "chaine", libelle: "Retenues en chaîne 0111 + 0001", a: 0b0111, b: 0b0001, bits: 4 },
  { id: "mixte", libelle: "1011 + 0110", a: 0b1011, b: 0b0110, bits: 4 },
  { id: "depasse", libelle: "255 + 1 sur 8 bits", a: 255, b: 1, bits: 8 },
  { id: "pleins", libelle: "1111 + 1111", a: 15, b: 15, bits: 4 },
];

export function presetAdd(id: string | undefined): PresetAdd {
  return EXEMPLES_ADDBIN.find((e) => e.id === id) ?? EXEMPLES_ADDBIN[0];
}

// --- Défis -------------------------------------------------------------------------------------------------

export type GenreDefiAdd = "somme" | "retenues" | "modulo" | "depasse" | "colonne";

export interface DefiAdd {
  genre: GenreDefiAdd;
  type: "nombre" | "texte" | "choix";
  enonce: string;
  choix?: string[];
  indice: string;
  attendu: string;
  explication: string;
}

const GENRES: readonly GenreDefiAdd[] = ["somme", "retenues", "modulo", "depasse", "colonne"];

export function genererDefiAdd(graine: number): DefiAdd {
  const al = creerAlea(graine);
  const genre = GENRES[Math.abs(Math.floor(graine)) % GENRES.length];
  const b4 = (x: number) => bitsDe(x, 4).join("");
  switch (genre) {
    case "somme": {
      const a = al.entier(1, 10);
      const b = al.entier(1, 15 - a);
      const r = additionner(a, b, 4);
      return {
        genre,
        type: "texte",
        enonce: `Additionne en binaire $${b4(a)}_2 + ${b4(b)}_2$ (écris le résultat avec des 0 et des 1).`,
        indice: "Colonne par colonne, de droite à gauche : 1 + 1 = 10_2, on écrit 0 et on retient 1.",
        attendu: bin(r.valeur),
        explication: `${r.colonnes.map((c) => c.tex).join(" ; ")}. Résultat ${bin(r.valeur)}_2 (vérification : ${a} + ${b} = ${r.valeur}).`,
      };
    }
    case "retenues": {
      const a = al.entier(3, 15);
      const b = al.entier(3, 15);
      const r = additionner(a, b, 4);
      return {
        genre,
        type: "nombre",
        enonce: `Combien de retenues (y compris la dernière, qui sort à gauche) apparaissent dans l'addition $${b4(a)}_2 + ${b4(b)}_2$ ?`,
        indice: "Il y a une retenue chaque fois que la somme d'une colonne (avec la retenue entrante) vaut 2 ou 3.",
        attendu: String(r.nbRetenues),
        explication: `Sommes par colonne (de droite à gauche) : ${r.colonnes.map((c) => c.somme).join(", ")}. Il y a retenue quand la somme vaut 2 ou 3 : ${r.nbRetenues} retenue${r.nbRetenues > 1 ? "s" : ""}.`,
      };
    }
    case "modulo": {
      const a = al.entier(8, 15);
      const b = al.entier(16 - a, 15);
      const r = additionner(a, b, 4);
      return {
        genre,
        type: "nombre",
        enonce: `Un registre ne contient que 4 bits. On y additionne $${b4(a)}_2$ et $${b4(b)}_2$ ; la retenue qui sort à gauche est perdue. Quel nombre décimal reste dans le registre ?`,
        indice: "Calcule la vraie somme, puis retire 16 = 2^4 : c'est le reste de la division par 16.",
        attendu: String(r.valeurSurN),
        explication: `${a} + ${b} = ${r.valeur}. Sur 4 bits on garde le reste dans la division par 2^4 = 16 : ${r.valeur} = 16 × 1 + ${r.valeurSurN}, donc ${r.valeur} ≡ ${r.valeurSurN} (mod 16).`,
      };
    }
    case "depasse": {
      const a = al.entier(1, 15);
      const b = al.entier(1, 15);
      const r = additionner(a, b, 4);
      return {
        genre,
        type: "choix",
        enonce: `Additionner $${b4(a)}_2$ et $${b4(b)}_2$ dépasse-t-il la capacité de 4 bits ?`,
        choix: ["oui", "non"],
        indice: "Sur 4 bits, le plus grand nombre est 1111_2 = 15. Compare la somme à 15.",
        attendu: r.depassement ? "oui" : "non",
        explication: `${a} + ${b} = ${r.valeur}, ${r.depassement ? `ce qui dépasse 15 : une retenue sort, il faut 5 bits` : "ce qui ne dépasse pas 15 : le résultat tient sur 4 bits"}.`,
      };
    }
    case "colonne": {
      const x = al.entier(0, 1);
      const y = al.entier(0, 1);
      const z = al.entier(0, 1);
      const s = x + y + z;
      return {
        genre,
        type: "texte",
        enonce: `Dans une colonne, on additionne les chiffres $${x}$ et $${y}$ avec une retenue entrante de $${z}$. Écris la somme en binaire (par exemple 10 pour deux).`,
        indice: "Calcule x + y + retenue en décimal (de 0 à 3), puis écris-le en base 2.",
        attendu: bin(s),
        explication: `${x}+${y}+${z} = ${s} = ${bin(s)}_2 : on écrit ${s % 2}${s >= 2 ? " et on retient 1" : ", sans retenue"}.`,
      };
    }
  }
}

export function verifierDefiAdd(defi: DefiAdd, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  if (defi.type === "choix") {
    if (reponse === "") return { ok: false, explication: "Choisis une réponse avant de vérifier.", saisieInvalide: true };
    return { ok: reponse === defi.attendu, explication: defi.explication };
  }
  if (defi.type === "texte") {
    const n = normaliserBinaire(reponse);
    if (n === null) return { ok: false, explication: "Une écriture binaire ne contient que des 0 et des 1.", saisieInvalide: true };
    return { ok: n === defi.attendu, explication: defi.explication };
  }
  const l = lireEntier(reponse.replace(/[\s  ]/g, ""), 7);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  return { ok: String(l.valeur) === defi.attendu, explication: defi.explication };
}
