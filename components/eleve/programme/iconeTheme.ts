import {
  Atom, BarChart3, Calculator, Cog, Dna, Eye, FlaskConical, Flame, Globe, HeartPulse, Leaf, Lightbulb, Magnet, Orbit,
  Shapes, Sigma, TrendingUp, Waves, Zap, type LucideIcon,
} from "lucide-react";

/** Icône d'un thème d'après les mots de son titre (toutes matières) ; `defaut` = icône de la matière si rien ne correspond. */
const REGLES: ReadonlyArray<[RegExp, LucideIcon]> = [
  [/m[ée]canique|mouvement|cin[ée]matique|dynamique|oscillat|force/, Cog],
  [/gravit|astro|plan[èe]te|univers/, Orbit],
  [/[ée]lectri|courant|circuit|tension/, Zap],
  [/magn[ée]ti|[ée]lectromagn/, Magnet],
  [/optique|lumi[èe]re|lentille|miroir|vision/, Eye],
  [/onde|son |acoustique|vibration/, Waves],
  [/thermo|chaleur|temp[ée]rature|combustion/, Flame],
  [/atome|nucl[ée]|radioactiv|particule/, Atom],
  [/r[ée]action|acide|base|solution|dosage|organique|chimi|mol[ée]cule/, FlaskConical],
  [/g[ée]n[ée]tique|cellul|adn|h[ée]r[ée]dit|biolog/, Dna],
  [/corps|humain|sant[ée]|immun|nutrition|organe|reproduction/, HeartPulse],
  [/plante|photosynth|v[ée]g[ée]t|agricul|sol /, Leaf],
  [/terre|g[ée]ologi|roche|climat|environnement|[ée]cosyst/, Globe],
  [/[ée]nergie|puissance|travail/, Lightbulb],
  [/g[ée]om[ée]trie|vecteur|triangle|cercle|espace|rep[èe]re/, Shapes],
  [/fonction|d[ée]riv|limite|continuit|variation|primitive|int[ée]gral/, TrendingUp],
  [/alg[èe]bre|[ée]quation|polyn|suite|complexe|identit/, Sigma],
  [/statist|probabilit|d[ée]nombrement|combinat/, BarChart3],
  [/nombre|calcul|arithm[ée]tique|fraction|puissances?|racine/, Calculator],
];

export function iconePourTheme(titre: string, defaut: LucideIcon): LucideIcon {
  const t = ` ${titre.toLowerCase()} `;
  for (const [motif, icone] of REGLES) if (motif.test(t)) return icone;
  return defaut;
}
