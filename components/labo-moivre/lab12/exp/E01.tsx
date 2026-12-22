"use client";

import { Arc, COULEURS, Curseur, Fleche, PlanSvg, Stepper, borneNette, sup } from "@/components/labo-moivre/ui";
import { depuisPolaire, enRadians, modC, argument, enDegres } from "@/lib/complexes";
import { texComplexe, texNombre } from "@/lib/complexesTex";
import { puissanceMoivre } from "@/lib/moivreEuler";
import { chaineComplexe, entierEntre, choisir, generateur, nb, reduireAngle } from "@/lib/moivre12/outils";
import { verifAngle, verifComplexe, verifEntier, verifReel } from "@/lib/moivre12/reponses";
import Cadre from "../Cadre";
import { Alerte, Legende, Resultats } from "../commun";
import type { PropsExperience } from "../Lab12";
import type { DefiGen, Etape, ExperienceSpec, PropsVue } from "../types";

interface P {
  r: number;
  thetaDeg: number;
  n: number;
  voirZ: boolean;
  voirZn: boolean;
  voirAngles: boolean;
}
const DEF: P = { r: Math.SQRT2, thetaDeg: 45, n: 4, voirZ: true, voirZn: true, voirAngles: true };
const COUL_N = COULEURS.resultat;

function cadre(p: P): number {
  const res = puissanceMoivre(p.r, enRadians(p.thetaDeg), p.n);
  return borneNette(Math.max(2.2, p.r, res.ok ? res.moduleN : 1));
}

