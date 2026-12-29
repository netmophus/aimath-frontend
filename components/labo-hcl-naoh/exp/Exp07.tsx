/** Expérience 7 : construire et vérifier l'électroneutralité. */
import type { ExperienceDef } from "@/lib/solutionsChimie/types";
import { DEFIS_7, ETAPES_7, EXEMPLES_7, GUIDEES_7 } from "./07/contenu";
import { Controles, DEFAUT_E, Scene, type E7 } from "./07/Scene";

const def: ExperienceDef<E7> = {
  num: 7,
  famille: "composition",
  titre: "Construire et vérifier l'électroneutralité",
  objectifs: [2, 4],
  resume: "Complète le bilan ionique d'une solution de $\\mathrm{HCl}$ ou de $\\mathrm{NaOH}$ et vérifie sur la balance que les charges positives et négatives s'équilibrent.",
  hypotheses: [
    "Solution à $25\\ ^\\circ\\mathrm{C}$, concentration entre $10^{-6}$ et $10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$ ; $\\varepsilon$ vient du bilan de référence, un modèle idéal (activités égales aux concentrations).",
    "$\\mathrm{HCl}$ réagit totalement avec l'eau dans ce domaine (admis, non démontré ici) ; $\\mathrm{NaOH}$ libère totalement ses ions.",
    "Chaque ion étudié porte une seule charge élémentaire : les concentrations s'additionnent sans coefficient.",
  ],
  avertissement: "Laboratoire virtuel : la balance est un schéma, son inclinaison est exagérée et les hauteurs ne sont pas à l'échelle des petites valeurs. Les couleurs sont des conventions graphiques ; chaque ion est aussi nommé par écrit.",
  defaut: DEFAUT_E,
  Scene,
  Controles,
  etapes: ETAPES_7,
  guidees: GUIDEES_7,
  defis: DEFIS_7,
  exemples: EXEMPLES_7,
};
export default def;
