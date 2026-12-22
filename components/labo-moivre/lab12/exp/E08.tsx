"use client";

import { Bouton, Curseur, Stepper, Tex } from "@/components/labo-moivre/ui";
import { enRadians } from "@/lib/complexes";
import { texLineaire } from "@/lib/moivreEulerAffichage";
import { linearise, ratVal } from "@/lib/moivreEulerSymbolique";
import { chaineRat, coefficient, composantes, etapesLin, nombreTermes, texExpr, texRat } from "@/lib/moivre12/lin";
import { ChoixBoutons, DeveloppementLin, GrapheLin, LectureCurseur, LegendeTex, courbesPour } from "@/lib/moivre12/linGraphique";
import { choisir, generateur } from "@/lib/moivre12/outils";
import { verifChoix, verifEntier, verifReel } from "@/lib/moivre12/reponses";
import Cadre from "../Cadre";
import type { PropsExperience } from "../Lab12";
import type { DefiGen, ExperienceSpec, Guidee, PropsVue } from "../types";

/** s = exposant du sinus, c = exposant du cosinus, avec c + s ≤ 5. */
interface P {
  s: number;
  c: number;
  xDeg: number;
  mode: "courbes" | "composantes";
  k: number | null;
}
const DEF: P = { s: 3, c: 2, xDeg: 45, mode: "composantes", k: null };
const mk = (s: number, c: number): P => ({ s, c, xDeg: 45, mode: "composantes", k: null });

/** Les dix expressions imposées par le cahier des charges : [sinus, cosinus, libellé]. */
const DIX: Array<[number, number, string]> = [
  [1, 1, "sin x cos x"],
  [2, 1, "sin²x cos x"],
  [1, 2, "sin x cos²x"],
  [2, 2, "sin²x cos²x"],
  [3, 1, "sin³x cos x"],
  [1, 3, "sin x cos³x"],
  [3, 2, "sin³x cos²x"],
  [2, 3, "sin²x cos³x"],
  [4, 1, "sin⁴x cos x"],
  [1, 4, "sin x cos⁴x"],
];

function Vue({ p, setP, etape }: PropsVue<P>) {
  const courbes = courbesPour(p.s, p.c, p.mode, etape);
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <GrapheLin courbes={courbes} xmin={0} xmax={2 * Math.PI} x={enRadians(p.xDeg)} onX={etape === null ? (x) => setP({ ...p, xDeg: Math.round((x * 180) / Math.PI) }) : undefined} etiquette="Courbes de l'expression mixte et de ses composantes" />
      <LegendeTex courbes={courbes} />
    </div>
  );
}

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-fh-ardoise/80">Exposant p du cosinus</span>
          <Stepper etiquette="Exposant p du cosinus" valeur={p.c} min={p.s === 0 ? 1 : 0} max={5 - p.s} onChange={(c) => setP({ ...p, c, k: null })} />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-fh-ardoise/80">Exposant q du sinus</span>
          <Stepper etiquette="Exposant q du sinus" valeur={p.s} min={p.c === 0 ? 1 : 0} max={5 - p.c} onChange={(s) => setP({ ...p, s, k: null })} />
        </div>
        <Curseur etiquette="Valeur de x" valeur={p.xDeg} min={0} max={360} pas={1} decimales={0} unite="degrés" onChange={(xDeg) => setP({ ...p, xDeg })} />
      </div>
      <p className="m-0 text-xs text-fh-ardoise/70">Contrainte : <Tex expr="p+q\leqslant5" />, exposants entiers naturels, <Tex expr="p+q\geqslant1" />.</p>
      <div role="group" aria-label="Expressions prêtes à l'emploi" className="flex flex-wrap gap-1.5">
        {DIX.map(([s, c, lib]) => (
          <Bouton key={lib} onClick={() => setP({ ...p, s, c, k: null })}>{lib}</Bouton>
        ))}
      </div>
      <ChoixBoutons<"courbes" | "composantes"> etiquette="Représentation" valeur={p.mode} options={[{ id: "courbes", libelle: "Initiale et linéarisée" }, { id: "composantes", libelle: "Composantes et somme" }]} onChange={(mode) => setP({ ...p, mode })} />
      <div className="flex flex-col gap-1">
        <span className="text-xs font-semibold text-fh-ardoise/80">Fréquence à surligner dans le regroupement (0 = aucune)</span>
        <Stepper etiquette="Fréquence surlignée" valeur={p.k ?? 0} min={0} max={linearise(p.s, p.c).degreMax} onChange={(k) => setP({ ...p, k: k === 0 ? null : k })} />
      </div>
    </div>
  );
}

