"use client";

import { useEffect, useState } from "react";
import { IconPlayerPause, IconPlayerPlay } from "@tabler/icons-react";

import { Bouton, COULEURS, Curseur, PlanSvg, Stepper, borneNette, sup } from "@/components/labo-moivre/ui";
import { depuisPolaire, enRadians } from "@/lib/complexes";
import { texNombre } from "@/lib/complexesTex";
import { choisir, entierEntre, generateur, nb, pgcd, reduireAngle } from "@/lib/moivre12/outils";
import { verifChoix, verifEntier, verifReel, verifComplexe } from "@/lib/moivre12/reponses";
import { useMouvementReduit } from "@/lib/useMouvementReduit";
import Cadre from "../Cadre";
import { Alerte, Legende } from "../commun";
import type { PropsExperience } from "../Lab12";
import type { DefiGen, Etape, ExperienceSpec, PropsVue } from "../types";

interface P {
  r: number;
  thetaDeg: number;
  nb: number;
  relier: boolean;
  vitesse: 0 | 1 | 2;
}
const DEF: P = { r: 1, thetaDeg: 60, nb: 6, relier: false, vitesse: 1 };
const UN_RADIAN = 180 / Math.PI;
const PAUSES = [1600, 900, 450];
const NOMS_VITESSE = ["Lente", "Normale", "Rapide"];
const NB_MAX = 24;

const module_k = (p: P, k: number) => Math.pow(p.r, k);
const puiss = (p: P, k: number) => depuisPolaire(module_k(p, k), k * enRadians(p.thetaDeg));

