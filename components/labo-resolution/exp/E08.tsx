"use client";

import { useEffect, useRef, useState } from "react";

import { etiquetteCoord, PlanEquations } from "@/components/labo-equations/ui";
import type { DefiGen, ExperienceSpec, PropsVue } from "@/components/labo-moivre/lab12/types";
import { Bouton, Curseur, Fleche, Message, Tex, Zone } from "@/components/labo-moivre/ui";
import { add, cx, modC, mul, oppose, sub, type Cx } from "@/lib/complexes";
import { texComplexe, texNombre, texReel } from "@/lib/complexesTex";
import { parC, texEquation, texRacine } from "@/lib/equationsComplexesAffichage";
import { choisir, entierEntre, generateur } from "@/lib/moivre12/outils";
import { verifChoix } from "@/lib/moivre12/reponses";
import { ecrireListe, verifEnsemble } from "@/lib/resolution16/reponses16";
import { COUL16 } from "@/lib/resolution16/registre";
import {
  arrondi,
  ecartSelonFacteur,
  nombreFr,
  racinesHK,
  trinomeDepuisRacines,
  trinomeInterdit,
  verifEnsemblePiege,
  verifReelPieges,
} from "@/lib/resolution16/secondDegre16";
import Cadre16 from "../Cadre16";
import type { PropsExperience16 } from "../Labo16";
import { CommandesAnimation, useImages } from "./E05";

interface P {
  hr: number;
  hi: number;
  kr: number;
  ki: number;
}
const DEF: P = { hr: 1, hi: 0, kr: 4, ki: 0 };
const CADRE = 6;
const LIM = { h: 4, kr: 9, ki: 18, d: 3 };
const hOf = (p: P): Cx => cx(p.hr, p.hi);
const kOf = (p: P): Cx => cx(p.kr, p.ki);
const borne = (x: number, m: number) => Math.min(m, Math.max(-m, x));

/** (z − h) en TeX : « z - 1 », « z + 2i »… (h complexe). */
const texZmoinsH = (h: Cx): string => {
  if (h.re === 0 && h.im === 0) return "z";
  if (h.im === 0) return `z ${h.re < 0 ? "+" : "-"} ${texReel(Math.abs(h.re))}`;
  return `z - ${parC(h)}`;
};
const texEqHK = (h: Cx, k: Cx) => `\\left(${texZmoinsH(h)}\\right)^2=${texComplexe(k)}`;

function Vue({ p, setP, etape }: PropsVue<P>) {
  const h = hOf(p);
  const k = kOf(p);
  const r = racinesHK(h, k);
  if (!r.ok) return <Message type="erreur">{r.erreur}</Message>;
  if (etape === 0) return <p className="m-0 rounded-lg border border-dashed border-fh-sable bg-white px-3 py-2 text-sm text-fh-ardoise">Le plan se construit au fil des étapes : appuie sur « Étape suivante ».</p>;
  const montrerH = true;
  const montrerDelta = etape === null || etape >= 2;
  const montrerRacines = etape === null || etape >= 3;
  const montrerMilieu = etape === null || etape >= 4;
  const montrerLimite = etape !== null && etape >= 6;
  const libre = etape === null;
  const points = [
    ...(montrerH ? [{ id: "h", z: h, couleur: COUL16.donnee, etiquette: r.double ? "h = z₁ = z₂" : etiquetteCoord("h", h), deplacable: libre }] : []),
    ...(montrerRacines && !r.double ? [{ id: "z2", z: r.z2, couleur: COUL16.r2, etiquette: etiquetteCoord("z₂", r.z2) }] : []),
    ...(montrerRacines && !r.double ? [{ id: "z1", z: r.z1, couleur: COUL16.r1, etiquette: etiquetteCoord("z₁", r.z1), deplacable: libre }] : []),
  ];
  const deplacer = (id: string, z: Cx) => {
    if (id === "h") setP({ ...p, hr: arrondi(z.re, 4), hi: arrondi(z.im, 4) });
    if (id === "z1") {
      const dx = borne(z.re - p.hr, LIM.d);
      const dy = borne(z.im - p.hi, LIM.d);
      setP({ ...p, kr: arrondi(dx * dx - dy * dy, 4), ki: arrondi(2 * dx * dy, 4) });
    }
  };
  const decrit = r.double ? `h = z₁ = z₂ = ${etiquetteCoord("", h).trim()}` : `${etiquetteCoord("z₁", r.z1)}, ${etiquetteCoord("z₂", r.z2)}, milieu ${etiquetteCoord("h", h)}`;
  return (
    <PlanEquations
      titre={libre ? "Plan complexe : déplace h ou z₁ (souris, doigt ou flèches)" : "Plan complexe"}
      etiquette={`Plan complexe de (z − h)² = k : ${decrit}`}
      racines={[]}
      points={points}
      onDeplacer={libre ? deplacer : undefined}
      cadre={CADRE}
      dessous={(o) => (
        <>
          {montrerMilieu && !r.double && <line x1={o.X(r.z1.re)} y1={o.Y(r.z1.im)} x2={o.X(r.z2.re)} y2={o.Y(r.z2.im)} stroke={COUL16.gris} strokeWidth={1.8} strokeDasharray="6 4" />}
          {montrerDelta && !r.double && <Fleche o={o} de={h} vers={r.z1} couleur={COUL16.r1} epaisseur={2} />}
          {montrerDelta && !r.double && <Fleche o={o} de={h} vers={r.z2} couleur={COUL16.r2} epaisseur={2} />}
          {(r.double || montrerLimite) && (
            <>
              <circle cx={o.X(h.re)} cy={o.Y(h.im)} r={11} fill="none" stroke={COUL16.r1} strokeWidth={2} />
              <circle cx={o.X(h.re)} cy={o.Y(h.im)} r={17} fill="none" stroke={COUL16.r2} strokeWidth={2} />
            </>
          )}
        </>
      )}
      dessus={(o) =>
        r.double || montrerLimite ? (
          <g pointerEvents="none">
            <rect x={o.X(h.re) + 14} y={o.Y(h.im) + 10} width={64} height={16} rx={8} fill={COUL16.r1} />
            <text x={o.X(h.re) + 46} y={o.Y(h.im) + 22} textAnchor="middle" fontSize={11} fontWeight={700} fill="#fff">
              double ×2
            </text>
          </g>
        ) : null
      }
    />
  );
}