/** Termes en cosinus (partie paire) et en sinus (partie impaire), en TeX. */
function separation(s: number, c: number): { pairs: string; impairs: string } {
  const l = linearise(s, c);
  const comp = composantes(l);
  const somme = (liste: typeof comp) => (liste.length === 0 ? "0" : liste.map((t, i) => (i === 0 ? t.tex : t.tex.startsWith("-") ? t.tex : `+${t.tex}`)).join(""));
  return { pairs: somme(comp.filter((t) => t.type !== "sin")), impairs: somme(comp.filter((t) => t.type === "sin")) };
}

function Lecture({ p }: { p: P }) {
  const sep = separation(p.s, p.c);
  const l = linearise(p.s, p.c);
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <LectureCurseur s={p.s} c={p.c} x={enRadians(p.xDeg)} />
      <div className="grid min-w-0 gap-2 rounded-xl border border-fh-sable bg-white p-3 sm:grid-cols-2">
        <div className="min-w-0">
          <p className="m-0 text-xs font-bold text-fh-ardoise/60">Termes pairs (constante et cosinus)</p>
          <Tex expr={sep.pairs} bloc />
        </div>
        <div className="min-w-0">
          <p className="m-0 text-xs font-bold text-fh-ardoise/60">Termes impairs (sinus)</p>
          <Tex expr={sep.impairs} bloc />
        </div>
        <p className="m-0 text-xs text-fh-ardoise/70 sm:col-span-2">
          {nombreTermes(l)} terme{nombreTermes(l) > 1 ? "s" : ""} non nul{nombreTermes(l) > 1 ? "s" : ""}.
        </p>
      </div>
      <DeveloppementLin s={p.s} c={p.c} surligne={p.k} />
    </div>
  );
}

/** Fabrique une expérience guidée dont tous les nombres viennent du moteur exact. */
function guidee(s: number, c: number, quoi: "const" | "harm" | "freq", k: number, observation: string, manip: string): Guidee<P> {
  const l = linearise(s, c);
  const e = texExpr(s, c);
  const type = s % 2 === 1 ? "sin" : "cos";
  let enonce: string;
  let solution: string;
  let verifier: (x: string) => ReturnType<ReturnType<typeof verifReel>>;
  let fausse: string;
  if (quoi === "const") {
    const r = coefficient(l, "cos", 0);
    enonce = `Quel est le terme constant de la linéarisation de $${e}$ ?`;
    solution = chaineRat(r);
    verifier = verifReel(ratVal(r), "C'est la valeur moyenne de l'expression sur une période.");
    fausse = String(ratVal(r) + 1);
  } else if (quoi === "harm") {
    const r = coefficient(l, type, k);
    enonce = `Quel est le coefficient de $\\${type}\\,${k}x$ dans la linéarisation de $${e}$ ?`;
    solution = chaineRat(r);
    verifier = verifReel(ratVal(r), "Cherche le terme en $e^{" + k + "ix}$ après le produit.");
    fausse = String(ratVal(r) + 1);
  } else {
    enonce = `Quelle est la plus grande fréquence qui apparaît dans la linéarisation de $${e}$ ?`;
    solution = String(l.degreMax);
    verifier = verifEntier(l.degreMax, "Elle est égale au degré total $p+q$.");
    fausse = String(l.degreMax + 1);
  }
  return {
    titre: DIX.find(([a, b]) => a === s && b === c)?.[2] ?? `sin^${s} cos^${c}`,
    objectif: `Linéariser $${e}$ et lire la structure du résultat.`,
    consigne: `Réglage de départ : $${e}$, représentation « composantes et somme ».`,
    preset: mk(s, c),
    manipulation: manip,
    observation,
    question: { enonce, saisie: { type: "texte", placeholder: "ex. 1/8" }, verifier, solution, fausse },
    explication: `Le calcul exact donne $${e}=${texLineaire(l)}$. ${s % 2 === 0 ? "L'exposant du sinus est pair : seuls des cosinus (et une constante) apparaissent." : "L'exposant du sinus est impair : seuls des sinus apparaissent."}`,
    propriete: `${e}=${texLineaire(l)}`,
  };
}

