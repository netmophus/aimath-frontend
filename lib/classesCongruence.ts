/** Parsing du bloc ```classes (voir docs/syntaxe-classes.md) : classes de congruence modulo n sur une droite et un cercle. */
import { SimSyntaxeError, entierDirective, lireCles } from "./simArith";

export type VueClasses = "droite" | "cercle" | "les deux";

export interface ClassesData {
  modulo: number;
  min: number;
  max: number;
  vue: VueClasses;
}

export const CLASSES_MODULO_MAX = 36;
export const CLASSES_ETENDUE_MAX = 200;

export function parserBlocClasses(source: string): ClassesData {
  const cles = lireCles(source, ["modulo", "min", "max", "vue"]);
  const modulo = entierDirective(cles.modulo, "modulo", 5, 2, CLASSES_MODULO_MAX);
  const min = entierDirective(cles.min, "min", -12, -100_000, 100_000);
  const max = entierDirective(cles.max, "max", 12, -100_000, 100_000);
  if (min >= max) throw new SimSyntaxeError('"min:" doit être strictement inférieur à "max:".');
  if (max - min > CLASSES_ETENDUE_MAX) throw new SimSyntaxeError(`L'intervalle [min, max] ne doit pas dépasser ${CLASSES_ETENDUE_MAX} unités.`);
  const brut = (cles.vue ?? "les deux").toLowerCase();
  if (brut !== "droite" && brut !== "cercle" && brut !== "les deux") {
    throw new SimSyntaxeError(`"vue:" doit valoir droite, cercle ou les deux (reçu « ${cles.vue} »).`);
  }
  return { modulo, min, max, vue: brut };
}

/** Reste canonique dans {0, …, n−1} : −1 ≡ n−1, jamais de reste négatif. */
export function classeDe(k: number, n: number): number {
  return ((k % n) + n) % n;
}

/** Éléments de la classe de r dans [min, max], par ordre croissant. */
export function elementsDeClasse(r: number, n: number, min: number, max: number): number[] {
  const premier = min + classeDe(r - min, n);
  const liste: number[] = [];
  for (let k = premier; k <= max; k += n) liste.push(k);
  return liste;
}
