"use client";

import { useState } from "react";

import { ChampComplexe, etiquetteCoord, PlanEquations, type RacinePlan } from "@/components/labo-equations/ui";
import Mixte from "@/components/labo-moivre/lab12/Mixte";
import type { DefiGen, ExperienceSpec, PropsVue } from "@/components/labo-moivre/lab12/types";
import { Bouton, Fleche, Message, Tex, Zone } from "@/components/labo-moivre/ui";
import { add, cx, mul, oppose, sub, type Cx } from "@/lib/complexes";
import { texComplexe, texModule } from "@/lib/complexesTex";
import { etapesRacineCarree, texDeltaComplexe, texEquation, texRacine } from "@/lib/equationsComplexesAffichage";
import { choisir, entierEntre, generateur } from "@/lib/moivre12/outils";
import { verifChoix } from "@/lib/moivre12/reponses";
import { ecrireComplexe, ecrireListe, verifEnsemble } from "@/lib/resolution16/reponses16";
import { COUL16 } from "@/lib/resolution16/registre";
import {
  LIBELLE_NATURE,
  lireCoefficient,
  phraseNatureDelta,
  resoudreComplet,
  trinomeDepuisRacines,
  verifComplexePieges,
  verifEnsemblePiege,
  type NatureDelta,
  type SolutionComplete,
} from "@/lib/resolution16/secondDegre16";
import Cadre16 from "../Cadre16";
import type { PropsExperience16 } from "../Labo16";

interface P {
  a: string;
  b: string;
  c: string;
}
const DEF: P = { a: "1", b: "-3-i", c: "4+3i" };

type Lu = { ok: true; s: SolutionComplete } | { ok: false; ea: string | null; eb: string | null; ec: string | null; global: string | null };

/** Lecture rigoureuse des trois champs, puis résolution. Les erreurs sont rattachées à chaque champ. */
function lire(p: P): Lu {
  const la = lireCoefficient(p.a);
  const lb = lireCoefficient(p.b);
  const lc = lireCoefficient(p.c);
  if (!la.ok || !lb.ok || !lc.ok) return { ok: false, ea: la.ok ? null : la.erreur, eb: lb.ok ? null : lb.erreur, ec: lc.ok ? null : lc.erreur, global: null };
  if (la.valeur.re === 0 && la.valeur.im === 0) return { ok: false, ea: "Il faut a ≠ 0 : si a = 0, l'équation n'est plus du second degré.", eb: null, ec: null, global: null };
  const s = resoudreComplet(la.valeur, lb.valeur, lc.valeur);
  if (!s.ok) return { ok: false, ea: null, eb: null, ec: null, global: s.erreur };
  return { ok: true, s };
}

const poly = (s: SolutionComplete) => [s.a, s.b, s.c];

