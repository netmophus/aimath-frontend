"use client";

import { useEffect, useState } from "react";

import { Bouton, COULEURS, Curseur, Fleche, PlanSvg, Arc } from "@/components/labo-moivre/ui";
import { argument, enDegres, enRadians, expI } from "@/lib/complexes";
import { texAngle } from "@/lib/complexesTex";
import { texCx, texNet } from "@/lib/moivre12/eulerTex";
import { chaineComplexe, choisir, generateur, net } from "@/lib/moivre12/outils";
import { verifAngle, verifComplexe, verifReel } from "@/lib/moivre12/reponses";
import { useMouvementReduit } from "@/lib/useMouvementReduit";
import Cadre from "../Cadre";
import { Legende, Resultats } from "../commun";
import type { PropsExperience } from "../Lab12";
import type { DefiGen, Etape, ExperienceSpec, PropsVue } from "../types";

type VueEuler = "relation" | "cosinus" | "sinus" | "identite";
interface P {
  thetaDeg: number;
  vue: VueEuler;
}
const DEF: P = { thetaDeg: 60, vue: "relation" };
const VUES: Array<{ id: VueEuler; libelle: string }> = [
  { id: "relation", libelle: "Relation d'Euler" },
  { id: "cosinus", libelle: "Formule du cosinus" },
  { id: "sinus", libelle: "Formule du sinus" },
  { id: "identite", libelle: "Identité d'Euler" },
];
const B = 2.4;

