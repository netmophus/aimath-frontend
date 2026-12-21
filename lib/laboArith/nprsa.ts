/**
 * Logique pure de l'expérience « RSA pédagogique » (APPROFONDISSEMENT, aucun React).
 * Limites : p et q premiers distincts < 100, n = pq ≤ 9409, message m de 0 à n−1. Produits < 10^8 : entiers exacts.
 * AVERTISSEMENT : petites clés et RSA sans remplissage (« textbook RSA ») = usage purement pédagogique.
 * Réutilise : premiers.ts (nombres premiers), bezout.ts (Euclide étendu détaillé), entiersC.ts (PGCD, inverse), npfermat.ts (puissances modulaires).
 */

import { premiersJusqua } from "@/lib/premiers";

import { creerAlea } from "./alea";
import { etapesRemontee, solutionBezout, type EtapeBezout } from "./bezout";
import { inverseMod, lireIntervalle, pgcd } from "./entiersC";
import { lireReponseEntier } from "./multiples";
import { puissanceMod, traceExponentiation, type TraceExponentiation } from "./npfermat";

export const PREMIERS_RSA: readonly number[] = premiersJusqua(97);
export const PRODUIT_MAX_RSA = 9409;

export interface VerdictPremiers {
  ok: boolean;
  erreur?: string;
}

/** p et q : premiers distincts < 100, avec au moins un exposant public possible (φ(n) > 2). */
export function verifierPremiers(p: number, q: number): VerdictPremiers {
  if (!PREMIERS_RSA.includes(p) || !PREMIERS_RSA.includes(q)) return { ok: false, erreur: "p et q doivent être des nombres premiers inférieurs à 100." };
  if (p === q) return { ok: false, erreur: "p et q doivent être distincts (si p = q, on perdrait la structure produit de deux premiers différents)." };
  if (p * q > PRODUIT_MAX_RSA) return { ok: false, erreur: `Le produit pq doit rester inférieur ou égal à ${PRODUIT_MAX_RSA}.` };
  if ((p - 1) * (q - 1) <= 2) return { ok: false, erreur: "Avec ces deux premiers, φ(n) = 2 : aucun exposant public e tel que 1 < e < φ(n) n'existe. Choisis d'autres premiers." };
  return { ok: true };
}

/** Exposants publics valides : 1 < e < φ avec PGCD(e, φ) = 1. */
export function exposantsValides(phi: number): number[] {
  const r: number[] = [];
  for (let e = 2; e < phi; e++) if (pgcd(e, phi) === 1) r.push(e);
  return r;
}

/** Message de refus motivé pour un exposant e invalide ; null si e est valide. */
export function motifRefusE(e: number, phi: number): string | null {
  if (!Number.isInteger(e)) return "e doit être un entier.";
  if (e <= 1) return `e doit être strictement supérieur à 1 (e = 1 ne chiffrerait rien : c = m).`;
  if (e >= phi) return `e doit être strictement inférieur à φ(n) = ${phi}.`;
  const g = pgcd(e, phi);
  if (g !== 1) return `PGCD(${e} ; ${phi}) = ${g} ≠ 1 : e n'est pas inversible modulo ${phi}, donc aucune clé privée d n'existe.`;
  return null;
}

export interface ClesRsa {
  p: number;
  q: number;
  n: number;
  phi: number;
  e: number;
  /** Inverse de e modulo φ, dans [1, φ−1]. */
  d: number;
  /** Coefficients de Bézout e·u + φ·v = 1. */
  u: number;
  v: number;
}

export function genererCles(p: number, q: number, e: number): ClesRsa | null {
  if (!verifierPremiers(p, q).ok) return null;
  const phi = (p - 1) * (q - 1);
  if (motifRefusE(e, phi) !== null) return null;
  const s = solutionBezout(e, phi);
  const d = inverseMod(e, phi) as number;
  return { p, q, n: p * q, phi, e, d, u: s.u, v: s.v };
}

/** Plus petit exposant valide ≥ 3 (sinon le plus petit valide). */
export function exposantParDefaut(phi: number): number {
  const l = exposantsValides(phi);
  return l.find((e) => e >= 3) ?? l[0];
}

