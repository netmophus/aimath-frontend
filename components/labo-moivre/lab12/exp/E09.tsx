"use client";

import { Bouton, Curseur, Stepper, Tex, Valeur } from "@/components/labo-moivre/ui";
import { enRadians } from "@/lib/complexes";
import { texNombre } from "@/lib/complexesTex";
import { texLineaire } from "@/lib/moivreEulerAffichage";
import { evaluerInitial, evaluerLineaire, linearise, ratVal } from "@/lib/moivreEulerSymbolique";
import { composantes, COULEURS_LIN, nombreTermes, texExpr } from "@/lib/moivre12/lin";
import { GrapheLin, LegendeTex, type CourbeLin } from "@/lib/moivre12/linGraphique";
import { choisir, generateur, net } from "@/lib/moivre12/outils";
import { verifChoix, verifEntier, verifReel } from "@/lib/moivre12/reponses";
import Cadre from "../Cadre";
import type { PropsExperience } from "../Lab12";
import type { DefiGen, ExperienceSpec, PropsVue } from "../types";

interface P {
  /** Exposant du sinus et du cosinus (s + c ≤ 5). */
  s: number;
  c: number;
  xDeg: number;
  visInitial: boolean;
  visLin: boolean;
  visComp: boolean;
  visDiff: boolean;
  zoom: number;
  /** Centre de la fenêtre, en degrés. */
  centreDeg: number;
  /** Terme perturbé (index dans les composantes, à partir de 1) et valeur ajoutée à son coefficient. */
  j: number;
  delta: number;
}
const DEF: P = { s: 0, c: 2, xDeg: 60, visInitial: true, visLin: true, visComp: false, visDiff: true, zoom: 1, centreDeg: 180, j: 1, delta: 0 };
const mk = (s: number, c: number, extra: Partial<P> = {}): P => ({ ...DEF, s, c, ...extra });

/** Forme linéarisée, éventuellement perturbée : le coefficient du terme j reçoit + delta. */
function fonctionsDe(p: P) {
  const l = linearise(p.s, p.c);
  const comps = composantes(l);
  const j = Math.min(Math.max(1, p.j), Math.max(1, comps.length)) - 1;
  const terme = comps[j];
  const base = terme ? (x: number) => terme.f(x) / ratVal(terme.coef) : () => 0;
  const initiale = (x: number) => evaluerInitial(p.s, p.c, x);
  const lineaire = (x: number) => evaluerLineaire(l, x) + p.delta * base(x);
  return { l, comps, terme, initiale, lineaire, diff: (x: number) => initiale(x) - lineaire(x), base };
}

function courbes(p: P, etape: number | null): CourbeLin[] {
  const { comps, initiale, lineaire, diff } = fonctionsDe(p);
  const libre = etape === null;
  const e = etape ?? 99;
  const out: CourbeLin[] = [];
  if (libre ? p.visInitial : e >= 1) out.push({ id: "i", f: initiale, couleur: "#1f2ca2", epaisseur: 3, pointille: e >= 4 || libre, tex: texExpr(p.s, p.c) });
  if (libre ? p.visComp : false) comps.forEach((k, i) => out.push({ id: k.id, f: k.f, couleur: COULEURS_LIN[i % COULEURS_LIN.length], epaisseur: 1.4, tex: k.tex }));
  if (libre ? p.visLin : e >= 2) out.push({ id: "l", f: lineaire, couleur: "#d14205", epaisseur: 2.2, tex: p.delta !== 0 ? "\\text{linéarisée (modifiée)}" : "\\text{forme linéarisée}" });
  if (libre ? p.visDiff : e >= 5) out.push({ id: "d", f: diff, couleur: "#059669", epaisseur: 2.4, tex: "\\text{différence}" });
  return out;
}

function fenetre(p: P): [number, number] {
  const c = enRadians(p.centreDeg);
  return [c - Math.PI / p.zoom, c + Math.PI / p.zoom];
}