function Vue({ p, etape }: PropsVue<P>) {
  const l = lire(p);
  if (!l.ok) {
    return <Message type="erreur">{l.global ?? "Corrige les champs signalés en rouge : tant qu'ils ne sont pas lisibles, on ne calcule rien."}</Message>;
  }
  if (etape === 0) return <p className="m-0 rounded-lg border border-dashed border-fh-sable bg-white px-3 py-2 text-sm text-fh-ardoise">Les plans se construisent au fil des étapes : appuie sur « Étape suivante ».</p>;
  const s = l.s;
  const planDelta = etape === null || etape >= 2;
  const montrerDelta = etape === null || etape >= 4;
  const planSol = etape === null || etape >= 5;
  const nulDelta = s.nature === "nul";
  const points = [
    { id: "Delta", z: s.delta, couleur: COUL16.donnee, etiquette: nulDelta ? "Δ = δ = 0" : etiquetteCoord("Δ", s.delta) },
    ...(montrerDelta && !nulDelta
      ? [
          { id: "delta", z: s.racineDelta, couleur: COUL16.r1, etiquette: etiquetteCoord("δ", s.racineDelta) },
          { id: "moinsdelta", z: oppose(s.racineDelta), couleur: COUL16.r2, etiquette: etiquetteCoord("−δ", oppose(s.racineDelta)) },
        ]
      : []),
  ];
  const racines: RacinePlan[] = s.double
    ? [{ id: "z1", nom: "z₁ = z₂", z: s.racines[0], couleur: COUL16.r1, etiquette: etiquetteCoord("z₁ = z₂", s.racines[0]), multiplicite: 2 }]
    : [
        { id: "z1", nom: "z₁", z: s.zPlus, couleur: COUL16.r1, etiquette: etiquetteCoord("z₁", s.zPlus) },
        { id: "z2", nom: "z₂", z: s.zMoins, couleur: COUL16.r2, etiquette: etiquetteCoord("z₂", s.zMoins) },
      ];
  return (
    <div className="grid min-w-0 gap-3 md:grid-cols-2 md:items-start">
      {planDelta ? (
        <PlanEquations
          titre="Plan de Δ et de ses racines carrées"
          etiquette={`Plan complexe : ${points.map((q) => q.etiquette).join(", ")}`}
          racines={[]}
          points={points}
          dessous={(o) => (
            <>
              <Fleche o={o} de={cx(0)} vers={s.delta} couleur={COUL16.donnee} pointille />
              {montrerDelta && !nulDelta && <Fleche o={o} de={cx(0)} vers={s.racineDelta} couleur={COUL16.r1} />}
            </>
          )}
        />
      ) : (
        <p className="m-0 rounded-lg border border-dashed border-fh-sable bg-white px-3 py-2 text-sm text-fh-ardoise">Le plan de Δ apparaît quand Δ est calculé.</p>
      )}
      {planSol ? (
        <PlanEquations
          titre="Plan des solutions"
          etiquette={`Plan complexe des solutions : ${racines.map((q) => q.etiquette).join(", ")}, milieu ${etiquetteCoord("M", s.milieu)}`}
          racines={racines}
          points={s.double ? [] : [{ id: "M", z: s.milieu, couleur: COUL16.donnee, etiquette: etiquetteCoord("M", s.milieu) }]}
          dessous={(o) => (s.double ? null : <line x1={o.X(s.zPlus.re)} y1={o.Y(s.zPlus.im)} x2={o.X(s.zMoins.re)} y2={o.Y(s.zMoins.im)} stroke={COUL16.gris} strokeWidth={1.6} strokeDasharray="5 4" />)}
        />
      ) : (
        <p className="m-0 rounded-lg border border-dashed border-fh-sable bg-white px-3 py-2 text-sm text-fh-ardoise">Le plan des solutions apparaît à l&apos;étape « z = (−b ± δ)/(2a) ».</p>
      )}
    </div>
  );
}

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  const l = lire(p);
  const ea = l.ok ? null : l.ea;
  const eb = l.ok ? null : l.eb;
  const ec = l.ok ? null : l.ec;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <ChampComplexe etiquette="Coefficient a (non nul)" valeur={p.a} onChange={(a) => setP({ ...p, a })} erreur={ea} placeholder="ex. 1 ou 2 - i" />
        <ChampComplexe etiquette="Coefficient b" valeur={p.b} onChange={(b) => setP({ ...p, b })} erreur={eb} placeholder="ex. -3 - i" />
        <ChampComplexe etiquette="Coefficient c" valeur={p.c} onChange={(c) => setP({ ...p, c })} erreur={ec} placeholder="ex. 4 + 3i" />
      </div>
      <p className="m-0 text-xs text-fh-ardoise/80">
        Écris les nombres sous la forme a + bi : 2-3i, i, -4i, 1/2, 3/2 + i, 1,5 - 2i. Virgule ou point décimal, espaces facultatives, √2 accepté.
      </p>
      {l.ok && (
        <div className="flex flex-wrap gap-2">
          <Bouton onClick={() => setP({ ...p, a: "1" })}>Mettre a = 1</Bouton>
          <Bouton onClick={() => setP({ a: p.a, b: p.b, c: ecrireComplexe(divParQuatreA(l.s)) })} disabled={!cExact(l.s)}>Choisir c pour Δ = 0</Bouton>
          {!cExact(l.s) && <span className="text-xs text-fh-ardoise/70">(c = b²/(4a) n&apos;a pas d&apos;écriture décimale exacte : écris-le toi-même en fraction)</span>}
        </div>
      )}
      {!l.ok && l.global && <Message type="erreur">{l.global}</Message>}
    </div>
  );
}

/** Vrai si l'écriture décimale arrondie de b²/(4a) annule réellement Δ (sinon le bouton annoncerait Δ = 0 à tort). */
function cExact(s: SolutionComplete): boolean {
  const c = divParQuatreA(s);
  const d = sub(mul(s.b, s.b), mul(cx(4), mul(s.a, c)));
  return Math.hypot(d.re, d.im) < 1e-9;
}

/** c = b²/(4a) : la valeur de c qui annule Δ (pour a et b donnés). */
function divParQuatreA(s: SolutionComplete): Cx {
  const num = mul(s.b, s.b);
  const den = mul(cx(4), s.a);
  const d = den.re * den.re + den.im * den.im;
  const q = mul(num, { re: den.re / d, im: -den.im / d });
  return { re: Math.round(q.re * 1e6) / 1e6, im: Math.round(q.im * 1e6) / 1e6 };
}