export const detailBezout = (e: number, phi: number): EtapeBezout[] => etapesRemontee(e, phi);

export const chiffrer = (m: number, e: number, n: number): number => puissanceMod(m, e, n);
export const dechiffrer = (c: number, d: number, n: number): number => puissanceMod(c, d, n);

export const lireMessage = (texte: string, n: number) => lireIntervalle(texte, 0, n - 1, "le message m");
export const lireNombreRsa = (texte: string) => lireReponseEntier(texte);

export interface BilanRsa {
  c: number;
  retrouve: number;
  ok: boolean;
  /** PGCD(m, n) : > 1 si p ou q divise m. */
  pgcdMn: number;
  traceChiffrement: TraceExponentiation;
  traceDechiffrement: TraceExponentiation;
}

export function bilanMessage(m: number, cles: ClesRsa): BilanRsa {
  const c = chiffrer(m, cles.e, cles.n);
  const retrouve = dechiffrer(c, cles.d, cles.n);
  return {
    c,
    retrouve,
    ok: retrouve === m,
    pgcdMn: pgcd(m, cles.n),
    traceChiffrement: traceExponentiation(m, cles.e, cles.n),
    traceDechiffrement: traceExponentiation(c, cles.d, cles.n),
  };
}

export interface BilanTousMessages {
  total: number;
  reussis: number;
  echecs: number[];
  /** Messages m non premiers avec n (p | m ou q | m, y compris 0) et combien de ceux-là sont bien déchiffrés. */
  nonPremiersAvecN: number;
  reussisNonPremiers: number;
}

/** Teste TOUS les messages de 0 à n−1 (au plus 9409 exponentiations rapides). */
export function testerTousLesMessages(cles: ClesRsa): BilanTousMessages {
  const echecs: number[] = [];
  let nonPremiers = 0;
  let reussisNonPremiers = 0;
  for (let m = 0; m < cles.n; m++) {
    const ok = dechiffrer(chiffrer(m, cles.e, cles.n), cles.d, cles.n) === m;
    const np = pgcd(m, cles.n) !== 1;
    if (np) nonPremiers++;
    if (!ok) echecs.push(m);
    else if (np) reussisNonPremiers++;
  }
  return { total: cles.n, reussis: cles.n - echecs.length, echecs, nonPremiersAvecN: nonPremiers, reussisNonPremiers };
}

// --- Factorisation par divisions d'essai ------------------------------------------------------------------

export interface TestDivisionRsa {
  d: number;
  reste: number;
}

export interface FactorisationEssai {
  tests: TestDivisionRsa[];
  facteur: number;
  cofacteur: number;
}

/** Divise n par 2, 3, 4, … jusqu'au premier diviseur (au plus 97 tests pour n = pq avec p, q < 100). */
export function factoriserParDivisions(n: number): FactorisationEssai {
  const tests: TestDivisionRsa[] = [];
  for (let d = 2; d * d <= n; d++) {
    tests.push({ d, reste: n % d });
    if (n % d === 0) return { tests, facteur: d, cofacteur: n / d };
  }
  return { tests, facteur: n, cofacteur: 1 };
}

// --- Étapes ------------------------------------------------------------------------------------------------

export type RoleRsa = "premiers" | "factorisation" | "PGCD" | "Bézout" | "inverse" | "puissances";

export interface EtapeRsa {
  titre: string;
  tex: string;
  explication: string;
  roles: RoleRsa[];
}

export const ROLES_RSA: ReadonlyArray<{ role: RoleRsa; libelle: string }> = [
  { role: "premiers", libelle: "Nombres premiers : p et q servent à fabriquer n = pq" },
  { role: "factorisation", libelle: "Factorisation : retrouver p et q à partir de n donne la clé privée" },
  { role: "PGCD", libelle: "PGCD : e doit être premier avec φ(n)" },
  { role: "Bézout", libelle: "Bézout (Euclide étendu) : écrit 1 = e·u + φ(n)·v" },
  { role: "inverse", libelle: "Inverse modulaire : d est l'inverse de e modulo φ(n)" },
  { role: "puissances", libelle: "Puissances modulaires : c = m^e mod n puis m' = c^d mod n" },
];

