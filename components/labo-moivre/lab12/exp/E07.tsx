"use client";

import { Curseur, Stepper } from "@/components/labo-moivre/ui";
import { enRadians } from "@/lib/complexes";
import { linearise } from "@/lib/moivreEulerSymbolique";
import { texLineaire } from "@/lib/moivreEulerAffichage";
import { chaineRat, coefficient, etapesLin, texRat } from "@/lib/moivre12/lin";
import { ChoixBoutons, DeveloppementLin, GrapheLin, LectureCurseur, LegendeTex, courbesPour } from "@/lib/moivre12/linGraphique";
import { choisir, generateur } from "@/lib/moivre12/outils";
import { verifChoix, verifEntier, verifReel } from "@/lib/moivre12/reponses";
import { ratVal } from "@/lib/moivreEulerSymbolique";
import Cadre from "../Cadre";
import type { PropsExperience } from "../Lab12";
import type { DefiGen, ExperienceSpec, PropsVue } from "../types";

type Fonction = "sin" | "cos";
interface P {
  fonction: Fonction;
  degre: number;
  xDeg: number;
  mode: "courbes" | "composantes";
  k: number | null;
}
const DEF: P = { fonction: "cos", degre: 4, xDeg: 45, mode: "composantes", k: null };
/** sin^s cos^c : s = exposant du sinus, c = exposant du cosinus. */
const sc = (p: P): [number, number] => (p.fonction === "sin" ? [p.degre, 0] : [0, p.degre]);
const nomFonction = (f: Fonction, d: number) => `${f === "sin" ? "sin" : "cos"}${["⁰", "¹", "²", "³", "⁴", "⁵"][d]}x`;

function Vue({ p, setP, etape }: PropsVue<P>) {
  const [s, c] = sc(p);
  const courbes = courbesPour(s, c, p.mode, etape);
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <GrapheLin courbes={courbes} xmin={0} xmax={2 * Math.PI} x={enRadians(p.xDeg)} onX={etape === null ? (x) => setP({ ...p, xDeg: Math.round((x * 180) / Math.PI) }) : undefined} etiquette={`Courbes liées à ${nomFonction(p.fonction, p.degre)}`} />
      <LegendeTex courbes={courbes} />
    </div>
  );
}

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  const l = linearise(...sc(p));
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <ChoixBoutons<Fonction> etiquette="Fonction" valeur={p.fonction} options={[{ id: "sin", libelle: "sinus" }, { id: "cos", libelle: "cosinus" }]} onChange={(fonction) => setP({ ...p, fonction, k: null })} />
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-fh-ardoise/80">Degré</span>
          <Stepper etiquette="Degré de la puissance" valeur={p.degre} min={2} max={5} onChange={(degre) => setP({ ...p, degre, k: null })} />
        </div>
        <Curseur etiquette="Valeur de x" valeur={p.xDeg} min={0} max={360} pas={1} decimales={0} unite="degrés" onChange={(xDeg) => setP({ ...p, xDeg })} />
      </div>
      <ChoixBoutons<"courbes" | "composantes"> etiquette="Représentation" valeur={p.mode} options={[{ id: "courbes", libelle: "Initiale et linéarisée" }, { id: "composantes", libelle: "Composantes et somme" }]} onChange={(mode) => setP({ ...p, mode })} />
      <div className="flex flex-col gap-1">
        <span className="text-xs font-semibold text-fh-ardoise/80">Fréquence à surligner dans le regroupement (0 = aucune)</span>
        <Stepper etiquette="Fréquence surlignée" valeur={p.k ?? 0} min={0} max={l.degreMax} onChange={(k) => setP({ ...p, k: k === 0 ? null : k })} />
      </div>
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  const [s, c] = sc(p);
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <LectureCurseur s={s} c={c} x={enRadians(p.xDeg)} />
      <DeveloppementLin s={s} c={c} surligne={p.k} />
    </div>
  );
}

