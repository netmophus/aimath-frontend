"use client";

import { useEffect, useState } from "react";

import { Arc, Bouton, COULEURS, Courbes, Curseur, Fleche, PlanSvg, Stepper } from "@/components/labo-moivre/ui";
import { argument, enDegres, enRadians, expI } from "@/lib/complexes";
import { texNombre } from "@/lib/complexesTex";
import { texCx, texNet } from "@/lib/moivre12/eulerTex";
import { choisir, entierEntre, generateur, net, nb, pgcd, reduireAngle } from "@/lib/moivre12/outils";
import { verifAngle, verifEntier, verifReel } from "@/lib/moivre12/reponses";
import { useMouvementReduit } from "@/lib/useMouvementReduit";
import Cadre from "../Cadre";
import { Legende, Resultats } from "../commun";
import type { PropsExperience } from "../Lab12";
import type { DefiGen, Etape, ExperienceSpec, PropsVue } from "../types";

type Vitesse = "lente" | "normale" | "rapide";
interface P {
  thetaDeg: number;
  n: number;
  sens: 1 | -1;
  /** Nombre de rotations affichées (0..n). */
  k: number;
  vitesse: Vitesse;
  compar: boolean;
}
const DEF: P = { thetaDeg: 50, n: 3, sens: 1, k: 3, vitesse: "normale", compar: false };
const DELAIS: Record<Vitesse, number> = { lente: 1300, normale: 750, rapide: 320 };
const B = 1.5;
const COUL_N = COULEURS.resultat;

const thetaEff = (p: P) => p.sens * enRadians(p.thetaDeg);
const degTex = (x: number) => texNombre(net(x, 1e-9), 0);

function Spirale({ o, total }: { o: { X: (x: number) => number; Y: (y: number) => number }; total: number }) {
  if (Math.abs(total) < 1e-9) return null;
  const nbPts = Math.min(900, Math.max(6, Math.ceil(Math.abs(total) / 0.07)));
  const pts: string[] = [];
  for (let i = 0; i <= nbPts; i++) {
    const t = (total * i) / nbPts;
    const rayon = 0.42 + (0.2 * Math.abs(t)) / (2 * Math.PI * 3);
    pts.push(`${o.X(rayon * Math.cos(t)).toFixed(1)},${o.Y(rayon * Math.sin(t)).toFixed(1)}`);
  }
  return <polyline points={pts.join(" ")} fill="none" stroke={COUL_N} strokeWidth={2} strokeLinecap="round" opacity={0.85} />;
}