function Vue({ p, setP, etape }: PropsVue<P>) {
  const cs = courbes(p, etape);
  const [a, b] = fenetre(p);
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <GrapheLin courbes={cs} xmin={a} xmax={b} x={enRadians(p.xDeg)} onX={etape === null ? (x) => setP({ ...p, xDeg: Math.round((x * 180) / Math.PI) }) : undefined} etiquette="Expression, forme linéarisée et différence" />
      <LegendeTex courbes={cs} />
    </div>
  );
}

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  const { comps, terme } = fonctionsDe(p);
  const case_ = (cle: "visInitial" | "visLin" | "visComp" | "visDiff", lib: string) => (
    <label className="flex min-h-11 items-center gap-2 text-sm text-fh-ardoise">
      <input type="checkbox" checked={p[cle]} onChange={(ev) => setP({ ...p, [cle]: ev.target.checked })} className="h-5 w-5" />
      {lib}
    </label>
  );
  const zoomer = (f: number) => setP({ ...p, zoom: Math.min(16, Math.max(1, p.zoom * f)), centreDeg: p.zoom * f <= 1 ? 180 : p.xDeg });
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-fh-ardoise/80">Exposant du cosinus</span>
          <Stepper etiquette="Exposant du cosinus" valeur={p.c} min={p.s === 0 ? 1 : 0} max={5 - p.s} onChange={(c) => setP({ ...p, c, j: 1, delta: 0 })} />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-fh-ardoise/80">Exposant du sinus</span>
          <Stepper etiquette="Exposant du sinus" valeur={p.s} min={p.c === 0 ? 1 : 0} max={5 - p.c} onChange={(s) => setP({ ...p, s, j: 1, delta: 0 })} />
        </div>
        <Curseur etiquette="Curseur de lecture (x)" valeur={p.xDeg} min={0} max={360} pas={1} decimales={0} unite="degrés" onChange={(xDeg) => setP({ ...p, xDeg })} />
      </div>
      <div role="group" aria-label="Expressions prêtes à l'emploi" className="flex flex-wrap gap-1.5">
        <Bouton onClick={() => setP(mk(0, 2, { xDeg: p.xDeg }))}>cos²x</Bouton>
        <Bouton onClick={() => setP(mk(4, 0, { xDeg: p.xDeg }))}>sin⁴x</Bouton>
        <Bouton onClick={() => setP(mk(3, 2, { xDeg: p.xDeg }))}>sin³x cos²x</Bouton>
      </div>
      <fieldset className="m-0 flex flex-wrap gap-x-4 border-0 p-0">
        <legend className="mb-1 text-xs font-semibold text-fh-ardoise/80">Courbes affichées</legend>
        {case_("visInitial", "Expression initiale")}
        {case_("visLin", "Forme linéarisée")}
        {case_("visComp", "Composantes")}
        {case_("visDiff", "Différence")}
      </fieldset>
      <div className="flex flex-wrap items-center gap-2">
        <Bouton onClick={() => zoomer(2)} disabled={p.zoom >= 16}>Zoom +</Bouton>
        <Bouton onClick={() => zoomer(0.5)} disabled={p.zoom <= 1}>Zoom −</Bouton>
        <Bouton onClick={() => setP({ ...p, zoom: 1, centreDeg: 180, delta: 0 })}>Réinitialiser l&apos;affichage</Bouton>
        <span className="text-xs text-fh-ardoise/70">Zoom ×{p.zoom}</span>
      </div>
      <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-dashed border-rose-300 bg-rose-50/50 p-3">
        <p className="m-0 text-xs font-bold text-rose-800">Erreur volontaire : modifie un coefficient</p>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-fh-ardoise/80">Terme modifié</span>
            <Stepper etiquette="Numéro du terme modifié" valeur={Math.min(p.j, Math.max(1, comps.length))} min={1} max={Math.max(1, comps.length)} onChange={(j) => setP({ ...p, j })} />
          </div>
          {terme && <span className="text-sm">terme : <Tex expr={terme.tex} /></span>}
          <Curseur etiquette="Valeur ajoutée au coefficient" valeur={p.delta} min={-0.5} max={0.5} pas={0.05} decimales={2} onChange={(delta) => setP({ ...p, delta })} />
        </div>
      </div>
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  const x = enRadians(p.xDeg);
  const { initiale, lineaire, l } = fonctionsDe(p);
  const a = net(initiale(x));
  const b = net(lineaire(x));
  const d = net(a - b, 1e-10);
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <section aria-label="Valeurs lues au curseur" className="grid min-w-0 gap-2 sm:grid-cols-3">
        <Valeur etiquette="Expression initiale"><Tex expr={texNombre(a, 4)} /></Valeur>
        <Valeur etiquette={p.delta !== 0 ? "Forme linéarisée (modifiée)" : "Forme linéarisée"}><Tex expr={texNombre(b, 4)} /></Valeur>
        <Valeur etiquette="Différence"><Tex expr={texNombre(d, 4)} /></Valeur>
      </section>
      <p className="m-0 min-w-0 text-sm text-fh-ardoise"><Tex expr={`${texExpr(p.s, p.c)} = ${texLineaire(l)}`} /></p>
      {p.delta === 0 ? (
        <p className="m-0 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
          La différence reste égale à 0 sur tout le graphique : l&apos;identité est correcte. Attention : des courbes qui se superposent constituent une vérification expérimentale, pas une démonstration générale. La preuve vient du calcul exact avec les formules d&apos;Euler.
        </p>
      ) : (
        <p role="status" className="m-0 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-900">
          Un coefficient est faux : la différence n&apos;est plus identiquement nulle, la courbe verte oscille. Une identité correcte donne une différence nulle pour tout x.
        </p>
      )}
    </div>
  );
}

