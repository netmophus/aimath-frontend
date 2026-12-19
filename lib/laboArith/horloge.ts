/**
 * Logique pure de l'expérience « Horloge modulaire » (aucun React). Les positions sont des entiers exacts.
 * Une aiguille porte une valeur CUMULÉE (non réduite) : l'interface l'anime en continu, la position lue sur le cadran
 * est son reste modulo n et le nombre de tours complets est le quotient de la division euclidienne.
 */

import { lireEntier } from "@/lib/arithmetique";
import { creerAlea } from "./alea";

export const N_MIN = 2;
export const N_MAX = 24;
/** Valeur absolue maximale d'un déplacement saisi. */
export const LIMITE_DEPL = 999;
/** Nombre maximal de déplacements enchaînés dans le mode cumulatif. */
export const MAX_DEPLACEMENTS = 30;

/** Reste dans [0, n−1], pour tout entier relatif x. Usage : `reste(-7, 5)` vaut 3. */
export const reste = (x: number, n: number): number => ((x % n) + n) % n;
/** Quotient de la division euclidienne (plancher). Usage : `quotient(-7, 5)` vaut −2. */
export const quotient = (x: number, n: number): number => Math.floor(x / n);

export type LectureH = { ok: true; valeur: number } | { ok: false; erreur: string };

export const txt = (x: number): string => (x < 0 ? `−${-x}` : `${x}`);
const par = (x: number): string => (x < 0 ? `(${x})` : `${x}`);

/** Lecture tolérante d'un entier relatif de [−borne, borne] (« − » ou « - », espaces). */
export function lireEntierHorloge(texte: string, borne = LIMITE_DEPL): LectureH {
  const t = texte.replace(/[\s  ]/g, "");
  const l = lireEntier(t, 6);
  if (!l.ok) return { ok: false, erreur: l.erreur };
  const v = Number(l.valeur);
  if (Math.abs(v) > borne) return { ok: false, erreur: `Choisis un entier entre −${borne} et ${borne}.` };
  return { ok: true, valeur: v };
}

/** Lecture du module n (2 à 24). */
export function lireModule(texte: string): LectureH {
  const l = lireEntierHorloge(texte, 99);
  if (!l.ok) return l;
  if (l.valeur < N_MIN || l.valeur > N_MAX) return { ok: false, erreur: `Le module doit être un entier de ${N_MIN} à ${N_MAX} pour que le cadran reste lisible.` };
  return l;
}

export type ModeHorloge = "cumul" | "deux" | "douze";

export interface AiguilleH {
  id: "main" | "h1" | "h2" | "res";
  /** Valeur cumulée (non réduite) : l'angle est 360 × valeur / n. */
  valeur: number;
}

export interface EtapeHorloge {
  aiguilles: AiguilleH[];
  tex: string;
  explication: string;
  /** Total (non réduit) de l'étape. */
  total: number;
  reste: number;
  quotient: number;
  /** Positions successives (restes) depuis le début. */
  trace: number[];
  /** Arc à dessiner : de la valeur cumulée `de` à `vers`. */
  arc?: { de: number; vers: number };
}

const formule = (total: number, n: number): string => `${total} = ${n}\\times ${par(quotient(total, n))} + ${reste(total, n)}`;

/** Mode cumulatif : on part de `depart` puis on enchaîne les déplacements `moves` (positifs : avancer, négatifs : reculer). Étape 0 = départ. */
export function planCumul(n: number, depart: number, moves: readonly number[]): EtapeHorloge[] {
  const etapes: EtapeHorloge[] = [];
  let total = depart;
  const trace = [reste(depart, n)];
  etapes.push({
    aiguilles: [{ id: "main", valeur: total }],
    tex: formule(total, n),
    explication: `L'aiguille part de la graduation ${reste(depart, n)}.`,
    total,
    reste: reste(total, n),
    quotient: quotient(total, n),
    trace: [...trace],
  });
  moves.forEach((k) => {
    const avant = total;
    total += k;
    const q0 = quotient(avant, n);
    const q1 = quotient(total, n);
    const passages = Math.abs(q1 - q0);
    const r = reste(total, n);
    trace.push(r);
    const sens = k > 0 ? `avance de ${k} graduation${k > 1 ? "s" : ""}` : k < 0 ? `recule de ${-k} graduation${k < -1 ? "s" : ""}` : "ne bouge pas";
    const tours =
      passages === 0
        ? "Elle ne passe pas par 0."
        : k > 0
          ? `Elle passe ${passages} fois par 0 (${passages} tour${passages > 1 ? "s" : ""} complet${passages > 1 ? "s" : ""} franchi${passages > 1 ? "s" : ""}).`
          : `Elle repasse ${passages} fois par 0 en sens inverse : le quotient diminue de ${passages}.`;
    etapes.push({
      aiguilles: [{ id: "main", valeur: total }],
      tex: formule(total, n),
      explication: `L'aiguille ${sens} : ${txt(avant)} ${k < 0 ? "−" : "+"} ${Math.abs(k)} = ${txt(total)}. ${tours} On lit ${txt(total)} = ${n} × ${txt(q1)} + ${r} : elle s'arrête sur la graduation ${r}.`,
      total,
      reste: r,
      quotient: q1,
      trace: [...trace],
      arc: k === 0 ? undefined : { de: avant, vers: total },
    });
  });
  return etapes;
}