function Lecture({ p }: { p: P }) {
  const [detail, setDetail] = useState(false);
  const l = lire(p);
  if (!l.ok) return null;
  const s = l.s;
  const rc = s.detailRacine;
  const detailEtapes = rc ? etapesRacineCarree(rc) : [];
  const texSol = s.double ? `z_0=\\dfrac{-b}{2a}=${texRacine(s.racines[0])}` : `z_1=${texRacine(s.zPlus)} \\qquad z_2=${texRacine(s.zMoins)}`;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <Zone titre="Discriminant">
        <Tex expr={texEquation(poly(s))} bloc />
        <Tex expr={texDeltaComplexe(s.a, s.b, s.c, s.delta)} bloc />
        <Tex expr={`|\\Delta|=${texModule(s.delta)}`} bloc />
        <p className="m-0 rounded-lg border border-fh-sable bg-white px-3 py-2 text-sm font-semibold text-fh-bleu" role="status">
          {s.nature === "non-reel" ? "• " : "✓ "}
          {LIBELLE_NATURE[s.nature]}
        </p>
        <Mixte t={phraseNatureDelta(s.nature)} className="text-sm text-fh-ardoise" />
      </Zone>
      <Zone titre="Racines carrées de Δ">
        {s.nature === "nul" ? (
          <Tex expr="\delta=0 \qquad (\delta^2=0 \text{ n'a qu'une solution})" bloc />
        ) : (
          <>
            <Tex expr={`\\delta=${texComplexe(s.racineDelta)} \\quad\\text{ou}\\quad -\\delta=${texComplexe(oppose(s.racineDelta))}`} bloc />
            <Tex expr={`\\delta^2=\\left(${texComplexe(s.racineDelta)}\\right)^2=${texComplexe(mul(s.racineDelta, s.racineDelta))}`} bloc />
            {rc && (
              <>
                <Bouton onClick={() => setDetail((d) => !d)}>{detail ? "Masquer" : "Afficher"} la méthode du cours (x² − y² = A, 2xy = B)</Bouton>
                {detail && (
                  <ol className="m-0 flex list-decimal flex-col gap-2 pl-5 text-sm text-fh-ardoise">
                    {detailEtapes.map((e, i) => (
                      <li key={i}>
                        <b>{e.titre}.</b> {e.texte}
                        <Tex expr={e.expr} bloc />
                      </li>
                    ))}
                  </ol>
                )}
              </>
            )}
          </>
        )}
      </Zone>
      <Zone titre="Solutions" ton="resultat">
        <Tex expr="z=\dfrac{-b\pm\delta}{2a}" bloc />
        <Tex expr={texSol} bloc />
        {s.double && <p className="m-0 text-sm text-fh-ardoise">Δ = 0 : une seule valeur, comptée deux fois (racine double).</p>}
      </Zone>
      <Zone titre="Vérification en réinjectant">
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-sm text-fh-ardoise">
          {s.verifications.map((v, i) => (
            <li key={i} className="flex min-w-0 flex-wrap items-center gap-2">
              <span aria-hidden="true">{v.bilan.estRacine ? "✓" : "✗"}</span>
              <Tex expr={`a z_${s.double ? 0 : i + 1}^2+b z_${s.double ? 0 : i + 1}+c ${v.bilan.estRacine ? (v.bilan.exact ? "= 0" : "\\approx 0") : "\\neq 0"}`} />
              <span className="text-xs text-fh-ardoise/70">{v.bilan.estRacine ? (v.bilan.exact ? "(calcul exact)" : "(écart d'arrondi négligeable)") : "(ce n'est pas une solution)"}</span>
            </li>
          ))}
          {s.viete && (
            <li className="flex min-w-0 flex-wrap items-center gap-2">
              <span aria-hidden="true">{s.viete.sommeOk && s.viete.produitOk ? "✓" : "✗"}</span>
              <Tex expr={`z_1+z_2=${texComplexe(s.viete.somme)}=-\\dfrac ba \\qquad z_1z_2=${texComplexe(s.viete.produit)}=\\dfrac ca`} />
            </li>
          )}
        </ul>
      </Zone>
    </div>
  );
}

const EX = (libelle: string, a: string, b: string, c: string) => ({ libelle, p: { a, b, c } });