const ex = (fonction: Fonction, degre: number, libelle: string) => ({ libelle, p: { fonction, degre, xDeg: 45, mode: "composantes" as const, k: null } });

/** Coefficient de la fréquence k (cos ou sin selon la fonction) dans f^d. */
function coef(fonction: Fonction, d: number, k: number) {
  const l = fonction === "sin" ? linearise(d, 0) : linearise(0, d);
  return coefficient(l, fonction === "sin" && d % 2 === 1 && k > 0 ? "sin" : "cos", k);
}

const SPEC: ExperienceSpec<P> = {
  id: "lin-puissances",
  objectif: "Transforme $\\sin^p x$ ou $\\cos^p x$ en une somme de $\\cos kx$ et $\\sin kx$ : tu vois chaque composante, puis leur somme.",
  defaut: DEF,
  exemples: [ex("cos", 4, "cos⁴x"), ex("sin", 3, "sin³x"), ex("cos", 5, "cos⁵x")],
  Vue,
  Controles,
  Lecture,
  etapes: (p) => etapesLin(...sc(p)),
  guidees: [
    {
      titre: "cos⁴x : constante et harmoniques",
      objectif: "Voir que $\\cos^4x$ se décompose en une constante, un $\\cos2x$ et un $\\cos4x$.",
      consigne: "Réglage de départ : $\\cos^4x$, représentation « composantes et somme ».",
      preset: { fonction: "cos", degre: 4, xDeg: 45, mode: "composantes", k: null },
      manipulation: "Regarde les trois courbes fines (constante, $\\cos 2x$, $\\cos 4x$) puis leur somme orange qui coïncide avec $\\cos^4x$. Déplace le curseur de lecture.",
      observation: "Autour de quelle valeur la courbe de $\\cos^4x$ oscille-t-elle ? À quelle composante cela correspond-il ?",
      question: { enonce: "Quel est le terme constant de la linéarisation de $\\cos^4x$ ?", saisie: { type: "texte", placeholder: "ex. 3/8" }, verifier: verifReel(ratVal(coef("cos", 4, 0)), "C'est la valeur moyenne de $\\cos^4x$ sur une période.", ""), solution: chaineRat(coef("cos", 4, 0)), fausse: "1/2" },
      explication: `La linéarisation est $\\cos^4x=\\dfrac{3+4\\cos 2x+\\cos 4x}{8}$ : la constante $\\dfrac38$ est la valeur moyenne, autour de laquelle oscillent les harmoniques.`,
      propriete: "\\cos^4x=\\dfrac{3+4\\cos 2x+\\cos 4x}{8}",
    },
    {
      titre: "sin³x : pas de cosinus",
      objectif: "Comprendre pourquoi la linéarisation d'une puissance impaire du sinus ne contient que des sinus.",
      consigne: "Réglage de départ : $\\sin^3x$.",
      preset: { fonction: "sin", degre: 3, xDeg: 45, mode: "composantes", k: null },
      manipulation: "Observe les composantes et compare la courbe de $\\sin^3x$ avec celle de $\\sin x$. Dans le développement, surligne la fréquence 1 puis la fréquence 3.",
      observation: "La courbe est-elle symétrique par rapport à l'origine ? Quelles fonctions apparaissent dans les composantes ?",
      question: {
        enonce: "Quelles fonctions apparaissent dans la linéarisation de $\\sin^3x$ ?",
        saisie: { type: "choix", options: [{ id: "sin", libelle: "Des sinus seulement" }, { id: "cos", libelle: "Des cosinus seulement" }, { id: "les2", libelle: "Des sinus et des cosinus" }] },
        verifier: verifChoix("sin", { sin: "$\\sin^3x$ est une fonction impaire : seuls les sinus sont impairs.", cos: "Un cosinus est pair, or $\\sin^3x$ est impaire.", les2: "Une somme impaire ne peut contenir aucun terme pair (cosinus ou constante)." }),
        solution: "sin",
        fausse: "cos",
      },
      explication: "$\\sin^3x$ change de signe quand $x$ devient $-x$ : sa linéarisation est impaire, donc formée uniquement de sinus ($\\sin x$ et $\\sin 3x$).",
      propriete: "\\sin^3x=\\dfrac{3\\sin x-\\sin 3x}{4}",
    },
    {
      titre: "cos⁵x : fréquences impaires",
      objectif: "Constater que $\\cos^5x$ ne contient que des fréquences impaires.",
      consigne: "Réglage de départ : $\\cos^5x$.",
      preset: { fonction: "cos", degre: 5, xDeg: 45, mode: "composantes", k: null },
      manipulation: "Regarde le tableau des coefficients : quelles lignes sont non nulles ?",
      observation: "Quelles fréquences voit-on, lesquelles manquent ? Quelle est la parité de celles qui apparaissent ?",
      question: { enonce: "Quelle est la plus grande fréquence qui apparaît dans la linéarisation de $\\cos^5x$ ?", saisie: { type: "texte", placeholder: "un entier" }, verifier: verifEntier(5, "Elle est égale au degré."), solution: "5", fausse: "4" },
      explication: "La fréquence maximale est égale au degré : $\\cos 5x$ apparaît avec le coefficient $\\dfrac1{16}$. Les fréquences présentes ($1$, $3$, $5$) ont la parité de $5$.",
      propriete: "\\cos^5x=\\dfrac{10\\cos x+5\\cos 3x+\\cos 5x}{16}",
    },
  ],
  defis: ((): DefiGen[] => {
    const fait = (niveau: 1 | 2 | 3 | 4 | 5, choixDegre: number[], choixK: (d: number, f: Fonction) => number[], graineMul: number): DefiGen => (g) => {
      const rng = generateur(g * graineMul + niveau);
      const f = choisir(rng, ["sin", "cos"] as const);
      const d = choisir(rng, choixDegre);
      const k = choisir(rng, choixK(d, f));
      const type = f === "sin" && d % 2 === 1 && k > 0 ? "sin" : "cos";
      const l = f === "sin" ? linearise(d, 0) : linearise(0, d);
      const r = coefficient(l, type, k);
      const cible = k === 0 ? "le terme constant" : `le coefficient de $\\${type}\\,${k}x$`;
      const val = ratVal(r);
      return {
        niveau,
        enonce: `On linéarise $\\${f}^{${d}}x$. Quel est ${cible} ? (fraction ou décimal)`,
        saisie: { type: "texte", placeholder: "ex. -1/8" },
        verifier: verifReel(val, "Écris $\\" + f + "^{" + d + "}x$ avec les formules d'Euler, développe, puis regroupe les exponentielles opposées.", ""),
        indices: [`La fréquence maximale est ${d} et les fréquences présentes ont la parité de ${d}.`, `Le dénominateur est une puissance de 2 (ici un diviseur de $2^{${d}}$).`],
        correction: `On écrit $\\${f}^{${d}}x$ avec les formules d'Euler, on développe et on regroupe : $\\${f}^{${d}}x=${texLineaire(l)}$. ${cible[0].toUpperCase()}${cible.slice(1)} vaut donc $${texRat(r)}$.`,
        solution: chaineRat(r),
        fausse: String(Number(val) + 1),
      };
    };
    return [
      fait(1, [2], (_d, f) => (f === "sin" ? [0, 2] : [0, 2]), 11),
      fait(2, [3], () => [1, 3], 13),
      fait(3, [4], () => [0, 2, 4], 17),
      fait(4, [4, 5], (d) => (d === 4 ? [0, 2, 4] : [1, 3, 5]), 19),
      fait(5, [5], () => [1, 3, 5], 23),
    ];
  })(),
};

export default function E07(props: PropsExperience) {
  return <Cadre spec={SPEC} {...props} />;
}
export { SPEC };