export function etapesRsa(cles: ClesRsa, m: number): EtapeRsa[] {
  const { p, q, n, phi, e, d, u, v } = cles;
  const B = bilanMessage(m, cles);
  const fz = factoriserParDivisions(n);
  const sg = (x: number) => (x < 0 ? `(${x})` : String(x));
  return [
    {
      titre: "1. Le module n",
      tex: `n=p\\times q=${p}\\times ${q}=${n}`,
      explication: `On choisit deux nombres premiers distincts p = ${p} et q = ${q} et on calcule leur produit n = ${n}. C'est ce nombre n qui sera publié.`,
      roles: ["premiers"],
    },
    {
      titre: "2. L'indicatrice φ(n)",
      tex: `\\varphi(n)=(p-1)(q-1)=${p - 1}\\times ${q - 1}=${phi}`,
      explication: `Pour n = pq avec p et q premiers distincts, φ(n) = (p − 1)(q − 1) = ${phi} (formule admise ici : elle compte les entiers de 1 à n premiers avec n). Calculer φ(n) sans connaître p et q est aussi difficile que factoriser n.`,
      roles: ["premiers", "factorisation"],
    },
    {
      titre: "3. L'exposant public e",
      tex: `1<${e}<${phi},\\quad \\mathrm{PGCD}(${e},${phi})=${pgcd(e, phi)}=1`,
      explication: `On choisit e entre 1 et φ(n) = ${phi} avec PGCD(e ; φ(n)) = 1. Cette condition rend e inversible modulo ${phi} : sans elle, il n'y aurait pas de clé privée.`,
      roles: ["PGCD"],
    },
    {
      titre: "4. L'exposant privé d (Bézout)",
      tex: `${e}\\times ${sg(u)}+${phi}\\times ${sg(v)}=1\\ \\Rightarrow\\ d\\equiv ${u}\\equiv ${d}\\pmod{${phi}}`,
      explication: `L'algorithme d'Euclide étendu donne ${e}×${sg(u)} + ${phi}×${sg(v)} = 1. Modulo ${phi}, on lit e×${u} ≡ 1 : d = ${d} est l'inverse de e modulo ${phi} (vérification : ${e}×${d} = ${e * d} = ${phi}×${Math.floor((e * d) / phi)} + 1).`,
      roles: ["Bézout", "inverse", "PGCD"],
    },
    {
      titre: "5. Les clés",
      tex: `\\text{clé publique}:(n,e)=(${n},${e})\\qquad \\text{clé privée}:(n,d)=(${n},${d})`,
      explication: `La clé publique (${n} ; ${e}) peut être donnée à tout le monde. La clé privée (${n} ; ${d}) reste secrète. Pour la retrouver à partir de n, il faudrait factoriser n : ici ${fz.tests.length} division${fz.tests.length > 1 ? "s" : ""} d'essai suffisent (${n} = ${fz.facteur} × ${fz.cofacteur}), avec des nombres de plusieurs centaines de chiffres c'est infaisable en pratique.`,
      roles: ["factorisation", "premiers"],
    },
    {
      titre: "6. Chiffrement",
      tex: `c\\equiv m^{e}=${m}^{${e}}\\equiv ${B.c}\\pmod{${n}}`,
      explication: `Le message numérique m = ${m} (0 ≤ m ≤ n − 1) est chiffré : c = m^e mod n = ${B.c}. Exponentiation rapide : ${e} = (${B.traceChiffrement.binaire})₂, carrés successifs de m modulo ${n}.`,
      roles: ["puissances"],
    },
    {
      titre: "7. Déchiffrement",
      tex: `m'\\equiv c^{d}=${B.c}^{${d}}\\equiv ${B.retrouve}\\pmod{${n}}`,
      explication: `Avec la clé privée : m' = c^d mod n = ${B.retrouve}. Exponentiation rapide : ${d} = (${B.traceDechiffrement.binaire})₂.`,
      roles: ["puissances", "inverse"],
    },
    {
      titre: "8. Comparaison",
      tex: `m=${m}\\quad m'=${B.retrouve}\\quad ${B.ok ? "m'=m" : "m'\\neq m"}`,
      explication: B.ok
        ? `On retrouve m : le déchiffrement a fonctionné.${B.pgcdMn !== 1 ? ` Ici m n'est pas premier avec n (PGCD(m ; n) = ${B.pgcdMn}) et cela marche quand même : ce cas est vérifié par le calcul pour tous les messages (bouton de test), sans être démontré ici.` : ""}`
        : `On ne retrouve pas m : ce cas ne devrait pas se produire avec ces clés. Vérifie e, d et m.`,
      roles: ["puissances", "inverse"],
    },
  ];
}