/** Mode « deux heures » : h1 + h2 sur le cadran. 3 étapes. */
export function planDeux(n: number, h1: number, h2: number): EtapeHorloge[] {
  const total = h1 + h2;
  const r = reste(total, n);
  const q = quotient(total, n);
  const base = { reste: r, quotient: q, total };
  return [
    {
      ...base,
      aiguilles: [{ id: "h1", valeur: h1 }],
      tex: `h_1 = ${h1}`,
      explication: `L'aiguille bleue indique la première heure h₁ = ${txt(h1)} : elle est sur la graduation ${reste(h1, n)}.`,
      reste: reste(h1, n),
      quotient: quotient(h1, n),
      total: h1,
      trace: [reste(h1, n)],
    },
    {
      ...base,
      aiguilles: [
        { id: "h1", valeur: h1 },
        { id: "h2", valeur: h2 },
      ],
      tex: `h_2 = ${h2}`,
      explication: `L'aiguille violette indique la seconde heure h₂ = ${txt(h2)} : elle est sur la graduation ${reste(h2, n)}.`,
      reste: reste(h2, n),
      quotient: quotient(h2, n),
      total: h2,
      trace: [reste(h1, n), reste(h2, n)],
    },
    {
      ...base,
      aiguilles: [
        { id: "h1", valeur: h1 },
        { id: "h2", valeur: h2 },
        { id: "res", valeur: total },
      ],
      tex: `${h1}+${par(h2)} = ${total} = ${n}\\times ${par(q)} + ${r}`,
      explication: `On ajoute : l'aiguille orange part de h₁ et avance de h₂ graduations. ${txt(h1)} + ${par(h2)} = ${txt(total)} = ${n} × ${txt(q)} + ${r} : elle s'arrête sur ${r}, et a fait ${q >= 0 ? q : `${q}`} tour${Math.abs(q) > 1 ? "s" : ""} complet${Math.abs(q) > 1 ? "s" : ""}.`,
      trace: [reste(h1, n), reste(h2, n), r],
      arc: { de: h1, vers: total },
    },
  ];
}

/** Libellé d'une graduation sur le cadran 12 h : 0 se lit « 12 ». */
export const heure12 = (r: number): number => (r === 0 ? 12 : r);