/** Animation « k → 0 » : k est multiplié par s, de 1 à 0 ; les deux racines convergent vers h (distance 2√(s|k|)). */
function Rapprochement({ p, setP }: { p: P; setP: (p: P) => void }) {
  const [lecture, setLecture] = useState(false);
  const [vitesse, setVitesse] = useState(1);
  const pRef = useRef(p);
  const base = useRef<{ k0: Cx; s: number }>({ k0: cx(4, 0), s: 1 });
  useEffect(() => {
    pRef.current = p;
  });
  /** Resynchronise l'animation avec k si l'élève a modifié k à la main entre-temps. */
  const synchro = () => {
    const k = kOf(pRef.current);
    const b = base.current;
    if (modC(sub(k, mul(b.k0, cx(b.s)))) > 1e-6) base.current = modC(k) > 1e-9 ? { k0: k, s: 1 } : { k0: b.k0, s: 0 };
  };
  const mettre = (s: number) => {
    const b = base.current;
    const v = Math.min(1, Math.max(0, s));
    base.current = { k0: b.k0, s: v };
    setP({ ...pRef.current, kr: v === 0 ? 0 : arrondi(b.k0.re * v, 6), ki: v === 0 ? 0 : arrondi(b.k0.im * v, 6) });
  };
  useImages(lecture, (dt) => {
    synchro();
    const s = base.current.s - (dt * vitesse) / 6;
    mettre(s);
    if (s <= 0) {
      setLecture(false);
      return true;
    }
    return false;
  });
  return (
    <Zone titre="Rapprocher les deux racines (k → 0)">
      <p className="m-0 text-sm text-fh-ardoise">
        Lecture multiplie <Tex expr="k" /> par un facteur qui descend de 1 à 0 (une seule fois) : les deux racines <Tex expr="z_1=h+\delta" /> et <Tex expr="z_2=h-\delta" /> se rapprochent de <Tex expr="h" /> et finissent confondues.
      </p>
      <CommandesAnimation
        nom="rapprochement des racines"
        lecture={lecture}
        onLecture={() => {
          synchro();
          if (base.current.s <= 0) {
            base.current = { k0: modC(base.current.k0) > 1e-9 ? base.current.k0 : cx(4, 0), s: 1 };
            mettre(1);
          }
          setLecture(true);
        }}
        onPause={() => setLecture(false)}
        onPrecedent={() => {
          setLecture(false);
          synchro();
          if (base.current.s <= 0 && modC(base.current.k0) < 1e-9) base.current = { k0: cx(4, 0), s: 0 };
          mettre(base.current.s + 0.1);
        }}
        onSuivant={() => {
          setLecture(false);
          synchro();
          mettre(base.current.s - 0.1);
        }}
        onRecommencer={() => {
          setLecture(false);
          mettre(1);
        }}
        vitesse={vitesse}
        onVitesse={setVitesse}
      />
    </Zone>
  );
}

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        <Curseur etiquette="Partie réelle de h" valeur={p.hr} min={-LIM.h} max={LIM.h} pas={0.1} decimales={1} onChange={(hr) => setP({ ...p, hr: arrondi(hr, 2) })} />
        <Curseur etiquette="Partie imaginaire de h" valeur={p.hi} min={-LIM.h} max={LIM.h} pas={0.1} decimales={1} onChange={(hi) => setP({ ...p, hi: arrondi(hi, 2) })} />
      </div>
      <div className="flex flex-wrap gap-3">
        <Curseur etiquette="Partie réelle de k" valeur={p.kr} min={-LIM.kr} max={LIM.kr} pas={0.1} decimales={1} onChange={(kr) => setP({ ...p, kr: arrondi(kr, 2) })} />
        <Curseur etiquette="Partie imaginaire de k" valeur={p.ki} min={-LIM.ki} max={LIM.ki} pas={0.1} decimales={1} onChange={(ki) => setP({ ...p, ki: arrondi(ki, 2) })} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Bouton onClick={() => setP({ ...p, kr: 0, ki: 0 })}>Mettre k = 0 (racine double)</Bouton>
      </div>
      <Rapprochement p={p} setP={setP} />
    </div>
  );
}