function Vue({ p, setP, etape }: PropsVue<P>) {
  const th = enRadians(p.thetaDeg);
  const res = puissanceMoivre(p.r, th, p.n);
  const B = cadre(p);
  const e = etape ?? 99; // exploration libre : tout est révélé selon les cases cochées
  const libre = etape === null;
  const montrerZ = libre ? p.voirZ : e >= 1;
  const montrerZn = libre ? p.voirZn : e >= 7;
  const cercleR = (libre ? p.voirAngles : e >= 2) && res.ok;
  const angles = libre ? p.voirAngles : e >= 3;
  const points = [];
  if (montrerZ && res.ok) points.push({ id: "z", z: res.z, couleur: COULEURS.z, etiquette: "z", deplacable: libre });
  if (montrerZn && res.ok && p.n !== 1) points.push({ id: "zn", z: res.zn, couleur: COUL_N, etiquette: `z${sup(p.n)}` });
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <PlanSvg
        bornes={{ xmin: -B, xmax: B, ymin: -B, ymax: B }}
        unite={Math.min(40, 330 / (2 * B))}
        etiquette="Plan complexe : z et sa puissance zⁿ"
        aimant={0.05}
        points={points}
        onDeplacer={
          libre
            ? (id, z) => {
                if (id !== "z") return;
                const r = modC(z);
                if (r < 0.05) return;
                if (Math.pow(r, p.n) > 2000) return;
                setP({ ...p, r, thetaDeg: enDegres(argument(z) ?? 0) });
              }
            : undefined
        }
        dessous={(o) => (
          <g>
            {res.ok && cercleR && (
              <>
                <circle cx={o.X(0)} cy={o.Y(0)} r={o.L(res.r)} fill="none" stroke={COULEURS.z} strokeWidth={1.2} strokeDasharray="4 4" opacity={0.7} />
                {p.n !== 1 && e >= (libre ? 0 : 5) && <circle cx={o.X(0)} cy={o.Y(0)} r={o.L(res.moduleN)} fill="none" stroke={COUL_N} strokeWidth={1.2} strokeDasharray="4 4" opacity={0.7} />}
              </>
            )}
          </g>
        )}
        dessus={(o) =>
          res.ok ? (
            <g>
              {montrerZ && <Fleche o={o} de={{ re: 0, im: 0 }} vers={res.z} couleur={COULEURS.z} />}
              {montrerZn && p.n !== 1 && <Fleche o={o} de={{ re: 0, im: 0 }} vers={res.zn} couleur={COUL_N} />}
              {angles && montrerZ && <Arc o={o} centre={{ re: 0, im: 0 }} rayon={Math.min(B * 0.22, Math.max(0.3, res.r * 0.45))} a1={0} a2={th} couleur={COULEURS.z} />}
              {angles && montrerZn && (libre || e >= 6) && p.n !== 1 && (
                <Arc o={o} centre={{ re: 0, im: 0 }} rayon={Math.min(B * 0.34, Math.max(0.5, res.r * 0.65))} a1={0} a2={Math.max(-14, Math.min(14, res.angleTotal))} couleur={COUL_N} epaisseur={2.5} />
              )}
            </g>
          ) : null
        }
      />
      <Legende items={[{ couleur: COULEURS.z, texte: "z (module r, argument θ)" }, { couleur: COUL_N, texte: "zⁿ (module rⁿ, argument nθ)" }]} />
    </div>
  );
}

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  const case_ = (cle: "voirZ" | "voirZn" | "voirAngles", lib: string) => (
    <label className="flex min-h-11 items-center gap-2 text-sm text-fh-ardoise">
      <input type="checkbox" checked={p[cle]} onChange={(ev) => setP({ ...p, [cle]: ev.target.checked })} className="h-5 w-5" />
      {lib}
    </label>
  );
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        <Curseur etiquette="Module r" valeur={p.r} min={0.3} max={2.5} pas={0.05} onChange={(r) => setP({ ...p, r: Math.pow(r, p.n) > 2000 ? p.r : r })} />
        <Curseur etiquette="Argument θ" valeur={p.thetaDeg} min={-180} max={180} pas={1} decimales={0} unite="degrés" onChange={(thetaDeg) => setP({ ...p, thetaDeg })} />
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-fh-ardoise/80">Exposant n</span>
          <Stepper etiquette="Exposant n" valeur={p.n} min={0} max={8} onChange={(n) => setP({ ...p, n: Math.pow(p.r, n) > 2000 ? p.n : n })} />
        </div>
      </div>
      <div className="flex flex-wrap gap-x-4">
        {case_("voirZ", "Afficher z")}
        {case_("voirZn", "Afficher zⁿ")}
        {case_("voirAngles", "Afficher modules et angles")}
      </div>
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  const th = enRadians(p.thetaDeg);
  const res = puissanceMoivre(p.r, th, p.n);
  if (!res.ok) return <Alerte>{res.erreur}</Alerte>;
  const { reduit, tours } = reduireAngle(res.angleTotal);
  return (
    <Resultats
      items={[
        { e: "z", tex: `z = ${texNombre(p.r)}\\,e^{i\\,${texNombre(p.thetaDeg, 0)}^\\circ} \\approx ${texComplexe(res.z)}` },
        { e: "Module : |zⁿ| = rⁿ", tex: `|z^{${p.n}}| = ${texNombre(p.r)}^{${p.n}} = ${texNombre(res.moduleN)}` },
        { e: "Argument : nθ", tex: `${p.n}\\times ${texNombre(p.thetaDeg, 0)}^\\circ = ${texNombre(p.n * p.thetaDeg, 0)}^\\circ \;(\\text{réduit : } ${texNombre(enDegres(reduit), 0)}^\\circ,\\ ${tours}\\text{ tour(s)})` },
        { e: "zⁿ (forme algébrique)", tex: `z^{${p.n}} \\approx ${texComplexe(res.zn)}` },
      ]}
    />
  );
}