function Vue({ p, etape }: PropsVue<P>) {
  const m = Math.min(p.nb, 6);
  const kMax = etape === null ? p.nb : etape <= m + 1 ? etape - 1 : p.nb;
  const pts = Array.from({ length: Math.max(0, kMax + 1) }, (_, k) => ({ k, z: puiss(p, k) }));
  const maxMod = Math.max(1.2, ...pts.map((q) => Math.hypot(q.z.re, q.z.im)));
  const B = borneNette(maxMod * 1.25);
  const relier = etape === null ? p.relier : etape > m + 1 && p.relier;
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <PlanSvg
        bornes={{ xmin: -B, xmax: B, ymin: -B, ymax: B }}
        unite={Math.min(40, 330 / (2 * B))}
        etiquette="Plan complexe : puissances successives de z"
        points={[]}
        dessous={(o) => (
          <g>
            <circle cx={o.X(0)} cy={o.Y(0)} r={o.L(1)} fill="none" stroke="#94a3b8" strokeWidth={1.3} strokeDasharray="3 4" />
            {relier && pts.length > 1 && <polyline points={pts.map((q) => o.P(q.z)).join(" ")} fill="none" stroke="#94a3b8" strokeWidth={1.4} strokeDasharray="4 4" />}
          </g>
        )}
        dessus={(o) => (
          <g>
            {pts.map((q) => {
              const dernier = q.k === kMax;
              return (
                <g key={q.k}>
                  <circle cx={o.X(q.z.re)} cy={o.Y(q.z.im)} r={dernier ? 7 : 5} fill={q.k === 0 ? COULEURS.gris : dernier ? COULEURS.resultat : COULEURS.z} stroke="#fff" strokeWidth={2} />
                  {(pts.length <= 13 || q.k % 2 === 0 || dernier) && (
                    <text x={o.X(q.z.re) + 8} y={o.Y(q.z.im) - 8} fontSize={12} fontWeight={700} fill={dernier ? COULEURS.resultat : COULEURS.z} stroke="#fff" strokeWidth={3} paintOrder="stroke">
                      {`z${sup(q.k)}`}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        )}
      />
      <Legende items={[{ couleur: COULEURS.gris, texte: "z⁰ = 1" }, { couleur: COULEURS.z, texte: "puissances déjà placées" }, { couleur: COULEURS.resultat, texte: "dernière puissance" }]} />
      <p className="m-0 text-xs text-fh-ardoise/80">Le cercle en pointillés est le cercle unité. {p.relier && "La ligne brisée est seulement un guide visuel : seuls les points isolés sont les puissances."}</p>
    </div>
  );
}

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  const [lancee, setAuto] = useState(false);
  const reduit = useMouvementReduit();
  const auto = lancee && p.nb < NB_MAX; // arrêt automatique en fin de course, sans setState dans l'effet
  useEffect(() => {
    if (!auto) return;
    const t = setTimeout(() => setP({ ...p, nb: p.nb + 1 }), PAUSES[p.vitesse]);
    return () => clearTimeout(t);
  }, [auto, p, setP]);
  const peutR = (r: number, n: number) => Math.pow(r, n) <= 5000;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        <Curseur etiquette="Module r" valeur={p.r} min={0.3} max={1.6} pas={0.05} onChange={(r) => peutR(r, p.nb) && setP({ ...p, r })} />
        <Curseur etiquette="Argument θ" valeur={p.thetaDeg} min={-180} max={180} pas={1} decimales={0} unite="degrés" onChange={(thetaDeg) => setP({ ...p, thetaDeg })} />
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-fh-ardoise/80">Nombre de puissances</span>
          <Stepper etiquette="Dernière puissance affichée" valeur={p.nb} min={1} max={NB_MAX} onChange={(n) => peutR(p.r, n) && setP({ ...p, nb: n })} />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {auto ? (
          <Bouton onClick={() => setAuto(false)}><IconPlayerPause size={18} aria-hidden="true" /> Pause</Bouton>
        ) : (
          <Bouton variante="plein" disabled={reduit} onClick={() => { setP({ ...p, nb: 1 }); setAuto(true); }}><IconPlayerPlay size={18} aria-hidden="true" /> Lecture automatique</Bouton>
        )}
        <Bouton onClick={() => { setAuto(false); setP({ ...p, nb: Math.max(1, p.nb - 1) }); }} disabled={p.nb <= 1}>Revenir d&apos;une puissance</Bouton>
        <label className="flex min-h-11 items-center gap-2 text-sm text-fh-ardoise">
          Vitesse
          <select value={p.vitesse} onChange={(e) => setP({ ...p, vitesse: Number(e.target.value) as 0 | 1 | 2 })} className="min-h-11 rounded-lg border border-fh-sable bg-white px-2">
            {NOMS_VITESSE.map((v, i) => <option key={v} value={i}>{v}</option>)}
          </select>
        </label>
        <label className="flex min-h-11 items-center gap-2 text-sm text-fh-ardoise">
          <input type="checkbox" checked={p.relier} onChange={(e) => setP({ ...p, relier: e.target.checked })} className="h-5 w-5" />
          Relier les points (guide visuel)
        </label>
      </div>
      {reduit && <p className="m-0 text-xs text-fh-ardoise/70">Animation automatique désactivée (préférence « réduire les animations ») : utilise « Nombre de puissances ».</p>}
    </div>
  );
}

function comportement(p: P): string {
  if (Math.abs(p.r - 1) < 1e-9) return "Module égal à 1 : toutes les puissances restent sur le cercle unité.";
  return p.r > 1 ? "Module supérieur à 1 : les puissances s'éloignent de l'origine." : "Module strictement compris entre 0 et 1 : les puissances se rapprochent de l'origine.";
}
function retour(p: P): string | null {
  if (Math.abs(p.r - 1) > 1e-9) return null;
  if (Math.abs(p.thetaDeg - UN_RADIAN) < 1e-6) return "Avec θ = 1 radian, le quotient θ/(2π) est irrationnel : aucune puissance n'est égale à 1 (aucun retour exact).";
  if (Number.isInteger(p.thetaDeg) && p.thetaDeg !== 0) {
    const n = 360 / pgcd(360, p.thetaDeg);
    return `Avec θ = ${p.thetaDeg}° (multiple rationnel de π), on revient à z⁰ = 1 pour n = ${n} (puis périodiquement) : ${n} points distincts.`;
  }
  return p.thetaDeg === 0 ? "θ = 0 : toutes les puissances valent 1." : null;
}

function Lecture({ p }: { p: P }) {
  const lignes = Array.from({ length: Math.min(p.nb, NB_MAX) + 1 }, (_, k) => k);
  const ret = retour(p);
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <p className="m-0 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-fh-ardoise">{comportement(p)}</p>
      {ret && <p className="m-0 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-fh-ardoise">{ret}</p>}
      <div className="max-h-72 overflow-auto rounded-xl border border-fh-sable bg-white">
        <table className="w-full border-collapse text-left text-xs sm:text-sm" aria-label="Puissances successives">
          <thead className="sticky top-0 bg-slate-100"><tr><th className="p-2">k</th><th className="p-2">Module</th><th className="p-2">Argument</th><th className="p-2">Forme exponentielle</th></tr></thead>
          <tbody>
            {lignes.map((k) => (
              <tr key={k} className="border-t border-fh-sable">
                <td className="p-2 font-bold">{k}</td>
                <td className="p-2">{nb(module_k(p, k), 3)}</td>
                <td className="p-2">{nb(reduireAngle(k * enRadians(p.thetaDeg)).reduit * UN_RADIAN, 1)}°</td>
                <td className="p-2">{nb(module_k(p, k), 3)}·e^(i·{nb(k * p.thetaDeg, 1)}°)</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {Math.pow(p.r, p.nb) > 5000 && <Alerte>Module trop grand : réduis r ou le nombre de puissances.</Alerte>}
    </div>
  );
}

function etapes(p: P): Etape[] {
  const m = Math.min(p.nb, 6);
  const th = texNombre(p.thetaDeg, 0);
  const liste: Etape[] = [{ que: "On place $z^0=1$, point de départ.", pourquoi: "Toute suite de puissances commence à $z^0=1$, sur l'axe réel.", obtient: "Le point $1$ (module 1, argument 0).", tex: ["z^0=1"] }];
  for (let k = 1; k <= m; k++) {
    liste.push({
      que: `On multiplie $z^${k - 1}$ par $z$ pour obtenir $z^${k}$.`,
      pourquoi: `Multiplier par $z$ multiplie le module par $r=${texNombre(p.r)}$ et ajoute $\\theta=${th}^\\circ$ à l'argument.`,
      obtient: `$z^${k}$ : module $${texNombre(module_k(p, k))}$, argument $${texNombre(k * p.thetaDeg, 0)}^\\circ$.`,
      tex: [`z^{${k}}=${texNombre(p.r)}^{${k}}\\,e^{i\\,${texNombre(k * p.thetaDeg, 0)}^\\circ}`],
    });
  }
  liste.push({ que: `On affiche toutes les puissances jusqu'à $z^{${p.nb}}$.`, pourquoi: "On regarde la forme de l'ensemble, pas seulement chaque point.", obtient: comportement(p).replace(/^Module/, "Le module") });
  return liste;
}

const fam = (r: number, deg: number, n: number): P => ({ ...DEF, r, thetaDeg: deg, nb: n });

const SPEC: ExperienceSpec<P> = {
  id: "moivre-puissances",
  objectif: "Place $z^0,z^1,z^2,\\dots,z^n$ dans le plan et compare trois situations : module égal à 1, supérieur à 1, compris entre 0 et 1.",
  defaut: DEF,
  exemples: [
    { libelle: "Situation A : r = 1", p: fam(1, 60, 8) },
    { libelle: "Situation B : r > 1", p: fam(1.2, 40, 12) },
    { libelle: "Situation C : 0 < r < 1", p: fam(0.85, 40, 14) },
    { libelle: "Puissances de i", p: fam(1, 90, 8) },
    { libelle: "θ = 1 radian", p: fam(1, UN_RADIAN, 12) },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  guidees: [
    {
      titre: "Le cycle des puissances de i",
      objectif: "Découvrir que les puissances de $i$ se répètent tous les 4 pas.",
      consigne: "Le réglage est $z=i$ (module 1, argument $90^\\circ$) avec 8 puissances.",
      preset: fam(1, 90, 8),
      manipulation: "Avance d'une puissance à la fois avec le bouton « + » du nombre de puissances et regarde où tombe chaque nouveau point.",
      observation: "Que remarques-tu sur les points $z^4$, $z^5$, $z^6$ par rapport à $z^0$, $z^1$, $z^2$ ?",
      question: { enonce: "Que vaut $i^{10}$ ?", saisie: { type: "texte", placeholder: "ex. i" }, verifier: verifComplexe({ re: -1, im: 0 }, "Divise 10 par 4 : le reste donne la position dans le cycle."), solution: "-1", fausse: "i" },
      explication: "Les puissances de $i$ valent $1,i,-1,-i$ puis recommencent. Comme $10=4\\times2+2$, on a $i^{10}=i^2=-1$.",
      propriete: "i^{n+4}=i^n \\quad\\text{donc}\\quad i^n=i^{r}\\ \\text{où } r \\text{ est le reste de } n \\text{ par } 4",
    },
    {
      titre: "Argument π/3",
      objectif: "Compter les points distincts quand l'argument est $60^\\circ$.",
      consigne: "Le réglage est $|z|=1$, $\\theta=60^\\circ$ ; augmente le nombre de puissances jusqu'à 12.",
      preset: fam(1, 60, 6),
      manipulation: "Monte le nombre de puissances à 12 et observe si de nouveaux points apparaissent après $z^6$.",
      observation: "À partir de quelle puissance les points se superposent-ils à ceux déjà tracés ?",
      question: { enonce: "Combien de points distincts occupent les puissances $z^0,z^1,z^2,\\dots$ ?", saisie: { type: "texte", placeholder: "un entier" }, verifier: verifEntier(6, "Il faut $n\\times60^\\circ$ multiple de $360^\\circ$."), solution: "6", fausse: "12" },
      explication: "On a $z^6=e^{i2\\pi}=1$ : après 6 pas on revient au départ, donc 6 points distincts (un hexagone).",
      propriete: "\\left(e^{i\\pi/3}\\right)^6=e^{2i\\pi}=1",
    },
    {
      titre: "Module inférieur à 1",
      objectif: "Voir un module inférieur à 1 faire tendre les puissances vers l'origine.",
      consigne: "Le réglage est $r=0{,}85$, $\\theta=40^\\circ$, 14 puissances.",
      preset: fam(0.85, 40, 14),
      manipulation: "Fais défiler les puissances : compare la distance de $z^2$ et de $z^{14}$ à l'origine.",
      observation: "Les points se rapprochent-ils ou s'éloignent-ils de l'origine ?",
      question: { enonce: "Que font les puissances de $z$ quand $0<|z|<1$ ?", saisie: { type: "choix", options: [{ id: "a", libelle: "Elles s'éloignent de l'origine" }, { id: "b", libelle: "Elles se rapprochent de l'origine" }, { id: "c", libelle: "Elles restent sur le cercle unité" }] }, verifier: verifChoix("b", { a: "Ce serait le cas pour $|z|>1$.", b: "$|z^n|=|z|^n$ diminue quand $|z|<1$.", c: "Ce serait le cas pour $|z|=1$." }), solution: "b", fausse: "a" },
      explication: "Le module de $z^n$ est $r^n$ ; si $0<r<1$, il décroît vers 0 : les points s'enroulent en spirale vers l'origine.",
      propriete: "0<r<1 \\Rightarrow r^n\\longrightarrow 0",
    },
  ],
  defis: ((): DefiGen[] => {
    const d1: DefiGen = (g) => {
      const rng = generateur(g * 29 + 1);
      const n = entierEntre(rng, 5, 43);
      const cycle = ["1", "i", "-1", "-i"];
      return { niveau: 1, enonce: `Que vaut $i^{${n}}$ ? (réponds $1$, $i$, $-1$ ou $-i$)`, saisie: { type: "texte", placeholder: "ex. -i" }, verifier: (s) => {
        const att = cycle[n % 4];
        const t = s.trim().replace("−", "-").replace(/\s/g, "");
        return t === att ? { ok: true, message: `Bravo ! $i^{${n}}=${att}$.` } : { ok: false, message: "Ce n'est pas cela. Les puissances de $i$ se répètent tous les 4 pas : regarde le reste de $n$ dans la division par 4." };
      }, indices: ["Écris $n=4q+r$ avec $r\\in\\{0,1,2,3\\}$.", "$i^4=1$."], correction: `$${n}=4\\times${Math.floor(n / 4)}+${n % 4}$, donc $i^{${n}}=(i^4)^{${Math.floor(n / 4)}}\\,i^{${n % 4}}=i^{${n % 4}}=${cycle[n % 4]}$.`, solution: cycle[n % 4], fausse: cycle[(n + 1) % 4] };
    };
    const d2: DefiGen = (g) => {
      const rng = generateur(g * 31 + 2);
      const m = choisir(rng, [3, 4, 6, 8, 12]);
      return { niveau: 2, enonce: `Un complexe $z$ de module 1 a pour argument $\\dfrac{2\\pi}{${m}}$. Quel est le plus petit entier $n\\geqslant1$ tel que $z^n=1$ ?`, saisie: { type: "texte", placeholder: "un entier" }, verifier: verifEntier(m, `Il faut $n\\times\\frac{2\\pi}{${m}}=2\\pi k$.`, ""), indices: ["Cherche $n$ tel que $n\\theta$ soit un multiple de $2\\pi$."], correction: `$z^n=e^{i\\,2\\pi n/${m}}=1$ exactement quand $n/${m}$ est entier : le plus petit $n\\geqslant1$ est $${m}$.`, solution: String(m), fausse: String(m + 1) };
    };
    const d3: DefiGen = (g) => {
      const rng = generateur(g * 37 + 3);
      const r = choisir(rng, [2, 0.5, 3]);
      const n = entierEntre(rng, 3, 6);
      const v = Math.pow(r, n);
      return { niveau: 3, enonce: `Un complexe $z$ a pour module $${r === 0.5 ? "\\dfrac12" : r}$. Quel est le module de $z^{${n}}$ ? (décimal ou fraction, par exemple $0{,}25$ ou $1/4$)`, saisie: { type: "texte", placeholder: "un nombre" }, verifier: verifReel(v, `Élève le module à la puissance ${n}.`), indices: ["$|z^n|=|z|^n$."], correction: `$|z^{${n}}|=\\left(${r === 0.5 ? "\\tfrac12" : r}\\right)^{${n}}=${nb(v, 5)}$. ${r > 1 ? "Les puissances s'éloignent de l'origine." : "Les puissances se rapprochent de l'origine."}`, solution: String(v), fausse: String(r * n + 0.1) };
    };
    const d4: DefiGen = (g) => {
      const rng = generateur(g * 41 + 4);
      const m = choisir(rng, [5, 7, 8, 9, 10, 12]);
      const cands = Array.from({ length: m - 1 }, (_, i) => i + 1).filter((a) => pgcd(a, m) === 1);
      const a = choisir(rng, cands);
      return { niveau: 4, enonce: `Un complexe $z$ de module 1 a pour argument $\\dfrac{2\\pi\\times${a}}{${m}}$. Combien de points distincts occupent les puissances $z^0,z^1,z^2,\\dots$ ?`, saisie: { type: "texte", placeholder: "un entier" }, verifier: verifEntier(m, "Les puissances reviennent sur 1 au premier $n$ tel que $n\\theta\\equiv0\\pmod{2\\pi}$.", ""), indices: [`Les entiers $${a}$ et $${m}$ n'ont aucun diviseur commun.`, "Le nombre de points distincts est le plus petit $n\\geqslant1$ tel que $z^n=1$."], correction: `$z^n=1\\iff ${a}n/${m}\\in\\mathbb Z$. Comme ${a} et ${m} sont premiers entre eux, ${m} divise $n$ : le plus petit est $n=${m}$, donc ${m} points distincts.`, solution: String(m), fausse: String(m + 2) };
    };
    const d5: DefiGen = (g) => {
      const rng = generateur(g * 43 + 5);
      const [a, b] = choisir(rng, [[3, 4], [2, 3], [5, 6], [3, 8], [4, 5], [7, 6], [3, 10]] as const);
      const n = (2 * b) / pgcd(a, 2 * b);
      return { niveau: 5, enonce: `Un complexe $z$ de module 1 a pour argument $\\dfrac{${a}\\pi}{${b}}$. Quel est le plus petit entier $n\\geqslant1$ tel que $z^n=1$ ?`, saisie: { type: "texte", placeholder: "un entier" }, verifier: verifEntier(n, `Il faut $n\\times\\frac{${a}\\pi}{${b}}$ multiple de $2\\pi$, soit $\\frac{${a}n}{${2 * b}}$ entier.`, ""), indices: [`On veut $\\dfrac{${a}n}{${2 * b}}\\in\\mathbb Z$.`, `Simplifie la fraction $\\dfrac{${a}}{${2 * b}}$ avec le PGCD de ${a} et ${2 * b}.`], correction: `$z^n=1\\iff n\\dfrac{${a}\\pi}{${b}}=2\\pi k\\iff \\dfrac{${a}n}{${2 * b}}=k$. Le PGCD de ${a} et ${2 * b} est ${pgcd(a, 2 * b)} : $n=${2 * b}/${pgcd(a, 2 * b)}=${n}$.`, solution: String(n), fausse: String(n + 1) };
    };
    return [d1, d2, d3, d4, d5];
  })(),
};

export default function E02(props: PropsExperience) {
  return <Cadre spec={SPEC} {...props} />;
}
export { SPEC };