/** Courbe « écart des racines = 2√|k| » avec le point courant : l'écart décroît très vite près de 0 puis se confond avec 0. */
function CourbeEcart({ k }: { k: Cx }) {
  const W = 300;
  const H = 120;
  const m = 18;
  const KMAX = 20;
  const YMAX = 2 * Math.sqrt(KMAX);
  const x = (v: number) => m + (v / KMAX) * (W - 2 * m);
  const y = (v: number) => H - 20 - (v / YMAX) * (H - 34);
  const pts = Array.from({ length: 41 }, (_, i) => `${x((i / 40) * KMAX).toFixed(1)},${y(2 * Math.sqrt((i / 40) * KMAX)).toFixed(1)}`).join(" ");
  const mk = Math.min(modC(k), KMAX);
  const e = ecartSelonFacteur(k, 1);
  return (
    <figure className="m-0 flex min-w-0 flex-col gap-1">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Courbe de l'écart 2 racine de |k| entre les deux racines. Point courant : |k| = ${nombreFr(modC(k), 2)}, écart ${nombreFr(e, 2)}.`} className="block h-auto w-full max-w-[22rem] rounded-xl border border-fh-sable bg-white">
        <line x1={m} y1={y(0)} x2={W - 8} y2={y(0)} stroke="#334155" strokeWidth={1.4} />
        <line x1={m} y1={8} x2={m} y2={y(0)} stroke="#334155" strokeWidth={1.4} />
        <polyline points={pts} fill="none" stroke={COUL16.donnee} strokeWidth={2.2} />
        <line x1={x(mk)} y1={y(0)} x2={x(mk)} y2={y(e > YMAX ? YMAX : e)} stroke={COUL16.r1} strokeDasharray="4 3" />
        <circle cx={x(mk)} cy={y(Math.min(e, YMAX))} r={5.5} fill={COUL16.r1} stroke="#fff" strokeWidth={2} />
        <text x={W - 8} y={y(0) + 13} textAnchor="end" fontSize={11} fill="#475569">|k|</text>
        <text x={m + 4} y={14} fontSize={11} fill="#475569">écart |z₁ − z₂|</text>
        <text x={m} y={y(0) + 13} textAnchor="middle" fontSize={11} fill="#475569">0</text>
      </svg>
      <figcaption className="text-xs text-fh-ardoise/80">Écart = 2√|k| : il tend vers 0 quand k tend vers 0, mais très vite au début (la pente est verticale en 0).</figcaption>
    </figure>
  );
}

