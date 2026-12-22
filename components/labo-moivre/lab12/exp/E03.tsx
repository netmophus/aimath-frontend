"use client";

import { Arc, COULEURS, Curseur, Fleche, PlanSvg, Stepper, borneNette, sup } from "@/components/labo-moivre/ui";
import { conj, depuisPolaire, enRadians } from "@/lib/complexes";
import { texComplexe, texNombre } from "@/lib/complexesTex";
import { puissanceMoivre } from "@/lib/moivreEuler";
import { chaineComplexe, choisir, entierEntre, generateur, nb } from "@/lib/moivre12/outils";
import { verifAngle, verifChoix, verifComplexe, verifReel } from "@/lib/moivre12/reponses";
import Cadre from "../Cadre";
import { Alerte, Legende, Resultats } from "../commun";
import type { PropsExperience } from "../Lab12";
import type { DefiGen, Etape, ExperienceSpec, PropsVue } from "../types";

interface P {
  r: number;
  thetaDeg: number;
  n: number; // on étudie z^{-n}
}
const DEF: P = { r: Math.SQRT2, thetaDeg: 45, n: 2 };
const V = { conjugue: COULEURS.conjugue, inverse: COULEURS.w, pn: COULEURS.resultat };

function calc(p: P) {
  if (p.r <= 0) return null;
  const th = enRadians(p.thetaDeg);
  const z = depuisPolaire(p.r, th);
  const zbar = conj(z);
  const inv = depuisPolaire(1 / p.r, -th);
  const pn = puissanceMoivre(p.r, th, -p.n);
  return { th, z, zbar, inv, pn: pn.ok ? pn : null };
}

