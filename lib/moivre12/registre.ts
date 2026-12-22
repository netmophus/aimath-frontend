/**
 * Registre du laboratoire « Applications de la forme trigonométrique » (leçon 23, Terminale C) : 12 expériences en 4 familles.
 * Fichier sans React : il sert au parseur du bloc Markdown, au pont « Simuler cette notion » et aux tests.
 */

export type FamilleLab = "A" | "B" | "C" | "D";

export const FAMILLES_LAB: Array<{ id: FamilleLab; titre: string; court: string }> = [
  { id: "A", titre: "Puissances et formule de Moivre", court: "Puissances" },
  { id: "B", titre: "Euler et trigonométrie", court: "Euler" },
  { id: "C", titre: "Linéarisation", court: "Linéarisation" },
  { id: "D", titre: "Racines complexes et géométrie", court: "Racines" },
];

export const EXPERIENCES_LAB = [
  { id: "moivre-formule", numero: 1, famille: "A", titre: "Explorer la formule de Moivre", court: "Formule de Moivre" },
  { id: "moivre-puissances", numero: 2, famille: "A", titre: "Visualiser les puissances successives", court: "Puissances successives" },
  { id: "moivre-negatives", numero: 3, famille: "A", titre: "Comprendre les puissances négatives", court: "Puissances négatives" },
  { id: "euler-formules", numero: 4, famille: "B", titre: "Explorer les formules d'Euler", court: "Formules d'Euler" },
  { id: "euler-angles-multiples", numero: 5, famille: "B", titre: "Construire les angles multiples", court: "Angles multiples" },
  { id: "euler-cos-sin-nx", numero: 6, famille: "B", titre: "Développer cos(nx) et sin(nx)", court: "cos(nx) et sin(nx)" },
  { id: "lin-puissances", numero: 7, famille: "C", titre: "Linéariser les puissances trigonométriques", court: "Linéariser sinᵖ ou cosᵖ" },
  { id: "lin-mixtes", numero: 8, famille: "C", titre: "Linéariser les expressions mixtes", court: "Expressions mixtes" },
  { id: "lin-courbes", numero: 9, famille: "C", titre: "Comparer une expression et sa forme linéarisée", court: "Vérification graphique" },
  { id: "racines-unite", numero: 10, famille: "D", titre: "Explorer les racines n-ièmes de l'unité", court: "Racines de l'unité" },
  { id: "racines-quelconque", numero: 11, famille: "D", titre: "Déterminer les racines d'un complexe quelconque", court: "Racines d'un complexe" },
  { id: "racines-equation", numero: 12, famille: "D", titre: "Résoudre zⁿ = a et construire les polygones", court: "Résoudre zⁿ = a" },
] as const;

export type IdLab = (typeof EXPERIENCES_LAB)[number]["id"];
export const IDS_LAB: readonly IdLab[] = EXPERIENCES_LAB.map((e) => e.id);
export const estIdLab = (v: string): v is IdLab => (IDS_LAB as readonly string[]).includes(v);
export const experienceLab = (id: string) => EXPERIENCES_LAB.find((e) => e.id === id);

export const MODES_LAB = [
  { id: "explorer", libelle: "Explorer" },
  { id: "comprendre", libelle: "Comprendre" },
  { id: "guidee", libelle: "Expérience guidée" },
  { id: "defis", libelle: "Défis" },
] as const;
export type ModeLab = (typeof MODES_LAB)[number]["id"];