function Vue({ p, setP, etape }: PropsVue<P>) {
  const th = thetaEff(p);
  const total = p.n * th;
  const libre = etape === null;
  const e = etape ?? 99;
  const nbMarq = libre ? Math.min(p.k, p.n) : e >= 3 ? p.n : e >= 2 ? Math.min(2, p.n) : e >= 1 ? 1 : 0;
  const montrerSpirale = libre ? p.k >= p.n && p.n >= 2 : e >= 4;
  const montrerZn = libre ? p.k >= p.n && p.n >= 2 : e >= 5 && p.n >= 2;
  const projN = libre ? p.k >= p.n : e >= 6;
  const proj1 = libre ? false : e >= 7;
  const z1 = expI(th);
  const zn = expI(total);
  const points = [];
  if (nbMarq >= 1) points.push({ id: "z1", z: z1, couleur: COULEURS.z, etiquette: "e^(iθ)", deplacable: libre });
  if (montrerZn) points.push({ id: "zn", z: zn, couleur: COUL_N, etiquette: `e^(i${p.n === 1 ? "" : p.n}θ)` });
  const lab = (o: { X: (x: number) => number; Y: (y: number) => number }, z: { re: number; im: number }, texte: string, c: string, dx: number, dy: number) => (
    <text x={o.X(z.re) + dx} y={o.Y(z.im) + dy} fontSize={12} fontWeight={700} fill={c} stroke="#fff" strokeWidth={3} paintOrder="stroke" textAnchor={dx < 0 ? "end" : "start"}>{texte}</text>
  );
  const courbes = [
    { id: "c2", libelle: "cos²x", f: (x: number) => Math.cos(x) ** 2, couleur: COULEURS.z, epaisseur: 3, visible: true },
    { id: "c2x", libelle: "cos 2x", f: (x: number) => Math.cos(2 * x), couleur: COUL_N, epaisseur: 3, visible: true, pointille: true },
  ];
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <PlanSvg
        bornes={{ xmin: -B, xmax: B, ymin: -B, ymax: B }}
        unite={330 / (2 * B)}
        pas={1}
        aimant={0.01}
        etiquette="Cercle unité : e^(iθ) et e^(inθ)"
        points={points}
        onDeplacer={libre ? (id, z) => id === "z1" && setP({ ...p, thetaDeg: Math.round(enDegres(argument(z) ?? 0)) * p.sens }) : undefined}
        dessous={(o) => (
          <g>
            <circle cx={o.X(0)} cy={o.Y(0)} r={o.L(1)} fill="none" stroke="#94a3b8" strokeWidth={1.4} />
            {Array.from({ length: nbMarq }, (_, j) => {
              const a = (j + 1) * th;
              const m = expI(a);
              const t = expI(a);
              return (
                <g key={j}>
                  <circle cx={o.X(m.re)} cy={o.Y(m.im)} r={4} fill="#64748b" />
                  {lab(o, { re: t.re * 1.16, im: t.im * 1.16 }, String(j + 1), "#475569", -4, 4)}
                </g>
              );
            })}
            {montrerSpirale && <Spirale o={o} total={total} />}
          </g>
        )}
        dessus={(o) => (
          <g>
            {nbMarq >= 1 && <Fleche o={o} de={{ re: 0, im: 0 }} vers={z1} couleur={COULEURS.z} />}
            {nbMarq >= 1 && <Arc o={o} centre={{ re: 0, im: 0 }} rayon={0.25} a1={0} a2={th} couleur={COULEURS.z} />}
            {montrerZn && <Fleche o={o} de={{ re: 0, im: 0 }} vers={zn} couleur={COUL_N} epaisseur={3} />}
            {projN && (
              <g>
                <line x1={o.X(zn.re)} y1={o.Y(zn.im)} x2={o.X(zn.re)} y2={o.Y(0)} stroke={COULEURS.reel} strokeWidth={2} strokeDasharray="5 4" />
                <line x1={o.X(zn.re)} y1={o.Y(zn.im)} x2={o.X(0)} y2={o.Y(zn.im)} stroke={COULEURS.imaginaire} strokeWidth={2} strokeDasharray="5 4" />
                <circle cx={o.X(zn.re)} cy={o.Y(0)} r={4.5} fill={COULEURS.reel} />
                <circle cx={o.X(0)} cy={o.Y(zn.im)} r={4.5} fill={COULEURS.imaginaire} />
                {lab(o, { re: zn.re, im: 0 }, "cos nθ", COULEURS.reel, 0, zn.im >= 0 ? 17 : -9)}
                {lab(o, { re: 0, im: zn.im }, "sin nθ", COULEURS.imaginaire, 8, 4)}
              </g>
            )}
            {proj1 && (
              <g>
                <line x1={o.X(z1.re)} y1={o.Y(z1.im)} x2={o.X(z1.re)} y2={o.Y(0)} stroke={COULEURS.z} strokeWidth={1.4} strokeDasharray="2 4" />
                <circle cx={o.X(z1.re)} cy={o.Y(0)} r={3.5} fill={COULEURS.z} />
                {lab(o, { re: z1.re, im: 0 }, "cos θ", COULEURS.z, 0, z1.im >= 0 ? -9 : 17)}
              </g>
            )}
          </g>
        )}
      />
      <Legende items={[{ couleur: COULEURS.z, texte: "e^(iθ) : premier pas" }, { couleur: COUL_N, texte: "e^(inθ) : après n rotations de θ" }, { couleur: "#64748b", texte: "points intermédiaires 1, 2, …" }]} />
      {libre && p.compar && (
        <div className="flex min-w-0 flex-col gap-1">
          <p className="m-0 text-sm font-semibold text-fh-bleu">Comparaison : cos²x (bleu) et cos 2x (orange, pointillé)</p>
          <Courbes courbes={courbes} xmin={-2.05 * Math.PI} xmax={2.05 * Math.PI} etiquette="Courbes de cos²x et de cos 2x" />
        </div>
      )}
    </div>
  );
}

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  const [anim, setAnim] = useState(false);
  const reduit = useMouvementReduit();
  const enCours = anim && p.k < p.n;
  useEffect(() => {
    if (!enCours) return;
    const t = setTimeout(() => setP({ ...p, k: p.k + 1 }), DELAIS[p.vitesse]);
    return () => clearTimeout(t);
  }, [enCours, p, setP]);
  const construire = () => {
    if (reduit) {
      setP({ ...p, k: p.n });
      return;
    }
    setP({ ...p, k: 0 });
    setAnim(true);
  };
  const choix = <T extends string | number>(titre: string, valeur: T, items: Array<[T, string]>, f: (v: T) => void) => (
    <div role="group" aria-label={titre} className="flex flex-wrap items-center gap-1.5">
      <span className="text-xs font-bold text-fh-ardoise/70">{titre} :</span>
      {items.map(([v, l]) => (
        <button key={String(v)} type="button" aria-pressed={valeur === v} onClick={() => f(v)} className={`min-h-11 rounded-full border px-3 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${valeur === v ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-fh-bleu-vif/40 bg-white text-fh-bleu-vif hover:bg-fh-bleu-vif/10"}`}>{l}</button>
      ))}
    </div>
  );
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-end gap-3">
        <Curseur etiquette="Angle θ" valeur={p.thetaDeg} min={-180} max={180} pas={1} decimales={0} unite="degrés" onChange={(thetaDeg) => { setAnim(false); setP({ ...p, thetaDeg, k: p.n }); }} />
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-fh-ardoise/80">Entier n</span>
          <Stepper etiquette="Entier n" valeur={p.n} min={1} max={5} onChange={(n) => { setAnim(false); setP({ ...p, n, k: n }); }} />
        </div>
      </div>
      {choix("Sens de rotation", p.sens, [[1, "Trigonométrique ↺"], [-1, "Horaire ↻"]], (sens) => { setAnim(false); setP({ ...p, sens, k: p.n }); })}
      {choix("Vitesse", p.vitesse, [["lente", "Lente"], ["normale", "Normale"], ["rapide", "Rapide"]], (vitesse) => setP({ ...p, vitesse }))}
      <div className="flex flex-wrap items-center gap-2">
        {enCours ? <Bouton onClick={() => setAnim(false)}>Pause</Bouton> : <Bouton variante="plein" onClick={construire}>Construire pas à pas</Bouton>}
        <Bouton onClick={() => { setAnim(false); setP({ ...p, k: p.n }); }} disabled={p.k >= p.n}>Tout afficher</Bouton>
        <label className="flex min-h-11 items-center gap-2 text-sm text-fh-ardoise">
          <input type="checkbox" checked={p.compar} onChange={(ev) => setP({ ...p, compar: ev.target.checked })} className="h-5 w-5" />
          Comparer cos²x et cos 2x
        </label>
      </div>
      <p className="m-0 text-xs text-fh-ardoise/70" aria-live="polite">Rotations affichées : {Math.min(p.k, p.n)} sur {p.n}.{reduit && " Animation automatique désactivée (préférence « réduire les animations »)."}</p>
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  const th = thetaEff(p);
  const total = p.n * th;
  const { reduit, tours } = reduireAngle(total);
  const c1 = net(Math.cos(th));
  const cn = net(Math.cos(total));
  const sn = net(Math.sin(total));
  const items = [
    { e: "Angle non réduit nθ", tex: `n\\theta=${p.n}\\times ${degTex(p.sens * p.thetaDeg)}^\\circ=${degTex(enDegres(total))}^\\circ` },
    { e: "Angle réduit et tours", tex: tours === 0 ? `${degTex(enDegres(reduit))}^\\circ\\ (\\text{aucun tour complet})` : `${degTex(enDegres(reduit))}^\\circ\\ (\\text{${Math.abs(tours)} tour${Math.abs(tours) > 1 ? "s" : ""} complet${Math.abs(tours) > 1 ? "s" : ""}, ${tours < 0 ? "sens horaire" : "sens direct"}})` },
    { e: "cos(nθ) et sin(nθ)", tex: `\\cos n\\theta=${texNet(cn)},\\ \\sin n\\theta=${texNet(sn)}` },
    { e: "cos(nθ) n'est pas n·cos θ", tex: `\\cos n\\theta=${texNet(cn)}\\quad\\text{et}\\quad n\\cos\\theta=${texNet(p.n * c1)}` },
  ];
  if (p.compar) {
    const x = enRadians(p.thetaDeg);
    items.push({ e: "x = θ : cos²x et cos 2x", tex: `\\cos^2x=${texNet(net(Math.cos(x) ** 2))},\\ \\cos 2x=${texNet(net(Math.cos(2 * x)))}` });
  }
  return <Resultats items={items} />;
}