function Vue({ p, etape }: PropsVue<P>) {
  const c = calc(p);
  const e = etape ?? 99;
  if (!c) {
    return <Alerte>z = 0 n&apos;a pas d&apos;inverse : on ne peut pas calculer z⁻ⁿ. Choisis un module strictement positif.</Alerte>;
  }
  const B = borneNette(Math.max(1.5, p.r, 1 / p.r, c.pn && c.pn.moduleN < 60 ? c.pn.moduleN : 0));
  const pts = [
    { id: "z", z: c.z, couleur: COULEURS.z, etiquette: "z", ok: e >= 1 },
    { id: "zb", z: c.zbar, couleur: V.conjugue, etiquette: "z̄", ok: e >= 2 },
    { id: "inv", z: c.inv, couleur: V.inverse, etiquette: "1/z", ok: e >= 3 },
    { id: "pn", z: c.pn?.zn ?? { re: 0, im: 0 }, couleur: V.pn, etiquette: `z${sup(-p.n)}`, ok: e >= 4 && !!c.pn && c.pn.moduleN < 60 && p.n !== 1 },
  ].filter((q) => q.ok);
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <PlanSvg
        bornes={{ xmin: -B, xmax: B, ymin: -B, ymax: B }}
        unite={Math.min(40, 330 / (2 * B))}
        etiquette="Plan complexe : z, son conjugué, son inverse et z puissance moins n"
        points={pts.map(({ id, z, couleur, etiquette }) => ({ id, z, couleur, etiquette }))}
        dessous={(o) => (
          <g>
            <circle cx={o.X(0)} cy={o.Y(0)} r={o.L(1)} fill="none" stroke="#94a3b8" strokeWidth={1.3} strokeDasharray="3 4" />
            {e >= 2 && <line x1={o.X(c.z.re)} y1={o.Y(c.z.im)} x2={o.X(c.zbar.re)} y2={o.Y(c.zbar.im)} stroke={V.conjugue} strokeWidth={1.2} strokeDasharray="4 4" />}
            {e >= 3 && <line x1={o.X(c.zbar.re)} y1={o.Y(c.zbar.im)} x2={o.X(c.inv.re)} y2={o.Y(c.inv.im)} stroke={V.inverse} strokeWidth={1.2} strokeDasharray="4 4" />}
          </g>
        )}
        dessus={(o) => (
          <g>
            {e >= 1 && <Fleche o={o} de={{ re: 0, im: 0 }} vers={c.z} couleur={COULEURS.z} />}
            {e >= 2 && <Arc o={o} centre={{ re: 0, im: 0 }} rayon={Math.min(0.5, B * 0.2)} a1={0} a2={c.th} couleur={COULEURS.z} />}
            {e >= 2 && <Arc o={o} centre={{ re: 0, im: 0 }} rayon={Math.min(0.7, B * 0.28)} a1={0} a2={-c.th} couleur={V.conjugue} />}
            {e >= 3 && <Fleche o={o} de={{ re: 0, im: 0 }} vers={c.inv} couleur={V.inverse} />}
            {e >= 4 && c.pn && c.pn.moduleN < 60 && p.n !== 1 && <Fleche o={o} de={{ re: 0, im: 0 }} vers={c.pn.zn} couleur={V.pn} />}
          </g>
        )}
      />
      <Legende
        items={[
          { couleur: COULEURS.z, texte: "z (module r, argument θ)" },
          { couleur: V.conjugue, texte: "z̄ (module r, argument −θ)" },
          { couleur: V.inverse, texte: "1/z (module 1/r, argument −θ)" },
          { couleur: V.pn, texte: "z⁻ⁿ" },
        ]}
      />
      {c.pn && c.pn.moduleN >= 60 && p.n !== 1 && <p className="m-0 text-xs text-fh-ardoise/80">z⁻ⁿ est trop loin pour entrer dans le cadre : sa valeur est donnée plus bas.</p>}
    </div>
  );
}

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  return (
    <div className="flex flex-wrap gap-3">
      <Curseur etiquette="Module r (0 pour tester le cas interdit)" valeur={p.r} min={0} max={3} pas={0.05} onChange={(r) => setP({ ...p, r })} />
      <Curseur etiquette="Argument θ" valeur={p.thetaDeg} min={-180} max={180} pas={1} decimales={0} unite="degrés" onChange={(thetaDeg) => setP({ ...p, thetaDeg })} />
      <div className="flex flex-col gap-1">
        <span className="text-xs font-semibold text-fh-ardoise/80">Exposant négatif −n</span>
        <Stepper etiquette="n (exposant −n)" valeur={p.n} min={1} max={6} onChange={(n) => setP({ ...p, n })} />
      </div>
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  const c = calc(p);
  if (!c) return <Alerte>z = 0 n&apos;a pas d&apos;inverse : 0⁻ⁿ n&apos;est pas défini, car on ne peut pas diviser par 0. Choisis un module strictement positif pour calculer une puissance négative.</Alerte>;
  const egal = Math.abs(p.r - 1) < 1e-9;
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Resultats
        items={[
          { e: "z", tex: `z\\approx ${texComplexe(c.z)}` },
          { e: "Conjugué z̄ (module r, argument −θ)", tex: `\\bar z\\approx ${texComplexe(c.zbar)}` },
          { e: "Inverse 1/z (module 1/r, argument −θ)", tex: `\\dfrac1z\\approx ${texComplexe(c.inv)}` },
          { e: `z⁻${p.n}`, tex: c.pn ? `z^{-${p.n}}\\approx ${texComplexe(c.pn.zn)}\\quad(|z^{-${p.n}}|=${texNombre(c.pn.moduleN, 4)})` : "\\text{valeur trop grande}" },
        ]}
      />
      <p className="m-0 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-fh-ardoise">
        {egal ? "Ici |z| = 1 : l'inverse et le conjugué sont égaux (1/z = z̄). C'est le seul cas où ils coïncident." : `Ici |z| ≠ 1 : 1/z ≠ z̄. En fait 1/z = z̄ / r², donc 1/z a le même argument que z̄ mais un module ${nb(1 / p.r, 3)} au lieu de ${nb(p.r, 3)}.`}
      </p>
    </div>
  );
}