const ADMISSIBLES: Array<[number, number]> = DIX.map(([s, c]) => [s, c]);

const SPEC: ExperienceSpec<P> = {
  id: "lin-mixtes",
  objectif: "Linéarise un produit $\\sin^q x\\cos^p x$ avec $p+q\\leqslant5$ : tu suis le produit des deux binômes, le regroupement par fréquence et la séparation des termes pairs et impairs.",
  defaut: DEF,
  exemples: [
    { libelle: "sin³x cos²x", p: mk(3, 2) },
    { libelle: "sin²x cos²x", p: mk(2, 2) },
    { libelle: "sin x cos x", p: mk(1, 1) },
  ],
  Vue,
  Controles,
  Lecture,
  etapes: (p) => etapesLin(p.s, p.c),
  guidees: [
    guidee(1, 1, "harm", 2, "Que remarques-tu sur la période de la courbe de $\\sin x\\cos x$ par rapport à celle de $\\sin x$ ?", "Regarde la courbe de $\\sin x\\cos x$ et sa composante unique, puis déplace le curseur de lecture."),
    guidee(2, 2, "const", 0, "Autour de quelle valeur oscille la courbe ? Combien de composantes vois-tu ?", "Compare la courbe de $\\sin^2x\\cos^2x$ aux composantes (constante et $\\cos 4x$) ; observe le tableau des coefficients."),
    guidee(1, 4, "freq", 0, "Quelles fréquences manquent dans le tableau ? Pourquoi ?", "Surligne les fréquences 1, 3 puis 5 dans le regroupement et lis le tableau des coefficients."),
  ],
  defis: ((): DefiGen[] => {
    const choixExpr = (rng: () => number) => choisir(rng, ADMISSIBLES);
    const d1: DefiGen = (g) => {
      const [s, c] = choixExpr(generateur(g * 3 + 1));
      const l = linearise(s, c);
      return { niveau: 1, enonce: `Quelle est la plus grande fréquence $k$ qui apparaît dans la linéarisation de $${texExpr(s, c)}$ ?`, saisie: { type: "texte", placeholder: "un entier" }, verifier: verifEntier(l.degreMax, "Additionne les deux exposants."), indices: ["Chaque facteur apporte au plus sa propre fréquence."], correction: `Le produit contient $e^{\\pm ${s + c}ix}$ : la fréquence maximale est $${s}+${c}=${s + c}$. Résultat : $${texExpr(s, c)}=${texLineaire(l)}$.`, solution: String(l.degreMax), fausse: String(l.degreMax + 1) };
    };
    const d2: DefiGen = (g) => {
      const [s, c] = choixExpr(generateur(g * 5 + 2));
      const att = s % 2 === 0 ? "cos" : "sin";
      return {
        niveau: 2,
        enonce: `La linéarisation de $${texExpr(s, c)}$ contient-elle des cosinus (et une constante) ou des sinus ?`,
        saisie: { type: "choix", options: [{ id: "cos", libelle: "Des cosinus et une constante" }, { id: "sin", libelle: "Des sinus" }] },
        verifier: verifChoix(att, { cos: att === "cos" ? "L'exposant du sinus est pair : l'expression est paire." : "L'expression est impaire : un cosinus est pair.", sin: att === "sin" ? "L'exposant du sinus est impair : l'expression est impaire." : "L'expression est paire : un sinus est impair." }),
        indices: ["Regarde la parité de l'exposant du sinus : $\\sin(-x)=-\\sin x$ et $\\cos(-x)=\\cos x$."],
        correction: `Quand $x$ devient $-x$, $${texExpr(s, c)}$ est multipliée par $(-1)^{${s}}$ : elle est ${s % 2 === 0 ? "paire" : "impaire"}, donc sa linéarisation ne contient que des ${s % 2 === 0 ? "cosinus et une constante" : "sinus"}.`,
        solution: att,
        fausse: att === "cos" ? "sin" : "cos",
      };
    };
    const d3: DefiGen = (g) => {
      const [s, c] = choixExpr(generateur(g * 7 + 3));
      const l = linearise(s, c);
      const type = s % 2 === 1 ? "sin" : "cos";
      const ks = Array.from({ length: l.degreMax }, (_, i) => i + 1).filter((k) => coefficient(l, type, k).n !== 0);
      const k = choisir(generateur(g * 11), ks);
      const r = coefficient(l, type, k);
      return { niveau: 3, enonce: `Dans la linéarisation de $${texExpr(s, c)}$, quel est le coefficient de $\\${type}\\,${k}x$ ?`, saisie: { type: "texte", placeholder: "ex. -1/16" }, verifier: verifReel(ratVal(r), "Développe $(u-u^{-1})^q(u+u^{-1})^p$ et regroupe $u^{k}$ et $u^{-k}$."), indices: [`Le facteur commun est $${2 ** (s + c)}$ (et $i^{${s}}$).`, "Le coefficient de $\\cos kx$ ou $\\sin kx$ est le double du coefficient de $u^k$, divisé par le facteur commun."], correction: `$${texExpr(s, c)}=${texLineaire(l)}$. Le coefficient de $\\${type}\\,${k}x$ est $${texRat(r)}$.`, solution: chaineRat(r), fausse: String(ratVal(r) + 1) };
    };
    const d4: DefiGen = (g) => {
      const [s, c] = choisir(generateur(g * 13 + 4), ADMISSIBLES.filter(([a]) => a % 2 === 0));
      const l = linearise(s, c);
      const r = coefficient(l, "cos", 0);
      return { niveau: 4, enonce: `Quel est le terme constant de la linéarisation de $${texExpr(s, c)}$ (c'est la valeur moyenne sur une période) ?`, saisie: { type: "texte", placeholder: "ex. 1/8" }, verifier: verifReel(ratVal(r), "Cherche le coefficient de $e^{0ix}$ dans le produit."), indices: ["Seul le terme en $u^0$ contribue à la constante.", "Si la constante est nulle, écris 0."], correction: `$${texExpr(s, c)}=${texLineaire(l)}$ : le terme constant est $${texRat(r)}$.`, solution: chaineRat(r), fausse: String(ratVal(r) + 7) };
    };
    const d5: DefiGen = (g) => {
      const [s, c] = choixExpr(generateur(g * 17 + 5));
      const l = linearise(s, c);
      const n = nombreTermes(l);
      return { niveau: 5, enonce: `Combien de termes non nuls (constante, cosinus et sinus) la linéarisation de $${texExpr(s, c)}$ contient-elle ?`, saisie: { type: "texte", placeholder: "un entier" }, verifier: verifEntier(n, "Compte seulement les coefficients différents de 0."), indices: ["Les fréquences présentes ont la parité de $p+q$.", "Un coefficient peut se simplifier à 0 même si la fréquence a la bonne parité."], correction: `$${texExpr(s, c)}=${texLineaire(l)}$ : ${n} terme${n > 1 ? "s" : ""} non nul${n > 1 ? "s" : ""}.`, solution: String(n), fausse: String(n + 1) };
    };
    return [d1, d2, d3, d4, d5];
  })(),
};

export default function E08(props: PropsExperience) {
  return <Cadre spec={SPEC} {...props} />;
}
export { SPEC };