function etapes(p: P) {
  const { l } = fonctionsDe({ ...p, delta: 0 });
  const e = texExpr(p.s, p.c);
  const x0 = Math.PI / 3;
  const a = net(evaluerInitial(p.s, p.c, x0));
  const b = net(evaluerLineaire(l, x0));
  return [
    { que: "On trace l'expression initiale.", pourquoi: "C'est la fonction dont on veut vérifier la linéarisation.", obtient: `La courbe bleue de $${e}$.`, tex: [e] },
    { que: "On trace sa forme linéarisée.", pourquoi: "Elle a été calculée avec les formules d'Euler ; on veut voir si elle représente la même fonction.", obtient: "La courbe orange de la forme linéarisée.", tex: [`${e}=${texLineaire(l)}`] },
    { que: "On lit les deux valeurs au même $x$, ici $x=\\dfrac{\\pi}{3}$.", pourquoi: "Deux fonctions égales prennent la même valeur en tout point.", obtient: `Valeurs : $${texNombre(a, 4)}$ et $${texNombre(b, 4)}$.`, tex: [`x=\\dfrac{\\pi}{3} :\\quad ${texNombre(a, 4)}\\;\\text{et}\\;${texNombre(b, 4)}`] },
    { que: "On superpose les deux courbes.", pourquoi: "Si l'identité est juste, la courbe orange recouvre la courbe bleue (en pointillés).", obtient: "Une seule courbe visible : les deux se confondent." },
    { que: "On trace la différence des deux expressions.", pourquoi: "Une identité correcte donne une différence nulle pour tout $x$.", obtient: "Une courbe verte plate, collée à l'axe des abscisses.", tex: ["f(x)-g(x)=0"] },
    { que: "On garde un regard critique sur la méthode.", pourquoi: "Un graphique ne teste qu'un nombre fini de points avec une précision limitée.", obtient: "Une vérification expérimentale, pas une démonstration : la preuve est le calcul exact par Euler." },
  ];
}