/** Mode « horloge à 12 h » : il est `heure` h ; dans `duree` heures (négatif : il y a −duree heures). 3 étapes. */
export function planDouze(heure: number, duree: number): EtapeHorloge[] {
  const n = 12;
  const h = reste(heure, n);
  const total = h + duree;
  const r = reste(total, n);
  const q = quotient(total, n);
  const lib = (x: number) => `${heure12(x)} h`;
  return [
    {
      aiguilles: [{ id: "h1", valeur: h }],
      tex: `${heure12(h)} \\text{ h}`,
      explication: `Il est ${lib(h)} : l'aiguille bleue est sur la graduation ${heure12(h)}.`,
      total: h,
      reste: h,
      quotient: 0,
      trace: [h],
    },
    {
      aiguilles: [
        { id: "h1", valeur: h },
        { id: "res", valeur: total },
      ],
      tex: `${heure12(h)}${duree < 0 ? "-" : "+"}${Math.abs(duree)} = ${total}`,
      explication: duree >= 0 ? `On avance de ${duree} heure${duree > 1 ? "s" : ""} : ${heure12(h)} + ${duree} = ${total}. ${total >= 12 ? "L'aiguille dépasse 12 : elle continue sur le tour suivant." : "L'aiguille reste sur le même tour."}` : `On recule de ${-duree} heure${duree < -1 ? "s" : ""} : ${heure12(h)} − ${-duree} = ${txt(total)}. ${total < 0 ? "L'aiguille repasse par 12 en sens inverse." : total === 0 ? "On tombe exactement sur 12." : "L'aiguille reste sur le même tour."}`,
      total,
      reste: r,
      quotient: q,
      trace: [h, r],
      arc: duree === 0 ? undefined : { de: h, vers: total },
    },
    {
      aiguilles: [
        { id: "h1", valeur: h },
        { id: "res", valeur: total },
      ],
      tex: `${txt(total)} = 12\\times ${par(q)} + ${r} \\;\\Rightarrow\\; ${txt(total)} \\equiv ${r} \\pmod{12}`,
      explication: `On enlève les tours complets de 12 heures : ${txt(total)} = 12 × ${txt(q)} + ${r}. Il est donc ${lib(r)}. Ainsi ${lib(h)} ${duree < 0 ? "−" : "+"} ${Math.abs(duree)} h = ${lib(r)}.`,
      total,
      reste: r,
      quotient: q,
      trace: [h, r],
      arc: duree === 0 ? undefined : { de: h, vers: total },
    },
  ];
}

// --- Exemples ----------------------------------------------------------------------------------------------

export interface PresetHorloge {
  id: string;
  libelle: string;
  mode: ModeHorloge;
  n: number;
  depart: number;
  moves: number[];
  h1: number;
  h2: number;
  heure: number;
  duree: number;
}

const base: Omit<PresetHorloge, "id" | "libelle"> = { mode: "cumul", n: 12, depart: 0, moves: [], h1: 7, h2: 8, heure: 9, duree: 5 };

export const EXEMPLES_HORLOGE: readonly PresetHorloge[] = [
  { ...base, id: "douze", libelle: "9 h + 5 h", mode: "douze", n: 12, heure: 9, duree: 5 },
  { ...base, id: "sept", libelle: "+5 trois fois (mod 7)", mode: "cumul", n: 7, depart: 0, moves: [5, 5, 5] },
  { ...base, id: "recul", libelle: "Reculer : 3 − 5 (mod 8)", mode: "cumul", n: 8, depart: 3, moves: [-5] },
  { ...base, id: "deux", libelle: "7 + 8 (mod 10)", mode: "deux", n: 10, h1: 7, h2: 8 },
  { ...base, id: "tours", libelle: "Tours complets (mod 5)", mode: "cumul", n: 5, depart: 0, moves: [5, 7, -12] },
];

export function presetHorloge(id: string | undefined): PresetHorloge {
  return EXEMPLES_HORLOGE.find((e) => e.id === id) ?? EXEMPLES_HORLOGE[0];
}

// --- Défis -------------------------------------------------------------------------------------------------

export type GenreDefiHorloge = "avancer" | "reculer" | "tours" | "duree" | "congru" | "douze";

export interface DefiHorloge {
  genre: GenreDefiHorloge;
  type: "nombre" | "choix";
  enonce: string;
  choix?: string[];
  indice: string;
  attendu: string;
  explication: string;
}

const GENRES: readonly GenreDefiHorloge[] = ["avancer", "reculer", "tours", "duree", "congru", "douze"];

