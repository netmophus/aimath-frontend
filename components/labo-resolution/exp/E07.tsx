"use client";

import { useEffect, useMemo, useState } from "react";

import { etiquetteCoord, PlanEquations, type RacinePlan } from "@/components/labo-equations/ui";
import Mixte from "@/components/labo-moivre/lab12/Mixte";
import type { DefiGen, ExperienceSpec, PropsVue } from "@/components/labo-moivre/lab12/types";
import { Curseur, Message, Tex, Zone } from "@/components/labo-moivre/ui";
import { add, cx, mul, sub, type Cx } from "@/lib/complexes";
import { texComplexe, texReel } from "@/lib/complexesTex";
import { texEquation, texPolynome } from "@/lib/equationsComplexesAffichage";
import { choisir, entierEntre, generateur } from "@/lib/moivre12/outils";
import { verifChoix } from "@/lib/moivre12/reponses";
import { ecrireComplexe, ecrireListe, verifEnsemble } from "@/lib/resolution16/reponses16";
import { COUL16 } from "@/lib/resolution16/registre";
import {
  arrondi,
  ecartIdentite,
  etapesConstruction,
  resoudreComplet,
  trinomeDepuisRacines,
  trinomeInterdit,
  verifComplexePieges,
  verifReelPieges,
} from "@/lib/resolution16/secondDegre16";
import { useMouvementReduit } from "@/lib/useMouvementReduit";
import Cadre16 from "../Cadre16";
import type { PropsExperience16 } from "../Labo16";
import { CommandesAnimation } from "./E05";

interface P {
  a: number;
  b: number;
  c: number;
  /** Valeur réelle de z pour le test numérique de l'identité. */
  t: number;
}
const DEF: P = { a: 2, b: -3, c: 5, t: 1 };
const TOTAL = 7;
const coefs = (p: P): Cx[] => [cx(p.a), cx(p.b), cx(p.c)];
const delta = (p: P) => p.b * p.b - 4 * p.a * p.c;