function etapes(p: P): Etape[] {
  const c = calc(p);
  if (!c) return [];
  const t = texNombre(p.thetaDeg, 0);
  const verif = c.pn ? `z^{${p.n}}\\cdot z^{-${p.n}} = ${texNombre(Math.pow(p.r, p.n) * c.pn.moduleN, 3)}` : "";
  return [
    { que: "On place le complexe $z$ (non nul).", pourquoi: "Une puissance négative n'existe que si $z\\neq0$.", obtient: `Le point $z\\approx ${texComplexe(c.z)}$.`, tex: [`z=${texNombre(p.r)}\\,e^{i\\,${t}^\\circ}`] },
    { que: "On reflète l'argument : $\\theta$ devient $-\\theta$.", pourquoi: "L'inverse a l'argument opposé ; la symétrie par rapport à l'axe réel change $\\theta$ en $-\\theta$.", obtient: `Le conjugué $\\bar z$, d'argument $-${t}^\\circ$.`, tex: ["\\arg(1/z)=-\\arg z"] },
    { que: `On remplace le module $r=${texNombre(p.r)}$ par $1/r$.`, pourquoi: "Le module d'un inverse est l'inverse du module : $|1/z|=1/|z|$.", obtient: `Le point $1/z\\approx ${texComplexe(c.inv)}$, de module $${texNombre(1 / p.r, 4)}$.`, tex: ["\\dfrac1z=\\dfrac1r\\,e^{-i\\theta}"] },
    { que: `On élève l'inverse à la puissance $n=${p.n}$.`, pourquoi: `$z^{-${p.n}}=\\left(\\dfrac1z\\right)^{${p.n}}$ : on applique Moivre à $1/z$.`, obtient: c.pn ? `$z^{-${p.n}}\\approx ${texComplexe(c.pn.zn)}$.` : "Valeur très grande.", tex: [`z^{-${p.n}}=\\dfrac1{r^{${p.n}}}\\,e^{-i\\,${p.n}\\theta}`] },
    { que: `On vérifie : $z^{${p.n}}\\times z^{-${p.n}}$ doit valoir 1.`, pourquoi: "Une puissance négative est par définition l'inverse de la puissance positive.", obtient: "Le produit des modules vaut 1 et la somme des arguments vaut 0.", tex: verif ? [verif] : [] },
  ];
}