function etapes(p: P): Etape[] {
  const th = enRadians(p.thetaDeg);
  const res = puissanceMoivre(p.r, th, p.n);
  if (!res.ok) return [];
  const { reduit } = reduireAngle(res.angleTotal);
  return [
    { que: "On place le complexe $z$ dans le plan.", pourquoi: "Avant de le puiser à une puissance, il faut savoir où il se trouve.", obtient: `Le point $z \\approx ${texComplexe(res.z)}$.`, tex: [`z \\approx ${texComplexe(res.z)}`] },
    { que: "On lit le module $r=|z|$ (distance à l'origine).", pourquoi: "Le module est la première donnée de la forme trigonométrique.", obtient: `$r=${texNombre(p.r)}$.`, tex: [`r=|z|=${texNombre(p.r)}`] },
    { que: "On lit l'argument $\\theta$ (angle avec l'axe réel).", pourquoi: "L'argument est la seconde donnée ; il dit dans quelle direction pointe $z$.", obtient: `$\\theta=${texNombre(p.thetaDeg, 0)}^\\circ$.`, tex: [`z=r\\,(\\cos\\theta+i\\sin\\theta),\\quad \\theta=${texNombre(p.thetaDeg, 0)}^\\circ`] },
    { que: "On écrit la formule de Moivre.", pourquoi: "Elle transforme une puissance en opérations simples sur $r$ et $\\theta$.", obtient: "$z^n=r^n(\\cos n\\theta+i\\sin n\\theta)$.", tex: ["z^n=r^n\\big(\\cos n\\theta+i\\sin n\\theta\\big)"] },
    { que: `On calcule $r^n$ avec $n=${p.n}$.`, pourquoi: "Le module d'un produit est le produit des modules.", obtient: `$r^{${p.n}}=${texNombre(res.moduleN)}$.`, tex: [`r^{${p.n}}=${texNombre(p.r)}^{${p.n}}=${texNombre(res.moduleN)}`] },
    { que: `On multiplie l'argument par $n=${p.n}$.`, pourquoi: "L'argument d'un produit est la somme des arguments : $n$ facteurs ajoutent $n$ fois $\\theta$.", obtient: `$n\\theta=${texNombre(p.n * p.thetaDeg, 0)}^\\circ$ (soit ${texNombre(enDegres(reduit), 0)}° une fois réduit).`, tex: [`n\\theta=${p.n}\\times${texNombre(p.thetaDeg, 0)}^\\circ=${texNombre(p.n * p.thetaDeg, 0)}^\\circ`] },
    { que: "On représente le résultat $z^n$.", pourquoi: "On compare la figure au calcul : même module, même angle.", obtient: `$z^{${p.n}}\\approx ${texComplexe(res.zn)}$.`, tex: [`z^{${p.n}}=${texNombre(res.moduleN)}\\,e^{i\\,${texNombre(p.n * p.thetaDeg, 0)}^\\circ}\\approx ${texComplexe(res.zn)}`] },
  ];
}