// --- Exemples ---------------------------------------------------------------------------------------------

export interface PresetRsa {
  id: string;
  libelle: string;
  p: number;
  q: number;
  e: number;
  m: number;
}

export const EXEMPLES_RSA: readonly PresetRsa[] = [
  { id: "r5-11", libelle: "p=5, q=11, e=3, m=8", p: 5, q: 11, e: 3, m: 8 },
  { id: "r3-11", libelle: "p=3, q=11, e=3, m=4", p: 3, q: 11, e: 3, m: 4 },
  { id: "r61-53", libelle: "p=61, q=53, e=17, m=65", p: 61, q: 53, e: 17, m: 65 },
  { id: "r5-11-m10", libelle: "p=5, q=11, m=10 (5 divise m)", p: 5, q: 11, e: 3, m: 10 },
  { id: "r5-11-m0", libelle: "p=5, q=11, m=0", p: 5, q: 11, e: 3, m: 0 },
];

export function presetRsa(id: string | undefined): PresetRsa {
  return EXEMPLES_RSA.find((x) => x.id === id) ?? EXEMPLES_RSA[0];
}

// --- Défis -------------------------------------------------------------------------------------------------

export type GenreRsa = "phi" | "evalide" | "inverse" | "chiffrer" | "dechiffrer";
const GENRES: readonly GenreRsa[] = ["phi", "evalide", "inverse", "chiffrer", "dechiffrer"];
export const NB_TYPES_RSA = GENRES.length;

export interface DefiRsa {
  genre: GenreRsa;
  type: "nombre" | "choix";
  enonce: string;
  choix?: string[];
  indice: string;
  p: number;
  q: number;
  e: number;
  m: number;
  attendu: string;
  explication: string;
}

const MAX_PREMIER_THEORIE = [11, 23, 53, 97];
const MAX_PREMIER_CALCUL = [7, 11, 13, 17];

function paireDePremiers(al: ReturnType<typeof creerAlea>, max: number): [number, number] {
  const liste = PREMIERS_RSA.filter((x) => x <= max && x >= 3);
  for (let i = 0; i < 200; i++) {
    const p = al.parmi(liste);
    const q = al.parmi(liste);
    if (p !== q && verifierPremiers(p, q).ok) return [p, q];
  }
  return [5, 11];
}