function Vue({ p, etape }: PropsVue<P>) {
  const reduit = useMouvementReduit();
  const [loc, setLoc] = useState(TOTAL);
  const [lecture, setLecture] = useState(false);
  const [vitesse, setVitesse] = useState(1);
  const eff = etape ?? loc;
  const enAuto = etape === null && lecture && !reduit;
  // Lecture automatique (mode Manipuler) : une étape toutes les 2,4 s divisées par la vitesse ; arrêt à la dernière étape.
  useEffect(() => {
    if (!enAuto) return;
    if (loc >= TOTAL) {
      const fin = setTimeout(() => setLecture(false), 0);
      return () => clearTimeout(fin);
    }
    const t = setTimeout(() => setLoc((e) => Math.min(TOTAL, e + 1)), 2400 / vitesse);
    return () => clearTimeout(t);
  }, [enAuto, loc, vitesse]);
  const et = useMemo(() => (p.a === 0 ? null : etapesConstruction(cx(p.a), cx(p.b), cx(p.c))), [p.a, p.b, p.c]);
  const sol = useMemo(() => (p.a === 0 ? null : resoudreComplet(cx(p.a), cx(p.b), cx(p.c))), [p.a, p.b, p.c]);
  if (p.a === 0 || et === null || sol === null || !sol.ok) {
    return (
      <Message type="erreur">
        <strong>a = 0 est refusé.</strong> On multiplie par 4a puis on divise par 2a : cela n&apos;est possible que si a ≠ 0. Avec a = 0, l&apos;équation n&apos;est plus du second degré. Choisis une valeur non nulle pour a.
      </Message>
    );
  }
  const racines: RacinePlan[] = sol.double
    ? [{ id: "z1", nom: "z₁ = z₂", z: sol.racines[0], couleur: COUL16.r1, etiquette: etiquetteCoord("z₁ = z₂", sol.racines[0]), multiplicite: 2 }]
    : [
        { id: "z1", nom: "z₁", z: sol.zPlus, couleur: COUL16.r1, etiquette: etiquetteCoord("z₁", sol.zPlus) },
        { id: "z2", nom: "z₂", z: sol.zMoins, couleur: COUL16.r2, etiquette: etiquetteCoord("z₂", sol.zMoins) },
      ];
  return (
    <div className="flex min-w-0 flex-col gap-3">
      {etape === null && (
        <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-fh-sable bg-white p-3">
          <p className="m-0 text-sm font-semibold text-fh-bleu" aria-live="polite">
            Construction : étape {eff} sur {TOTAL}
          </p>
          <CommandesAnimation
            nom="construction de la formule"
            lecture={enAuto}
            onLecture={() => {
              if (loc >= TOTAL) setLoc(0);
              setLecture(true);
            }}
            onPause={() => setLecture(false)}
            onPrecedent={() => {
              setLecture(false);
              setLoc((e) => Math.max(0, e - 1));
            }}
            onSuivant={() => {
              setLecture(false);
              setLoc((e) => Math.min(TOTAL, e + 1));
            }}
            onRecommencer={() => {
              setLecture(false);
              setLoc(0);
            }}
            vitesse={vitesse}
            onVitesse={setVitesse}
          />
        </div>
      )}
      {eff === 0 ? (
        <p className="m-0 rounded-lg border border-dashed border-fh-sable bg-white px-3 py-2 text-sm text-fh-ardoise">
          On part de <Tex expr={texEquation(coefs(p))} /> ({etape === null ? "appuie sur « Pas suivant » ou « Lecture »" : "appuie sur « Étape suivante »"}).
        </p>
      ) : (
        <ol className="m-0 flex list-none flex-col gap-2 p-0" aria-label="Les sept étapes de la construction">
          {et.slice(0, eff).map((e, i) => {
            const courante = i === eff - 1;
            return (
              <li key={i} className={`min-w-0 rounded-xl border p-3 ${courante ? "border-2 border-fh-bleu-vif bg-sky-50" : "border-fh-sable bg-white"}`} aria-current={courante ? "step" : undefined}>
                <p className="m-0 text-sm font-bold text-fh-bleu">
                  {i + 1}. {e.titre}
                  {!courante && <span className="ml-1 text-emerald-700" aria-hidden="true">✓</span>}
                </p>
                {courante && (
                  <div className="mt-1 text-sm text-fh-ardoise">
                    <Mixte t={e.que} className="text-sm text-fh-ardoise" />
                    <Mixte t={e.pourquoi} className="text-sm text-fh-ardoise/80" />
                    <Mixte t={`On obtient : ${e.obtient}`} className="text-sm font-semibold text-emerald-900" />
                  </div>
                )}
                {(courante ? e.tex : e.tex.slice(0, 1)).map((f, k) => (
                  <Tex key={k} expr={f} bloc />
                ))}
              </li>
            );
          })}
        </ol>
      )}
      {eff >= 6 && (
        <PlanEquations titre="Plan complexe : les solutions obtenues" etiquette={`Plan complexe des solutions : ${racines.map((q) => q.etiquette).join(", ")}`} racines={racines} />
      )}
    </div>
  );
}

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        <Curseur etiquette="Coefficient a" valeur={p.a} min={-5} max={5} pas={0.5} decimales={1} onChange={(a) => setP({ ...p, a: arrondi(a, 2) })} />
        <Curseur etiquette="Coefficient b" valeur={p.b} min={-10} max={10} pas={0.5} decimales={1} onChange={(b) => setP({ ...p, b: arrondi(b, 2) })} />
        <Curseur etiquette="Coefficient c" valeur={p.c} min={-20} max={20} pas={0.5} decimales={1} onChange={(c) => setP({ ...p, c: arrondi(c, 2) })} />
      </div>
      {p.a === 0 && <Message type="erreur">a = 0 est refusé : l&apos;équation n&apos;est plus du second degré (on ne peut pas multiplier par 4a puis diviser par 2a). Choisis a ≠ 0.</Message>}
      <Curseur etiquette="Test de l'identité en z = t (réel)" valeur={p.t} min={-5} max={5} pas={0.5} decimales={1} onChange={(t) => setP({ ...p, t: arrondi(t, 2) })} />
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  if (p.a === 0) return null;
  const d = delta(p);
  const gauche = 4 * p.a * (p.a * p.t * p.t + p.b * p.t + p.c);
  const lin = 2 * p.a * p.t + p.b;
  const droite = lin * lin - d;
  const ecart = ecartIdentite(cx(p.a), cx(p.b), cx(p.c), cx(p.t));
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <Zone titre="Identité fondamentale">
        <Tex expr="4a\,(az^2+bz+c)=(2az+b)^2-\Delta \qquad \Delta=b^2-4ac" bloc />
        <Tex expr={`\\Delta=${texReel(arrondi(d, 6))}`} bloc />
      </Zone>
      <Zone titre="Contrôle numérique de l'identité" ton="resultat">
        <p className="m-0 text-sm text-fh-ardoise">
          Pour <Tex expr={`z=${texReel(p.t)}`} /> les deux membres donnent :
        </p>
        <Tex expr={`4a(az^2+bz+c)=${texReel(arrondi(gauche, 6))}`} bloc />
        <Tex expr={`(2az+b)^2-\\Delta=${texReel(arrondi(droite, 6))}`} bloc />
        <p className="m-0 text-sm font-semibold text-emerald-800" role="status">
          {ecart < 1e-12 ? "✓ Les deux membres sont égaux pour cette valeur de z (l'identité, elle, est démontrée à l'étape 2)." : "✗ Écart inattendu (arrondi)."}
        </p>
      </Zone>
    </div>
  );
}