function etapes(p: P): Etape[] {
  const th = thetaEff(p);
  const total = p.n * th;
  const { reduit, tours } = reduireAngle(total);
  const c1 = net(Math.cos(th));
  const cn = net(Math.cos(total));
  const sn = net(Math.sin(total));
  const d1 = degTex(p.sens * p.thetaDeg);
  return [
    { que: "On place le point $e^{i\\theta}$ sur le cercle unité.", pourquoi: "C'est le point de départ : l'angle $\\theta$ de chaque rotation.", obtient: `$\\theta=${d1}^\\circ$.`, tex: [`\\theta=${d1}^\\circ`] },
    { que: "On applique la rotation d'angle $\\theta$ une deuxième fois.", pourquoi: "Multiplier par $e^{i\\theta}$ revient à tourner de $\\theta$ : après deux rotations on est à $2\\theta$.", obtient: `Le point d'angle $2\\theta=${degTex(2 * p.sens * p.thetaDeg)}^\\circ$ (marqué 2).`, tex: ["e^{2i\\theta}=e^{i\\theta}\\times e^{i\\theta}"] },
    { que: `On répète jusqu'à $n=${p.n}$ rotations.`, pourquoi: "Chaque rotation ajoute $\\theta$ à l'angle : $n$ rotations ajoutent $n\\times\\theta$.", obtient: `Les ${p.n} points marqués 1, 2, …, ${p.n}.`, tex: ["e^{in\\theta}=\\left(e^{i\\theta}\\right)^{n}"] },
    { que: "On suit l'angle cumulé, sans le réduire.", pourquoi: "La spirale montre que le point peut faire plusieurs tours avant de s'arrêter.", obtient: `$n\\theta=${degTex(enDegres(total))}^\\circ$.`, tex: [`n\\theta=${p.n}\\times${d1}^\\circ=${degTex(enDegres(total))}^\\circ`] },
    { que: "On réduit l'angle modulo $360^\\circ$ ($2\\pi$).", pourquoi: "Seule la position finale sur le cercle compte : on retire les tours complets.", obtient: `Angle réduit $${degTex(enDegres(reduit))}^\\circ$ et ${Math.abs(tours)} tour(s) complet(s).`, tex: [tours === 0 ? `${degTex(enDegres(total))}^\\circ\\ \\text{est déjà dans }]-180^\\circ,180^\\circ]` : `${degTex(enDegres(total))}^\\circ=${degTex(enDegres(reduit))}^\\circ+(${tours})\\times360^\\circ`] },
    { que: "On projette le point final sur les axes.", pourquoi: "Les coordonnées du point $e^{in\\theta}$ sont $\\cos n\\theta$ et $\\sin n\\theta$.", obtient: `$\\cos n\\theta=${texNet(cn)}$ et $\\sin n\\theta=${texNet(sn)}$.`, tex: [`e^{in\\theta}=\\cos n\\theta+i\\sin n\\theta=${texCx({ re: cn, im: sn })}`] },
    { que: "On compare $\\cos n\\theta$ avec $n\\cos\\theta$.", pourquoi: "Il est tentant de croire que « multiplier l'angle » multiplie le cosinus : on le teste.", obtient: `$\\cos n\\theta=${texNet(cn)}$ alors que $n\\cos\\theta=${texNet(p.n * c1)}$.`, tex: [`\\cos n\\theta=${texNet(cn)}\\ne n\\cos\\theta=${texNet(p.n * c1)}`] },
    { que: "On explique la différence avec le cas $n=2$.", pourquoi: "$\\cos 2x$ n'est pas $\\cos^2 x$ : la formule de duplication contient un terme en plus.", obtient: "$\\cos 2x=2\\cos^2x-1$, ce qui est différent de $\\cos^2x$.", tex: ["\\cos 2x=2\\cos^2x-1\\neq\\cos^2x"] },
  ];
}

