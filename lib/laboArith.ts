/**
 * Bloc ```labo-arith : laboratoire « Arithmétique » de la leçon n° 16 (voir docs/syntaxe-labo-arith.md).
 * Directives facultatives, même grammaire que ```similitudes :
 *
 *   onglet:  identifiant de l'expérience affichée à l'ouverture (défaut : droite)
 *   onglets: liste ordonnée d'identifiants, séparés par des virgules, qui restreint le menu
 *   exemple: identifiant d'un exemple prédéfini de l'expérience d'ouverture (les identifiants valides sont propres à
 *            chaque expérience : un identifiant inconnu d'une expérience est ignoré par elle, jamais une erreur)
 *
 * Toute valeur invalide lève une LaboArithSyntaxeError (message en français) que le pont Markdown affiche dans un
 * encadré : jamais d'exception de rendu. Module isomorphe (aucun accès à window/document).
 */

export class LaboArithSyntaxeError extends Error {}

export const GROUPES_ARITH = ["Nombres et multiples", "Division", "Numération", "Congruences", "Structures", "Notions fondamentales", "Théorèmes", "Équations et congruences", "Applications et approfondissements", "Découvrir les nombres premiers", "Factorisation et diviseurs", "Propriétés et raisonnements", "Corps et arithmétique modulaire", "Approfondissements"] as const;
export type GroupeArith = (typeof GROUPES_ARITH)[number];

export interface ExperienceArith {
  id: string;
  libelle: string;
  groupe: GroupeArith;
  /** Court symbole décoratif (texte) affiché dans une pastille du menu. */
  icone?: string;
}

