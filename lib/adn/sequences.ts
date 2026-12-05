/**
 * Séquences d'ADN fictives (modèle scolaire) : complémentarité, orientation, comptages.
 * Source de vérité commune des activités « construire la double hélice » et « calculer l'ADN ».
 * Aucune dépendance React, aucun accès réseau.
 */
export type Base = "A" | "T" | "G" | "C";
export const BASES: readonly Base[] = ["A", "T", "G", "C"];
export const COMPLEMENT: Readonly<Record<Base, Base>> = { A: "T", T: "A", G: "C", C: "G" };

/** Couleurs pédagogiques (conventions du chapitre ; toujours associées à la lettre de la base). */
export const COULEURS_BASES = { A: "#1D4ED8", T: "#EA580C", G: "#15803D", C: "#7C3AED", U: "#0891B2" } as const;
export const COULEUR_SUCRE = "#94A3B8";
export const COULEUR_PHOSPHATE = "#FACC15";

export const LIAISONS_H: Readonly<Record<Base, number>> = { A: 2, T: 2, G: 3, C: 3 };
export const FRAGMENT_PAR_DEFAUT = "AGTCGATC";
export const FRAGMENT_DIX = "ATGCGTACAT";
export const TAILLES_FRAGMENT = [6, 8, 10, 12, 20] as const;
export type TailleFragment = (typeof TAILLES_FRAGMENT)[number];

export function estBase(x: string): x is Base {
  return x === "A" || x === "T" || x === "G" || x === "C";
}

export function estSequenceValide(s: string): boolean {
  return s.length > 0 && [...s].every(estBase);
}

function verifier(s: string): void {
  if (!estSequenceValide(s)) throw new RangeError(`Séquence invalide : « ${s} » (attendu : lettres A, T, G, C).`);
}

/** Brin complémentaire aligné position par position (lu de 3′ à 5′ sous un brin lu de 5′ à 3′). */
export function complementaireAligne(s: string): string {
  verifier(s);
  return [...s].map((b) => COMPLEMENT[b as Base]).join("");
}

export function inverser(s: string): string {
  return [...s].reverse().join("");
}

/** Brin complémentaire réécrit dans le sens conventionnel 5′ → 3′. */
export function complementaireSensConventionnel(s: string): string {
  return inverser(complementaireAligne(s));
}

export function comptageBases(s: string): Record<Base, number> {
  verifier(s);
  const r: Record<Base, number> = { A: 0, T: 0, G: 0, C: 0 };
  for (const b of s) r[b as Base] += 1;
  return r;
}

export interface ResumeFragment {
  paires: number;
  pairesAT: number;
  pairesGC: number;
  nucleotides: number;
  liaisonsH: number;
}

/** Caractéristiques du fragment à deux brins entièrement appariés dont un brin est `s`. */
export function resumeFragment(s: string): ResumeFragment {
  const c = comptageBases(s);
  const pairesAT = c.A + c.T;
  const pairesGC = c.G + c.C;
  return { paires: s.length, pairesAT, pairesGC, nucleotides: 2 * s.length, liaisonsH: 2 * pairesAT + 3 * pairesGC };
}

export type Saisie = ReadonlyArray<Base | null>;

export interface BilanBrin {
  /** Pour chaque position : « vide », « juste » ou « erreur ». */
  etats: Array<"vide" | "juste" | "erreur">;
  erreurs: number;
  vides: number;
  reussi: boolean;
}

/** Contrôle d'un brin saisi : chaque position doit être complémentaire de celle du premier brin. */
export function verifierBrin(premier: string, saisie: Saisie): BilanBrin {
  verifier(premier);
  const etats = [...premier].map((b, i): "vide" | "juste" | "erreur" => {
    const s = saisie[i] ?? null;
    if (s === null) return "vide";
    return s === COMPLEMENT[b as Base] ? "juste" : "erreur";
  });
  const erreurs = etats.filter((e) => e === "erreur").length;
  const vides = etats.filter((e) => e === "vide").length;
  return { etats, erreurs, vides, reussi: erreurs === 0 && vides === 0 && saisie.length === premier.length };
}

/** Première position à corriger ou à compléter (indice : une seule position à la fois), ou null si tout est juste. */
export function positionIndice(premier: string, saisie: Saisie): number | null {
  const { etats } = verifierBrin(premier, saisie);
  const i = etats.findIndex((e) => e !== "juste");
  return i === -1 ? null : i;
}

/** Fragment fictif généré localement ; `alea` renvoie un nombre dans [0 ; 1[. Contient toujours au moins une paire A-T et une paire G-C si n ≥ 2. */
export function genererFragment(n: number, alea: () => number): string {
  if (!Number.isInteger(n) || n < 2 || n > 20) throw new RangeError(`Taille invalide : ${n}`);
  const lettres = Array.from({ length: n }, () => BASES[Math.min(3, Math.floor(alea() * 4))]);
  const aAT = lettres.some((b) => b === "A" || b === "T");
  const aGC = lettres.some((b) => b === "G" || b === "C");
  if (!aAT) lettres[0] = "A";
  if (!aGC) lettres[n - 1] = "G";
  return lettres.join("");
}