function etapes(p: P) {
  const l = lire(p);
  if (!l.ok) return [];
  const s = l.s;
  const rc = s.detailRacine ? etapesRacineCarree(s.detailRacine) : [];
  const nature = {
    nul: "$\\Delta=0$ : on est dans le cas de la racine double.",
    "reel-positif": "$\\Delta$ est réel et strictement positif (il est réel, donc son signe a un sens).",
    "reel-negatif": "$\\Delta$ est réel et strictement négatif (il est réel, donc son signe a un sens).",
    "non-reel": "$\\Delta$ n'est pas réel : il n'est ni positif ni négatif, on n'écrit jamais $\\Delta>0$ ni $\\Delta<0$.",
  }[s.nature];
  return [
    { que: "On lit les coefficients complexes $a$, $b$, $c$ (avec $a\\neq0$).", pourquoi: "La méthode est la même qu'avec des coefficients réels : le discriminant se calcule dans $\\mathbb C$.", obtient: "L'équation à résoudre.", tex: [texEquation(poly(s))] },
    { que: "On calcule $\\Delta=b^2-4ac$ dans $\\mathbb C$.", pourquoi: "On développe $b^2$ avec $i^2=-1$ puis on soustrait $4ac$.", obtient: `$\\Delta=${texComplexe(s.delta)}$.`, tex: [texDeltaComplexe(s.a, s.b, s.c, s.delta)] },
    { que: "On regarde la nature de $\\Delta$ (nul, réel ou non réel).", pourquoi: "Un nombre complexe non réel n'a pas de signe : seule la question « $\\Delta=0$ ? » a un sens pour lui.", obtient: nature, tex: [`|\\Delta|=${texModule(s.delta)}`] },
    { que: "On cherche $\\delta$ tel que $\\delta^2=\\Delta$ par la méthode algébrique du cours : $\\delta=x+iy$, $x^2-y^2=A$, $2xy=B$, $x^2+y^2=|\\Delta|$.", pourquoi: "Le module de $\\delta^2$ est $|\\Delta|$, ce qui donne $x^2+y^2$ ; le signe de $2xy$ fixe le choix des signes.", obtient: s.double ? "$\\delta=0$." : `$\\delta=${texComplexe(s.racineDelta)}$ (l'autre racine carrée est $-\\delta$).`, tex: s.double || rc.length < 6 ? ["\\delta=0"] : [rc[1].expr, rc[2].expr, rc[5].expr] },
    { que: "On calcule $z=\\dfrac{-b\\pm\\delta}{2a}$.", pourquoi: "C'est la formule des solutions, valable pour tous les coefficients complexes.", obtient: s.double ? "Une solution double." : "Deux solutions $z_1$ et $z_2$.", tex: ["z=\\dfrac{-b\\pm\\delta}{2a}", texSolutions(s)] },
    { que: "On réinjecte les solutions dans l'équation et on contrôle somme et produit.", pourquoi: "Une solution doit annuler $az^2+bz+c$ ; de plus $z_1+z_2=-\\dfrac ba$ et $z_1z_2=\\dfrac ca$.", obtient: "Les contrôles réussissent : les solutions sont correctes.", tex: [`z_1+z_2=${texComplexe(add(s.racines[0], s.racines[s.double ? 0 : 1]))}=-\\dfrac ba`] },
  ];
}
function texSolutions(s: SolutionComplete): string {
  return s.double ? `z_0=${texRacine(s.racines[0])}` : `z_1=${texRacine(s.zPlus)} \\qquad z_2=${texRacine(s.zMoins)}`;
}

// --- Défis ----------------------------------------------------------------------------------------------------------------------

const eqC = (a: Cx, b: Cx, c: Cx) => `$${texEquation([a, b, c])}$`;
const aleaGauss = (rng: () => number, m: number, nonNul = false): Cx => {
  for (let i = 0; i < 30; i++) {
    const z = cx(entierEntre(rng, -m, m), entierEntre(rng, -m, m));
    if (!nonNul || z.re !== 0 || z.im !== 0) return z;
  }
  return cx(1, 1);
};
/** Équations déjà traitées dans les corrigés du cours : à ne pas reprendre. */
const dejaVue = (a: Cx, b: Cx, c: Cx): boolean => {
  const k = `${a.re},${a.im};${b.re},${b.im};${c.re},${c.im}`;
  return ["1,0;1,2;-3,11", "1,0;-3,-2;0,6"].includes(k);
};

const NATURES_OPTIONS = (["nul", "reel-positif", "reel-negatif", "non-reel"] as NatureDelta[]).map((id) => ({ id, libelle: LIBELLE_NATURE[id] }));