/** Les douze expériences, dans l'ordre d'affichage du menu. */
export const EXPERIENCES = [
  { id: "droite", libelle: "Droite graduée", groupe: "Nombres et multiples", icone: "↔" },
  { id: "multiples", libelle: "Multiples et intersections", groupe: "Nombres et multiples", icone: "×" },
  { id: "diviseurs", libelle: "Couples de diviseurs", groupe: "Nombres et multiples", icone: "|" },
  { id: "sousgroupes", libelle: "Sous-groupes de ℤ", groupe: "Nombres et multiples", icone: "nℤ" },
  { id: "division", libelle: "Division euclidienne", groupe: "Division", icone: "÷" },
  { id: "binaire", libelle: "Interrupteurs binaires", groupe: "Numération", icone: "01" },
  { id: "addbin", libelle: "Addition binaire", groupe: "Numération", icone: "+" },
  { id: "horloge", libelle: "Horloge modulaire", groupe: "Congruences", icone: "◷" },
  { id: "congruences", libelle: "Congruences : a, b et n", groupe: "Congruences", icone: "≡" },
  { id: "classes", libelle: "Classes sur le cercle", groupe: "Congruences", icone: "◯" },
  { id: "cycles", libelle: "Cycles des puissances", groupe: "Congruences", icone: "↻" },
  { id: "tables", libelle: "Tables de ℤ/nℤ", groupe: "Structures", icone: "▦" },
  // Leçon n° 21 « PGCD et PPCM » : laboratoire central de la rubrique « Simuler pour comprendre » (4 catégories, 20 expériences)
  { id: "divcommuns", libelle: "Diviseurs communs", groupe: "Notions fondamentales", icone: "÷" },
  { id: "euclide", libelle: "Algorithme d'Euclide", groupe: "Notions fondamentales", icone: "▭" },
  { id: "facteurs", libelle: "PGCD/PPCM par facteurs", groupe: "Notions fondamentales", icone: "∧" },
  { id: "lots", libelle: "Partage en lots identiques", groupe: "Notions fondamentales", icone: "▦" },
  { id: "synchro", libelle: "Synchronisation et PPCM", groupe: "Notions fondamentales", icone: "∨" },
  { id: "coprimes", libelle: "Premiers entre eux", groupe: "Notions fondamentales", icone: "a⊥b" },
  { id: "bezout", libelle: "Coefficients de Bézout", groupe: "Théorèmes", icone: "u,v" },
  { id: "gauss", libelle: "Théorème de Gauss", groupe: "Théorèmes", icone: "G" },
  { id: "diophante", libelle: "Équation ax + by = c dans ℤ²", groupe: "Équations et congruences", icone: "ax+by" },
  { id: "optim", libelle: "Optimisation sous contraintes", groupe: "Équations et congruences", icone: "Opt" },
  { id: "inverses", libelle: "Inverses modulo n", groupe: "Équations et congruences", icone: "a⁻¹" },
  { id: "equationsmod", libelle: "Congruence ax ≡ b (mod n)", groupe: "Équations et congruences", icone: "ax≡b" },
  { id: "systemesmod", libelle: "Systèmes dans ℤ/pℤ", groupe: "Équations et congruences", icone: "{ }" },
  { id: "irrigation", libelle: "Irrigation intelligente", groupe: "Applications et approfondissements", icone: "Irr" },
  { id: "affine", libelle: "Chiffrement affine", groupe: "Applications et approfondissements", icone: "ax+b" },
  { id: "chinois", libelle: "Restes chinois", groupe: "Applications et approfondissements", icone: "CRT" },
  { id: "comparateur", libelle: "Comparateur d'algorithmes", groupe: "Applications et approfondissements", icone: "Algo" },
  // Leçon n° 22 « Nombres premiers dans ℤ » : laboratoire central de la rubrique « Simuler pour comprendre » (5 catégories, 15 expériences)
  { id: "nprect", libelle: "Rectangles et diviseurs", groupe: "Découvrir les nombres premiers", icone: "▭" },
  { id: "npcrible", libelle: "Crible d'Ératosthène", groupe: "Découvrir les nombres premiers", icone: "⊞" },
  { id: "npprimal", libelle: "Test de primalité", groupe: "Découvrir les nombres premiers", icone: "√" },
  { id: "nprepart", libelle: "Répartition (approfondissement)", groupe: "Découvrir les nombres premiers", icone: "π" },
  { id: "nparbres", libelle: "Arbres de factorisation", groupe: "Factorisation et diviseurs", icone: "🌳" },
  { id: "npdivs", libelle: "Divisions successives", groupe: "Factorisation et diviseurs", icone: "÷" },
  { id: "npdiviseurs", libelle: "Construire les diviseurs", groupe: "Factorisation et diviseurs", icone: "d(n)" },
  { id: "npparfaits", libelle: "Carrés, cubes, puissances", groupe: "Factorisation et diviseurs", icone: "n²" },
  { id: "npeuclide", libelle: "Lemme d'Euclide", groupe: "Propriétés et raisonnements", icone: "p|ab" },
  { id: "nppgcd", libelle: "PGCD et PPCM par les exposants", groupe: "Propriétés et raisonnements", icone: "∧∨" },
  { id: "npinfini", libelle: "Infinité des premiers (approfondissement)", groupe: "Propriétés et raisonnements", icone: "∞" },
  { id: "nptables", libelle: "Tables de ℤ/nℤ", groupe: "Corps et arithmétique modulaire", icone: "▦" },
  { id: "npcongr", libelle: "Inverses et équations ax ≡ b", groupe: "Corps et arithmétique modulaire", icone: "a⁻¹" },
  { id: "npfermat", libelle: "Petit théorème de Fermat (approfondissement)", groupe: "Approfondissements", icone: "aᵖ" },
  { id: "nprsa", libelle: "RSA pédagogique (approfondissement)", groupe: "Approfondissements", icone: "RSA" },
] as const satisfies readonly ExperienceArith[];

export type IdExperience = (typeof EXPERIENCES)[number]["id"];

export const IDS_EXPERIENCES: readonly IdExperience[] = EXPERIENCES.map((e) => e.id);

/** Expériences ajoutées pour la leçon n° 21 : menu par défaut d'un bloc qui s'ouvre sur l'une d'elles. */
export const IDS_LECON_21: readonly IdExperience[] = EXPERIENCES.filter((e) => ["Notions fondamentales", "Théorèmes", "Équations et congruences", "Applications et approfondissements"].includes(e.groupe)).map((e) => e.id);
/** Les quinze expériences de la leçon n° 22. */
export const IDS_LECON_22: readonly IdExperience[] = EXPERIENCES.filter((e) => ["Découvrir les nombres premiers", "Factorisation et diviseurs", "Propriétés et raisonnements", "Corps et arithmétique modulaire", "Approfondissements"].includes(e.groupe)).map((e) => e.id);
/** Les douze expériences de la leçon n° 16 (menu par défaut historique). */
export const IDS_LECON_16: readonly IdExperience[] = IDS_EXPERIENCES.filter((id) => !IDS_LECON_21.includes(id) && !IDS_LECON_22.includes(id));

export const EXPERIENCE_DEFAUT: IdExperience = "droite";

