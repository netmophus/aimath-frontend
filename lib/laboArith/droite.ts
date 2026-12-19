/**
 * Logique pure de l'expérience « Droite graduée » du laboratoire d'arithmétique (aucun React, aucun accès au navigateur).
 * Les entiers sont de petits `number` exacts : saisies bornées à ±LIMITE, produit borné à ±LIMITE_PRODUIT, donc aucun
 * dépassement possible. Chaque mode produit une liste d'étapes (position du jeton, formule KaTeX, explication française,
 * saut éventuel à dessiner) ; l'interface se contente de les afficher et d'animer le jeton d'une position à la suivante.
 */

import { lireEntier } from "@/lib/arithmetique";
import { creerAlea } from "./alea";

export const LIMITE = 50;
export const LIMITE_PRODUIT = 100;
/** Demi-largeur minimale de la droite (−20…20). */
export const BORNE_MIN = 20;

export type ModeDroite = "placer" | "comparer" | "oppose" | "absolue" | "somme" | "difference" | "produit";

export const MODES_DROITE: ReadonlyArray<{ id: ModeDroite; libelle: string; avecB: boolean }> = [
  { id: "placer", libelle: "Placer", avecB: false },
  { id: "comparer", libelle: "Comparer", avecB: true },
  { id: "oppose", libelle: "Opposé", avecB: false },
  { id: "absolue", libelle: "Valeur absolue", avecB: false },
  { id: "somme", libelle: "a + b", avecB: true },
  { id: "difference", libelle: "a − b", avecB: true },
  { id: "produit", libelle: "a × b", avecB: true },
];

export type RoleDroite = "a" | "b" | "res";

export interface MarqueDroite {
  valeur: number;
  role: RoleDroite | "oppose" | "zero";
  etiquette: string;
}

export interface SautDroite {
  de: number;
  vers: number;
  role: RoleDroite;
  /** Étiquette courte posée sur l'arc (par exemple « +5 »). */
  etiquette: string;
  /** Arc de symétrie par rapport à 0 (mode « opposé »). */
  symetrie?: boolean;
}

export interface EtapeDroite {
  position: number;
  /** Formule KaTeX de l'étape. */
  tex: string;
  explication: string;
  marques: MarqueDroite[];
  saut?: SautDroite;
  /** Segment mis en évidence (distance). */
  segment?: { de: number; vers: number; role: RoleDroite; etiquette: string };
}

export type PlanDroite = { ok: true; etapes: EtapeDroite[]; resultat: number | null } | { ok: false; erreur: string };

export type LectureNombre = { ok: true; valeur: number } | { ok: false; erreur: string };

/** Lecture tolérante (« − » ou « - », espaces, « + » initial) d'un entier de [−LIMITE, LIMITE]. */
export function lireNombreDroite(texte: string): LectureNombre {
  const nettoye = texte.replace(/[\s  ]/g, "");
  const l = lireEntier(nettoye, 6);
  if (!l.ok) return { ok: false, erreur: l.erreur };
  const v = Number(l.valeur);
  if (Math.abs(v) > LIMITE) return { ok: false, erreur: `Choisis un entier entre −${LIMITE} et ${LIMITE} pour que la droite reste lisible.` };
  return { ok: true, valeur: v };
}

/** Écriture TeX d'un entier, entre parenthèses s'il est négatif. */
export const par = (n: number): string => (n < 0 ? `(${n})` : `${n}`);
/** Texte français d'un entier relatif avec le vrai signe moins. */
export const txt = (n: number): string => (n < 0 ? `−${-n}` : `${n}`);

const unite = (n: number) => (Math.abs(n) > 1 ? "unités" : "unité");

export function signeTexte(n: number): string {
  return n > 0 ? "positif" : n < 0 ? "négatif" : "nul";
}

export interface Comparaison {
  relation: "<" | "=" | ">";
  /** Symbole TeX de la relation (≤ n'est pas utilisé : on affiche l'inégalité exacte). */
  symboleTex: string;
  distance: number;
  phrase: string;
}