function trinomeDeNature(rng: () => number, nature: NatureDelta): [Cx, Cx, Cx] {
  for (let i = 0; i < 60; i++) {
    const a = choisir(rng, [cx(1), cx(1), cx(2), cx(0, 1)]);
    const u = aleaGauss(rng, 3);
    let z1: Cx;
    let z2: Cx;
    if (nature === "nul") {
      z1 = u;
      z2 = u;
    } else if (nature === "reel-positif") {
      const v = entierEntre(rng, 1, 3);
      z1 = add(u, cx(v));
      z2 = sub(u, cx(v));
    } else if (nature === "reel-negatif") {
      const v = entierEntre(rng, 1, 3);
      z1 = add(u, cx(0, v));
      z2 = sub(u, cx(0, v));
    } else {
      const d = cx(choisir(rng, [-3, -2, -1, 1, 2, 3]), choisir(rng, [-3, -2, -1, 1, 2, 3]));
      z1 = add(u, d);
      z2 = sub(u, d);
    }
    const t = trinomeDepuisRacines(a, z1, z2);
    const r = resoudreComplet(t[0], t[1], t[2]);
    if (r.ok && r.nature === nature && !dejaVue(t[0], t[1], t[2])) return [t[0], t[1], t[2]];
  }
  return [cx(1), cx(-3, -1), cx(4, 3)];
}

/** Trinôme à Δ non réel avec b ≠ 0 et c ≠ 0 (l'opposé des solutions n'est pas l'ensemble des solutions, aucune solution nulle). */
function trinomeNonReel(rng: () => number): [Cx, Cx, Cx] {
  for (let i = 0; i < 60; i++) {
    const t = trinomeDeNature(rng, "non-reel");
    const nonNul = (z: Cx) => z.re !== 0 || z.im !== 0;
    const r = resoudreComplet(t[0], t[1], t[2]);
    if (r.ok && nonNul(t[1]) && nonNul(t[2]) && r.racines.every(nonNul)) return t;
  }
  return [cx(1), cx(-3, -1), cx(4, 3)];
}