export interface LaboArithData {
  /** Expérience affichée à l'ouverture. */
  onglet: IdExperience;
  /** Expériences proposées dans le menu, dans l'ordre (toujours renseignée, jamais vide). */
  onglets: IdExperience[];
  /** Exemple prédéfini de l'expérience d'ouverture. Absent : état initial habituel. */
  exemple?: string;
}

export const estIdExperience = (v: string): v is IdExperience => (IDS_EXPERIENCES as readonly string[]).includes(v);

/** Expérience correspondant à un identifiant (undefined si inconnu). */
export function experienceDe(id: string): ExperienceArith | undefined {
  return EXPERIENCES.find((e) => e.id === id);
}

export function parserBlocLaboArith(source: string): LaboArithData {
  let ongletDemande: IdExperience | null = null;
  let onglets: IdExperience[] | null = null;
  let exemple: string | null = null;
  const vues = new Set<string>();
  const attendus = IDS_EXPERIENCES.join(", ");

  for (const ligneBrute of source.split("\n")) {
    const ligne = ligneBrute.trim();
    if (!ligne || ligne.startsWith("#")) continue;
    const i = ligne.indexOf(":");
    if (i === -1) throw new LaboArithSyntaxeError(`Ligne invalide (attendu « clé: valeur ») : « ${ligne} ».`);
    const cle = ligne.slice(0, i).trim().toLowerCase();
    const valeur = ligne.slice(i + 1).trim().toLowerCase();
    if (cle !== "onglet" && cle !== "onglets" && cle !== "exemple") {
      throw new LaboArithSyntaxeError(`Directive inconnue : « ${cle} » (attendu : onglet, onglets, exemple).`);
    }
    if (vues.has(cle)) throw new LaboArithSyntaxeError(`Directive répétée : « ${cle} » ne peut apparaître qu'une fois.`);
    vues.add(cle);

    if (cle === "onglet") {
      if (!estIdExperience(valeur)) throw new LaboArithSyntaxeError(`Expérience inconnue : « ${valeur} » (attendu : ${attendus}).`);
      ongletDemande = valeur;
    } else if (cle === "onglets") {
      const noms = valeur.split(",").map((s) => s.trim());
      if (noms.some((n) => n === "")) throw new LaboArithSyntaxeError("Liste d'expériences invalide : un nom est vide (attendu : onglets: droite, multiples, …).");
      const liste: IdExperience[] = [];
      for (const n of noms) {
        if (!estIdExperience(n)) throw new LaboArithSyntaxeError(`Expérience inconnue dans la liste : « ${n} » (attendu : ${attendus}).`);
        if (liste.includes(n)) throw new LaboArithSyntaxeError(`Expérience répétée dans la liste : « ${n} ».`);
        liste.push(n);
      }
      onglets = liste;
    } else {
      if (valeur === "") throw new LaboArithSyntaxeError("Exemple vide : indique un identifiant (voir docs/syntaxe-labo-arith.md).");
      if (!/^[a-z0-9][a-z0-9_-]*$/.test(valeur)) {
        throw new LaboArithSyntaxeError(`Identifiant d'exemple invalide : « ${valeur} » (lettres minuscules, chiffres, tirets).`);
      }
      exemple = valeur;
    }
  }

  const onglet: IdExperience = ongletDemande ?? (onglets ? onglets[0] : EXPERIENCE_DEFAUT);
  const liste: IdExperience[] = onglets ?? [...(IDS_LECON_22.includes(onglet) ? IDS_LECON_22 : IDS_LECON_21.includes(onglet) ? IDS_LECON_21 : IDS_LECON_16)];
  if (!liste.includes(onglet)) {
    throw new LaboArithSyntaxeError(`L'expérience d'ouverture « ${onglet} » ne figure pas dans la liste « onglets » (${liste.join(", ")}).`);
  }
  const resultat: LaboArithData = { onglet, onglets: liste };
  if (exemple !== null) resultat.exemple = exemple;
  return resultat;
}

/** Gabarit inséré par « + Insérer le labo Arithmétique » (éditeur d'administration, rubrique « Simuler pour comprendre »). */
export const SQUELETTE_LABO_ARITH = "\n\n```labo-arith\nonglet: droite\n```\n\n";

/** Le champ contient-il déjà un bloc ```labo-arith ? (évite l'insertion en double). */
export function contientLaboArith(valeur: string): boolean {
  return /^\s*```labo-arith\b/m.test(valeur);
}