export function comparer(a: number, b: number): Comparaison {
  const relation = a < b ? "<" : a > b ? ">" : "=";
  const phrase =
    relation === "="
      ? `${txt(a)} et ${txt(b)} sont au même point de la droite : ils sont égaux.`
      : relation === "<"
        ? `${txt(a)} est à gauche de ${txt(b)} : on lit ${txt(a)} < ${txt(b)} (plus on va vers la droite, plus le nombre est grand).`
        : `${txt(a)} est à droite de ${txt(b)} : on lit ${txt(a)} > ${txt(b)} (plus on va vers la droite, plus le nombre est grand).`;
  return { relation, symboleTex: relation, distance: Math.abs(a - b), phrase };
}

function marqueA(a: number): MarqueDroite {
  return { valeur: a, role: "a", etiquette: "a" };
}

/** Construit les étapes du mode demandé pour les entiers a et b (b ignoré hors des modes à deux nombres). */
export function construireEtapes(mode: ModeDroite, a: number, b: number): PlanDroite {
  switch (mode) {
    case "placer": {
      const e: EtapeDroite = {
        position: a,
        tex: `a = ${a}`,
        explication: `Le jeton est sur ${txt(a)}, un entier ${signeTexte(a)}${a === 0 ? " (c'est l'origine)" : a > 0 ? " : il est à droite de 0" : " : il est à gauche de 0"}. Sa distance à 0 est ${Math.abs(a)} ${unite(a)}.`,
        marques: [marqueA(a)],
      };
      return { ok: true, etapes: [e], resultat: a };
    }
    case "comparer": {
      const c = comparer(a, b);
      const etapes: EtapeDroite[] = [
        { position: a, tex: `a = ${a}`, explication: `On place le jeton sur le premier nombre a = ${txt(a)}.`, marques: [marqueA(a)] },
        {
          position: b,
          tex: `b = ${b}`,
          explication: `Le jeton se déplace sur le second nombre b = ${txt(b)}. Le point de a reste marqué.`,
          marques: [marqueA(a), { valeur: b, role: "b", etiquette: "b" }],
        },
        {
          position: b,
          tex: `${a} ${c.symboleTex} ${b}`,
          explication: `${c.phrase} La distance entre les deux points est |${txt(a)} − ${par2(b)}| = ${c.distance}.`,
          marques: [marqueA(a), { valeur: b, role: "b", etiquette: "b" }],
          segment: { de: Math.min(a, b), vers: Math.max(a, b), role: "res", etiquette: `d = ${c.distance}` },
        },
      ];
      return { ok: true, etapes, resultat: null };
    }
    case "oppose": {
      const o = -a;
      const etapes: EtapeDroite[] = [
        { position: a, tex: `a = ${a}`, explication: `On place le jeton sur a = ${txt(a)}.`, marques: [marqueA(a)] },
        {
          position: o,
          tex: `-a = -${par(a)} = ${o}`,
          explication: `L'opposé de ${txt(a)} est son symétrique par rapport à 0 : même distance à 0, mais de l'autre côté. C'est ${txt(o)}.`,
          marques: [marqueA(a), { valeur: o, role: "oppose", etiquette: "−a" }, { valeur: 0, role: "zero", etiquette: "0" }],
          saut: { de: a, vers: o, role: "res", etiquette: "symétrie", symetrie: true },
        },
        {
          position: 0,
          tex: `${a} + ${par(o)} = 0`,
          explication: `Un nombre et son opposé s'annulent : si on part de ${txt(a)} et qu'on ajoute ${txt(o)}, on revient à 0.`,
          marques: [marqueA(a), { valeur: o, role: "oppose", etiquette: "−a" }, { valeur: 0, role: "zero", etiquette: "0" }],
          saut: { de: a, vers: o, role: "res", etiquette: "symétrie", symetrie: true },
        },
      ];
      return { ok: true, etapes, resultat: o };
    }
    case "absolue": {
      const d = Math.abs(a);
      const etapes: EtapeDroite[] = [
        { position: a, tex: `a = ${a}`, explication: `On place le jeton sur a = ${txt(a)}.`, marques: [marqueA(a), { valeur: 0, role: "zero", etiquette: "0" }] },
        {
          position: a,
          tex: `d(${a}\\,;\\,0) = ${d}`,
          explication: `La valeur absolue est la distance à 0 : de 0 à ${txt(a)} il y a ${d} ${unite(d)}.`,
          marques: [marqueA(a), { valeur: 0, role: "zero", etiquette: "0" }],
          segment: { de: Math.min(0, a), vers: Math.max(0, a), role: "res", etiquette: `${d}` },
        },
        {
          position: d,
          tex: a < 0 ? `|${a}| = -${par(a)} = ${d}` : `|${a}| = ${d}`,
          explication:
            a < 0
              ? `${txt(a)} est négatif : sa valeur absolue est son opposé, ${d}. Une distance est toujours positive ou nulle.`
              : `${txt(a)} est positif ou nul : il est égal à sa valeur absolue. Une distance est toujours positive ou nulle.`,
          marques: [marqueA(a), { valeur: 0, role: "zero", etiquette: "0" }, { valeur: d, role: "res", etiquette: "|a|" }],
          segment: { de: 0, vers: d, role: "res", etiquette: `|a| = ${d}` },
        },
      ];
      return { ok: true, etapes, resultat: d };
    }
    case "somme": {
      const s = a + b;
      const sens = b > 0 ? `b = ${txt(b)} est positif : on avance de ${b} ${unite(b)} vers la droite.` : b < 0 ? `b = ${txt(b)} est négatif : on recule de ${-b} ${unite(b)} vers la gauche.` : "b = 0 : on ne bouge pas.";
      const etapes: EtapeDroite[] = [
        { position: a, tex: `a = ${a}`, explication: `On part de a = ${txt(a)} : le jeton est placé sur ce nombre.`, marques: [marqueA(a)] },
        {
          position: s,
          tex: `${a} + ${par(b)} = ${s}`,
          explication: `${sens} Le jeton arrive en ${txt(s)}.`,
          marques: [marqueA(a), { valeur: s, role: "res", etiquette: "a+b" }],
          saut: { de: a, vers: s, role: "b", etiquette: b >= 0 ? `+${b}` : `−${-b}` },
        },
      ];
      return { ok: true, etapes, resultat: s };
    }
    case "difference": {
      const o = -b;
      const r = a - b;
      const sens = o > 0 ? `−b = ${txt(o)} est positif : on avance de ${o} ${unite(o)}.` : o < 0 ? `−b = ${txt(o)} est négatif : on recule de ${-o} ${unite(o)}.` : "−b = 0 : on ne bouge pas.";
      const etapes: EtapeDroite[] = [
        { position: a, tex: `a = ${a}`, explication: `On part de a = ${txt(a)}.`, marques: [marqueA(a)] },
        {
          position: a,
          tex: `${a} - ${par(b)} = ${a} + ${par(o)}`,
          explication: `Soustraire b revient à ajouter son opposé : a − b = a + (−b). Ici −b = ${txt(o)}.`,
          marques: [marqueA(a), { valeur: b, role: "b", etiquette: "b" }, { valeur: o, role: "oppose", etiquette: "−b" }],
        },
        {
          position: r,
          tex: `${a} + ${par(o)} = ${r}`,
          explication: `${sens} Le jeton arrive en ${txt(r)}.`,
          marques: [marqueA(a), { valeur: r, role: "res", etiquette: "a−b" }],
          saut: { de: a, vers: r, role: "b", etiquette: o >= 0 ? `+${o}` : `−${-o}` },
        },
      ];
      return { ok: true, etapes, resultat: r };
    }
    case "produit": {
      const p = a * b;
      if (Math.abs(p) > LIMITE_PRODUIT) {
        return { ok: false, erreur: `Le produit ${txt(a)} × ${txt(b)} = ${txt(p)} sort de la droite : choisis des nombres dont le produit reste entre −${LIMITE_PRODUIT} et ${LIMITE_PRODUIT}.` };
      }
      const zero: MarqueDroite = { valeur: 0, role: "zero", etiquette: "0" };
      if (a === 0 || b === 0) {
        return {
          ok: true,
          resultat: 0,
          etapes: [
            { position: 0, tex: `${a} \\times ${par(b)}`, explication: "On part de 0.", marques: [zero] },
            { position: 0, tex: `${a} \\times ${par(b)} = 0`, explication: "Un des facteurs est nul : il y a 0 saut, ou des sauts de longueur 0. Le jeton reste en 0.", marques: [zero, { valeur: 0, role: "res", etiquette: "a×b" }] },
          ],
        };
      }
      // b sauts de a ; si b est grand (> 12), on échange les rôles (commutativité) pour garder des étapes lisibles.
      const echange = Math.abs(b) > 12;
      const nb = echange ? a : b;
      const pas = echange ? b : a;
      const n = Math.abs(nb);
      const d = nb > 0 ? pas : -pas; // longueur algébrique d'un saut
      const dir = d > 0 ? "vers la droite" : "vers la gauche";
      const etapes: EtapeDroite[] = [
        {
          position: 0,
          tex: `${a} \\times ${par(b)}`,
          explication: `${txt(a)} × ${txt(b)} se lit « ${txt(b)} fois ${txt(a)} » : on part de 0 et on fait ${n} saut${n > 1 ? "s" : ""} de ${txt(pas)}${nb < 0 ? ", dans le sens contraire car le nombre de sauts est négatif" : ""}${echange ? ". Comme |b| est grand, on échange a et b (a × b = b × a) pour avoir moins de sauts" : ""}.`,
          marques: [zero],
        },
      ];
      for (let k = 1; k <= n; k++) {
        const pos = k * d;
        etapes.push({
          position: pos,
          tex: k === n ? `${a} \\times ${par(b)} = ${k} \\times ${par(d)} = ${p}` : `${k} \\times ${par(d)} = ${pos}`,
          explication:
            k === n
              ? `Saut n°${k} sur ${n} : le jeton arrive en ${txt(pos)}. Donc ${txt(a)} × ${txt(b)} = ${txt(p)}.`
              : `Saut n°${k} sur ${n} : on se déplace de ${Math.abs(d)} ${unite(d)} ${dir}. Le jeton est en ${txt(pos)}.`,
          marques: k === n ? [zero, { valeur: pos, role: "res", etiquette: "a×b" }] : [zero],
          saut: { de: (k - 1) * d, vers: pos, role: "a", etiquette: d > 0 ? `+${d}` : `−${-d}` },
        });
      }
      return { ok: true, etapes, resultat: p };
    }
  }
}

