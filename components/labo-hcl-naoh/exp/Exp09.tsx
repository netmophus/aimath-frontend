/** Expérience 9 : calculer et visualiser le pH d'une solution de NaOH. */
import type { ExperienceDef } from "@/lib/solutionsChimie/types";
import { DEFIS_9, ETAPES_9, EXEMPLES_9, GUIDEES_9 } from "./09/contenu";
import { Controles, DEFAUT_E9, Scene, type E9 } from "./09/Scene";

const def: ExperienceDef<E9> = {
  num: 9,
  famille: "ph",
  titre: "Calculer et visualiser le pH de NaOH",
  objectifs: [3, 5],
  resume: "Fais varier la concentration $C$ de $\\mathrm{NaOH}$ et vérifie que $\\mathrm{pH}\\approx14+\\log C$ à $25\\ ^\\circ\\mathrm{C}$.",
  hypotheses: [
    "Solution à $25\\ ^\\circ\\mathrm{C}$, où $\\mathrm{p}K_e=14$ ; à une autre température, $\\mathrm{p}K_e$ change et la relation aussi.",
    "$\\mathrm{NaOH}$ libère totalement ses ions dans l'eau dans le domaine du programme : $[\\mathrm{OH^-}]\\approx C$.",
    "Relation valable pour $10^{-6}\\leqslant C\\leqslant10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$ ; la courbe en tirets est le bilan de référence, un modèle idéal.",
  ],
  avertissement: "Laboratoire virtuel : les valeurs sont calculées par une simulation. Toute manipulation réelle d'hydroxyde de sodium (corrosif) est réservée à l'enseignant et au laboratoire encadré. Les barres sont à l'échelle logarithmique.",
  defaut: DEFAUT_E9,
  Scene,
  Controles,
  etapes: ETAPES_9,
  guidees: GUIDEES_9,
  defis: DEFIS_9,
  exemples: EXEMPLES_9,
};
export default def;
