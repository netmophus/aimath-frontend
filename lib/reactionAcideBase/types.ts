/**
 * Contrat des 18 expériences du laboratoire « Réaction acide-base » (leçons 105 et 106). Il étend le contrat du
 * laboratoire « Couples acide-base » d'une seule chose : chaque manipulation porte sa solution, pour que les tests
 * prouvent qu'elle est réalisable et qu'elle n'est pas déjà faite au départ.
 */
import type { Defi, Niveau } from "@/lib/solutionsChimie/types";
import type { AtelierProps, Etape, ExperienceCab, Guidee, ModeCab, Qcm } from "@/lib/couplesAcideBase/types";

export type { AtelierProps, Defi, Etape, ModeCab, Niveau, Qcm };

export type GuideeRab<E> = Guidee<E> & {
  manipulee: (e: E) => boolean;
  /** Réglage qui réalise la manipulation (appliqué sur défaut + départ) : utilisé par les tests. */
  solution: Partial<E>;
};

export type DefiRab<E> = Omit<Defi<E>, "etat"> & {
  /**
   * saisie "etat" : `cible` juge la manipulation, `solution` la réalise.
   * saisie "nombre" ou "choix" : facultatif, sert seulement à afficher l'atelier comme support de lecture
   * (cible : () => false).
   */
  etat?: { cible: (e: E) => boolean; depart?: Partial<E>; solution?: Partial<E>; consigneCommande?: string };
};

export interface DefiRabGen<E> {
  id: string;
  niveau: Niveau;
  tirer: (rng: () => number) => DefiRab<E>;
}

export type ExperienceRab<E> = Omit<ExperienceCab<E>, "guidees" | "defis"> & { guidees: GuideeRab<E>[]; defis: DefiRabGen<E>[] };
export type FamilleRab = "reactions" | "manipulation" | "dosages" | "courbes" | "indicateurs" | "synthese";