const SPEC: ExperienceSpec<P> = {
  id: "moivre-formule",
  objectif: "Élève un nombre complexe à une puissance et observe : le module est élevé à la puissance $n$, l'argument est multiplié par $n$.",
  defaut: DEF,
  exemples: [
    { libelle: "z = 1 + i, n = 4", p: { r: Math.SQRT2, thetaDeg: 45, n: 4, voirZ: true, voirZn: true, voirAngles: true } },
    { libelle: "z = 1 + i√3, n = 3", p: { r: 2, thetaDeg: 60, n: 3, voirZ: true, voirZn: true, voirAngles: true } },
    { libelle: "|z| = 1, θ = π/6, n = 5", p: { r: 1, thetaDeg: 30, n: 5, voirZ: true, voirZn: true, voirAngles: true } },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  guidees: [
    {
      titre: "z = 1 + i, n = 4",
      objectif: "Découvrir comment le module et l'argument de $z=1+i$ évoluent quand on calcule $z^4$.",
      consigne: "Le réglage de départ est $z=1+i$ (module $\\sqrt2$, argument $45^\\circ$) et $n=4$.",
      preset: { r: Math.SQRT2, thetaDeg: 45, n: 4, voirZ: true, voirZn: true, voirAngles: true },
      manipulation: "Fais passer $n$ de 1 à 4 avec le bouton « + » et regarde la longueur de la flèche orange et l'angle qu'elle fait avec l'axe réel.",
      observation: "Que remarques-tu sur la longueur de la flèche et sur son angle quand $n$ augmente ?",
      question: { enonce: "Quel est le module de $z^4$ ?", saisie: { type: "texte", placeholder: "ex. 4" }, verifier: verifReel(4, "Le module de $z^4$ est $|z|^4=(\\sqrt2)^4$."), solution: "4", fausse: "2" },
      explication: "On a $|z|=\\sqrt2$, donc $|z^4|=(\\sqrt2)^4=4$. L'argument est $4\\times45^\\circ=180^\\circ$ : $z^4=-4$.",
      propriete: "|z^n|=|z|^n \\quad\\text{et}\\quad \\arg(z^n)\\equiv n\\arg(z)\\pmod{2\\pi}",
    },
    {
      titre: "z = 1 + i√3, n = 3",
      objectif: "Voir un cas où $z^n$ tombe exactement sur l'axe réel.",
      consigne: "Le réglage est $z=1+i\\sqrt3$ (module 2, argument $60^\\circ$) et $n=3$.",
      preset: { r: 2, thetaDeg: 60, n: 3, voirZ: true, voirZn: true, voirAngles: true },
      manipulation: "Place $n$ successivement sur 1, 2 puis 3 et note la direction de la flèche orange à chaque fois.",
      observation: "Dans quelle direction pointe la flèche orange pour $n=3$ ? Pourquoi ?",
      question: { enonce: "Donne $z^3$ sous forme algébrique.", saisie: { type: "texte", placeholder: "ex. 5+2i" }, verifier: verifComplexe({ re: -8, im: 0 }, "Calcule $2^3$ et $3\\times60^\\circ$."), solution: "-8", fausse: "8" },
      explication: "Le module est $2^3=8$ et l'argument $3\\times60^\\circ=180^\\circ$ : la flèche pointe vers la gauche, $z^3=-8$.",
      propriete: "z^3=8\\,(\\cos\\pi+i\\sin\\pi)=-8",
    },
    {
      titre: "|z| = 1, θ = π/6, n variable",
      objectif: "Observer une puissance qui reste sur le cercle unité et découvrir quand elle revient sur l'axe réel.",
      consigne: "Le réglage est $|z|=1$, $\\theta=30^\\circ$ ; fais varier $n$ de 0 à 8.",
      preset: { r: 1, thetaDeg: 30, n: 2, voirZ: true, voirZn: true, voirAngles: true },
      manipulation: "Augmente $n$ de 1 en 1 jusqu'à ce que la flèche orange se pose sur l'axe réel négatif.",
      observation: "Que vaut le module de $z^n$ tout du long ? Pour quelle valeur de $n$ la flèche pointe-t-elle vers $-1$ ?",
      question: { enonce: "Quelle est la plus petite valeur de $n\\geqslant1$ pour laquelle $z^n=-1$ ?", saisie: { type: "texte", placeholder: "ex. 3" }, verifier: verifEntier(6, "Il faut $n\\times30^\\circ=180^\\circ$."), solution: "6", fausse: "3" },
      explication: "Le module reste 1. L'argument vaut $30^\\circ\\times n$ ; on obtient $180^\\circ$ pour $n=6$.",
      propriete: "\\left(e^{i\\pi/6}\\right)^6=e^{i\\pi}=-1",
    },
  ],
  defis: ((): DefiGen[] => {
    const ex1: DefiGen = (g) => {
      const rng = generateur(g * 11 + 1);
      const r = choisir(rng, [2, 3]);
      const n = entierEntre(rng, 2, 4);
      const v = Math.pow(r, n);
      return { niveau: 1, enonce: `Un complexe $z$ a pour module $${r}$ et pour argument $\\dfrac{\\pi}{4}$. Quel est le module de $z^{${n}}$ ?`, saisie: { type: "texte", placeholder: "un nombre" }, verifier: verifReel(v, `Le module est élevé à la puissance ${n} : $${r}^{${n}}$.`, `$|z^{${n}}|=${r}^{${n}}=${v}$.`), indices: ["Le module d'un produit est le produit des modules."], correction: `$|z^{${n}}|=|z|^{${n}}=${r}^{${n}}=${v}$.`, solution: String(v), fausse: String(v + 1) };
    };
    const ex2: DefiGen = (g) => {
      const rng = generateur(g * 13 + 2);
      const a = entierEntre(rng, 1, 5);
      const n = entierEntre(rng, 2, 5);
      const th = (a * Math.PI) / 6;
      const att = reduireAngle(n * th).reduit;
      return { niveau: 2, enonce: `Un complexe $z$ a pour argument $\\dfrac{${a === 1 ? "" : a}\\pi}{6}$. Donne un argument de $z^{${n}}$ dans $]-\\pi,\\pi]$ (écris par exemple $2\\pi/3$ ou $-\\pi/2$).`, saisie: { type: "texte", placeholder: "ex. -π/2" }, verifier: verifAngle(att, `Multiplie l'argument par ${n} puis ramène-le dans $]-\\pi,\\pi]$ en retirant des tours de $2\\pi$.`, "", true), indices: ["L'argument est multiplié par $n$.", "Retire $2\\pi$ autant de fois que nécessaire."], correction: `$${n}\\times\\dfrac{${a}\\pi}{6}=\\dfrac{${n * a}\\pi}{6}$, puis on retire des multiples de $2\\pi$ : on obtient $${nb(att / Math.PI, 4)}\\pi$.`, solution: `${att / Math.PI}π`, fausse: "π/7" };
    };
    const ex3: DefiGen = (g) => {
      const rng = generateur(g * 17 + 3);
      const z = choisir(rng, [[1, 1], [1, -1], [-1, 1]] as const);
      const n = choisir(rng, [4, 6, 8]);
      const th = Math.atan2(z[1], z[0]);
      const r = Math.SQRT2;
      const res = depuisPolaire(Math.pow(r, n), n * th);
      const zs = `${z[0]}${z[1] < 0 ? "-" : "+"}i`;
      return { niveau: 3, enonce: `Calcule $(${z[0]}${z[1] < 0 ? "-" : "+"}i)^{${n}}$ (forme algébrique, par exemple $-4$ ou $8i$).`, saisie: { type: "texte", placeholder: "ex. 16i" }, verifier: verifComplexe(res, "Passe par le module $\\sqrt2$ et l'argument $\\pm\\pi/4$ ou $3\\pi/4$ avant d'appliquer Moivre."), indices: ["$|z|=\\sqrt2$, et l'argument est un multiple de $\\pi/4$.", `Le module de $z^{${n}}$ vaut $(\\sqrt2)^{${n}}=${Math.pow(r, n).toFixed(0)}$.`], correction: `$z=${zs}$ a pour module $\\sqrt2$ et argument $${nb(th / Math.PI, 2)}\\pi$. Donc $z^{${n}}$ a pour module $${Math.round(Math.pow(r, n))}$ et pour argument $${nb((n * th) / Math.PI, 2)}\\pi$ : $z^{${n}}=${texComplexe(res)}$.`, solution: chaineComplexe(res.re, res.im), fausse: "0" };
    };
    const ex4: DefiGen = (g) => {
      const rng = generateur(g * 19 + 4);
      const b = choisir(rng, [5, 7, 8, 9, 10, 12]);
      const cands = Array.from({ length: b - 1 }, (_, i) => i + 1).filter((a) => {
        let x = a;
        let y = b;
        while (y) [x, y] = [y, x % y];
        return x === 1;
      });
      const a = choisir(rng, cands);
      return { niveau: 4, enonce: `Un complexe $z$ de module 1 a pour argument $\\dfrac{2\\pi\\times${a}}{${b}}$. Quel est le plus petit entier $n\\geqslant1$ tel que $z^n=1$ ?`, saisie: { type: "texte", placeholder: "un entier" }, verifier: verifEntier(b, "Il faut que $n\\theta$ soit un multiple de $2\\pi$ : cherche le plus petit $n$ tel que $n\\times\\frac{a}{b}$ soit entier."), indices: ["$z^n=1$ exige $n\\theta\\equiv0\\pmod{2\\pi}$.", `Les entiers $${a}$ et $${b}$ n'ont pas de diviseur commun.`], correction: `On veut $n\\times\\dfrac{2\\pi\\times${a}}{${b}}=2\\pi k$, soit $n\\times${a}=${b}k$. Comme ${a} et ${b} sont premiers entre eux, ${b} divise $n$ : le plus petit est $n=${b}$.`, solution: String(b), fausse: String(b + 1) };
    };
    const ex5: DefiGen = (g) => {
      const rng = generateur(g * 23 + 5);
      const k = choisir(rng, [1, 3, 5, 7]);
      const n = choisir(rng, [3, 5, 6]);
      const th = (k * Math.PI) / 4;
      const res = depuisPolaire(Math.pow(2, n), n * th);
      return { niveau: 5, enonce: `Un complexe $z$ a pour module $2$ et pour argument $\\dfrac{${k}\\pi}{4}$. Écris $z^{${n}}$ sous forme algébrique (valeurs exactes ou décimales).`, saisie: { type: "texte", placeholder: "ex. -32+32i" }, verifier: verifComplexe(res, `Module : $2^{${n}}=${Math.pow(2, n)}$ ; argument : ${n}×${k}π/4.`), indices: [`Le module de $z^{${n}}$ est $${Math.pow(2, n)}$.`, `L'argument de $z^{${n}}$ est $\\dfrac{${n * k}\\pi}{4}$ : ramène-le à un angle usuel.`], correction: `$|z^{${n}}|=${Math.pow(2, n)}$ et $\\arg z^{${n}}=\\dfrac{${n * k}\\pi}{4}\\equiv${nb(reduireAngle((n * k * Math.PI) / 4).reduit / Math.PI, 3)}\\pi$. D'où $z^{${n}}=${texComplexe(res)}$.`, solution: chaineComplexe(res.re, res.im), fausse: "1" };
    };
    return [ex1, ex2, ex3, ex4, ex5];
  })(),
};

export default function E01(props: PropsExperience) {
  return <Cadre spec={SPEC} {...props} />;
}
export { SPEC };