function etapes(p: P) {
  const e = p.a === 0 ? null : etapesConstruction(cx(p.a), cx(p.b), cx(p.c));
  return e ?? [];
}

const EX = (libelle: string, a: number, b: number, c: number) => ({ libelle, p: { a, b, c, t: 1 } });

// --- Défis --------------------------------------------------------------------------------------------------------------------

const eqR = (a: number, b: number, c: number) => `$${texEquation(coefs({ a, b, c, t: 0 }))}$`;

const DEFIS: DefiGen[] = [
  // Niveau 1 : compléter le calcul de l'identité.
  (g) => {
    const rng = generateur(g * 73 + 1);
    const a = choisir(rng, [1, 2, 3, -1, -2]);
    const b = entierEntre(rng, -8, 8);
    const c = entierEntre(rng, -6, 6) || 3;
    const d = b * b - 4 * a * c;
    return {
      niveau: 1,
      enonce: `Pour l'équation ${eqR(a, b, c)}, on a $4a(az^2+bz+c)=(2az+b)^2-N$. Quelle est la valeur de $N$ ?`,
      saisie: { type: "texte", placeholder: "un nombre entier" },
      verifier: verifReelPieges(d, [{ valeur: -d, message: "Tu as pris l'opposé : c'est $(2az+b)^2-N$ avec $N=\\Delta=b^2-4ac$, donc $N$ garde le signe de $\\Delta$." }, { valeur: b * b + 4 * a * c, message: "Tu as additionné $4ac$ : $N=b^2-4ac$." }], "Compare avec l'identité $4a(az^2+bz+c)=(2az+b)^2-(b^2-4ac)$."),
      indices: ["Le nombre soustrait est le discriminant $\\Delta=b^2-4ac$.", `Ici $a=${a}$, $b=${b}$, $c=${c}$.`],
      correction: `$N=\\Delta=b^2-4ac=(${b})^2-4\\times(${a})\\times(${c})=${d}$. Contrôle en $z=0$ : $4a\\,c=${4 * a * c}$ et $b^2-\\Delta=${b * b - d}$.`,
      solution: String(d),
      fausse: String(-d + (d === 0 ? 1 : 0)),
    };
  },
  // Niveau 2 : valeur de 2az₁ + b pour une solution z₁.
  (g) => {
    const rng = generateur(g * 79 + 2);
    let abc: [number, number, number] = [1, 1, 1];
    let pp = 1;
    let q = 1;
    let a = 1;
    for (let i = 0; i < 40; i++) {
      a = choisir(rng, [1, 2, 3]);
      pp = entierEntre(rng, -4, 4);
      q = entierEntre(rng, 1, 4);
      const t = trinomeDepuisRacines(cx(a), cx(pp, q), cx(pp, -q));
      abc = [a, t[1].re, t[2].re];
      if (!trinomeInterdit(...abc)) break;
    }
    const [A, B, C] = abc;
    const attendu = cx(0, 2 * A * q);
    return {
      niveau: 2,
      enonce: `Une solution de ${eqR(A, B, C)} est $z_1=${texComplexe(cx(pp, q))}$. Calcule $2az_1+b$ (écris le résultat sous la forme $x+iy$).`,
      saisie: { type: "texte", placeholder: "ex. 3+7i" },
      verifier: verifComplexePieges(attendu, [{ valeur: cx(0, -2 * A * q), message: "Tu as le bon module mais pas le bon signe : prends $z_1$ (partie imaginaire $+$), pas son conjugué." }, { valeur: cx(0, 0), message: "Si $2az_1+b$ valait $0$, alors $\\Delta$ vaudrait $0$ : or ici $\\Delta\\neq0$." }], "Calcule $2a\\times z_1$ puis ajoute $b$ : la partie réelle s'annule."),
      indices: [`$2a=${2 * A}$ : multiplie $z_1$ par $${2 * A}$.`, `Ajoute ensuite $b=${B}$ : que devient la partie réelle ?`],
      correction: `$2az_1+b=${2 * A}(${texComplexe(cx(pp, q))})+(${B})=${texComplexe(attendu)}$. C'est exactement $\\delta$ (ou $-\\delta$) : $(2az_1+b)^2=\\Delta=${texReel(B * B - 4 * A * C)}$.`,
      solution: ecrireComplexe(attendu),
      fausse: ecrireComplexe(cx(0, -2 * A * q)),
    };
  },
  // Niveau 3 : résoudre (2az+b)² = Δ.
  (g) => {
    const rng = generateur(g * 83 + 3);
    const a = choisir(rng, [1, 2, 3]);
    const b = entierEntre(rng, -7, 7) || 3;
    const k = entierEntre(rng, 1, 6);
    const negatif = rng() < 0.5;
    const D = negatif ? -k * k : k * k;
    const dl = negatif ? cx(0, k) : cx(k, 0);
    const z1 = mul(add(cx(-b), dl), cx(1 / (2 * a)));
    const z2 = mul(sub(cx(-b), dl), cx(1 / (2 * a)));
    const lin = texPolynome([cx(2 * a), cx(b)]);
    return {
      niveau: 3,
      enonce: `Pour une équation $az^2+bz+c=0$ avec $a=${a}$ et $b=${b}$, on a obtenu $\\left(${lin}\\right)^2=${D}$. Donne les deux solutions $z$ dans $\\mathbb C$, séparées par « ; » (fractions ou décimaux acceptés).`,
      saisie: { type: "texte", placeholder: "ex. 1/2 ; -3" },
      verifier: verifEnsemble([z1, z2], "Écris $2az+b=\\delta$ ou $2az+b=-\\delta$ avec $\\delta^2=\\Delta$, puis isole $z$ : $z=\\dfrac{-b\\pm\\delta}{2a}$.", "Deux cas, deux solutions."),
      indices: [`Cherche $\\delta$ avec $\\delta^2=${D}$ : ${negatif ? `$\\delta=i\\sqrt{${k * k}}$` : `$\\delta=\\sqrt{${k * k}}$`}.`, `Deux cas : $${lin}=\\delta$ ou $${lin}=-\\delta$.`],
      correction: `$\\delta^2=${D}$ donne $\\delta=${texComplexe(dl)}$ ou $-\\delta$. Premier cas : $${lin}=${texComplexe(dl)}$ donne $z_1=${texComplexe(z1)}$. Second cas : $${lin}=${texComplexe(mul(cx(-1), dl))}$ donne $z_2=${texComplexe(z2)}$.`,
      solution: ecrireListe([z1, z2]),
      fausse: ecrireListe([cx(0.123), cx(7.5)]),
    };
  },
  // Niveau 4 : vérifier une « solution » en réinjectant.
  (g) => {
    const rng = generateur(g * 89 + 4);
    let abc: [number, number, number] = [1, 1, 1];
    let a = 1;
    let pp = 1;
    let q = 1;
    for (let i = 0; i < 40; i++) {
      a = choisir(rng, [1, 2, 3]);
      pp = entierEntre(rng, -3, 3);
      q = entierEntre(rng, 1, 3);
      const t = trinomeDepuisRacines(cx(a), cx(pp, q), cx(pp, -q));
      abc = [a, t[1].re, t[2].re];
      if (!trinomeInterdit(...abc)) break;
    }
    const [A, B, C] = abc;
    const z0 = cx(pp, q + 1);
    const val = -A * (2 * q + 1);
    return {
      niveau: 4,
      enonce: `Pour ${eqR(A, B, C)}, on teste $z_0=${texComplexe(z0)}$. Calcule $az_0^2+bz_0+c$ (un nombre réel). $z_0$ est-il solution ?`,
      saisie: { type: "texte", placeholder: "un nombre entier" },
      verifier: verifReelPieges(val, [{ valeur: 0, message: "Pas de chance : $z_0$ n'est pas solution. Refais le calcul de $z_0^2$ avec $i^2=-1$ (par exemple $(x+iy)^2=x^2-y^2+2ixy$)." }], "Calcule $z_0^2$, multiplie par $a$, ajoute $bz_0$ puis $c$, et regroupe les parties réelles et imaginaires."),
      indices: ["Développe $z_0^2=(x+iy)^2=x^2-y^2+2xy\\,i$.", "Les parties imaginaires doivent se compenser : le résultat final est un nombre réel."],
      correction: `$z_0^2=${texComplexe(mul(z0, z0))}$, donc $az_0^2+bz_0+c=${val}\\neq0$ : $z_0$ n'est pas solution (les vraies solutions sont $${texComplexe(cx(pp, q))}$ et $${texComplexe(cx(pp, -q))}$).`,
      solution: String(val),
      fausse: "0",
    };
  },
  // Niveau 5 : résoudre complètement, a ≠ 1.
  (g) => {
    const rng = generateur(g * 97 + 5);
    let abc: [number, number, number] = [2, 1, 1];
    let z1: Cx = cx(0);
    let z2: Cx = cx(0);
    for (let i = 0; i < 60; i++) {
      const m = entierEntre(rng, -5, 5);
      const n = entierEntre(rng, 1, 5);
      const a = (m + n) % 2 === 0 ? choisir(rng, [2, 4]) : 4;
      z1 = cx(m / 2, n / 2);
      z2 = cx(m / 2, -n / 2);
      const t = trinomeDepuisRacines(cx(a), z1, z2);
      abc = [a, t[1].re, t[2].re];
      if (Number.isInteger(abc[1]) && Number.isInteger(abc[2]) && m !== 0 && !trinomeInterdit(...abc)) break;
    }
    const [A, B, C] = abc;
    const r = resoudreComplet(cx(A), cx(B), cx(C));
    if (!r.ok) throw new Error("trinôme invalide");
    return {
      niveau: 5,
      enonce: `Résous dans $\\mathbb C$ l'équation ${eqR(A, B, C)} en suivant la construction (multiplier par $4a$, $(2az+b)^2=\\Delta$, $\\delta$, deux cas). Donne les solutions séparées par « ; » (fractions acceptées, par exemple 1/2+3/2i).`,
      saisie: { type: "texte", placeholder: "ex. 9/4+i ; 9/4-i" },
      verifier: verifEnsemble(r.racines, "Calcule $\\Delta$, trouve $\\delta$ ($\\Delta<0$ donne $\\delta=i\\sqrt{-\\Delta}$), puis $z=\\dfrac{-b\\pm\\delta}{2a}$ : n'oublie pas de diviser par $2a$ en entier.", "Les solutions sont conjuguées et leur somme vaut $-\\dfrac ba$."),
      indices: [`$\\Delta=b^2-4ac=${B * B - 4 * A * C}$.`, `$\\delta=i\\sqrt{${-(B * B - 4 * A * C)}}$ ; simplifie cette racine.`, `$2a=${2 * A}$ divise la partie réelle $-b\\pm\\ldots$ et la partie imaginaire.`],
      correction: `$\\Delta=(${B})^2-4\\times${A}\\times${C}=${B * B - 4 * A * C}$, donc $\\delta=${texComplexe(r.racineDelta)}$. Alors $z=\\dfrac{${texReel(-B)}\\pm ${texComplexe(r.racineDelta)}}{${2 * A}}$, soit $z_1=${texComplexe(r.zPlus)}$ et $z_2=${texComplexe(r.zMoins)}$.`,
      solution: ecrireListe(r.racines),
      fausse: ecrireListe([cx(-r.racines[0].re, r.racines[0].im), cx(-r.racines[1].re, r.racines[1].im)]),
    };
  },
];