const DEFIS: DefiGen[] = [
  // Niveau 1 : déterminer un discriminant complexe.
  (g) => {
    const rng = generateur(g * 53 + 1);
    const a = choisir(rng, [cx(1), cx(1), cx(2)]);
    const b = aleaGauss(rng, 4, true);
    const c = aleaGauss(rng, 3, true);
    const delta = sub(mul(b, b), mul(cx(4), mul(a, c)));
    const faux1 = add(mul(b, b), mul(cx(4), mul(a, c)));
    const modCarre = cx(b.re * b.re + b.im * b.im, 0);
    return {
      niveau: 1,
      enonce: `Calcule le discriminant $\\Delta=b^2-4ac$ de l'équation ${eqC(a, b, c)}. Écris-le sous la forme $x+iy$ (par exemple 3-4i).`,
      saisie: { type: "texte", placeholder: "ex. 3-4i" },
      verifier: verifComplexePieges(
        delta,
        [
          { valeur: faux1, message: "Tu as ajouté $4ac$ au lieu de le retrancher : $\\Delta=b^2-4ac$." },
          { valeur: sub(modCarre, mul(cx(4), mul(a, c))), message: "Ne calcule pas $|b|^2$ : $b^2$ se développe avec $i^2=-1$, par exemple $(x+iy)^2=x^2-y^2+2ixy$." },
        ],
        "Développe $b^2$ avec $i^2=-1$, calcule $4ac$, puis soustrais.",
      ),
      indices: ["$(x+iy)^2=x^2-y^2+2xy\\,i$ : utilise-le pour $b^2$.", "Calcule séparément $b^2$ et $4ac$, puis soustrais les parties réelles et les parties imaginaires."],
      correction: `$${texDeltaComplexe(a, b, c, delta)}$ : on a $b^2=${texComplexe(mul(b, b))}$ et $4ac=${texComplexe(mul(cx(4), mul(a, c)))}$.`,
      solution: ecrireComplexe(delta),
      fausse: ecrireComplexe(faux1),
    };
  },
  // Niveau 2 : reconnaître la nature de Δ (jamais « positif » ou « négatif » pour un Δ non réel).
  (g) => {
    const rng = generateur(g * 59 + 2);
    const natures: NatureDelta[] = ["nul", "reel-positif", "reel-negatif", "non-reel"];
    const nature = natures[(g + entierEntre(rng, 0, 3)) % 4];
    const [a, b, c] = trinomeDeNature(rng, nature);
    const delta = sub(mul(b, b), mul(cx(4), mul(a, c)));
    const phrase = `$\\Delta=${texComplexe(delta)}$ : ${LIBELLE_NATURE[nature].replace(/^Δ/, "$\\Delta$")}.`;
    const ph = nature === "non-reel" ? `${phrase} Un complexe non réel n'est ni positif ni négatif.` : phrase;
    const explications = Object.fromEntries(NATURES_OPTIONS.map((o) => [o.id, ph]));
    return {
      niveau: 2,
      enonce: `Calcule $\\Delta$ pour ${eqC(a, b, c)}, puis choisis la bonne description de $\\Delta$.`,
      saisie: { type: "choix", options: NATURES_OPTIONS.map((o) => ({ id: o.id, libelle: o.libelle.replace("Δ", "$\\Delta$") })) },
      verifier: verifChoix(nature, explications),
      indices: ["Développe $b^2$ (avec $i^2=-1$) et $4ac$ puis soustrais.", "Regarde la partie imaginaire de $\\Delta$ : si elle n'est pas nulle, $\\Delta$ n'est pas réel."],
      correction: `$${texDeltaComplexe(a, b, c, delta)}$. ${ph}`,
      solution: nature,
      fausse: nature === "non-reel" ? "reel-positif" : "non-reel",
    };
  },
  // Niveau 3 : racines carrées d'un discriminant complexe.
  (g) => {
    const rng = generateur(g * 61 + 3);
    const x = choisir(rng, [-4, -3, -2, -1, 1, 2, 3, 4]);
    const y = choisir(rng, [-4, -3, -2, -1, 1, 2, 3, 4]);
    const dl = cx(x, y);
    const D = mul(dl, dl);
    const m = Math.hypot(D.re, D.im);
    return {
      niveau: 3,
      enonce: `Donne les deux nombres complexes $\\delta$ tels que $\\delta^2=${texComplexe(D)}$, séparés par « ; » (méthode : $\\delta=x+iy$, $x^2-y^2=${D.re}$, $2xy=${D.im}$).`,
      saisie: { type: "texte", placeholder: "ex. 1+2i ; -1-2i" },
      verifier: verifEnsemble([dl, oppose(dl)], "Il y a toujours deux racines carrées opposées $\\delta$ et $-\\delta$. Vérifie en élevant au carré.", "Les deux racines carrées sont opposées."),
      indices: [`Le module : $x^2+y^2=|\\Delta|=\\sqrt{${D.re<0?`(${D.re})`:D.re}^2+${D.im<0?`(${D.im})`:D.im}^2}=${Math.round(m)}$.`, `Avec $x^2-y^2=${D.re}$, ajoute et soustrais pour obtenir $x^2$ et $y^2$.`, `Le signe de $2xy=${D.im}$ dit si $x$ et $y$ ont le même signe (si $2xy>0$) ou des signes contraires (si $2xy<0$).`],
      correction: `$x^2+y^2=${Math.round(m)}$ et $x^2-y^2=${D.re}$ donnent $x^2=${(Math.round(m) + D.re) / 2}$ et $y^2=${(Math.round(m) - D.re) / 2}$. Comme $2xy=${D.im}$ est ${D.im > 0 ? "positif" : "négatif"}, $x$ et $y$ sont ${D.im > 0 ? "de même signe" : "de signes contraires"} : $\\delta=${texComplexe(dl)}$ ou $-\\delta=${texComplexe(oppose(dl))}$. Contrôle : $(${texComplexe(dl)})^2=${texComplexe(D)}$.`,
      solution: ecrireListe([dl, oppose(dl)]),
      fausse: ecrireListe([dl]),
    };
  },
  // Niveau 4 : résoudre complètement.
  (g) => {
    const rng = generateur(g * 67 + 4);
    const [a, b, c] = trinomeNonReel(rng);
    const r = resoudreComplet(a, b, c);
    if (!r.ok) throw new Error("trinôme invalide");
    const faux = r.racines.map((z) => oppose(z));
    return {
      niveau: 4,
      enonce: `Résous dans $\\mathbb C$ l'équation ${eqC(a, b, c)}. Donne les deux solutions séparées par « ; » (par exemple 1+2i ; 3-i).`,
      saisie: { type: "texte", placeholder: "ex. 1+2i ; 3-i" },
      verifier: verifEnsemblePiege(
        r.racines,
        faux,
        "Tu as pris l'opposé des solutions : dans $z=\\dfrac{-b\\pm\\delta}{2a}$, c'est $-b$ qui apparaît, pas $b$.",
        "Calcule $\\Delta$, cherche $\\delta$ avec $\\delta^2=\\Delta$, puis $z=\\dfrac{-b\\pm\\delta}{2a}$ (n'oublie pas de diviser par $2a$ complexe si $a\\neq1$).",
        "Contrôle : somme $=-\\dfrac ba$ et produit $=\\dfrac ca$.",
      ),
      indices: ["Commence par $\\Delta=b^2-4ac$ : il n'est pas réel.", "Trouve $\\delta=x+iy$ avec $x^2-y^2=A$, $2xy=B$, $x^2+y^2=|\\Delta|$.", "Calcule $z=\\dfrac{-b+\\delta}{2a}$ et $z=\\dfrac{-b-\\delta}{2a}$ ; vérifie la somme."],
      correction: `$${texDeltaComplexe(a, b, c, r.delta)}$, non réel. On trouve $\\delta=${texComplexe(r.racineDelta)}$ (car $\\delta^2=\\Delta$). Alors $z_1=${texComplexe(r.zPlus)}$ et $z_2=${texComplexe(r.zMoins)}$. Contrôle : la somme vaut $${texComplexe(add(r.zPlus, r.zMoins))}=-\\dfrac ba$.`,
      solution: ecrireListe(r.racines),
      fausse: ecrireListe(faux),
    };
  },
  // Niveau 5 : vérifier en réinjectant une « solution » obtenue avec une erreur de signe sur −b.
  (g) => {
    const rng = generateur(g * 71 + 5);
    const [a, b, c] = trinomeNonReel(rng);
    const r = resoudreComplet(a, b, c);
    if (!r.ok) throw new Error("trinôme invalide");
    const z0 = oppose(r.zPlus);
    const valeur = mul(cx(-2), mul(b, r.zPlus));
    const attendu = add(add(mul(a, mul(z0, z0)), mul(b, z0)), c);
    return {
      niveau: 5,
      enonce: `Un élève résout ${eqC(a, b, c)} avec la formule $z=\\dfrac{b\\pm\\delta}{2a}$ (il a oublié le signe de $-b$) et propose $z_0=${texComplexe(z0)}$. Calcule $az_0^2+bz_0+c$ : écris la valeur obtenue sous la forme $x+iy$, puis conclus si $z_0$ est solution.`,
      saisie: { type: "texte", placeholder: "ex. -4+2i" },
      verifier: verifComplexePieges(
        attendu,
        [{ valeur: cx(0, 0), message: "Tu trouves $0$ : refais le calcul. Ce $z_0$ vient d'une erreur de signe sur $-b$ : il n'est pas solution, car $P(-z_1)=-2bz_1\\neq0$." }],
        "Calcule $z_0^2$ avec $i^2=-1$, multiplie par $a$, ajoute $bz_0$ puis $c$, sans oublier les parties imaginaires.",
        "Le résultat n'est pas nul : $z_0$ n'est pas solution (l'élève a oublié le signe de $-b$).",
      ),
      indices: ["Calcule $z_0^2$ d'abord, en développant $(x+iy)^2$.", "Puis $az_0^2$, puis $bz_0$ (produits de complexes), puis additionne avec $c$."],
      correction: `$z_0=${texComplexe(z0)}$ donne $az_0^2+bz_0+c=${texComplexe(attendu)}\\neq0$ : $z_0$ n'est pas solution. L'élève a utilisé $b$ au lieu de $-b$ : ses valeurs sont les opposées des vraies solutions $z_1=${texComplexe(r.zPlus)}$ et $z_2=${texComplexe(r.zMoins)}$ (et $P(-z_1)=-2bz_1=${texComplexe(valeur)}$).`,
      solution: ecrireComplexe(attendu),
      fausse: "0",
    };
  },
];