export function genererDefiHorloge(graine: number): DefiHorloge {
  const al = creerAlea(graine);
  const genre = GENRES[Math.abs(Math.floor(graine)) % GENRES.length];
  const n = al.entier(5, 13);
  switch (genre) {
    case "avancer": {
      const d = al.entier(0, n - 1);
      const k = al.entier(n + 2, 6 * n);
      const r = reste(d + k, n);
      return {
        genre,
        type: "nombre",
        enonce: `Sur une horloge à $${n}$ graduations (de 0 à ${n - 1}), l'aiguille est sur $${d}$ et avance de $${k}$ graduations. Sur quelle graduation s'arrête-t-elle ?`,
        indice: "Calcule la somme, puis retire des tours complets de n graduations : c'est le reste de la division par n.",
        attendu: String(r),
        explication: `${d} + ${k} = ${d + k} = ${n} × ${quotient(d + k, n)} + ${r}, donc l'aiguille s'arrête sur ${r} : ${d + k} ≡ ${r} (mod ${n}).`,
      };
    }
    case "reculer": {
      const d = al.entier(0, n - 1);
      const k = al.entier(d + 1, d + 2 * n);
      const r = reste(d - k, n);
      return {
        genre,
        type: "nombre",
        enonce: `Sur une horloge à $${n}$ graduations, l'aiguille est sur $${d}$ et recule de $${k}$ graduations. Sur quelle graduation s'arrête-t-elle ? (Réponse entre 0 et ${n - 1}.)`,
        indice: "Calcule d − k (négatif), puis ajoute des tours complets de n jusqu'à tomber entre 0 et n − 1.",
        attendu: String(r),
        explication: `${d} − ${k} = ${txt(d - k)} = ${n} × ${txt(quotient(d - k, n))} + ${r}, donc elle s'arrête sur ${r} : ${txt(d - k)} ≡ ${r} (mod ${n}).`,
      };
    }
    case "tours": {
      const k = al.entier(3 * n, 9 * n + n - 1);
      return {
        genre,
        type: "nombre",
        enonce: `L'aiguille part de 0 sur une horloge à $${n}$ graduations et avance de $${k}$ graduations. Combien de tours complets a-t-elle effectués ?`,
        indice: "Le nombre de tours complets est le quotient de la division euclidienne de k par n.",
        attendu: String(quotient(k, n)),
        explication: `${k} = ${n} × ${quotient(k, n)} + ${reste(k, n)} : quotient ${quotient(k, n)}, donc ${quotient(k, n)} tours complets et ${reste(k, n)} graduations en plus.`,
      };
    }
    case "duree": {
      const h1 = al.entier(0, n - 1);
      const h2 = al.entierSauf(0, n - 1, h1);
      const k = reste(h2 - h1, n);
      return {
        genre,
        type: "nombre",
        enonce: `Sur une horloge à $${n}$ graduations, quel plus petit nombre positif de graduations faut-il avancer pour aller de $${h1}$ à $${h2}$ ?`,
        indice: "Si h₂ est plus petit que h₁, il faut passer par 0 : cherche le reste de h₂ − h₁ modulo n.",
        attendu: String(k),
        explication: `${h2} − ${par(h1)} = ${txt(h2 - h1)} ≡ ${k} (mod ${n}) avec 0 ≤ ${k} < ${n} : il faut avancer de ${k}.`,
      };
    }
    case "congru": {
      const x = al.entier(-30, 60);
      const memeClasse = al.entier(0, 1) === 1;
      const y = memeClasse ? x + n * al.entierSauf(-4, 4, 0) : x + al.entierSauf(1, n - 1, 0) + n * al.entier(-3, 3);
      const oui = reste(x, n) === reste(y, n);
      return {
        genre,
        type: "choix",
        enonce: `Les nombres $${x}$ et $${y}$ tombent-ils sur la même graduation d'une horloge à $${n}$ graduations ? (Sont-ils congrus modulo $${n}$ ?)`,
        choix: ["oui", "non"],
        indice: "Calcule le reste de chacun dans la division par n, entre 0 et n − 1.",
        attendu: oui ? "oui" : "non",
        explication: `${x} ≡ ${reste(x, n)} et ${y} ≡ ${reste(y, n)} (mod ${n}) : ${oui ? "même graduation, donc congrus" : "graduations différentes, donc non congrus"}.`,
      };
    }
    case "douze": {
      const h = al.entier(1, 12);
      const d = al.entier(13, 60);
      const r = heure12(reste(h + d, 12));
      return {
        genre,
        type: "nombre",
        enonce: `Sur une horloge à 12 h, il est $${h}$ h. Quelle heure (de 1 à 12) sera-t-il dans $${d}$ heures ?`,
        indice: "Retire des tours complets de 12 heures à h + d ; si tu tombes sur 0, l'horloge indique 12.",
        attendu: String(r),
        explication: `${h} + ${d} = ${h + d} = 12 × ${quotient(h + d, 12)} + ${reste(h + d, 12)}, donc il sera ${r} h.`,
      };
    }
  }
}

export function verifierDefiHorloge(defi: DefiHorloge, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  if (defi.type === "choix") {
    if (reponse === "") return { ok: false, explication: "Choisis une réponse avant de vérifier.", saisieInvalide: true };
    return { ok: reponse === defi.attendu, explication: defi.explication };
  }
  const l = lireEntierHorloge(reponse, 99999);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  return { ok: String(l.valeur) === defi.attendu, explication: defi.explication };
}