function par2(n: number): string {
  return n < 0 ? `(${txt(n)})` : `${n}`;
}

/** Sauts à dessiner jusqu'à l'étape `etape` incluse (cumulés, dans l'ordre). */
export function sautsJusqua(etapes: readonly EtapeDroite[], etape: number): SautDroite[] {
  const r: SautDroite[] = [];
  for (let i = 0; i <= Math.min(etape, etapes.length - 1); i++) {
    const s = etapes[i].saut;
    if (s && !(etapes[i - 1]?.saut && etapes[i - 1].saut!.symetrie && s.symetrie)) r.push(s);
  }
  return r;
}

/** Demi-largeur de la droite : 20 au minimum, agrandie (multiple de 5) si une position ou un saut dépasse. */
export function borneAxe(etapes: readonly EtapeDroite[]): number {
  let m = BORNE_MIN;
  const voir = (v: number) => {
    m = Math.max(m, Math.ceil((Math.abs(v) + 1) / 5) * 5);
  };
  for (const e of etapes) {
    voir(e.position);
    e.marques.forEach((k) => voir(k.valeur));
    if (e.saut) {
      voir(e.saut.de);
      voir(e.saut.vers);
    }
    if (e.segment) {
      voir(e.segment.de);
      voir(e.segment.vers);
    }
  }
  return m;
}