const SPEC: ExperienceSpec<P> = {
  id: "construction-solutions",
  objectif: "Suis pas à pas pourquoi les solutions de $az^2+bz+c=0$ sont $\\dfrac{-b\\pm\\delta}{2a}$ : l'identité $4a(az^2+bz+c)=(2az+b)^2-\\Delta$ en sept étapes, sur un exemple que tu peux modifier.",
  defaut: DEF,
  exemples: [EX("Δ < 0 : 2z² − 3z + 5", 2, -3, 5), EX("Δ > 0 : z² − 5z + 6", 1, -5, 6), EX("Δ = 0 : 4z² + 4z + 1", 4, 4, 1)],
  Vue,
  Controles,
  Lecture,
  etapes,
  decouvrir: {
    notion: "On veut résoudre $az^2+bz+c=0$ ($a\\neq0$) sans connaître la formule à l'avance. L'idée : faire apparaître un carré. L'identité clé est $4a(az^2+bz+c)=(2az+b)^2-\\Delta$ avec $\\Delta=b^2-4ac$.",
    situation: "Tu pars de $2z^2-3z+5=0$. Tu multiplies par $4a=8$, tu fais apparaître le carré $(4z-3)^2$, tu trouves $(4z-3)^2=\\Delta$ puis, avec $\\delta^2=\\Delta$, deux cas, et tu isoles $z$.",
    observer: [
      "L'étape « multiplier par $4a$ » évite toute fraction : on peut le faire parce que $a\\neq0$.",
      "Le discriminant est ce qui reste quand on complète le carré : $4a(az^2+bz+c)=(2az+b)^2-\\Delta$.",
      "Un carré égal à un carré donne deux cas ($2az+b=\\delta$ ou $2az+b=-\\delta$), qui se rejoignent quand $\\delta=0$.",
      "La dernière étape vérifie : on réinjecte, et la somme et le produit des solutions valent $-\\dfrac ba$ et $\\dfrac ca$.",
    ],
    conclusion: "La formule $z=\\dfrac{-b\\pm\\delta}{2a}$ n'est pas magique : elle résume la suite « multiplier par $4a$, compléter le carré, écrire $(2az+b)^2=\\Delta$, poser $\\delta^2=\\Delta$, séparer deux cas, isoler $z$ ». Elle est valable dans $\\mathbb C$ pour tous les coefficients, réels ou complexes.",
  },
  guidees: [
    {
      titre: "Pourquoi multiplier par 4a ?",
      objectif: "Voir ce que devient le terme en $z^2$ quand on multiplie par $4a$.",
      consigne: "Réglage de départ : $3z^2+5z+1=0$ (donc $a=3$).",
      preset: { a: 3, b: 5, c: 1, t: 1 },
      manipulation: "Avance jusqu'à l'étape 1 « Multiplier par 4a » et regarde l'équation obtenue. Change $a$ et observe le coefficient de $z^2$.",
      observation: "Comment le coefficient de $z^2$ est-il lié à $a$ après multiplication ?",
      question: { enonce: "Après multiplication par $4a$ (avec $a=3$), quel est le coefficient de $z^2$ ?", saisie: { type: "texte", placeholder: "un entier" }, verifier: verifReelPieges(36, [{ valeur: 12, message: "12 est le facteur $4a$ : mais $az^2$ est aussi multiplié, il devient $4a\\times a\\,z^2=4a^2z^2$." }, { valeur: 3, message: "Le coefficient change : on a multiplié toute l'équation par $4a=12$." }], "Calcule $4a\\times a=4a^2$."), solution: "36", fausse: "12" },
      explication: "$4a\\times az^2=4a^2z^2=36z^2$ : c'est le carré parfait $(2a)^2z^2=(6z)^2$, premier terme du développement de $(2az+b)^2$.",
      propriete: "4a\\times az^2=(2az)^2",
    },
    {
      titre: "Deux cas, sauf si Δ = 0",
      objectif: "Constater que $\\delta=0$ ramène les deux cas à un seul.",
      consigne: "Réglage de départ : $4z^2+4z+1=0$ ($\\Delta=0$).",
      preset: { a: 4, b: 4, c: 1, t: 1 },
      manipulation: "Avance jusqu'à l'étape 5 « Deux cas ». Compare avec l'exemple $z^2-5z+6=0$.",
      observation: "Que devient $2az+b=\\pm\\delta$ quand $\\delta=0$ ? Combien de valeurs de $z$ obtiens-tu ?",
      question: { enonce: "Pour $4z^2+4z+1=0$, combien de valeurs distinctes de $z$ obtient-on ?", saisie: { type: "choix", options: [{ id: "1", libelle: "Une seule (racine double)" }, { id: "2", libelle: "Deux" }] }, verifier: verifChoix("1", { "1": "$\\Delta=0$ donne $\\delta=0$ : $2az+b=0$, $z=-\\dfrac12$ (comptée deux fois).", "2": "$+\\delta$ et $-\\delta$ sont égaux quand $\\delta=0$ : les deux cas donnent la même valeur." }), solution: "1", fausse: "2" },
      explication: "Avec $\\delta=0$, les deux facteurs $(2az+b-\\delta)$ et $(2az+b+\\delta)$ sont égaux : l'équation devient $(2az+b)^2=0$ et $z=\\dfrac{-b}{2a}=-\\dfrac12$ est une racine double.",
      propriete: "\\Delta=0 \\iff (2az+b)^2=0 \\iff z=\\dfrac{-b}{2a}",
    },
  ],
  defis: DEFIS,
};

export default function E07(props: PropsExperience16) {
  return <Cadre16 spec={SPEC} {...props} />;
}
export { SPEC };
