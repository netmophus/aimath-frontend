/**
 * Registre du laboratoire « Résoudre dans ℂ » (leçon 25, Terminales C et D) : 16 expériences en 4 familles.
 * Fichier sans React : il sert au parseur du bloc Markdown, au sélecteur et aux tests.
 * Bloc Markdown : ```labo-resolution-complexes (le bloc ```labo-equations-complexes existant, à cinq onglets, est conservé tel quel).
 */

export type FamilleR16 = "A" | "B" | "C" | "D";

export const FAMILLES_R16: Array<{ id: FamilleR16; titre: string; court: string }> = [
  { id: "A", titre: "Racines carrées dans ℂ", court: "Racines carrées" },
  { id: "B", titre: "Équations du second degré", court: "Second degré" },
  { id: "C", titre: "Équations du troisième degré", court: "Troisième degré" },
  { id: "D", titre: "Géométrie et synthèse", court: "Synthèse" },
];

export const EXPERIENCES_R16 = [
  { id: "carre-complexe", numero: 1, famille: "A", titre: "Le carré d'un nombre complexe", court: "Le carré de z", objectif: "O1" },
  { id: "racines-opposees", numero: 2, famille: "A", titre: "Les deux racines carrées opposées", court: "Deux racines opposées", objectif: "O1" },
  { id: "racines-identification", numero: 3, famille: "A", titre: "Racines carrées par identification algébrique", court: "Identification x + iy", objectif: "O1" },
  { id: "racines-trigonometrique", numero: 4, famille: "A", titre: "Racines carrées par la forme trigonométrique", court: "Forme trigonométrique", objectif: "O1" },
  { id: "discriminant-reel", numero: 5, famille: "B", titre: "Le discriminant et les trois cas réels", court: "Discriminant réel", objectif: "O1" },
  { id: "discriminant-complexe", numero: 6, famille: "B", titre: "Le discriminant complexe", court: "Discriminant complexe", objectif: "O1" },
  { id: "construction-solutions", numero: 7, famille: "B", titre: "Construction progressive des solutions", court: "Origine de la formule", objectif: "O1" },
  { id: "racine-double", numero: 8, famille: "B", titre: "Racine double et séparation des racines", court: "Racine double", objectif: "O1" },
  { id: "somme-produit", numero: 9, famille: "B", titre: "Somme et produit des racines", court: "Somme et produit", objectif: "O1" },
  { id: "verification-factorisation", numero: 10, famille: "B", titre: "Vérification et factorisation", court: "Vérifier, factoriser", objectif: "O1" },
  { id: "racine-connue", numero: 11, famille: "C", titre: "Une racine connue", court: "Racine connue", objectif: "O2" },
  { id: "identification-quotient", numero: 12, famille: "C", titre: "Factorisation par identification des coefficients", court: "Identification", objectif: "O2" },
  { id: "division-polynomiale", numero: 13, famille: "C", titre: "Division polynomiale interactive", court: "Division par z − α", objectif: "O2" },
  { id: "resolution-troisieme", numero: 14, famille: "C", titre: "Résolution complète du troisième degré", court: "Résolution complète", objectif: "O2" },
  { id: "conjuguees-multiplicites", numero: 15, famille: "D", titre: "Racines conjuguées et multiplicités", court: "Conjuguées, multiplicités", objectif: "O1 et O2" },
  { id: "synthese", numero: 16, famille: "D", titre: "Laboratoire de synthèse", court: "Synthèse", objectif: "O1 et O2" },
] as const;

export type IdR16 = (typeof EXPERIENCES_R16)[number]["id"];
export const IDS_R16: readonly IdR16[] = EXPERIENCES_R16.map((e) => e.id);
export const estIdR16 = (v: string): v is IdR16 => (IDS_R16 as readonly string[]).includes(v);
export const experienceR16 = (id: string) => EXPERIENCES_R16.find((e) => e.id === id);

/** Quatre modes (l'identifiant « comprendre » est celui du composant partagé avec le laboratoire de la leçon 23). */
export const MODES_R16 = [
  { id: "comprendre", libelle: "Découvrir" },
  { id: "explorer", libelle: "Manipuler" },
  { id: "guidee", libelle: "Expérience guidée" },
  { id: "defis", libelle: "Défis" },
] as const;
export type ModeR16 = (typeof MODES_R16)[number]["id"];
export const estModeR16 = (v: string): v is ModeR16 => MODES_R16.some((m) => m.id === v);

/** Couleurs du laboratoire (jamais seules : chaque objet porte aussi un symbole et un libellé). */
export const COUL16 = {
  donnee: "#1f2ca2", // bleu : complexe ou données initiales
  r1: "#d14205", // orange : première racine
  r2: "#7c3aed", // violet : deuxième racine
  r3: "#0e7490", // turquoise : troisième racine
  ok: "#047857", // vert : résultat vérifié
  erreur: "#be123c", // rouge : erreur ou incompatibilité
  gris: "#64748b",
} as const;