/** Plus petit pas d'étiquetage (1, 2, 5, 10, 20) laissant au moins `ecartMin` unités de dessin entre deux étiquettes. */
export function pasEtiquettes(unitePx: number, ecartMin = 30): number {
  for (const p of [1, 2, 5, 10, 20, 50]) if (unitePx * p >= ecartMin) return p;
  return 50;
}

// --- Exemples prédéfinis -----------------------------------------------------------------------------------

export interface PresetDroite {
  id: string;
  libelle: string;
  mode: ModeDroite;
  a: number;
  b: number;
}

export const EXEMPLES_DROITE: readonly PresetDroite[] = [
  { id: "somme", libelle: "−7 + 12", mode: "somme", a: -7, b: 12 },
  { id: "difference", libelle: "5 − 9", mode: "difference", a: 5, b: 9 },
  { id: "produit", libelle: "3 × (−4)", mode: "produit", a: 3, b: -4 },
  { id: "comparer", libelle: "−6 et −2", mode: "comparer", a: -6, b: -2 },
  { id: "oppose", libelle: "Opposé de 7", mode: "oppose", a: 7, b: 0 },
  { id: "absolue", libelle: "|−9|", mode: "absolue", a: -9, b: 0 },
];

export const PRESET_INITIAL: PresetDroite = EXEMPLES_DROITE[0];