const SPEC: ExperienceSpec<P> = {
  id: "moivre-negatives",
  objectif: "Visualise le rôle de l'inverse : $z^{-n}=\\left(\\dfrac1z\\right)^n$. L'inverse a pour module $\\dfrac1r$ et pour argument $-\\theta$.",
  defaut: DEF,
  exemples: [
    { libelle: "z = 1 + i, n = 2", p: { r: Math.SQRT2, thetaDeg: 45, n: 2 } },
    { libelle: "z = 2e^(iπ/3), n = 3", p: { r: 2, thetaDeg: 60, n: 3 } },
    { libelle: "|z| = 1, θ = 50°", p: { r: 1, thetaDeg: 50, n: 4 } },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  guidees: [
    {
      titre: "L'inverse de 1 + i",
      objectif: "Calculer $\\dfrac1{1+i}$ et le placer dans le plan.",
      consigne: "Le réglage est $z=1+i$ avec $n=1$ (flèche violette : $1/z$).",
      preset: { r: Math.SQRT2, thetaDeg: 45, n: 1 },
      manipulation: "Compare la flèche bleue ($z$) et la flèche violette ($1/z$) : longueurs et angles avec l'axe réel.",
      observation: "Que se passe-t-il pour la longueur et pour l'angle quand on passe de $z$ à $1/z$ ?",
      question: { enonce: "Donne $\\dfrac1{1+i}$ sous forme algébrique.", saisie: { type: "texte", placeholder: "ex. 0,5-0,5i" }, verifier: verifComplexe({ re: 0.5, im: -0.5 }, "Module $1/\\sqrt2$ et argument $-45^\\circ$ ; ou multiplie par le conjugué."), solution: "1/2-1/2i", fausse: "1+i" },
      explication: "$|1/z|=1/\\sqrt2\\approx0{,}707$ et l'argument est $-45^\\circ$ : $\\frac1{1+i}=\\frac{1-i}{2}$.",
      propriete: "\\dfrac1z=\\dfrac{\\bar z}{|z|^2}",
    },
    {
      titre: "z = 2e^(iπ/3), n = 2",
      objectif: "Obtenir le module d'une puissance négative.",
      consigne: "Le réglage est $|z|=2$, $\\theta=60^\\circ$ et $z^{-2}$ (flèche orange).",
      preset: { r: 2, thetaDeg: 60, n: 2 },
      manipulation: "Place $n$ sur 1, 2 puis 3 et regarde la flèche orange : elle devient de plus en plus courte.",
      observation: "Pourquoi la flèche orange raccourcit-elle quand $n$ augmente, alors que $|z|>1$ ?",
      question: { enonce: "Quel est le module de $z^{-2}$ ?", saisie: { type: "texte", placeholder: "ex. 1/4" }, verifier: verifReel(0.25, "$|z^{-2}|=|z|^{-2}=2^{-2}$."), solution: "1/4", fausse: "4" },
      explication: "$|z^{-2}|=2^{-2}=\\frac14$ et l'argument est $-2\\times60^\\circ=-120^\\circ$.",
      propriete: "|z^{-n}|=|z|^{-n}\\quad\\text{et}\\quad\\arg(z^{-n})\\equiv-n\\arg z",
    },
    {
      titre: "Inverse et conjugué",
      objectif: "Découvrir quand $1/z$ et $\\bar z$ sont égaux.",
      consigne: "Le réglage est $|z|=1$, $\\theta=50^\\circ$ ; ensuite fais varier le module.",
      preset: { r: 1, thetaDeg: 50, n: 1 },
      manipulation: "Observe les points $\\bar z$ (vert) et $1/z$ (violet) quand $r=1$, puis déplace le curseur de $r$.",
      observation: "Dans quel cas les points vert et violet sont-ils confondus ?",
      question: { enonce: "L'inverse et le conjugué de $z$ sont égaux exactement quand...", saisie: { type: "choix", options: [{ id: "a", libelle: "$|z|=1$" }, { id: "b", libelle: "$\\theta=0$" }, { id: "c", libelle: "$|z|=2$" }] }, verifier: verifChoix("a", { a: "$\\frac1z=\\frac{\\bar z}{|z|^2}$ égale $\\bar z$ seulement si $|z|^2=1$.", b: "Si $\\theta=0$, $z$ est réel : $1/z\\neq\\bar z=z$ en général.", c: "Pour $|z|=2$, $1/z$ est quatre fois plus court que $\\bar z$." }), solution: "a", fausse: "c" },
      explication: "On a $\\frac1z=\\frac{\\bar z}{|z|^2}$ : les deux sont égaux si et seulement si $|z|^2=1$, c'est-à-dire $|z|=1$.",
      propriete: "\\dfrac1z=\\bar z\\iff |z|=1",
    },
  ],
  defis: ((): DefiGen[] => {
    const d1: DefiGen = (g) => {
      const rng = generateur(g * 47 + 1);
      const r = choisir(rng, [2, 4, 5, 8]);
      return { niveau: 1, enonce: `Un complexe $z$ a pour module $${r}$. Quel est le module de $\\dfrac1z$ ?`, saisie: { type: "texte", placeholder: "ex. 1/3" }, verifier: verifReel(1 / r, "Le module d'un inverse est l'inverse du module."), indices: ["$\\left|\\dfrac1z\\right|=\\dfrac1{|z|}$."], correction: `$\\left|\\dfrac1z\\right|=\\dfrac1{${r}}=${nb(1 / r, 4)}$.`, solution: `1/${r}`, fausse: String(r) };
    };
    const d2: DefiGen = (g) => {
      const rng = generateur(g * 53 + 2);
      const a = entierEntre(rng, 1, 5);
      return { niveau: 2, enonce: `Un complexe $z$ a pour argument $\\dfrac{${a === 1 ? "" : a}\\pi}{6}$. Donne un argument de $\\dfrac1z$ (en radians, par exemple $-\\pi/2$).`, saisie: { type: "texte", placeholder: "ex. -π/3" }, verifier: verifAngle((-a * Math.PI) / 6, "Passer à l'inverse change l'argument en son opposé.", "", true), indices: ["$z\\times\\frac1z=1$, et $\\arg1=0$."], correction: `$\\arg\\dfrac1z=-\\arg z=-\\dfrac{${a}\\pi}{6}$.`, solution: `-${a}π/6`, fausse: `${a}π/6` };
    };
    const d3: DefiGen = (g) => {
      const rng = generateur(g * 59 + 3);
      const s = choisir(rng, [1, -1]);
      const n = choisir(rng, [2, 3, 4, 6]);
      const res = puissanceMoivre(Math.SQRT2, (s * Math.PI) / 4, -n);
      const zn = res.ok ? res.zn : { re: 0, im: 0 };
      return { niveau: 3, enonce: `Calcule $(1${s > 0 ? "+" : "-"}i)^{-${n}}$ (forme algébrique, par exemple $-0{,}25$ ou $0{,}5i$).`, saisie: { type: "texte", placeholder: "ex. -0,25" }, verifier: verifComplexe(zn, "Module $(\\sqrt2)^{-n}$, argument $-n\\times(\\pm45^\\circ)$."), indices: ["$|1\\pm i|=\\sqrt2$ et $\\arg=\\pm\\frac\\pi4$.", "Applique Moivre avec l'exposant négatif."], correction: `$1${s > 0 ? "+" : "-"}i=\\sqrt2\\,e^{${s > 0 ? "" : "-"}i\\pi/4}$, donc $(1${s > 0 ? "+" : "-"}i)^{-${n}}=2^{-${n / 2}}e^{${s > 0 ? "-" : ""}i${n}\\pi/4}=${texComplexe(zn)}$.`, solution: chaineComplexe(zn.re, zn.im), fausse: "7" };
    };
    const d4: DefiGen = (g) => {
      const rng = generateur(g * 61 + 4);
      const a = entierEntre(rng, 1, 5);
      const n = entierEntre(rng, 2, 3);
      const res = puissanceMoivre(2, (a * Math.PI) / 6, -n);
      const zn = res.ok ? res.zn : { re: 0, im: 0 };
      return { niveau: 4, enonce: `Un complexe $z$ a pour module $2$ et pour argument $\\dfrac{${a === 1 ? "" : a}\\pi}{6}$. Écris $z^{-${n}}$ sous forme algébrique (décimaux acceptés).`, saisie: { type: "texte", placeholder: "ex. 0,125-0,2i" }, verifier: verifComplexe(zn, `Module $2^{-${n}}=${nb(Math.pow(2, -n), 4)}$, argument $-${n}\\times\\frac{${a}\\pi}{6}$.`), indices: [`Le module de $z^{-${n}}$ est $2^{-${n}}$.`, `Son argument est $-\\dfrac{${n * a}\\pi}{6}$.`], correction: `$z^{-${n}}=2^{-${n}}\\left(\\cos\\dfrac{${n * a}\\pi}{6}-i\\sin\\dfrac{${n * a}\\pi}{6}\\right)\\approx ${texComplexe(zn)}$.`, solution: chaineComplexe(zn.re, zn.im), fausse: "0" };
    };
    const d5: DefiGen = (g) => {
      const rng = generateur(g * 67 + 5);
      const [a, b] = choisir(rng, [[3, 4], [4, 3], [6, 8], [5, 12], [8, 6]] as const);
      const m2 = a * a + b * b;
      return { niveau: 5, enonce: `Calcule $\\dfrac1{${a}+${b}i}$ en utilisant $\\dfrac1z=\\dfrac{\\bar z}{|z|^2}$ (décimaux acceptés).`, saisie: { type: "texte", placeholder: "ex. 0,12-0,16i" }, verifier: verifComplexe({ re: a / m2, im: -b / m2 }, `Calcule $|z|^2=${m2}$ puis divise le conjugué par ce nombre.`), indices: [`$|z|^2=${a}^2+${b}^2=${m2}$.`, `Le conjugué de $z$ est $${a}-${b}i$.`], correction: `$\\dfrac1z=\\dfrac{${a}-${b}i}{${m2}}=${nb(a / m2, 4)}-${nb(b / m2, 4)}i$.`, solution: chaineComplexe(a / m2, -b / m2), fausse: `${a}-${b}i` };
    };
    return [d1, d2, d3, d4, d5];
  })(),
};

export default function E03(props: PropsExperience) {
  return <Cadre spec={SPEC} {...props} />;
}
export { SPEC };