function Lecture({ p }: { p: P }) {
  const h = hOf(p);
  const k = kOf(p);
  const r = racinesHK(h, k);
  if (!r.ok) return null;
  const [a0, b0, c0] = r.coeffs;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <Zone titre="Forme (z − h)² = k">
        <Tex expr={texEqHK(h, k)} bloc />
        <Tex expr={`\\Leftrightarrow ${texEquation([a0, b0, c0])}`} bloc />
        <Tex expr={`\\Delta=b^2-4ac=4k=${texComplexe(r.discriminant)}`} bloc />
        <p className="m-0 rounded-lg border border-fh-sable bg-white px-3 py-2 text-sm font-semibold text-fh-bleu" role="status">
          {r.double ? "✓ k = 0 donc Δ = 0 : une racine double" : "✓ k ≠ 0 donc Δ ≠ 0 : deux racines distinctes"}
        </p>
      </Zone>
      <Zone titre="Les solutions" ton="resultat">
        {r.double ? (
          <>
            <Tex expr={`z_1=z_2=h=${texRacine(h)}`} bloc />
            <p className="m-0 text-sm text-fh-ardoise">Une seule valeur, <b>comptée deux fois</b> : on dit que <Tex expr={texComplexe(h)} /> est racine de multiplicité 2. Factorisation : <Tex expr={`(z-h)^2=\\left(${texZmoinsH(h)}\\right)^2`} />.</p>
          </>
        ) : (
          <>
            <Tex expr={`\\delta=${texRacine(r.delta)} \\qquad z_1=h+\\delta=${texRacine(r.z1)} \\qquad z_2=h-\\delta=${texRacine(r.z2)}`} bloc />
            <p className="m-0 text-sm text-fh-ardoise">
              Deux valeurs différentes, chacune comptée une fois (multiplicité 1). Leur milieu est <Tex expr={`\\dfrac{z_1+z_2}{2}=h=${texComplexe(h)}`} /> et leur distance <Tex expr={`|z_1-z_2|=2|\\delta|=2\\sqrt{|k|}\\approx ${texNombre(r.ecart, 3)}`} />.
            </p>
          </>
        )}
      </Zone>
      <Zone titre="Séparation des racines selon k">
        <CourbeEcart k={k} />
      </Zone>
    </div>
  );
}

const EX = (libelle: string, hr: number, hi: number, kr: number, ki: number) => ({ libelle, p: { hr, hi, kr, ki } });

function etapes(p: P) {
  const h = hOf(p);
  const k = kOf(p);
  const r = racinesHK(h, k);
  if (!r.ok) return [];
  const [a0, b0, c0] = r.coeffs;
  const dTex = r.double ? "\\delta=0" : `\\delta=${texRacine(r.delta)}`;
  return [
    { que: "On écrit l'équation sous la forme $(z-h)^2=k$ et on lit $h$ et $k$ (réels ou complexes).", pourquoi: "Cette forme donne le milieu des deux solutions ($h$) et leur écart (qui ne dépend que de $k$).", obtient: `$h=${texComplexe(h)}$ et $k=${texComplexe(k)}$.`, tex: [texEqHK(h, k)] },
    { que: "On cherche $\\delta$ tel que $\\delta^2=k$.", pourquoi: "Poser $z-h=\\delta$ ramène la question à une racine carrée de $k$.", obtient: r.double ? "$k=0$ donc $\\delta=0$." : `$${dTex}$ (l'autre racine carrée de $k$ est $-\\delta$).`, tex: [dTex] },
    { que: "On résout : $z-h=\\delta$ ou $z-h=-\\delta$.", pourquoi: "$(z-h)^2=\\delta^2$ équivaut à $(z-h-\\delta)(z-h+\\delta)=0$ (produit nul), donc $z-h=\\delta$ ou $z-h=-\\delta$.", obtient: r.double ? "Un seul cas : $z=h$." : `$z_1=${texRacine(r.z1)}$ et $z_2=${texRacine(r.z2)}$.`, tex: [r.double ? "z=h" : "z=h\\pm\\delta"] },
    { que: "On calcule le milieu et l'écart des deux solutions.", pourquoi: "$z_1+z_2=2h$ : le milieu est toujours $h$ ; $|z_1-z_2|=2|\\delta|$ mesure la séparation.", obtient: `Milieu $h=${texComplexe(h)}$, écart $2\\sqrt{|k|}\\approx${nombreFr(r.ecart, 3).replace(",", "{,}")}$.`, tex: ["\\dfrac{z_1+z_2}{2}=h \\qquad |z_1-z_2|=2|\\delta|=2\\sqrt{|k|}"] },
    { que: "On développe $(z-h)^2-k$ pour retrouver une équation $az^2+bz+c=0$.", pourquoi: "On veut relier $k$ au discriminant : ici $a=1$, $b=-2h$, $c=h^2-k$.", obtient: "$\\Delta=b^2-4ac=4k$.", tex: [`${texEquation([a0, b0, c0])}`, "\\Delta=(-2h)^2-4(h^2-k)=4k"] },
    { que: "On fait tendre $k$ vers $0$ : $\\delta$ tend vers $0$ aussi.", pourquoi: "Les deux solutions $h\\pm\\delta$ se rapprochent de $h$ : l'écart $2\\sqrt{|k|}$ tend vers $0$.", obtient: "Les deux points $z_1$ et $z_2$ convergent vers le milieu $h$.", tex: ["k\\to0 \\Rightarrow \\delta\\to0 \\Rightarrow z_{1,2}=h\\pm\\delta\\to h"] },
    { que: "Quand $k=0$, on a $\\Delta=0$ : les deux solutions sont confondues.", pourquoi: "L'équation s'écrit $(z-h)^2=0$, soit $(z-h)(z-h)=0$ : le facteur $z-h$ apparaît deux fois.", obtient: "Une seule valeur, $h$, comptée deux fois : racine double (multiplicité 2). Réciproquement, $\\Delta=0$ donne $k=0$.", tex: ["\\Delta=0 \\iff k=0 \\iff (z-h)^2=0 \\iff z=h\\ \\text{(multiplicité 2)}"] },
  ];
}