const mk = (thetaDeg: number, n: number, extra: Partial<P> = {}): P => ({ thetaDeg, n, sens: 1, k: n, vitesse: "normale", compar: false, ...extra });

const SPEC: ExperienceSpec<P> = {
  id: "euler-angles-multiples",
  objectif: "Multiplier l'angle par $n$, c'est tourner $n$ fois de $\\theta$. Construis $e^{in\\theta}$ rotation après rotation et vois pourquoi $\\cos n\\theta$ n'est pas $n\\cos\\theta$.",
  defaut: DEF,
  exemples: [
    { libelle: "θ = 50°, n = 3", p: mk(50, 3) },
    { libelle: "θ = 100°, n = 5 (plusieurs tours)", p: mk(100, 5) },
    { libelle: "θ = 60°, n = 2 (cos 2x)", p: mk(60, 2, { compar: true }) },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  guidees: [
    {
      titre: "Doubler l'angle",
      objectif: "Constater que $e^{2i\\theta}$ est à l'angle $2\\theta$.",
      consigne: "Le réglage est $\\theta=40^\\circ$ et $n=2$.",
      preset: mk(40, 2),
      manipulation: "Déplace le point bleu et observe le point orange : à chaque instant, son angle est le double de celui du point bleu.",
      observation: "Comment l'angle du point orange est-il lié à celui du point bleu ?",
      question: { enonce: "Pour $\\theta=40^\\circ$, quel est l'angle de $e^{2i\\theta}$ (en degrés) ?", saisie: { type: "texte", placeholder: "ex. 80" }, verifier: verifReel(80, "L'angle est multiplié par $n=2$."), solution: "80", fausse: "40" },
      explication: "Deux rotations de $40^\\circ$ donnent $80^\\circ$ : l'argument de $\\left(e^{i\\theta}\\right)^2$ est $2\\theta$.",
      propriete: "\\left(e^{i\\theta}\\right)^n=e^{in\\theta}",
    },
    {
      titre: "Compter les tours",
      objectif: "Voir que l'angle non réduit peut dépasser un tour.",
      consigne: "Le réglage est $\\theta=100^\\circ$ et $n=5$ ; la spirale orange montre l'angle cumulé.",
      preset: mk(100, 5),
      manipulation: "Lance « Construire pas à pas » ou avance de point en point et regarde la spirale : combien de fois dépasse-t-elle l'axe réel positif ?",
      observation: "Combien de tours complets le point a-t-il faits à la fin ?",
      question: { enonce: "Avec $\\theta=100^\\circ$ et $n=5$, combien de tours complets le point a-t-il effectués ?", saisie: { type: "texte", placeholder: "ex. 2" }, verifier: verifEntier(1, "Calcule $5\\times100^\\circ$ puis compte les $360^\\circ$ qu'il contient."), solution: "1", fausse: "5" },
      explication: "$5\\times100^\\circ=500^\\circ=140^\\circ+1\\times360^\\circ$ : un tour complet, puis $140^\\circ$.",
      propriete: "n\\theta=\\theta_{\\text{réduit}}+2\\pi\\times(\\text{nombre de tours})",
    },
    {
      titre: "cos²x contre cos 2x",
      objectif: "Constater que $\\cos^2x$ et $\\cos 2x$ sont deux fonctions différentes.",
      consigne: "Le réglage est $\\theta=60^\\circ$ et $n=2$ ; la case « Comparer cos²x et cos 2x » affiche les deux courbes.",
      preset: mk(60, 2, { compar: true }),
      manipulation: "Regarde les deux courbes, puis déplace le point et lis les deux valeurs dans « Valeurs lues ».",
      observation: "Les deux courbes sont-elles superposées ? Pour quels $x$ coïncident-elles ?",
      question: { enonce: "Pour $x=60^\\circ$, calcule $\\cos 2x-\\cos^2x$.", saisie: { type: "texte", placeholder: "ex. -3/4" }, verifier: verifReel(-0.75, "Calcule $\\cos120^\\circ$ et $\\cos^260^\\circ$."), solution: "-3/4", fausse: "0" },
      explication: "$\\cos120^\\circ=-\\dfrac12$ et $\\cos^260^\\circ=\\dfrac14$ : la différence vaut $-\\dfrac34$, non nulle. En fait $\\cos2x=2\\cos^2x-1$.",
      propriete: "\\cos 2x=2\\cos^2x-1\\neq\\cos^2x",
    },
    {
      titre: "Tourner dans l'autre sens",
      objectif: "Voir l'effet du sens de rotation sur l'angle total.",
      consigne: "Le réglage est $\\theta=50^\\circ$ avec $n=3$, dans le sens horaire.",
      preset: mk(50, 3, { sens: -1 }),
      manipulation: "Bascule entre « Trigonométrique » et « Horaire » et observe où se place le point orange.",
      observation: "Que devient l'angle total quand on tourne dans le sens horaire ?",
      question: { enonce: "Dans le sens horaire, avec $\\theta=50^\\circ$ et $n=3$, quel est l'angle total $n\\theta$ en degrés ?", saisie: { type: "texte", placeholder: "ex. 150" }, verifier: verifReel(-150, "Le sens horaire compte les angles négativement."), solution: "-150", fausse: "150" },
      explication: "Le sens horaire correspond à l'angle $-50^\\circ$ ; trois rotations donnent $-150^\\circ$.",
      propriete: "e^{-in\\theta}=\\overline{e^{in\\theta}}",
    },
  ],
  defis: ((): DefiGen[] => {
    const d1: DefiGen = (g) => {
      const rng = generateur(g * 53 + 1);
      const a = entierEntre(rng, 1, 5);
      const n = entierEntre(rng, 2, 5);
      const att = (n * a * Math.PI) / 6;
      return { niveau: 1, enonce: `Un point $e^{i\\theta}$ a pour angle $\\theta=\\dfrac{${a === 1 ? "" : a}\\pi}{6}$. Quel est l'angle total $n\\theta$ pour $n=${n}$ (non réduit, par exemple $2\\pi/3$) ?`, saisie: { type: "texte", placeholder: "ex. 2π/3" }, verifier: verifAngle(att, `Multiplie l'angle par ${n}, sans le réduire.`), indices: ["$n$ rotations de $\\theta$ ajoutent $n\\times\\theta$."], correction: `$n\\theta=${n}\\times\\dfrac{${a}\\pi}{6}=\\dfrac{${n * a}\\pi}{6}$ (soit $${nb(att / Math.PI, 4)}\\pi$).`, solution: `${att / Math.PI}π`, fausse: "π/7" };
    };
    const d2: DefiGen = (g) => {
      const rng = generateur(g * 59 + 2);
      const a = choisir(rng, [100, 110, 130, 150, 170, 200]);
      const n = entierEntre(rng, 3, 5);
      const tours = Math.floor((n * a) / 360);
      return { niveau: 2, enonce: `Le point tourne $${n}$ fois de $\\theta=${a}^\\circ$. Combien de tours complets a-t-il effectués ?`, saisie: { type: "texte", placeholder: "un entier" }, verifier: verifEntier(tours, `Calcule $${n}\\times${a}^\\circ$ et divise par $360^\\circ$ (partie entière).`), indices: ["Un tour complet vaut $360^\\circ$."], correction: `$${n}\\times${a}^\\circ=${n * a}^\\circ$, et $${n * a}=${tours}\\times360+${n * a - 360 * tours}$ : ${tours} tour(s) complet(s).`, solution: String(tours), fausse: String(tours + 1) };
    };
    const d3: DefiGen = (g) => {
      const rng = generateur(g * 61 + 3);
      const a = entierEntre(rng, 1, 7);
      const n = entierEntre(rng, 3, 5);
      const att = reduireAngle((n * a * Math.PI) / 8).reduit;
      return { niveau: 3, enonce: `Un point d'angle $\\theta=\\dfrac{${a === 1 ? "" : a}\\pi}{8}$ est tourné $n=${n}$ fois de $\\theta$. Donne l'angle réduit dans $]-\\pi,\\pi]$ (par exemple $-3\\pi/4$).`, saisie: { type: "texte", placeholder: "ex. -3π/4" }, verifier: verifAngle(att, "Calcule $n\\theta$ puis retire des multiples de $2\\pi$.", "", true), indices: ["Retire $2\\pi$ tant que l'angle sort de $]-\\pi,\\pi]$."], correction: `$n\\theta=\\dfrac{${n * a}\\pi}{8}$. Une fois réduit dans $]-\\pi,\\pi]$ : $${nb(att / Math.PI, 4)}\\pi$.`, solution: `${att / Math.PI}π`, fausse: "π/7" };
    };
    const d4: DefiGen = (g) => {
      const rng = generateur(g * 67 + 4);
      const [lib, x] = choisir(rng, [["\\dfrac{\\pi}{3}", Math.PI / 3], ["\\dfrac{\\pi}{6}", Math.PI / 6], ["\\dfrac{\\pi}{4}", Math.PI / 4], ["\\dfrac{\\pi}{2}", Math.PI / 2]] as const);
      const v = Math.cos(2 * x) - Math.cos(x) ** 2;
      return { niveau: 4, enonce: `Pour $x=${lib}$, calcule $\\cos 2x-\\cos^2x$ (une fraction ou un décimal).`, saisie: { type: "texte", placeholder: "ex. -1/4" }, verifier: verifReel(v, "Calcule séparément $\\cos2x$ et $\\cos^2x$ : ils sont différents."), indices: ["$\\cos 2x$ est le cosinus de l'angle double ; $\\cos^2x$ est le carré de $\\cos x$."], correction: `$\\cos2x=${texNet(net(Math.cos(2 * x)))}$ et $\\cos^2x=${texNet(net(Math.cos(x) ** 2))}$. Leur différence vaut $${texNet(net(v))}$.`, solution: String(v), fausse: "5" };
    };
    const d5: DefiGen = (g) => {
      const rng = generateur(g * 71 + 5);
      const b = choisir(rng, [5, 7, 8, 9]);
      const cands = Array.from({ length: b - 1 }, (_, i) => i + 1).filter((a) => pgcd(a, b) === 1 && a <= 3);
      const a = choisir(rng, cands);
      return { niveau: 5, enonce: `Avec $\\theta=\\dfrac{${a === 1 ? "" : a}\\pi}{${b}}$, quel est le plus petit entier $n\\geqslant1$ tel que $e^{in\\theta}$ soit réel (positif ou négatif) ?`, saisie: { type: "texte", placeholder: "un entier" }, verifier: verifEntier(b, "Il faut que $n\\theta$ soit un multiple de $\\pi$."), indices: ["$e^{i\\varphi}$ est réel quand $\\varphi$ est un multiple de $\\pi$.", `Cherche $n$ tel que $\\dfrac{${a}n}{${b}}$ soit entier.`], correction: `$e^{in\\theta}$ est réel si $\\dfrac{${a}n}{${b}}\\in\\mathbb Z$. Comme ${a} et ${b} n'ont pas de diviseur commun, il faut que ${b} divise $n$ : le plus petit est $n=${b}$.`, solution: String(b), fausse: String(b + 1) };
    };
    return [d1, d2, d3, d4, d5];
  })(),
};

export default function E05(props: PropsExperience) {
  return <Cadre spec={SPEC} {...props} />;
}
export { SPEC };