export function genererDefiRsa(graine: number): DefiRsa {
  const g = Math.max(1, Math.floor(graine));
  const genre = GENRES[(g - 1) % GENRES.length];
  const niveau = Math.min(3, Math.floor((g - 1) / GENRES.length));
  const al = creerAlea(g);
  const theorie = genre === "phi" || genre === "evalide" || genre === "inverse";
  const [p, q] = paireDePremiers(al, theorie ? MAX_PREMIER_THEORIE[niveau] : MAX_PREMIER_CALCUL[niveau]);
  const n = p * q;
  const phi = (p - 1) * (q - 1);
  const valides = exposantsValides(phi);
  const petits = valides.filter((x) => x <= 11);
  switch (genre) {
    case "phi":
      return {
        genre, type: "nombre", p, q, e: 0, m: 0, attendu: String(phi),
        enonce: `On choisit $p=${p}$ et $q=${q}$. Quelle est la valeur de $\\varphi(n)$ pour $n=pq$ ?`,
        indice: `φ(n) = (p − 1)(q − 1).`,
        explication: `n = ${p}×${q} = ${n} et φ(n) = (${p} − 1)(${q} − 1) = ${p - 1}×${q - 1} = ${phi}.`,
      };
    case "evalide": {
      const e = al.entier(2, Math.min(phi - 1, 30));
      const motif = motifRefusE(e, phi);
      return {
        genre, type: "choix", p, q, e, m: 0, choix: ["Oui", "Non"], attendu: motif === null ? "Oui" : "Non",
        enonce: `Avec $p=${p}$ et $q=${q}$ (donc $\\varphi(n)=${phi}$), l'entier $e=${e}$ peut-il servir d'exposant public ?`,
        indice: `Il faut 1 < e < φ(n) et PGCD(e ; φ(n)) = 1.`,
        explication: motif === null ? `PGCD(${e} ; ${phi}) = 1 et 1 < ${e} < ${phi} : e est valide.` : `e est refusé : ${motif}`,
      };
    }
    case "inverse": {
      const e = al.parmi(valides.filter((x) => x <= Math.max(7, Math.min(phi - 1, 40))));
      const dd = inverseMod(e, phi) as number;
      const s = solutionBezout(e, phi);
      return {
        genre, type: "nombre", p, q, e, m: 0, attendu: String(dd),
        enonce: `Avec $\\varphi(n)=${phi}$ et $e=${e}$, trouve l'exposant privé $d$ compris entre $1$ et $${phi - 1}$ tel que $${e}d\\equiv 1\\pmod{${phi}}$.`,
        indice: `Écris une relation de Bézout ${e}u + ${phi}v = 1 (Euclide étendu), puis ramène u modulo ${phi}.`,
        explication: `Bézout : ${e}×${s.u} + ${phi}×${s.v} = 1, donc d ≡ ${s.u} ≡ ${dd} (mod ${phi}). Vérification : ${e}×${dd} = ${e * dd} = ${phi}×${Math.floor((e * dd) / phi)} + 1.`,
      };
    }
    case "chiffrer": {
      const e = al.parmi(petits.length ? petits : valides);
      const m = al.entier(2, Math.min(n - 1, 8 + niveau * 12));
      const c = chiffrer(m, e, n);
      return {
        genre, type: "nombre", p, q, e, m, attendu: String(c),
        enonce: `Clé publique $(n,e)=(${n},${e})$. Chiffre le message $m=${m}$ : calcule $c=m^{${e}} \\bmod ${n}$.`,
        indice: `Calcule ${m}^${e} (ou des carrés successifs modulo ${n}) puis garde le reste dans la division par ${n}.`,
        explication: `${m}^${e} = ${BigInt(m) ** BigInt(e)} = ${n}×${(BigInt(m) ** BigInt(e)) / BigInt(n)} + ${c}. Donc c = ${c}.`,
      };
    }
    case "dechiffrer": {
      const e = al.parmi(petits.length ? petits : valides);
      const dd = inverseMod(e, phi) as number;
      const m = al.entier(2, n - 1);
      const c = chiffrer(m, e, n);
      return {
        genre, type: "nombre", p, q, e, m, attendu: String(m),
        enonce: `Clé privée $(n,d)=(${n},${dd})$ ; le message chiffré est $c=${c}$. Calcule $m'=c^{${dd}} \\bmod ${n}$ (utilise des carrés successifs modulo ${n}).`,
        indice: `Écris ${dd} en base 2 et multiplie les carrés successifs de ${c} modulo ${n}.`,
        explication: `${dd} = (${dd.toString(2)})₂ ; les carrés successifs de ${c} modulo ${n} donnent m' = ${dechiffrer(c, dd, n)}. C'est bien le message d'origine, puisque ${m}^${e} ≡ ${c}.`,
      };
    }
  }
}

export function verifierDefiRsa(defi: DefiRsa, reponse: string): { ok: boolean; explication: string; saisieInvalide?: boolean } {
  if (defi.type === "choix") {
    if (reponse === "") return { ok: false, explication: "Choisis une réponse avant de vérifier.", saisieInvalide: true };
    return { ok: reponse === defi.attendu, explication: defi.explication };
  }
  const l = lireNombreRsa(reponse);
  if (!l.ok) return { ok: false, explication: l.erreur, saisieInvalide: true };
  return { ok: String(l.valeur) === defi.attendu, explication: defi.explication };
}