// --- Défis ---------------------------------------------------------------------------------------------------------------

const gauss = (rng: () => number, m: number, nonNul = false): Cx => {
  for (let i = 0; i < 30; i++) {
    const z = cx(entierEntre(rng, -m, m), entierEntre(rng, -m, m));
    if (!nonNul || z.re !== 0 || z.im !== 0) return z;
  }
  return cx(1, 1);
};

const DEFIS: DefiGen[] = [
  // Niveau 1 : résoudre (z − h)² = k, h réel.
  (g) => {
    const rng = generateur(g * 101 + 1);
    const h = entierEntre(rng, -5, 5);
    const m = entierEntre(rng, 1, 6);
    const negatif = rng() < 0.5;
    const k = negatif ? -m * m : m * m;
    const dl = negatif ? cx(0, m) : cx(m, 0);
    const z1 = add(cx(h), dl);
    const z2 = sub(cx(h), dl);
    return {
      niveau: 1,
      enonce: `Résous dans $\\mathbb C$ l'équation $${texEqHK(cx(h), cx(k))}$. Donne les deux solutions séparées par « ; » (par exemple 3 ; -1).`,
      saisie: { type: "texte", placeholder: "ex. 8 ; -9" },
      verifier: verifEnsemble([z1, z2], "Pose $z-h=\\delta$ avec $\\delta^2=k$ : $\\delta=\\pm\\sqrt{k}$ si $k>0$ et $\\delta=\\pm i\\sqrt{-k}$ si $k<0$, puis $z=h\\pm\\delta$.", "Les deux solutions sont symétriques par rapport à $h$."),
      indices: [`Cherche $\\delta$ tel que $\\delta^2=${k}$.`, `Puis $z=h\\pm\\delta$ avec $h=${h}$.`],
      correction: `$\\delta^2=${k}$ donne $\\delta=${texComplexe(dl)}$ ou $-\\delta$. Donc $z=${h}\\pm ${texComplexe(dl)}$, soit $z_1=${texComplexe(z1)}$ et $z_2=${texComplexe(z2)}$ (milieu $h=${h}$).`,
      solution: ecrireListe([z1, z2]),
      fausse: ecrireListe([cx(h)]),
    };
  },
  // Niveau 2 : milieu des deux solutions sans les calculer.
  (g) => {
    const rng = generateur(g * 103 + 2);
    const a = choisir(rng, [1, 2, 3, -1, -2]);
    const b = entierEntre(rng, -9, 9) || 4;
    const c = entierEntre(rng, -7, 7) || 2;
    const milieu = -b / (2 * a);
    return {
      niveau: 2,
      enonce: `Sans résoudre l'équation $${texEquation([cx(a), cx(b), cx(c)])}$, donne le milieu des deux solutions (dans $\\mathbb C$). Fraction ou décimal.`,
      saisie: { type: "texte", placeholder: "ex. -3/2" },
      verifier: verifReelPieges(
        milieu,
        [
          { valeur: b / (2 * a), message: "Vérifie le signe : le milieu est $\\dfrac{z_1+z_2}{2}=\\dfrac{-b/a}{2}=\\dfrac{-b}{2a}$ (avec $-b$)." },
          { valeur: -b / a, message: "$-\\dfrac ba$ est la somme $z_1+z_2$ ; le milieu en est la moitié : $\\dfrac{-b}{2a}$." },
        ],
        "La somme des solutions vaut $-\\dfrac ba$ ; le milieu est la moitié de la somme, soit $-\\dfrac{b}{2a}$.",
      ),
      indices: ["Le milieu de $z_1$ et $z_2$ est $\\dfrac{z_1+z_2}{2}$.", "Rappel : $z_1+z_2=-\\dfrac ba$."],
      correction: `$z_1+z_2=-\\dfrac ba=${texReel(-b / a)}$ donc le milieu vaut $\\dfrac{-b}{2a}=${texReel(arrondi(milieu, 6))}$. On le retrouve avec $h=\\dfrac{-b}{2a}$ dans la forme $(z-h)^2=k$.`,
      solution: String(arrondi(milieu, 6)),
      fausse: String(arrondi(-milieu + (milieu === 0 ? 1 : 0), 6)),
    };
  },
  // Niveau 3 : retrouver un coefficient pour avoir une racine double.
  (g) => {
    const rng = generateur(g * 107 + 3);
    const n = entierEntre(rng, 2, 8);
    const c = n * n;
    return {
      niveau: 3,
      enonce: `Pour quelles valeurs du réel $m$ l'équation $z^2+mz+${c}=0$ a-t-elle une racine double ? Donne toutes les valeurs de $m$ séparées par « ; ».`,
      saisie: { type: "texte", placeholder: "ex. 4 ; -4" },
      verifier: verifEnsemble([cx(2 * n), cx(-2 * n)], "Racine double $\\iff\\Delta=0$ : écris $m^2-4\\times1\\times" + c + "=0$ et résous (deux valeurs).", "Les deux valeurs donnent $(z\\pm" + n + ")^2$."),
      indices: ["Une racine double correspond à $\\Delta=0$.", `$\\Delta=m^2-${4 * c}$ : résous $m^2=${4 * c}$ (il y a deux valeurs).`],
      correction: `$\\Delta=m^2-4\\times${c}=m^2-${4 * c}=0$ donne $m=${2 * n}$ ou $m=${-2 * n}$. Alors $z^2+${2 * n}z+${c}=(z+${n})^2$ (racine double $-${n}$) et $z^2-${2 * n}z+${c}=(z-${n})^2$ (racine double $${n}$).`,
      solution: `${2 * n} ; ${-2 * n}`,
      fausse: String(2 * n),
    };
  },
  // Niveau 4 : (z − h)² = k avec h et k complexes.
  (g) => {
    const rng = generateur(g * 109 + 4);
    let h = cx(1, 1);
    let dl = cx(1, 2);
    for (let i = 0; i < 40; i++) {
      h = gauss(rng, 4, true);
      dl = cx(choisir(rng, [-3, -2, -1, 1, 2, 3]), choisir(rng, [-3, -2, -1, 1, 2, 3]));
      if (h.re !== 0) break;
    }
    const k = mul(dl, dl);
    const z1 = add(h, dl);
    const z2 = sub(h, dl);
    return {
      niveau: 4,
      enonce: `Résous dans $\\mathbb C$ l'équation $${texEqHK(h, k)}$. Donne les deux solutions séparées par « ; » (par exemple 2+i ; -1-3i).`,
      saisie: { type: "texte", placeholder: "ex. 2+i ; -1-3i" },
      verifier: verifEnsemblePiege(
        [z1, z2],
        [add(oppose(h), dl), sub(oppose(h), dl)],
        "Tu as écrit $z=-h\\pm\\delta$ : de $z-h=\\pm\\delta$ on tire $z=h\\pm\\delta$ (on ajoute $h$ des deux côtés).",
        "Cherche $\\delta=x+iy$ avec $\\delta^2=k$ ($x^2-y^2=\\mathrm{Re}\\,k$, $2xy=\\mathrm{Im}\\,k$), puis $z=h\\pm\\delta$. Contrôle : le milieu des deux solutions est $h$.",
        "Le milieu des deux solutions est bien $h$.",
      ),
      indices: [`Le module : $x^2+y^2=|k|=${Math.round(modC(k))}$.`, `Avec $x^2-y^2=${k.re}$ et $2xy=${k.im}$ trouve $x$ et $y$ (signes liés par $2xy$).`, "Ajoute ensuite $h$ à $\\delta$ et à $-\\delta$."],
      correction: `On cherche $\\delta=x+iy$ avec $\\delta^2=${texComplexe(k)}$ : $x^2-y^2=${k.re}$, $2xy=${k.im}$, $x^2+y^2=${Math.round(modC(k))}$, donc $\\delta=${texComplexe(dl)}$ (ou $-\\delta$). Alors $z=h\\pm\\delta$ : $z_1=${texComplexe(z1)}$ et $z_2=${texComplexe(z2)}$.`,
      solution: ecrireListe([z1, z2]),
      fausse: ecrireListe([add(oppose(h), dl), sub(oppose(h), dl)]),
    };
  },
  // Niveau 5 : reconnaître une racine double à coefficients complexes (multiplicité).
  (g) => {
    const rng = generateur(g * 113 + 5);
    let a: Cx = cx(1);
    let h: Cx = cx(1, 1);
    let t = trinomeDepuisRacines(a, h, h);
    for (let i = 0; i < 40; i++) {
      a = choisir(rng, [cx(1), cx(2), cx(0, 1), cx(1, 1)]);
      h = gauss(rng, 3, true);
      t = trinomeDepuisRacines(a, h, h);
      if (h.im !== 0 && !trinomeInterdit(t[0].re, t[1].re, t[2].re)) break;
    }
    const attendues = [h, h];
    return {
      niveau: 5,
      enonce: `Voici l'équation $${texEquation(t)}$. Calcule son discriminant, puis écris ses solutions en répétant une solution autant de fois que sa multiplicité (une racine double s'écrit deux fois), séparées par « ; ».`,
      saisie: { type: "texte", placeholder: "ex. 1+i ; 1+i" },
      verifier: verifEnsemble(attendues, "Calcule $\\Delta=b^2-4ac$ : s'il est nul, il y a une seule valeur $\\dfrac{-b}{2a}$, de multiplicité 2 : écris-la deux fois.", "$\\Delta=0$ : une racine double, écrite deux fois.", true),
      indices: ["Calcule $\\Delta=b^2-4ac$ avec $b^2$ développé en utilisant $i^2=-1$.", "Si $\\Delta=0$, les deux solutions sont égales à $\\dfrac{-b}{2a}$."],
      correction: `Ici $a=${texComplexe(a)}$ et le trinôme est le développement de $a\\left(${texZmoinsH(h)}\\right)^2$ : $\\Delta=b^2-4ac=0$. La racine double est $\\dfrac{-b}{2a}=${texComplexe(h)}$, de multiplicité 2 : on l'écrit deux fois, $${texComplexe(h)}$ ; $${texComplexe(h)}$.`,
      solution: ecrireListe(attendues),
      fausse: ecrireListe([h]),
    };
  },
];