export function presetDe(id: string | undefined): PresetDroite {
  return EXEMPLES_DROITE.find((e) => e.id === id) ?? PRESET_INITIAL;
}

// --- Défis -------------------------------------------------------------------------------------------------

export type TypeDefiDroite = "somme" | "difference" | "produit" | "comparer" | "oppose" | "absolue" | "distance" | "saut" | "signe";

export interface DefiDroite {
  genre: TypeDefiDroite;
  type: "nombre" | "choix";
  /** Énoncé ; les formules sont entre `$…$` (KaTeX). */
  enonce: string;
  choix?: string[];
  indice: string;
  /** Réponse attendue, CALCULÉE à partir des données tirées : entier en texte, ou l'un des choix. */
  attendu: string;
  explication: string;
}

const CHOIX_COMPARAISON = ["plus petit que", "égal à", "plus grand que"];
const CHOIX_SIGNE = ["positif", "négatif", "nul"];
const GENRES: readonly TypeDefiDroite[] = ["somme", "difference", "produit", "comparer", "oppose", "absolue", "distance", "saut", "signe"];

/** Défi reproductible : la graine fixe le type de question et les nombres. */
export function genererDefiDroite(graine: number): DefiDroite {
  const al = creerAlea(graine);
  // La graine décide d'abord du genre, pour que les graines successives 1, 2, 3… varient bien les types.
  const genre = GENRES[(Math.abs(Math.floor(graine)) + al.entier(0, 2)) % GENRES.length];
  const a = al.entier(-15, 15);
  const b = al.entierSauf(-15, 15, 0);
  switch (genre) {
    case "somme": {
      const s = a + b;
      return {
        genre, type: "nombre",
        enonce: `Le jeton part de $${a}$ sur la droite graduée, puis fait un saut de $${par(b)}$. Sur quel entier arrive-t-il ? Calcule $${a} + ${par(b)}$.`,
        indice: b > 0 ? "Un saut positif va vers la droite." : "Un saut négatif va vers la gauche.",
        attendu: String(s),
        explication: `On part de ${txt(a)} et on ${b > 0 ? "avance" : "recule"} de ${Math.abs(b)} : ${txt(a)} + ${par2(b)} = ${txt(s)}.`,
      };
    }
    case "difference": {
      const r = a - b;
      return {
        genre, type: "nombre",
        enonce: `Calcule $${a} - ${par(b)}$.`,
        indice: "Soustraire b, c'est ajouter son opposé : a − b = a + (−b).",
        attendu: String(r),
        explication: `${txt(a)} − ${par2(b)} = ${txt(a)} + ${par2(-b)} = ${txt(r)}.`,
      };
    }
    case "produit": {
      const x = al.entierSauf(-9, 9, 0);
      const y = al.entierSauf(-6, 6, 0);
      const p = x * y;
      return {
        genre, type: "nombre",
        enonce: `Sur la droite graduée, on fait $${Math.abs(y)}$ saut${Math.abs(y) > 1 ? "s" : ""} de $${par(y > 0 ? x : -x)}$ en partant de 0. Quel nombre obtient-on ? Calcule $${x} \\times ${par(y)}$.`,
        indice: "Chaque saut a la même longueur ; le nombre de sauts donne le facteur, et le signe de b donne le sens.",
        attendu: String(p),
        explication: `${Math.abs(y)} saut${Math.abs(y) > 1 ? "s" : ""} de ${txt(y > 0 ? x : -x)} donnent ${txt(p)}, donc ${txt(x)} × ${par2(y)} = ${txt(p)}.`,
      };
    }
    case "comparer": {
      const c = al.entier(-15, 15);
      const rel = comparer(a, c).relation;
      const attendu = rel === "<" ? CHOIX_COMPARAISON[0] : rel === "=" ? CHOIX_COMPARAISON[1] : CHOIX_COMPARAISON[2];
      return {
        genre, type: "choix",
        enonce: `Compare $${a}$ et $${c}$ : $${a}$ est … $${c}$.`,
        choix: CHOIX_COMPARAISON,
        indice: "Sur la droite, le plus grand est celui qui est le plus à droite.",
        attendu,
        explication: `${txt(a)} est ${rel === "<" ? "à gauche de" : rel === "=" ? "au même point que" : "à droite de"} ${txt(c)} : ${txt(a)} ${rel} ${txt(c)}.`,
      };
    }
    case "oppose": {
      const n = a === 0 ? 7 : a;
      return {
        genre, type: "nombre",
        enonce: `Quel est l'opposé de $${n}$ ?`,
        indice: "Les deux nombres sont symétriques par rapport à 0.",
        attendu: String(-n),
        explication: `L'opposé de ${txt(n)} est ${txt(-n)} : même distance à 0, côté opposé.`,
      };
    }
    case "absolue": {
      const n = a === 0 ? -8 : a;
      return {
        genre, type: "nombre",
        enonce: `Calcule la valeur absolue $|${n}|$, c'est-à-dire la distance de $${n}$ à 0.`,
        indice: "Une distance n'est jamais négative.",
        attendu: String(Math.abs(n)),
        explication: `De 0 à ${txt(n)} il y a ${Math.abs(n)} unités : |${txt(n)}| = ${Math.abs(n)}.`,
      };
    }
    case "distance": {
      const c = al.entierSauf(-15, 15, a);
      return {
        genre, type: "nombre",
        enonce: `Quelle est la distance entre les points d'abscisses $${a}$ et $${c}$ ?`,
        indice: "La distance est |a − b|, toujours positive.",
        attendu: String(Math.abs(a - c)),
        explication: `|${txt(a)} − ${par2(c)}| = |${txt(a - c)}| = ${Math.abs(a - c)}.`,
      };
    }
    case "saut": {
      const c = al.entierSauf(-15, 15, a);
      return {
        genre, type: "nombre",
        enonce: `Pour aller de $${a}$ à $${c}$ sur la droite, quel nombre (avec son signe) faut-il ajouter ?`,
        indice: "On cherche x tel que a + x = c, donc x = c − a.",
        attendu: String(c - a),
        explication: `x = ${txt(c)} − ${par2(a)} = ${txt(c - a)} ; vérification : ${txt(a)} + ${par2(c - a)} = ${txt(c)}.`,
      };
    }
    case "signe": {
      const c = al.entier(-15, 15);
      const r = a - c;
      const attendu = r > 0 ? CHOIX_SIGNE[0] : r < 0 ? CHOIX_SIGNE[1] : CHOIX_SIGNE[2];
      return {
        genre, type: "choix",
        enonce: `Sans calculer précisément, le nombre $${a} - ${par(c)}$ est-il positif, négatif ou nul ?`,
        choix: CHOIX_SIGNE,
        indice: "a − b est positif quand a est à droite de b.",
        attendu,
        explication: `${txt(a)} est ${a > c ? "à droite de" : a < c ? "à gauche de" : "égal à"} ${txt(c)}, donc ${txt(a)} − ${par2(c)} = ${txt(r)}, qui est ${attendu}.`,
      };
    }
  }
}

export function verifierDefiDroite(defi: DefiDroite, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  if (defi.type === "choix") {
    if (reponse === "") return { ok: false, explication: "Choisis une réponse avant de vérifier.", saisieInvalide: true };
    return { ok: reponse === defi.attendu, explication: defi.explication };
  }
  const l = lireNombreDroite(reponse);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  return { ok: String(l.valeur) === defi.attendu, explication: defi.explication };
}