const SPEC: ExperienceSpec<P> = {
  id: "lin-courbes",
  objectif: "Compare une expression trigonométrique et sa forme linéarisée : si les deux courbes se superposent et que la différence est nulle, l'identité est correcte… à condition de s'en souvenir : c'est une vérification expérimentale, pas une démonstration.",
  defaut: DEF,
  exemples: [
    { libelle: "cos²x", p: mk(0, 2) },
    { libelle: "sin⁴x", p: mk(4, 0) },
    { libelle: "sin³x cos²x", p: mk(3, 2) },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  guidees: [
    {
      titre: "A. cos²x",
      objectif: "Comparer $\\cos^2x$ et sa forme linéarisée $\\dfrac{1+\\cos 2x}{2}$.",
      consigne: "Les deux courbes et leur différence sont affichées.",
      preset: mk(0, 2),
      manipulation: "Déplace le curseur de lecture et lis les deux valeurs ; essaie aussi de cocher « Composantes ».",
      observation: "Que remarques-tu sur les deux courbes ? Que vaut la courbe verte ?",
      question: { enonce: "Que vaut la différence $\\cos^2x-\\dfrac{1+\\cos2x}{2}$ pour tout $x$ ?", saisie: { type: "texte", placeholder: "un nombre" }, verifier: verifReel(0, "Les deux expressions coïncident partout."), solution: "0", fausse: "1" },
      explication: "La forme linéarisée est exactement égale à $\\cos^2x$ : la différence est identiquement nulle.",
      propriete: "\\cos^2x=\\dfrac{1+\\cos 2x}{2}",
    },
    {
      titre: "B. sin⁴x",
      objectif: "Lire une valeur précise sur les deux courbes.",
      consigne: "Place le curseur de lecture à $x=45^\\circ$ (réglage de départ).",
      preset: mk(4, 0, { xDeg: 45 }),
      manipulation: "Lis la valeur de l'expression initiale et celle de la forme linéarisée au curseur ; reviens à 45° si tu l'as déplacé.",
      observation: "Les deux valeurs lues sont-elles identiques ? Combien valent-elles ?",
      question: { enonce: "Quelle est la valeur de $\\sin^4 x$ en $x=\\dfrac{\\pi}{4}$ ? (fraction ou décimal)", saisie: { type: "texte", placeholder: "ex. 1/4" }, verifier: verifReel(0.25, "$\\sin\\dfrac{\\pi}{4}=\\dfrac{\\sqrt2}{2}$, puis élève à la puissance 4."), solution: "1/4", fausse: "0.5" },
      explication: "$\\sin\\dfrac{\\pi}{4}=\\dfrac{\\sqrt2}{2}$, donc $\\sin^4\\dfrac{\\pi}{4}=\\dfrac14$ ; la forme linéarisée $\\dfrac{3-4\\cos2x+\\cos4x}{8}$ donne $\\dfrac{3-0-1}{8}=\\dfrac14$.",
      propriete: "\\sin^4x=\\dfrac{3-4\\cos 2x+\\cos 4x}{8}",
    },
    {
      titre: "C. sin³x cos²x",
      objectif: "Compter les composantes d'une expression mixte à partir du graphique.",
      consigne: "Coche « Composantes » pour voir chaque terme.",
      preset: mk(3, 2, { visComp: true }),
      manipulation: "Compte les courbes fines (composantes) et vérifie que leur somme est la courbe orange.",
      observation: "Combien de composantes vois-tu ? Sont-elles toutes des sinus ?",
      question: { enonce: "Combien de termes non nuls la forme linéarisée de $\\sin^3x\\cos^2x$ contient-elle ?", saisie: { type: "texte", placeholder: "un entier" }, verifier: verifEntier(nombreTermes(linearise(3, 2)), "Compte les courbes fines."), solution: String(nombreTermes(linearise(3, 2))), fausse: "5" },
      explication: "Il y a $\\sin x$, $\\sin 3x$ et $\\sin 5x$ : trois sinus, car l'expression est impaire.",
      propriete: "\\sin^3x\\cos^2x=\\dfrac{2\\sin x+\\sin 3x-\\sin 5x}{16}",
    },
    {
      titre: "D. coefficient faux",
      objectif: "Observer l'effet d'une erreur sur un coefficient.",
      consigne: "Un coefficient de la linéarisation de $\\cos^2x$ a été modifié de $0{,}2$.",
      preset: mk(0, 2, { j: 2, delta: 0.2 }),
      manipulation: "Regarde la courbe verte (différence), puis ramène la valeur ajoutée à 0 avec le curseur.",
      observation: "La différence est-elle nulle ? Que devient-elle quand tu remets la valeur ajoutée à 0 ?",
      question: {
        enonce: "Avec un coefficient modifié, la différence est-elle identiquement nulle ?",
        saisie: { type: "choix", options: [{ id: "oui", libelle: "Oui" }, { id: "non", libelle: "Non" }] },
        verifier: verifChoix("non", { non: "La différence vaut $0{,}2\\times$ (le terme modifié) : elle oscille.", oui: "Regarde la courbe verte : elle n'est pas plate." }),
        solution: "non",
        fausse: "oui",
      },
      explication: "Une identité correcte donne une différence nulle pour tout $x$. Dès qu'un coefficient est faux, la différence n'est plus nulle : c'est exactement ce que détecte la superposition de courbes.",
      propriete: "f=g\\iff f(x)-g(x)=0\\ \\text{pour tout }x",
    },
  ],
  defis: ((): DefiGen[] => {
    const liste: Array<[number, number]> = [[0, 2], [2, 0], [0, 3], [3, 0], [0, 4], [4, 0], [3, 2], [2, 3], [1, 1], [2, 2]];
    const d1: DefiGen = () => ({
      niveau: 1,
      enonce: "Une forme linéarisée est correcte. Que peut-on dire de la différence entre l'expression et sa forme linéarisée ?",
      saisie: { type: "choix", options: [{ id: "nulle", libelle: "Elle est nulle pour tout $x$" }, { id: "certains", libelle: "Elle est nulle en certains points seulement" }, { id: "positive", libelle: "Elle est toujours positive" }] },
      verifier: verifChoix("nulle", { nulle: "Deux fonctions égales ont une différence identiquement nulle.", certains: "Ce serait seulement vrai pour une équation, pas pour une identité.", positive: "Une différence nulle n'est pas positive." }),
      indices: ["Une identité est vraie pour tout $x$."],
      correction: "Si $f(x)=g(x)$ pour tout $x$, alors $f(x)-g(x)=0$ pour tout $x$ : la courbe de la différence est l'axe des abscisses.",
      solution: "nulle",
      fausse: "certains",
    });
    const d2: DefiGen = (g) => {
      const rng = generateur(g * 3 + 2);
      const [s, c] = choisir(rng, liste);
      const dx = choisir(rng, [[6, "\\dfrac{\\pi}{6}"], [4, "\\dfrac{\\pi}{4}"], [3, "\\dfrac{\\pi}{3}"], [2, "\\dfrac{\\pi}{2}"]] as const);
      const x = Math.PI / dx[0];
      const v = net(evaluerLineaire(linearise(s, c), x));
      return { niveau: 2, enonce: `Calcule la valeur de $${texExpr(s, c)}$ en $x=${dx[1]}$ (valeur approchée à $10^{-3}$ près ou fraction).`, saisie: { type: "texte", placeholder: "ex. 0,375" }, verifier: verifReel(v, "Remplace $x$ puis calcule $\\sin x$ et $\\cos x$.", ""), indices: ["Utilise les valeurs remarquables de $\\sin$ et $\\cos$.", "Tu peux aussi calculer avec la forme linéarisée."], correction: `En $x=${dx[1]}$, $${texExpr(s, c)}\\approx ${texNombre(v, 4)}$ (la forme linéarisée donne la même valeur).`, solution: String(v), fausse: String(v + 0.5) };
    };
    const d3: DefiGen = (g) => {
      const rng = generateur(g * 5 + 3);
      const [s, c] = choisir(rng, liste);
      const l = linearise(s, c);
      const sens = l.numCos[l.degreMax] !== 0 ? "cos" : "sin";
      const faux = { ...l, numCos: l.numCos.map((v, k) => (k === l.degreMax && sens === "cos" ? -v : v)), numSin: l.numSin.map((v, k) => (k === l.degreMax && sens === "sin" ? -v : v)) };
      const bonne = rng() < 0.5 ? "a" : "b";
      const ta = texLineaire(bonne === "a" ? l : faux);
      const tb = texLineaire(bonne === "a" ? faux : l);
      return {
        niveau: 3,
        enonce: `Deux propositions pour linéariser $${texExpr(s, c)}$ : une seule est juste. Laquelle ?`,
        saisie: { type: "choix", options: [{ id: "a", libelle: `$${ta}$` }, { id: "b", libelle: `$${tb}$` }] },
        verifier: verifChoix(bonne, { a: bonne === "a" ? "Les deux courbes se superposent." : "Le signe du terme de plus haute fréquence est faux.", b: bonne === "b" ? "Les deux courbes se superposent." : "Le signe du terme de plus haute fréquence est faux." }),
        indices: ["Teste les deux formules en un point simple, par exemple $x=\\dfrac{\\pi}{2}$.", "La fonction obtenue doit avoir les mêmes valeurs que l'expression initiale."],
        correction: `La bonne forme est $${texExpr(s, c)}=${texLineaire(l)}$ ; l'autre a le signe du terme de fréquence ${l.degreMax} inversé : sa différence avec l'expression n'est pas nulle.`,
        solution: bonne,
        fausse: bonne === "a" ? "b" : "a",
      };
    };
    const d4: DefiGen = (g) => {
      const rng = generateur(g * 7 + 4);
      const [s, c] = choisir(rng, liste);
      const comps = composantes(linearise(s, c));
      const t = choisir(rng, comps);
      const delta = choisir(rng, [0.25, 0.5, 1.5, -0.75]);
      const intit = t.type === "c0" ? "le terme constant" : `le coefficient de $\\${t.type}\\,${t.k}x$`;
      const m = Math.abs(delta);
      return { niveau: 4, enonce: `Dans la forme linéarisée de $${texExpr(s, c)}$, on ajoute $${String(delta).replace(".", "{,}")}$ à ${intit}. Quelle est la plus grande valeur de $|\\text{différence}|$ ? (valeur décimale)`, saisie: { type: "texte", placeholder: "un nombre" }, verifier: verifReel(m, "La différence est égale à $\\delta$ fois la fonction (constante, cosinus ou sinus) correspondante."), indices: ["La différence vaut $\\delta\\times$ (le terme modifié sans son coefficient).", "Un cosinus ou un sinus prend la valeur 1 ou $-1$."], correction: `La différence vaut $${String(delta).replace(".", "{,}")}$ fois ${t.type === "c0" ? "1" : `$\\${t.type}\\,${t.k}x$`} : son maximum en valeur absolue est $${String(m).replace(".", "{,}")}$.`, solution: String(m), fausse: String(m + 1) };
    };
    const d5: DefiGen = (g) => {
      const rng = generateur(g * 11 + 5);
      const k = choisir(rng, [1, 2, 3, 4]);
      const t = choisir(rng, ["sin", "cos"] as const);
      return { niveau: 5, enonce: `On modifie seulement le coefficient du terme $\\${t}\\,${k}x$ d'une forme linéarisée. Combien de fois la courbe de la différence coupe-t-elle l'axe des abscisses dans $[0,2\\pi[$ ?`, saisie: { type: "texte", placeholder: "un entier" }, verifier: verifEntier(2 * k, "La différence est proportionnelle à $\\" + t + "\\," + k + "x$ : cherche ses zéros sur une période."), indices: [`La différence est proportionnelle à $\\${t}\\,${k}x$.`, `$\\${t}\\,${k}x$ a ${k} périodes dans $[0,2\\pi[$.`], correction: `$\\${t}\\,${k}x$ s'annule deux fois par période et il y a $${k}$ périodes : $2\\times${k}=${2 * k}$ zéros.`, solution: String(2 * k), fausse: String(2 * k + 1) };
    };
    return [d1, d2, d3, d4, d5];
  })(),
};

export default function E09(props: PropsExperience) {
  return <Cadre spec={SPEC} {...props} />;
}
export { SPEC };