const SPEC: ExperienceSpec<P> = {
  id: "racine-double",
  objectif: "Avec $(z-h)^2=k$ ($h$ et $k$ réels ou complexes), vois le milieu $h$ des deux racines, leur écart $2\\sqrt{|k|}$ et ce qui se passe quand $k$ tend vers $0$ : deux racines distinctes, puis une racine double (une valeur, comptée deux fois).",
  defaut: DEF,
  exemples: [EX("k > 0 : (z − 1)² = 4", 1, 0, 4, 0), EX("k < 0 : (z − 2)² = −9", 2, 0, -9, 0), EX("k complexe : (z + 1)² = 2i", -1, 0, 0, 2), EX("k = 0 : (z − 1 − i)² = 0", 1, 1, 0, 0)],
  Vue,
  Controles,
  Lecture,
  etapes,
  decouvrir: {
    notion: "Une équation du second degré peut s'écrire $(z-h)^2=k$. Ses solutions sont $z=h\\pm\\delta$ avec $\\delta^2=k$ : elles sont symétriques par rapport à $h$, leur milieu. Quand $k=0$, il ne reste qu'une valeur, $h$, comptée deux fois.",
    situation: "Tu pars de $(z-1)^2=4$ : les solutions sont $-1$ et $3$, de part et d'autre de $h=1$. Tu fais tendre $k$ vers $0$ et tu regardes les deux points se rapprocher de $h$.",
    observer: [
      "Les deux solutions sont toujours symétriques par rapport à $h$ : le milieu ne bouge pas quand on change $k$.",
      "Leur distance est $2\\sqrt{|k|}$ : elle diminue quand $|k|$ diminue, très vite près de $0$.",
      "Pour $k\\neq0$ il y a deux solutions distinctes (multiplicité 1 chacune) ; pour $k=0$ une seule valeur de multiplicité 2.",
      "$\\Delta=4k$ pour le développement : $\\Delta=0$ si et seulement si $k=0$, c'est-à-dire si et seulement si la racine est double.",
    ],
    conclusion: "$\\Delta=0\\iff k=0\\iff$ racine double $h$ : une seule valeur, comptée deux fois, et le trinôme est $a(z-h)^2$. Quand $k\\neq0$, les deux racines $h\\pm\\delta$ sont distinctes, symétriques par rapport à $h$, et plus $|k|$ est petit, plus elles sont proches.",
  },
  guidees: [
    {
      titre: "Rapprocher les racines vers h",
      objectif: "Voir vers quelle valeur convergent les deux racines quand $k$ tend vers $0$.",
      consigne: "Réglage de départ : $(z-1)^2=4$, racines $-1$ et $3$.",
      preset: { hr: 1, hi: 0, kr: 4, ki: 0 },
      manipulation: "Utilise la lecture (ou les pas du rapprochement) pour diminuer $k$ jusqu'à $0$. Surveille la distance des deux points et la courbe de séparation.",
      observation: "Que deviennent les deux points $z_1$ et $z_2$ quand $k$ devient très petit ? Que vaut leur milieu pendant tout ce temps ?",
      question: { enonce: "Quand $k\\to0$, vers quelle valeur convergent $z_1$ et $z_2$ dans $(z-1)^2=k$ ?", saisie: { type: "texte", placeholder: "un nombre" }, verifier: verifReelPieges(1, [{ valeur: 0, message: "$0$ n'est pas le milieu : $z=h\\pm\\delta$ converge vers $h=1$ quand $\\delta\\to0$." }, { valeur: -1, message: "$-1$ est l'une des racines pour $k=4$, mais elle bouge avec $k$ ; la limite est le milieu $h$." }], "Les racines sont $h\\pm\\delta$ avec $\\delta\\to0$."), solution: "1", fausse: "0" },
      explication: "Les solutions sont $1\\pm\\sqrt{k}$ : quand $k\\to0$, $\\sqrt{k}\\to0$ et les deux solutions tendent vers $h=1$, leur milieu constant.",
      propriete: "z_{1,2}=h\\pm\\delta,\\quad \\delta^2=k\\ \\Rightarrow\\ \\lim_{k\\to0}z_{1,2}=h",
    },
    {
      titre: "Une valeur, deux fois",
      objectif: "Distinguer deux racines distinctes d'une racine double (multiplicité 2).",
      consigne: "Réglage de départ : $(z-2)^2=0$ (racine double).",
      preset: { hr: 2, hi: 0, kr: 0, ki: 0 },
      manipulation: "Observe le point unique avec ses deux anneaux et l'étiquette « double ×2 ». Écarte-le en déplaçant $k$ avec les curseurs, puis ramène $k$ à $0$.",
      observation: "Combien de points distincts vois-tu pour $k=0$ ? Combien pour $k\\neq0$ ?",
      question: { enonce: "L'équation $(z-2)^2=0$ a combien de solutions distinctes dans $\\mathbb C$ ?", saisie: { type: "choix", options: [{ id: "0", libelle: "Aucune" }, { id: "1", libelle: "Une (comptée deux fois)" }, { id: "2", libelle: "Deux" }] }, verifier: verifChoix("1", { "0": "$z=2$ est une solution : $(2-2)^2=0$.", "1": "Une seule valeur, $2$, qui compte pour deux (multiplicité 2) : le facteur $z-2$ apparaît deux fois.", "2": "Les deux « solutions » $2+\\delta$ et $2-\\delta$ coïncident car $\\delta=0$ : il n'y a qu'une valeur, comptée deux fois." }), solution: "1", fausse: "2" },
      explication: "$(z-2)^2=(z-2)(z-2)$ : le facteur $z-2$ est répété. L'ensemble des solutions est $\\{2\\}$ mais $2$ est racine double (multiplicité 2) ; $\\Delta=0$.",
      propriete: "\\Delta=0 \\iff az^2+bz+c=a(z-h)^2 \\ \\text{(racine double } h\\text{)}",
    },
  ],
  defis: DEFIS,
};

export default function E08(props: PropsExperience16) {
  return <Cadre16 spec={SPEC} {...props} />;
}
export { SPEC };