function Vue({ p, setP, etape }: PropsVue<P>) {
  const th = enRadians(p.thetaDeg);
  const ep = expI(th);
  const em = expI(-th);
  const libre = etape === null;
  const e = etape ?? 99;
  const flags = libre
    ? {
        ep: true,
        proj: p.vue === "relation",
        em: p.vue === "cosinus" || p.vue === "sinus",
        somme: p.vue === "cosinus",
        diff: p.vue === "sinus",
        moinsUn: p.vue === "identite",
      }
    : { ep: e >= 1, proj: e >= 2, em: e >= 4, somme: e >= 5, diff: e >= 6, moinsUn: e >= 8 };
  const c = net(ep.re);
  const s = net(ep.im);
  const points = [];
  if (flags.ep) points.push({ id: "ep", z: ep, couleur: COULEURS.z, etiquette: "e^(iθ)", deplacable: libre });
  if (flags.em) points.push({ id: "em", z: em, couleur: COULEURS.w, etiquette: "e^(−iθ)" });
  if (flags.somme) points.push({ id: "somme", z: { re: 2 * c, im: 0 }, couleur: COULEURS.conjugue, etiquette: "2cos θ" });
  if (flags.diff) points.push({ id: "diff", z: { re: 0, im: 2 * s }, couleur: COULEURS.resultat, etiquette: "2i sin θ" });
  if (flags.moinsUn) points.push({ id: "m1", z: { re: -1, im: 0 }, couleur: COULEURS.alerte, etiquette: "e^(iπ) = −1" });
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <PlanSvg
        bornes={{ xmin: -B, xmax: B, ymin: -B, ymax: B }}
        unite={330 / (2 * B)}
        pas={1}
        aimant={0.01}
        etiquette="Cercle unité : e^(iθ), e^(−iθ), projections et sommes"
        points={points}
        onDeplacer={libre ? (id, z) => id === "ep" && setP({ ...p, thetaDeg: Math.round(enDegres(argument(z) ?? 0)) }) : undefined}
        dessous={(o) => <circle cx={o.X(0)} cy={o.Y(0)} r={o.L(1)} fill="none" stroke="#94a3b8" strokeWidth={1.4} />}
        dessus={(o) => (
          <g>
            {flags.ep && <Fleche o={o} de={{ re: 0, im: 0 }} vers={ep} couleur={COULEURS.z} />}
            {flags.ep && <Arc o={o} centre={{ re: 0, im: 0 }} rayon={0.35} a1={0} a2={th} couleur={COULEURS.z} />}
            {flags.proj && (
              <g>
                <line x1={o.X(c)} y1={o.Y(s)} x2={o.X(c)} y2={o.Y(0)} stroke={COULEURS.reel} strokeWidth={2} strokeDasharray="5 4" />
                <line x1={o.X(c)} y1={o.Y(s)} x2={o.X(0)} y2={o.Y(s)} stroke={COULEURS.imaginaire} strokeWidth={2} strokeDasharray="5 4" />
                <circle cx={o.X(c)} cy={o.Y(0)} r={4.5} fill={COULEURS.reel} />
                <circle cx={o.X(0)} cy={o.Y(s)} r={4.5} fill={COULEURS.imaginaire} />
                <text x={o.X(c)} y={o.Y(0) + (s >= 0 ? 17 : -9)} textAnchor="middle" fontSize={12} fontWeight={700} fill={COULEURS.reel} stroke="#fff" strokeWidth={3} paintOrder="stroke">cos θ</text>
                <text x={o.X(0) + 8} y={o.Y(s) + (c >= 0 ? 4 : 4)} fontSize={12} fontWeight={700} fill={COULEURS.imaginaire} stroke="#fff" strokeWidth={3} paintOrder="stroke">sin θ</text>
              </g>
            )}
            {flags.em && <Fleche o={o} de={{ re: 0, im: 0 }} vers={em} couleur={COULEURS.w} />}
            {flags.somme && (
              <g>
                <line x1={o.X(ep.re)} y1={o.Y(ep.im)} x2={o.X(2 * c)} y2={o.Y(0)} stroke={COULEURS.z} strokeWidth={1.5} strokeDasharray="4 4" />
                <line x1={o.X(em.re)} y1={o.Y(em.im)} x2={o.X(2 * c)} y2={o.Y(0)} stroke={COULEURS.w} strokeWidth={1.5} strokeDasharray="4 4" />
                <Fleche o={o} de={{ re: 0, im: 0 }} vers={{ re: 2 * c, im: 0 }} couleur={COULEURS.conjugue} epaisseur={3.5} />
              </g>
            )}
            {flags.diff && (
              <g>
                <Fleche o={o} de={em} vers={ep} couleur={COULEURS.resultat} epaisseur={2} />
                <Fleche o={o} de={{ re: 0, im: 0 }} vers={{ re: 0, im: 2 * s }} couleur={COULEURS.resultat} epaisseur={3.5} />
              </g>
            )}
            {flags.moinsUn && <Arc o={o} centre={{ re: 0, im: 0 }} rayon={0.6} a1={0} a2={Math.PI} couleur={COULEURS.alerte} epaisseur={2.5} />}
          </g>
        )}
      />
      <Legende
        items={[
          { couleur: COULEURS.z, texte: "e^(iθ)" },
          { couleur: COULEURS.w, texte: "e^(−iθ)" },
          { couleur: COULEURS.conjugue, texte: "somme : 2 cos θ (réel)" },
          { couleur: COULEURS.resultat, texte: "différence : 2i sin θ (imaginaire pur)" },
        ]}
      />
    </div>
  );
}

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  const [anim, setAnim] = useState(false);
  const reduit = useMouvementReduit();
  const enCours = anim && p.thetaDeg < 180;
  useEffect(() => {
    if (!enCours) return;
    const t = setTimeout(() => setP({ ...p, thetaDeg: Math.min(180, p.thetaDeg + 3) }), 40);
    return () => clearTimeout(t);
  }, [enCours, p, setP]);
  const lancer = () => {
    if (reduit) {
      setP({ vue: "identite", thetaDeg: 180 });
      return;
    }
    setP({ vue: "identite", thetaDeg: 0 });
    setAnim(true);
  };
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div role="group" aria-label="Représentation" className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
        {VUES.map((v) => (
          <button
            key={v.id}
            type="button"
            aria-pressed={p.vue === v.id}
            onClick={() => setP({ ...p, vue: v.id })}
            className={`min-h-11 rounded-xl border px-2 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${p.vue === v.id ? "border-2 border-fh-bleu-vif bg-sky-100 text-fh-bleu" : "border-fh-sable bg-white text-fh-ardoise hover:bg-sky-50"}`}
          >
            {v.libelle}
          </button>
        ))}
      </div>
      <Curseur etiquette="Angle θ" valeur={p.thetaDeg} min={-180} max={180} pas={1} decimales={0} unite="degrés" onChange={(thetaDeg) => { setAnim(false); setP({ ...p, thetaDeg }); }} />
      <div role="group" aria-label="Angles remarquables" className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-fh-ardoise/70">Angles remarquables :</span>
        {[0, 30, 45, 60, 90, 120, 180].map((d) => (
          <Bouton key={d} onClick={() => { setAnim(false); setP({ ...p, thetaDeg: d }); }}>{d}°</Bouton>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {enCours ? <Bouton onClick={() => setAnim(false)}>Arrêter la rotation</Bouton> : <Bouton variante="plein" onClick={lancer}>Faire tourner jusqu&apos;à θ = π</Bouton>}
      </div>
      {reduit && <p className="m-0 text-xs text-fh-ardoise/70">Animation automatique désactivée (préférence « réduire les animations ») : le point saute directement à θ = π.</p>}
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  const th = enRadians(p.thetaDeg);
  const ep = expI(th);
  const c = net(ep.re);
  const s = net(ep.im);
  return (
    <Resultats
      items={[
        { e: "Point e^(iθ)", tex: `e^{i\\theta}=\\cos\\theta+i\\sin\\theta=${texCx({ re: c, im: s })}` },
        { e: "Point e^(−iθ)", tex: `e^{-i\\theta}=\\cos\\theta-i\\sin\\theta=${texCx({ re: c, im: -s })}` },
        { e: "Somme", tex: `e^{i\\theta}+e^{-i\\theta}=2\\cos\\theta=${texNet(2 * c)}` },
        { e: "Différence", tex: `e^{i\\theta}-e^{-i\\theta}=2i\\sin\\theta=${texCx({ re: 0, im: 2 * s })}` },
      ]}
    />
  );
}

function etapes(p: P): Etape[] {
  const th = enRadians(p.thetaDeg);
  const ep = expI(th);
  const c = net(ep.re);
  const s = net(ep.im);
  const ang = texAngle(th);
  return [
    { que: "On place le point $e^{i\\theta}$ sur le cercle unité.", pourquoi: "Un point du cercle unité est repéré par l'angle $\\theta$ qu'il fait avec l'axe réel.", obtient: `Le point d'angle $\\theta=${ang}$.`, tex: [`\\theta=${ang}`] },
    { que: "On projette ce point sur les deux axes.", pourquoi: "L'abscisse et l'ordonnée d'un point du cercle sont par définition $\\cos\\theta$ et $\\sin\\theta$.", obtient: `$\\cos\\theta=${texNet(c)}$ et $\\sin\\theta=${texNet(s)}$.`, tex: [`\\cos\\theta=${texNet(c)},\\quad \\sin\\theta=${texNet(s)}`] },
    { que: "On écrit l'affixe du point avec ses deux projections.", pourquoi: "Partie réelle $=\\cos\\theta$, partie imaginaire $=\\sin\\theta$ : c'est la relation d'Euler.", obtient: "$e^{i\\theta}=\\cos\\theta+i\\sin\\theta$.", tex: ["e^{i\\theta}=\\cos\\theta+i\\sin\\theta"] },
    { que: "On place aussi le point $e^{-i\\theta}$.", pourquoi: "C'est le symétrique par rapport à l'axe réel : même cosinus, sinus opposé.", obtient: "$e^{-i\\theta}=\\cos\\theta-i\\sin\\theta$.", tex: ["e^{-i\\theta}=\\cos\\theta-i\\sin\\theta"] },
    { que: "On additionne les deux vecteurs.", pourquoi: "Les parties imaginaires $+\\sin\\theta$ et $-\\sin\\theta$ s'annulent : il ne reste que l'axe réel.", obtient: `$e^{i\\theta}+e^{-i\\theta}=2\\cos\\theta=${texNet(2 * c)}$.`, tex: ["e^{i\\theta}+e^{-i\\theta}=2\\cos\\theta"] },
    { que: "On soustrait les deux vecteurs.", pourquoi: "Les parties réelles $\\cos\\theta$ et $\\cos\\theta$ disparaissent : il reste un imaginaire pur.", obtient: `$e^{i\\theta}-e^{-i\\theta}=2i\\sin\\theta=${texCx({ re: 0, im: 2 * s })}$.`, tex: ["e^{i\\theta}-e^{-i\\theta}=2i\\sin\\theta"] },
    { que: "On divise par $2$ (somme) et par $2i$ (différence).", pourquoi: "Pour isoler $\\cos\\theta$ et $\\sin\\theta$ : la différence vaut $2i\\sin\\theta$, donc on la divise par $2i$.", obtient: "Les formules d'Euler pour le cosinus et le sinus.", tex: ["\\cos\\theta=\\dfrac{e^{i\\theta}+e^{-i\\theta}}{2},\\qquad \\sin\\theta=\\dfrac{e^{i\\theta}-e^{-i\\theta}}{2i}"] },
    { que: "On fait tourner le point jusqu'à $\\theta=\\pi$.", pourquoi: "En $\\theta=\\pi$ le point est à gauche du cercle : $\\cos\\pi=-1$ et $\\sin\\pi=0$.", obtient: "$e^{i\\pi}=-1$, donc $e^{i\\pi}+1=0$.", tex: ["e^{i\\pi}=\\cos\\pi+i\\sin\\pi=-1,\\qquad e^{i\\pi}+1=0"] },
  ];
}

const SPEC: ExperienceSpec<P> = {
  id: "euler-formules",
  objectif: "Un point du cercle unité s'écrit $e^{i\\theta}=\\cos\\theta+i\\sin\\theta$. Déplace-le, ajoute son symétrique $e^{-i\\theta}$ et découvre pourquoi le cosinus et le sinus s'écrivent avec des exponentielles.",
  defaut: DEF,
  exemples: [
    { libelle: "θ = π/3", p: { thetaDeg: 60, vue: "relation" } },
    { libelle: "θ = π/4 (cosinus)", p: { thetaDeg: 45, vue: "cosinus" } },
    { libelle: "θ = π/6 (sinus)", p: { thetaDeg: 30, vue: "sinus" } },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  guidees: [
    {
      titre: "La relation d'Euler",
      objectif: "Lire la partie réelle et la partie imaginaire de $e^{i\\theta}$ sur le cercle.",
      consigne: "Le réglage de départ est $\\theta=60^\\circ$, c'est-à-dire $\\theta=\\dfrac{\\pi}{3}$, en vue « Relation d'Euler ».",
      preset: { thetaDeg: 60, vue: "relation" },
      manipulation: "Déplace le point sur le cercle (au doigt, à la souris ou avec les flèches du clavier) ou utilise le curseur, puis compare la valeur de $\\sin\\theta$ avec la hauteur du point.",
      observation: "Que représentent la hauteur et la position horizontale du point ?",
      question: { enonce: "Quelle est la partie imaginaire de $e^{i\\pi/3}$ ?", saisie: { type: "texte", placeholder: "ex. 1/2" }, verifier: verifReel(Math.sqrt(3) / 2, "La partie imaginaire de $e^{i\\theta}$ est $\\sin\\theta$.", "La partie imaginaire est $\\sin\\frac{\\pi}{3}$."), solution: "√3/2", fausse: "1/2" },
      explication: "L'ordonnée du point d'angle $\\pi/3$ est $\\sin\\dfrac{\\pi}{3}=\\dfrac{\\sqrt3}{2}$ : $e^{i\\pi/3}=\\dfrac12+i\\dfrac{\\sqrt3}{2}$.",
      propriete: "e^{i\\theta}=\\cos\\theta+i\\sin\\theta",
    },
    {
      titre: "La formule du cosinus",
      objectif: "Voir que la somme de deux exponentielles opposées est un réel.",
      consigne: "Le réglage est $\\theta=45^\\circ$ en vue « Formule du cosinus » : la flèche verte est la somme des deux vecteurs.",
      preset: { thetaDeg: 45, vue: "cosinus" },
      manipulation: "Fais varier $\\theta$ et regarde la flèche verte : elle reste sur l'axe réel. Compare sa longueur à $\\cos\\theta$.",
      observation: "Pourquoi la somme des deux vecteurs reste-t-elle sur l'axe réel ?",
      question: { enonce: "Pour $\\theta=\\dfrac{\\pi}{4}$, que vaut $e^{i\\theta}+e^{-i\\theta}$ ?", saisie: { type: "texte", placeholder: "ex. 1" }, verifier: verifReel(Math.SQRT2, "La somme vaut $2\\cos\\theta$."), solution: "√2", fausse: "1" },
      explication: "Les parties imaginaires $\\sin\\theta$ et $-\\sin\\theta$ s'annulent, il reste $2\\cos\\theta=2\\times\\dfrac{\\sqrt2}{2}=\\sqrt2$.",
      propriete: "\\cos\\theta=\\dfrac{e^{i\\theta}+e^{-i\\theta}}{2}",
    },
    {
      titre: "La formule du sinus",
      objectif: "Voir que la différence de deux exponentielles opposées est un imaginaire pur.",
      consigne: "Le réglage est $\\theta=30^\\circ$ en vue « Formule du sinus » : la flèche orange part de $e^{-i\\theta}$ vers $e^{i\\theta}$.",
      preset: { thetaDeg: 30, vue: "sinus" },
      manipulation: "Fais varier $\\theta$ : la flèche orange reste verticale. Lis sa longueur sur l'axe imaginaire.",
      observation: "Pourquoi cette différence est-elle verticale, et par quoi faut-il la diviser pour retrouver $\\sin\\theta$ ?",
      question: { enonce: "Pour $\\theta=\\dfrac{\\pi}{6}$, que vaut $e^{i\\theta}-e^{-i\\theta}$ ?", saisie: { type: "texte", placeholder: "ex. 2i" }, verifier: verifComplexe({ re: 0, im: 1 }, "La différence vaut $2i\\sin\\theta$."), solution: "i", fausse: "2" },
      explication: "Les parties réelles s'annulent, il reste $2i\\sin\\theta=2i\\times\\dfrac12=i$. On divise par $2i$ pour obtenir $\\sin\\theta$.",
      propriete: "\\sin\\theta=\\dfrac{e^{i\\theta}-e^{-i\\theta}}{2i}",
    },
    {
      titre: "L'identité d'Euler",
      objectif: "Faire tourner le point jusqu'à $\\pi$ et découvrir la relation la plus célèbre des mathématiques.",
      consigne: "Le réglage est $\\theta=120^\\circ$ en vue « Identité d'Euler ».",
      preset: { thetaDeg: 120, vue: "identite" },
      manipulation: "Augmente $\\theta$ jusqu'à $180^\\circ$ (ou utilise le bouton « Faire tourner jusqu'à θ = π ») et regarde où se pose le point.",
      observation: "Où se trouve le point quand $\\theta=180^\\circ$ ?",
      question: { enonce: "Que vaut $e^{i\\pi}$ ?", saisie: { type: "texte", placeholder: "ex. 1" }, verifier: verifReel(-1, "Calcule $\\cos\\pi$ et $\\sin\\pi$."), solution: "-1", fausse: "1" },
      explication: "$\\cos\\pi=-1$ et $\\sin\\pi=0$, donc $e^{i\\pi}=-1$, soit $e^{i\\pi}+1=0$.",
      propriete: "e^{i\\pi}+1=0",
    },
  ],
  defis: ((): DefiGen[] => {
    const d1: DefiGen = (g) => {
      const rng = generateur(g * 31 + 1);
      const [lib, texA, re, im] = choisir(rng, [["\\dfrac{\\pi}{2}", "π/2", 0, 1], ["\\pi", "π", -1, 0], ["\\dfrac{3\\pi}{2}", "3π/2", 0, -1], ["2\\pi", "2π", 1, 0], ["-\\dfrac{\\pi}{2}", "-π/2", 0, -1]] as const);
      return { niveau: 1, enonce: `Calcule $e^{i\\theta}$ pour $\\theta=${lib}$ (forme algébrique, par exemple $-1$ ou $i$).`, saisie: { type: "texte", placeholder: "ex. -i" }, verifier: verifComplexe({ re, im }, "Calcule $\\cos\\theta$ et $\\sin\\theta$ avec le cercle unité.", ""), indices: ["$e^{i\\theta}=\\cos\\theta+i\\sin\\theta$."], correction: `Pour $\\theta=${lib}$ : $e^{i\\theta}=\\cos\\theta+i\\sin\\theta=${texCx({ re, im })}$ (${texA}).`, solution: chaineComplexe(re, im), fausse: "7" };
    };
    const d2: DefiGen = (g) => {
      const rng = generateur(g * 37 + 2);
      const [lib, a] = choisir(rng, [["\\dfrac{\\pi}{3}", Math.PI / 3], ["\\dfrac{\\pi}{4}", Math.PI / 4], ["\\dfrac{\\pi}{6}", Math.PI / 6], ["\\dfrac{2\\pi}{3}", (2 * Math.PI) / 3]] as const);
      const v = 2 * Math.cos(a);
      return { niveau: 2, enonce: `Calcule $e^{i\\theta}+e^{-i\\theta}$ pour $\\theta=${lib}$.`, saisie: { type: "texte", placeholder: "ex. 1" }, verifier: verifReel(v, "La somme vaut $2\\cos\\theta$."), indices: ["Les parties imaginaires s'annulent.", "La somme vaut $2\\cos\\theta$."], correction: `$e^{i\\theta}+e^{-i\\theta}=2\\cos\\theta=2\\cos\\left(${lib}\\right)=${texNet(v)}$.`, solution: String(v), fausse: "5" };
    };
    const d3: DefiGen = (g) => {
      const rng = generateur(g * 41 + 3);
      const [lib, a] = choisir(rng, [["\\dfrac{\\pi}{6}", Math.PI / 6], ["\\dfrac{\\pi}{2}", Math.PI / 2], ["\\dfrac{\\pi}{3}", Math.PI / 3], ["\\dfrac{\\pi}{4}", Math.PI / 4], ["-\\dfrac{\\pi}{6}", -Math.PI / 6]] as const);
      const v = 2 * Math.sin(a);
      return { niveau: 3, enonce: `Calcule $e^{i\\theta}-e^{-i\\theta}$ pour $\\theta=${lib}$ (c'est un imaginaire pur : écris par exemple $2i$ ou $-i$).`, saisie: { type: "texte", placeholder: "ex. 2i" }, verifier: verifComplexe({ re: 0, im: v }, "La différence vaut $2i\\sin\\theta$."), indices: ["Les parties réelles s'annulent.", "La différence vaut $2i\\sin\\theta$."], correction: `$e^{i\\theta}-e^{-i\\theta}=2i\\sin\\theta=2i\\sin\\left(${lib}\\right)=${texCx({ re: 0, im: v })}$.`, solution: chaineComplexe(0, v), fausse: "3" };
    };
    const d4: DefiGen = (g) => {
      const rng = generateur(g * 43 + 4);
      const [a, b, c] = choisir(rng, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [20, 21, 29]] as const);
      const signe = choisir(rng, [1, -1]);
      const bs = signe * b;
      const att = { re: a / c, im: -bs / c };
      const ecr = `\\dfrac{${a}}{${c}}${bs < 0 ? "-" : "+"}\\dfrac{${b}}{${c}}\\,i`;
      return { niveau: 4, enonce: `On sait que $e^{i\\theta}=${ecr}$. Donne $e^{-i\\theta}$ (écris les fractions, par exemple $3/5+4/5i$).`, saisie: { type: "texte", placeholder: "ex. 3/5-4/5i" }, verifier: verifComplexe(att, "$e^{-i\\theta}$ a le même cosinus et le sinus opposé."), indices: ["$e^{-i\\theta}=\\cos\\theta-i\\sin\\theta$.", "C'est le conjugué de $e^{i\\theta}$."], correction: `$\\cos\\theta=\\dfrac{${a}}{${c}}$ et $\\sin\\theta=${bs < 0 ? "-" : ""}\\dfrac{${b}}{${c}}$. Donc $e^{-i\\theta}=\\cos\\theta-i\\sin\\theta=\\dfrac{${a}}{${c}}${bs < 0 ? "+" : "-"}\\dfrac{${b}}{${c}}\\,i$.`, solution: chaineComplexe(att.re, att.im), fausse: `${a / c}+${bs / c}i` };
    };
    const d5: DefiGen = (g) => {
      const rng = generateur(g * 47 + 5);
      const [lib, c] = choisir(rng, [["-\\sqrt{2}", -Math.SQRT2], ["-\\sqrt{3}", -Math.sqrt(3)], ["-1", -1], ["1", 1], ["\\sqrt{2}", Math.SQRT2], ["\\sqrt{3}", Math.sqrt(3)]] as const);
      const att = Math.acos(c / 2);
      return { niveau: 5, enonce: `Trouve la plus petite valeur de $\\theta\\in[0,2\\pi[$ telle que $e^{i\\theta}+e^{-i\\theta}=${lib}$ (écris par exemple $2\\pi/3$).`, saisie: { type: "texte", placeholder: "ex. 3π/4" }, verifier: verifAngle(att, "Passe par $2\\cos\\theta$ puis cherche l'angle dont le cosinus vaut $\\dfrac{c}{2}$.", ""), indices: ["$e^{i\\theta}+e^{-i\\theta}=2\\cos\\theta$.", `Résous $\\cos\\theta=\\dfrac{${lib}}{2}$.`], correction: `On a $2\\cos\\theta=${lib}$, donc $\\cos\\theta=\\dfrac{${lib}}{2}$. Dans $[0,\\pi]$ la solution est $\\theta=${texAngle(att)}$ ; c'est la plus petite car l'autre solution est $2\\pi-\\theta$.`, solution: `${att / Math.PI}π`, fausse: "π/7" };
    };
    return [d1, d2, d3, d4, d5];
  })(),
};

export default function E04(props: PropsExperience) {
  return <Cadre spec={SPEC} {...props} />;
}
export { SPEC };