const SPEC: ExperienceSpec<P> = {
  id: "discriminant-complexe",
  objectif: "Saisis des coefficients $a$, $b$, $c$ complexes : tu vois $\\Delta=b^2-4ac$ (qui n'est pas forcément réel), ses racines carrées $\\pm\\delta$ dans le plan complexe, les solutions $\\dfrac{-b\\pm\\delta}{2a}$ et leur vérification.",
  defaut: DEF,
  exemples: [
    EX("Δ non réel", "1", "-3-i", "4+3i"),
    EX("Δ réel > 0, b complexe", "1", "-2i", "-2"),
    EX("Δ = 0 : racine double", "2", "-4i", "-2"),
    EX("Coefficients réels, Δ < 0", "1", "2", "5"),
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  decouvrir: {
    notion: "Avec $a$, $b$, $c$ complexes ($a\\neq0$), le discriminant $\\Delta=b^2-4ac$ est un nombre complexe. On cherche un nombre $\\delta$ tel que $\\delta^2=\\Delta$ ; les solutions sont $z=\\dfrac{-b\\pm\\delta}{2a}$.",
    situation: "Tu pars de $z^2-(3+i)z+4+3i=0$. Ses coefficients sont complexes, son discriminant n'est pas réel. Tu vas voir où est $\\Delta$ dans le plan, où sont ses deux racines carrées $\\delta$ et $-\\delta$, puis les solutions.",
    observer: [
      "Quand $\\Delta$ n'est pas réel, on ne dit jamais $\\Delta>0$ ni $\\Delta<0$ : un nombre complexe non réel n'a pas de signe.",
      "Les deux racines carrées de $\\Delta$ sont opposées : $\\delta$ et $-\\delta$ sont symétriques par rapport à l'origine.",
      "Les deux solutions sont symétriques par rapport au point $M=\\dfrac{-b}{2a}$ (leur milieu), à la distance $|\\delta/(2a)|$ de $M$.",
      "Quand $\\Delta=0$, $\\delta=0$ : les deux solutions se confondent en $M$ (racine double).",
    ],
    conclusion: "La méthode du discriminant est la même pour tous les coefficients : calculer $\\Delta$ dans $\\mathbb C$, trouver $\\delta$ avec $\\delta^2=\\Delta$ (méthode algébrique si $\\Delta$ n'est pas réel), puis $z=\\dfrac{-b\\pm\\delta}{2a}$. On vérifie en réinjectant, ou par somme $-\\dfrac ba$ et produit $\\dfrac ca$.",
  },
  guidees: [
    {
      titre: "Δ non réel : ni positif ni négatif",
      objectif: "Savoir ce qu'on peut dire (et ne pas dire) d'un discriminant non réel.",
      consigne: "Réglage de départ : $z^2-(3+i)z+4+3i=0$.",
      preset: { a: "1", b: "-3-i", c: "4+3i" },
      manipulation: "Lis la valeur de $\\Delta$ dans la lecture, puis regarde le point $\\Delta$ dans le plan : il n'est pas sur l'axe réel.",
      observation: "Où est $\\Delta$ par rapport à l'axe réel ? Qu'en conclus-tu sur son signe ?",
      question: {
        enonce: "Peut-on écrire $\\Delta>0$ ou $\\Delta<0$ pour ce discriminant ?",
        saisie: { type: "choix", options: [{ id: "pos", libelle: "Oui, $\\Delta>0$" }, { id: "neg", libelle: "Oui, $\\Delta<0$" }, { id: "non", libelle: "Non : $\\Delta$ n'est pas réel" }] },
        verifier: verifChoix("non", { pos: "On ne compare à $0$ que des nombres réels : $\\Delta=-8-6i$ n'est pas réel.", neg: "On ne compare à $0$ que des nombres réels : $\\Delta=-8-6i$ n'est pas réel, même si sa partie réelle est négative.", non: "$\\Delta=-8-6i$ a une partie imaginaire non nulle : il n'est ni positif ni négatif." }),
        solution: "non",
        fausse: "neg",
      },
      explication: "Il n'existe pas de relation d'ordre sur $\\mathbb C$ compatible avec les opérations. Pour un $\\Delta$ non réel, on cherche $\\delta$ avec $\\delta^2=\\Delta$ ; ici $\\delta=1-3i$ ou $-1+3i$.",
      propriete: "\\Delta\\in\\mathbb C\\setminus\\mathbb R \\Rightarrow \\text{ni } \\Delta>0 \\text{ ni } \\Delta<0",
    },
    {
      titre: "Δ = 0 avec des coefficients complexes",
      objectif: "Constater qu'une racine double peut être non réelle.",
      consigne: "Réglage de départ : $2z^2-4iz-2=0$.",
      preset: { a: "2", b: "-4i", c: "-2" },
      manipulation: "Regarde la lecture : $\\Delta$ puis l'unique solution. Dans le plan des solutions, repère le point de multiplicité 2.",
      observation: "Les deux solutions $z_1$ et $z_2$ sont-elles distinctes ? Où est le point obtenu ?",
      question: { enonce: "Quelle est la racine double de $2z^2-4iz-2=0$ ?", saisie: { type: "texte", placeholder: "ex. 1+i" }, verifier: verifComplexePieges(cx(0, 1), [{ valeur: cx(0, 0), message: "$0$ n'annule pas le trinôme : $2\\times0-0-2=-2$." }, { valeur: cx(0, -1), message: "Vérifie le signe : $z=\\dfrac{-b}{2a}=\\dfrac{4i}{4}=i$." }], "Quand $\\Delta=0$, la racine double est $z=\\dfrac{-b}{2a}$."), solution: "i", fausse: "0" },
      explication: "$\\Delta=(-4i)^2-4\\times2\\times(-2)=-16+16=0$. La racine double est $\\dfrac{-b}{2a}=\\dfrac{4i}{4}=i$, et $2z^2-4iz-2=2(z-i)^2$.",
      propriete: "\\Delta=0 \\iff az^2+bz+c=a\\left(z+\\dfrac{b}{2a}\\right)^2",
    },
  ],
  defis: DEFIS,
};

export default function E06(props: PropsExperience16) {
  return <Cadre16 spec={SPEC} {...props} />;
}
export { SPEC };
