"use client";

import { useState, type ReactNode } from "react";

import type { DefiGen, Etape, ExperienceSpec, PropsVue, Verdict } from "@/components/labo-moivre/lab12/types";
import { Curseur, Tex } from "@/components/labo-moivre/ui";
import { ChampComplexe, PlanEquations, Verdict as BlocVerdict } from "@/components/labo-equations/ui";
import { add, cx, modC, oppose, sub, type Cx } from "@/lib/complexes";
import { texComplexe } from "@/lib/complexesTex";
import { resoudreSecondDegre } from "@/lib/equationsComplexes";
import { parC, texPolynome } from "@/lib/equationsComplexesAffichage";
import { choisir, entierEntre, generateur } from "@/lib/moivre12/outils";
import {
  construireDepuisRacines,
  diagnostiquerProduit,
  diagnostiquerSomme,
  effetCoefficientDominant,
  lireNombre,
  sommeProduit,
  sommeProduitAttendus,
} from "@/lib/resolution16/factorisation16";
import { bravo, ecrireComplexe, ecrireListe, lireListeComplexes, rate, verifEnsemble } from "@/lib/resolution16/reponses16";
import { COUL16 } from "@/lib/resolution16/registre";
import Cadre16 from "../Cadre16";
import type { PropsExperience16 } from "../Labo16";
import { Alerte, Legende, Resultats } from "@/components/labo-moivre/lab12/commun";

// --- Éléments partagés par les expériences 9 à 12 (importés par E10, E11 et E12) ------------------------------------

/** Champ de saisie d'un nombre complexe (« 2-3i », « 1,5 », « 1/2 + i »). La saisie en cours n'est jamais écrasée. */
export function ChampCx({ etiquette, valeur, onChange }: { etiquette: ReactNode; valeur: Cx; onChange: (z: Cx) => void }) {
  const [tampon, setTampon] = useState<string | null>(null);
  const lu = tampon === null ? null : lireNombre(tampon);
  const erreur = tampon !== null && tampon.trim() !== "" && lu !== null && !lu.ok ? lu.erreur : null;
  return (
    <ChampComplexe
      etiquette={etiquette}
      valeur={tampon ?? ecrireComplexe(valeur).replace(/\./g, ",").replace(/-/g, "−")}
      erreur={erreur}
      placeholder="ex. 2 − 3i"
      onChange={(t) => {
        setTampon(t);
        const l = lireNombre(t.replace(/−/g, "-"));
        if (l.ok) onChange(l.valeur);
      }}
    />
  );
}

/** Symbole de verdict jamais seul : « ✓ vérifié » ou « ✗ erreur » avec un texte. */
export function Verif({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <span className={`inline-flex flex-wrap items-center gap-1 font-semibold ${ok ? "text-emerald-800" : "text-rose-800"}`}>
      <span aria-hidden="true">{ok ? "✓" : "✗"}</span>
      <span className="sr-only">{ok ? "vérifié" : "erreur"}</span>
      {children}
    </span>
  );
}

/** Rend un nombre complexe en texte saisissable avec virgule. */
export const ecr = (z: Cx): string => ecrireComplexe(z);

const nonNul = (z: Cx): boolean => z.re !== 0 || z.im !== 0;
/** Liste « a ; b » de nombres lus : null si illisible. */
function lireN(s: string, n: number): Cx[] | null {
  const l = lireListeComplexes(s);
  return l.ok && l.valeurs.length === n ? l.valeurs : null;
}
const proche = (u: Cx, v: Cx, tol = 5e-3): boolean => modC(sub(u, v)) <= tol * Math.max(1, modC(v));

// --- État de l'expérience 9 ----------------------------------------------------------------------------------------

interface P {
  sens: "racines" | "coeffs";
  a: Cx;
  z1: Cx;
  z2: Cx;
  /** Mode « des coefficients aux racines » : b, c et les valeurs de S et P proposées par l'élève. */
  b: Cx;
  c: Cx;
  s: string;
  pr: string;
}
const DEF: P = { sens: "racines", a: cx(1), z1: cx(2), z2: cx(3), b: cx(-4), c: cx(13), s: "", pr: "" };

/** Résultats du mode « des coefficients aux racines » : contrôle des S et P saisis. */
function controleCoeffs(p: P) {
  const att = sommeProduitAttendus(p.a, p.b, p.c);
  if (!att.ok) return { att, sOk: false, pOk: false, sTxt: null as string | null, pTxt: null as string | null };
  const ls = p.s.trim() === "" ? null : lireNombre(p.s);
  const lp = p.pr.trim() === "" ? null : lireNombre(p.pr);
  const dS = ls && ls.ok ? diagnostiquerSomme(p.a, p.b, ls.valeur) : null;
  const dP = lp && lp.ok ? diagnostiquerProduit(p.a, p.c, lp.valeur) : null;
  const msg = (d: string | null, nom: string, lu: typeof ls): string | null => {
    if (lu === null) return null;
    if (!lu.ok) return lu.erreur;
    if (d === "ok") return `${nom} est juste.`;
    if (d === "signe") return `Signe à revoir pour ${nom}.`;
    if (d === "oubli-a") return `As-tu divisé par $a$ ? ${nom} se lit en divisant par $a$.`;
    return `${nom} n'est pas correct.`;
  };
  return { att, sOk: dS === "ok", pOk: dP === "ok", sTxt: msg(dS, "$S$", ls), pTxt: msg(dP, "$P$", lp), dS, dP };
}

function Vue({ p, setP, etape }: PropsVue<P>) {
  const libre = etape === null;
  const e = etape ?? 99;
  const coeffs = p.sens === "coeffs";
  const ctl = coeffs ? controleCoeffs(p) : null;
  const sd = coeffs ? resoudreSecondDegre(p.a, p.b, p.c) : null;
  const racinesOk = coeffs ? !!ctl && ctl.sOk && ctl.pOk && !!sd && sd.ok : true;
  let z1 = p.z1;
  let z2 = p.z2;
  if (coeffs && sd && sd.ok) {
    z1 = sd.racines[0];
    z2 = sd.double ? sd.racines[0] : sd.racines[1];
  }
  const { somme, produit } = sommeProduit(z1, z2);
  const montrerZ = racinesOk && (libre || e >= 1);
  const montrerS = racinesOk && (libre || e >= 4);
  const montrerP = racinesOk && (libre || e >= 5);
  // Points non déplaçables d'abord : les poignées de z₁ et z₂ restent au-dessus quand les points coïncident.
  const points = [];
  if (montrerS) points.push({ id: "S", z: somme, couleur: COUL16.donnee, etiquette: "S = z₁+z₂" });
  if (montrerP) points.push({ id: "P", z: produit, couleur: COUL16.ok, etiquette: "P = z₁z₂" });
  if (montrerZ) {
    points.push({ id: "z1", z: z1, couleur: COUL16.r1, etiquette: "z₁", deplacable: libre && !coeffs });
    points.push({ id: "z2", z: z2, couleur: COUL16.r2, etiquette: "z₂", deplacable: libre && !coeffs });
  }
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <PlanEquations
        titre="Plan complexe : les solutions, leur somme et leur produit"
        etiquette="Plan complexe orthonormé : z₁, z₂, leur somme S et leur produit P"
        racines={[]}
        points={points}
        cadre={6}
        aimant={0.5}
        onDeplacer={libre && !coeffs ? (id, z) => setP({ ...p, ...(id === "z1" ? { z1: z } : { z2: z }) }) : undefined}
        dessous={(o) => (
          <g>
            {montrerS && (
              <>
                <line x1={o.X(z1.re)} y1={o.Y(z1.im)} x2={o.X(somme.re)} y2={o.Y(somme.im)} stroke={COUL16.r2} strokeWidth={1.2} strokeDasharray="4 4" />
                <line x1={o.X(z2.re)} y1={o.Y(z2.im)} x2={o.X(somme.re)} y2={o.Y(somme.im)} stroke={COUL16.r1} strokeWidth={1.2} strokeDasharray="4 4" />
              </>
            )}
            {montrerZ && (
              <>
                <line x1={o.X(0)} y1={o.Y(0)} x2={o.X(z1.re)} y2={o.Y(z1.im)} stroke={COUL16.r1} strokeWidth={2} />
                <line x1={o.X(0)} y1={o.Y(0)} x2={o.X(z2.re)} y2={o.Y(z2.im)} stroke={COUL16.r2} strokeWidth={2} />
              </>
            )}
            {montrerS && <line x1={o.X(0)} y1={o.Y(0)} x2={o.X(somme.re)} y2={o.Y(somme.im)} stroke={COUL16.donnee} strokeWidth={2.4} />}
          </g>
        )}
        legende={
          <Legende
            items={[
              { couleur: COUL16.r1, texte: "z₁ (1re solution, orange)" },
              { couleur: COUL16.r2, texte: "z₂ (2e solution, violet)" },
              { couleur: COUL16.donnee, texte: "S = z₁ + z₂ (bleu : somme des vecteurs)" },
              { couleur: COUL16.ok, texte: "P = z₁z₂ (vert)" },
            ]}
          />
        }
      />
      {coeffs && !racinesOk && <p className="m-0 text-xs text-fh-ardoise/80">Les solutions apparaissent dans le plan quand ta somme S et ton produit P sont corrects.</p>}
    </div>
  );
}

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  const sens = (id: P["sens"], lib: string) => (
    <button
      type="button"
      aria-pressed={p.sens === id}
      onClick={() => setP({ ...p, sens: id })}
      className={`min-h-11 rounded-full border px-3 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${
        p.sens === id ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-fh-bleu-vif/40 bg-white text-fh-bleu-vif hover:bg-fh-bleu-vif/10"
      }`}
    >
      {lib}
    </button>
  );
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div role="group" aria-label="Sens de l'activité" className="flex flex-wrap gap-2">
        {sens("racines", "Des racines aux coefficients")}
        {sens("coeffs", "Des coefficients aux racines")}
      </div>
      {p.sens === "racines" ? (
        <>
          <p className="m-0 text-xs text-fh-ardoise/80">Déplace z₁ et z₂ dans le plan (souris, doigt ou flèches du clavier), ou tape leurs valeurs.</p>
          <div className="grid min-w-0 gap-3 sm:grid-cols-2">
            <ChampCx etiquette="z₁ (orange)" valeur={p.z1} onChange={(z1) => setP({ ...p, z1 })} />
            <ChampCx etiquette="z₂ (violet)" valeur={p.z2} onChange={(z2) => setP({ ...p, z2 })} />
          </div>
          <div className="flex flex-wrap gap-3">
            <Curseur etiquette="Coefficient dominant a" valeur={p.a.re} min={-5} max={5} pas={0.5} decimales={1} onChange={(v) => setP({ ...p, a: cx(v) })} />
          </div>
        </>
      ) : (
        <>
          <p className="m-0 text-xs text-fh-ardoise/80">Choisis a, b, c, puis écris la somme S et le produit P des solutions, sans résoudre l&apos;équation.</p>
          <div className="grid min-w-0 gap-3 sm:grid-cols-3">
            <ChampCx etiquette="a" valeur={p.a} onChange={(a) => setP({ ...p, a })} />
            <ChampCx etiquette="b" valeur={p.b} onChange={(b) => setP({ ...p, b })} />
            <ChampCx etiquette="c" valeur={p.c} onChange={(c) => setP({ ...p, c })} />
          </div>
          <div className="grid min-w-0 gap-3 sm:grid-cols-2">
            <ChampComplexe etiquette="Ta somme S = z₁ + z₂" valeur={p.s} onChange={(s) => setP({ ...p, s })} placeholder="ex. 3 − i" />
            <ChampComplexe etiquette="Ton produit P = z₁ z₂" valeur={p.pr} onChange={(pr) => setP({ ...p, pr })} placeholder="ex. 2 + 4i" />
          </div>
        </>
      )}
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  if (p.sens === "coeffs") return <LectureCoeffs p={p} />;
  const r = construireDepuisRacines(p.a, p.z1, p.z2);
  if (!r.ok) return <Alerte>{r.erreur}</Alerte>;
  const lignes = effetCoefficientDominant(p.z1, p.z2, [1, 2, -1, p.a.re]);
  const ok = (v: boolean) => <Verif ok={v}>{v ? "vérifié" : "à revoir"}</Verif>;
  return (
    <div className="flex min-w-0 flex-col gap-2">
      {r.double && <Alerte>Cas z₁ = z₂ : racine double. Elle compte deux fois : S = 2z₁ et P = z₁².</Alerte>}
      <Resultats
        items={[
          { e: "Polynôme construit", tex: `P(z)=a(z-z_1)(z-z_2)=${texPolynome(r.p)}` },
          { e: "Somme des solutions", tex: `S=z_1+z_2=${texComplexe(r.somme)}` },
          { e: "Produit des solutions", tex: `P_{\\text{rac}}=z_1z_2=${texComplexe(r.produit)}` },
          { e: "Lu sur les coefficients : −b/a", noeud: <span className="flex flex-wrap items-center gap-2"><Tex expr={`-\\dfrac{b}{a}=${texComplexe(r.sommeLue)}`} />{ok(modC(sub(r.sommeLue, r.somme)) < 1e-9)}</span> },
          { e: "Lu sur les coefficients : c/a", noeud: <span className="flex flex-wrap items-center gap-2"><Tex expr={`\\dfrac{c}{a}=${texComplexe(r.produitLu)}`} />{ok(modC(sub(r.produitLu, r.produit)) < 1e-9)}</span> },
        ]}
      />
      <div className="min-w-0 rounded-lg border border-fh-sable bg-white p-3">
        <p className="m-0 mb-1 text-xs font-bold text-fh-ardoise/70">Effet du coefficient dominant a (mêmes solutions)</p>
        <Tex
          bloc
          expr={`\\begin{array}{c|c|c|c|c} a & b=-aS & c=aP & -b/a & c/a \\\\ \\hline ${lignes
            .map((l) => `${texComplexe(cx(l.a))} & ${texComplexe(l.b)} & ${texComplexe(l.c)} & ${texComplexe(l.somme)} & ${texComplexe(l.produit)}`)
            .join(" \\\\ ")} \\end{array}`}
        />
        <p className="m-0 text-xs text-fh-ardoise/80">Quand a change, b et c sont multipliés par a ; les solutions, leur somme et leur produit ne changent pas.</p>
      </div>
    </div>
  );
}

function LectureCoeffs({ p }: { p: P }) {
  const ctl = controleCoeffs(p);
  if (!ctl.att.ok) return <Alerte>{ctl.att.erreur}</Alerte>;
  const sd = resoudreSecondDegre(p.a, p.b, p.c);
  const poly = texPolynome([p.a, p.b, p.c]);
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Resultats
        items={[
          { e: "Équation", tex: `${poly}=0` },
          { e: "Relations attendues", tex: `z_1+z_2=-\\dfrac{b}{a},\\quad z_1z_2=\\dfrac{c}{a}` },
        ]}
      />
      <div className="flex flex-col gap-1">
        {ctl.sTxt && <BlocVerdict ton={ctl.sOk ? "ok" : "non"}>{ctl.sOk ? "✓ " : "✗ "}{ctl.sTxt.replace(/\$/g, "")}</BlocVerdict>}
        {ctl.pTxt && <BlocVerdict ton={ctl.pOk ? "ok" : "non"}>{ctl.pOk ? "✓ " : "✗ "}{ctl.pTxt.replace(/\$/g, "")}</BlocVerdict>}
        {!ctl.sTxt && !ctl.pTxt && <p className="m-0 text-xs text-fh-ardoise/80">Écris S et P : la vérification apparaît ici.</p>}
      </div>
      {ctl.sOk && ctl.pOk && sd.ok && (
        <Resultats
          items={[
            { e: "S et P validés : solutions de z² − Sz + P = 0", tex: `z_1=${texComplexe(sd.racines[0])},\\quad z_2=${texComplexe(sd.double ? sd.racines[0] : sd.racines[1])}` },
            { e: "Contrôle", tex: `S=${texComplexe(ctl.att.somme)},\\quad P=${texComplexe(ctl.att.produit)}` },
          ]}
        />
      )}
    </div>
  );
}

function etapes(p: P): Etape[] {
  const r = construireDepuisRacines(p.a, p.z1, p.z2);
  if (!r.ok) return [];
  const { z1, z2, a } = p;
  const poly = texPolynome(r.p);
  const aTex = texComplexe(a);
  const fa = `\\left(z-${parC(z1)}\\right)\\left(z-${parC(z2)}\\right)`;
  const monique = texPolynome([cx(1), oppose(r.somme), r.produit]);
  return [
    { que: "On place les deux solutions $z_1$ et $z_2$ dans le plan.", pourquoi: "Ce sont les données de départ : on cherche le polynôme qui s'annule en ces deux points.", obtient: `$z_1=${texComplexe(z1)}$ et $z_2=${texComplexe(z2)}$.`, tex: [`z_1=${texComplexe(z1)},\\quad z_2=${texComplexe(z2)}`] },
    { que: "On écrit le polynôme sous forme factorisée.", pourquoi: "Le produit $a(z-z_1)(z-z_2)$ s'annule exactement quand $z=z_1$ ou $z=z_2$.", obtient: `$P(z)=${aTex}\\,${fa}$.`, tex: [`P(z)=${aTex === "1" ? "" : `${parC(a)}\\,`}${fa}`] },
    { que: "On développe $(z-z_1)(z-z_2)$.", pourquoi: "Pour comparer avec la forme $az^2+bz+c$, il faut développer.", obtient: "$(z-z_1)(z-z_2)=z^2-(z_1+z_2)z+z_1z_2$.", tex: ["(z-z_1)(z-z_2)=z^2-(z_1+z_2)\\,z+z_1z_2"] },
    { que: "On calcule la somme $S=z_1+z_2$ (le point $S$ apparaît dans le plan).", pourquoi: "C'est le coefficient de $z$, au signe près : il faut donc connaître $S$.", obtient: `$S=${texComplexe(r.somme)}$.`, tex: [`S=z_1+z_2=${parC(z1)}+${parC(z2)}=${texComplexe(r.somme)}`] },
    { que: "On calcule le produit $P=z_1z_2$ (le point $P$ apparaît dans le plan).", pourquoi: "C'est le terme constant du trinôme unitaire.", obtient: `$P=${texComplexe(r.produit)}$.`, tex: [`P=z_1z_2=${parC(z1)}\\times ${parC(z2)}=${texComplexe(r.produit)}`, `(z-z_1)(z-z_2)=${monique}`] },
    { que: "On multiplie par le coefficient dominant $a$.", pourquoi: "Le facteur $a$ multiplie chaque coefficient : $b=-aS$ et $c=aP$.", obtient: `$P(z)=${poly}$, donc $b=${texComplexe(r.b)}$ et $c=${texComplexe(r.c)}$.`, tex: [`b=-aS=${texComplexe(r.b)},\\quad c=aP=${texComplexe(r.c)}`, `P(z)=${poly}`] },
    { que: "On relit la somme et le produit sur les coefficients.", pourquoi: "Contrôle : en divisant par $a$, on doit retrouver $S$ et $P$.", obtient: `✓ $-\\dfrac{b}{a}=${texComplexe(r.sommeLue)}=S$ et $\\dfrac{c}{a}=${texComplexe(r.produitLu)}=P$.`, tex: [`-\\dfrac{b}{a}=${texComplexe(r.sommeLue)}=S,\\qquad \\dfrac{c}{a}=${texComplexe(r.produitLu)}=P`] },
  ];
}

// --- Défis ---------------------------------------------------------------------------------------------------------

/** Vérificateur d'une saisie à un seul nombre complexe, avec des erreurs types expliquées. */
function verifUnNombre(att: Cx, pieges: Array<{ valeur: Cx; message: string }>, juste: string, conseil: string): (s: string) => Verdict {
  return (s) => {
    const l = lireNombre(s);
    if (!l.ok) return rate(l.erreur);
    if (proche(l.valeur, att)) return bravo(juste);
    const t = pieges.find((x) => proche(l.valeur, x.valeur));
    return rate(t ? t.message : `Ce n'est pas la bonne valeur. ${conseil}`);
  };
}

const premier = (rng: () => number): number => choisir(rng, [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7]);

const D1: DefiGen = (g) => {
  const rng = generateur(g * 31 + 7);
  const z1 = premier(rng);
  let z2 = premier(rng);
  while (z1 === z2 || z1 + z2 === 0) z2 = premier(rng);
  const S = z1 + z2;
  const b = -S;
  const c = z1 * z2;
  return {
    niveau: 1,
    enonce: `Les solutions de $z^2+bz+c=0$ sont $z_1=${z1}$ et $z_2=${z2}$. Donne $b$ et $c$ (écris « b ; c »).`,
    saisie: { type: "texte", placeholder: "b ; c" },
    verifier: (s) => {
      const l = lireN(s, 2);
      if (!l) return rate("Écris deux nombres séparés par « ; », par exemple 3 ; −4.");
      if (proche(l[0], cx(b)) && proche(l[1], cx(c))) return bravo(`$b=-(z_1+z_2)=${b}$ et $c=z_1z_2=${c}$.`);
      if (proche(l[0], cx(S))) return rate("Tu as donné la somme $S=z_1+z_2$, mais $b=-S$ : attention au signe.");
      return rate("Rappelle-toi : $z^2+bz+c=(z-z_1)(z-z_2)$, donc $b=-(z_1+z_2)$ et $c=z_1z_2$.");
    },
    indices: ["Développe $(z-z_1)(z-z_2)$.", "Le coefficient de $z$ est $-(z_1+z_2)$ ; le terme constant est $z_1z_2$."],
    correction: `$(z-${z1<0?`(${z1})`:z1})(z-${z2<0?`(${z2})`:z2})=z^2-(${z1}+${z2})z+${z1<0?`(${z1})`:z1}\\times${z2<0?`(${z2})`:z2}$. Donc $b=-${S < 0 ? `(${S})` : S}=${b}$ et $c=${c}$.`.replace(/\+-/g, "-"),
    solution: `${b} ; ${c}`,
    fausse: `${S} ; ${c}`,
  };
};

const D2: DefiGen = (g) => {
  const rng = generateur(g * 53 + 3);
  const r = choisir(rng, [-3, -2, -1, 1, 2, 3, 4]);
  const s = entierEntre(rng, 1, 4);
  const bon = [cx(1), cx(-2 * r), cx(r * r + s * s)];
  const opts = [
    { id: "", poly: bon, pourquoi: "" },
    { id: "", poly: [cx(1), cx(2 * r), cx(r * r + s * s)], pourquoi: "le signe de $b$ est faux : $b=-(z_1+z_2)$." },
    { id: "", poly: [cx(1), cx(-2 * r), cx(r * r - s * s)], pourquoi: "le calcul de $c$ est faux : $z_1z_2=r^2-(si)^2=r^2+s^2$ car $i^2=-1$." },
    { id: "", poly: [cx(1), cx(-2 * r), cx(-(r * r + s * s))], pourquoi: "le signe de $c$ est faux : $c=z_1z_2$, c'est ici un nombre positif." },
  ];
  const ordre = [0, 1, 2, 3].sort(() => rng() - 0.5);
  const lettres = ["A", "B", "C", "D"];
  const rang = ordre.map((i, k) => ({ ...opts[i], id: lettres[k] }));
  const bonId = rang.find((o) => o.poly === bon)!.id;
  const fausseId = rang.find((o) => o.poly !== bon)!.id;
  const z1 = cx(r, s);
  const z2 = cx(r, -s);
  return {
    niveau: 2,
    enonce: `Quelle équation a pour solutions $z_1=${texComplexe(z1)}$ et $z_2=${texComplexe(z2)}$ ?`,
    saisie: { type: "choix", options: rang.map((o) => ({ id: o.id, libelle: `$${texPolynome(o.poly)}=0$` })) },
    verifier: (id) => {
      const o = rang.find((x) => x.id === id);
      if (!o) return rate("Choisis une des équations proposées.");
      return o.id === bonId ? bravo(`$S=${2 * r}$ donne $b=${-2 * r}$ et $P=${r * r + s * s}$ donne $c=${r * r + s * s}$.`) : rate(`✗ Cette équation n'a pas ces solutions : ${o.pourquoi}`);
    },
    indices: ["Calcule la somme $S=z_1+z_2$ et le produit $P=z_1z_2$.", "L'équation unitaire est $z^2-Sz+P=0$."],
    correction: `$S=z_1+z_2=${2 * r}$ et $P=z_1z_2=${r<0?`(${r})`:r}^2+${s<0?`(${s})`:s}^2=${r * r + s * s}$. L'équation est $z^2-Sz+P=0$ : $${texPolynome(bon)}=0$.`,
    solution: bonId,
    fausse: fausseId,
  };
};

const D3: DefiGen = (g) => {
  const rng = generateur(g * 71 + 5);
  const z1 = cx(entierEntre(rng, -4, 4), entierEntre(rng, -3, 3));
  let z2 = cx(entierEntre(rng, -4, 4), entierEntre(rng, -3, 3));
  while (!nonNul(z2) || proche(z1, z2, 1e-9)) z2 = cx(entierEntre(rng, -4, 4), entierEntre(rng, 1, 3));
  const b = oppose(sommeProduit(z1, z2).somme);
  const piegeSigne = sub(b, z1);
  return {
    niveau: 3,
    enonce: `L'équation $z^2+bz+c=0$ avec $b=${texComplexe(b)}$ a pour solution $z_1=${texComplexe(z1)}$. Sans calculer de discriminant, donne l'autre solution $z_2$.`,
    saisie: { type: "texte", placeholder: "ex. 2 − i" },
    verifier: verifUnNombre(z2, [{ valeur: piegeSigne, message: "Attention au signe : $z_1+z_2=-b$ (et non $+b$), donc $z_2=-b-z_1$." }], `$z_2=-b-z_1=${texComplexe(z2)}$.`, "Utilise $z_1+z_2=-\\dfrac{b}{a}$ avec $a=1$."),
    indices: ["Utilise la somme des solutions : $z_1+z_2=-\\dfrac{b}{a}$.", "Ici $a=1$ : $z_2=-b-z_1$."],
    correction: `$z_1+z_2=-b=${texComplexe(oppose(b))}$, donc $z_2=-b-z_1=${texComplexe(oppose(b))}-${parC(z1)}=${texComplexe(z2)}$.`,
    solution: ecr(z2),
    fausse: proche(piegeSigne, z2) ? "99" : ecr(piegeSigne),
  };
};

const D4: DefiGen = (g) => {
  const rng = generateur(g * 97 + 11);
  const a = choisir(rng, [2, 3, -1, -2, 4]);
  const r = choisir(rng, [-3, -2, -1, 1, 2, 3]);
  const s = entierEntre(rng, 1, 3);
  const z1 = cx(r, s);
  const z2 = cx(r, -s);
  const b = -2 * a * r;
  const c = a * (r * r + s * s);
  return {
    niveau: 4,
    enonce: `Le polynôme $P(z)=az^2+bz+c$ avec $a=${a}$ a pour solutions $z_1=${texComplexe(z1)}$ et $z_2=${texComplexe(z2)}$. Donne $b$ et $c$ (écris « b ; c »).`,
    saisie: { type: "texte", placeholder: "b ; c" },
    verifier: (s2) => {
      const l = lireN(s2, 2);
      if (!l) return rate("Écris deux nombres séparés par « ; ».");
      if (proche(l[0], cx(b)) && proche(l[1], cx(c))) return bravo(`$b=-aS=${b}$ et $c=aP=${c}$.`);
      if (proche(l[0], cx(b / a)) && proche(l[1], cx(c / a))) return rate(`Tu as trouvé $-S$ et $P$ : c'est le trinôme unitaire. Il faut multiplier par $a=${a}$ : $b=-aS$ et $c=aP$.`);
      return rate("Utilise $b=-a(z_1+z_2)$ et $c=a\\,z_1z_2$.");
    },
    indices: ["La forme factorisée est $a(z-z_1)(z-z_2)$.", "$S=z_1+z_2$ et $P=z_1z_2$ ; puis $b=-aS$ et $c=aP$."],
    correction: `$S=${2 * r}$ et $P=${r * r + s * s}$. Donc $b=-aS=-${a < 0 ? `(${a})` : a}\\times ${2 * r < 0 ? `(${2 * r})` : 2 * r}=${b}$ et $c=aP=${a}\\times ${r * r + s * s}=${c}$.`,
    solution: `${b} ; ${c}`,
    fausse: `${b / a} ; ${c / a}`,
  };
};

const D5: DefiGen = (g) => {
  const rng = generateur(g * 113 + 19);
  const z1 = cx(entierEntre(rng, -3, 3), entierEntre(rng, -3, 3));
  let z2 = cx(entierEntre(rng, -3, 3), entierEntre(rng, -3, 3));
  while (proche(z1, z2, 1e-9) || !nonNul(sub(z1, z2))) z2 = cx(entierEntre(rng, -3, 3), entierEntre(rng, -3, 3));
  const { somme, produit } = sommeProduit(z1, z2);
  const delta = sub(cx(somme.re * somme.re - somme.im * somme.im, 2 * somme.re * somme.im), cx(4 * produit.re, 4 * produit.im));
  const racines = [z1, z2];
  return {
    niveau: 5,
    enonce: `Trouve deux nombres complexes dont la somme est $S=${texComplexe(somme)}$ et le produit est $P=${texComplexe(produit)}$ (écris « z₁ ; z₂ », dans l'ordre que tu veux).`,
    saisie: { type: "texte", placeholder: "z₁ ; z₂" },
    verifier: verifEnsemble(racines, "Ces deux nombres sont les solutions de $z^2-Sz+P=0$.", `Leur somme vaut $${texComplexe(somme)}$ et leur produit $${texComplexe(produit)}$.`),
    indices: ["Les deux nombres sont les solutions de $z^2-Sz+P=0$.", "Calcule $\\Delta=S^2-4P$, puis une racine carrée $\\delta$ de $\\Delta$, et $z=\\dfrac{S\\pm\\delta}{2}$."],
    correction: `On résout $z^2-Sz+P=0$ : $\\Delta=S^2-4P=${texComplexe(delta)}$. Une racine carrée de $\\Delta$ est $\\delta=\\pm(z_1-z_2)=\\pm(${texComplexe(sub(z1, z2))})$. Les solutions sont $${texComplexe(z1)}$ et $${texComplexe(z2)}$ : leur somme est $${texComplexe(somme)}$ et leur produit $${texComplexe(produit)}$.`,
    solution: ecrireListe(racines),
    fausse: ecrireListe([z1, add(z2, cx(1))]),
  };
};

const defis: DefiGen[] = [D1, D2, D3, D4, D5];

// --- Spécification ----------------------------------------------------------------------------------------------------

const SPEC: ExperienceSpec<P> = {
  id: "somme-produit",
  objectif:
    "Objectif O1 : relier les solutions $z_1$, $z_2$ d'un trinôme $az^2+bz+c$ à ses coefficients par $z_1+z_2=-\\dfrac{b}{a}$ et $z_1z_2=\\dfrac{c}{a}$, dans les deux sens.",
  defaut: DEF,
  exemples: [
    { libelle: "a = 1, solutions 2 et 3", p: { ...DEF } },
    { libelle: "a = 2, solutions −1 ± 2i", p: { ...DEF, a: cx(2), z1: cx(-1, 2), z2: cx(-1, -2) } },
    { libelle: "Racine double 2 − i", p: { ...DEF, z1: cx(2, -1), z2: cx(2, -1) } },
    { libelle: "Solutions 3i et −1", p: { ...DEF, z1: cx(0, 3), z2: cx(-1) } },
    { libelle: "Des coefficients aux racines", p: { ...DEF, sens: "coeffs", a: cx(1), b: cx(-4), c: cx(13), s: "", pr: "" } },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  decouvrir: {
    notion:
      "Si $z_1$ et $z_2$ sont les solutions de $az^2+bz+c=0$, alors $az^2+bz+c=a(z-z_1)(z-z_2)$. En développant, on lit la somme $z_1+z_2=-\\dfrac{b}{a}$ et le produit $z_1z_2=\\dfrac{c}{a}$ des solutions.",
    situation:
      "Tu connais deux nombres $z_1$ et $z_2$. Quel est le trinôme qui s'annule en ces deux nombres ? Et inversement : si on te donne $a$, $b$, $c$, peux-tu écrire la somme et le produit des solutions sans résoudre l'équation ?",
    observer: [
      "Quand tu déplaces $z_1$ ou $z_2$, le point $S=z_1+z_2$ est le quatrième sommet du parallélogramme construit sur $z_1$ et $z_2$.",
      "Quand tu changes $a$ sans toucher aux solutions, $b$ et $c$ sont multipliés par $a$, mais $-\\dfrac{b}{a}$ et $\\dfrac{c}{a}$ ne bougent pas.",
      "Quand $z_1=z_2$, la racine double compte deux fois : $S=2z_1$ et $P=z_1^2$.",
    ],
    conclusion:
      "$az^2+bz+c=a\\left(z^2-Sz+P\\right)$ avec $S=z_1+z_2=-\\dfrac{b}{a}$ et $P=z_1z_2=\\dfrac{c}{a}$. Ces relations servent à contrôler des solutions trouvées, ou à retrouver une solution quand on connaît l'autre.",
  },
  guidees: [
    {
      titre: "Des racines aux coefficients",
      objectif: "Construire le trinôme dont on connaît les solutions et lire $b$ et $c$.",
      consigne: "Place $z_1=1+2i$ et $z_2=1-2i$ avec $a=1$ (réglage de départ). Observe $S$, $P$ et le polynôme construit.",
      preset: { ...DEF, z1: cx(1, 2), z2: cx(1, -2) },
      manipulation: "Déplace $z_1$ ou change sa valeur dans le champ. Regarde comment $S$, $P$, $b$ et $c$ changent.",
      observation: "Que remarques-tu sur $b$ et $c$ par rapport à $S$ et $P$ ? Que remarques-tu sur $S$ quand $z_1$ et $z_2$ sont conjugués ?",
      question: {
        enonce: "Pour $z_1=1+2i$, $z_2=1-2i$ et $a=1$, donne $b$ et $c$ (écris « b ; c »).",
        saisie: { type: "texte", placeholder: "b ; c" },
        verifier: (s) => {
          const l = lireN(s, 2);
          if (!l) return rate("Écris deux nombres séparés par « ; ».");
          if (proche(l[0], cx(-2)) && proche(l[1], cx(5))) return bravo("$S=2$ donc $b=-2$, et $P=1+4=5$ donc $c=5$.");
          if (proche(l[0], cx(2))) return rate("Tu as donné $S$ : $b=-S$, donc de signe contraire.");
          return rate("Calcule $S=z_1+z_2$ et $P=z_1z_2$, puis $b=-S$ et $c=P$.");
        },
        solution: "-2 ; 5",
        fausse: "2 ; 5",
      },
      explication: "Les parties imaginaires s'annulent dans la somme ($2i-2i=0$) : $S=2$. Dans le produit, $(1+2i)(1-2i)=1-4i^2=5$. Le trinôme est $z^2-2z+5$.",
      propriete: "z_1+z_2=-\\dfrac{b}{a},\\qquad z_1z_2=\\dfrac{c}{a}",
    },
    {
      titre: "Le rôle du coefficient dominant",
      objectif: "Comprendre ce que change $a$ : pas les solutions, mais $b$ et $c$.",
      consigne: "Garde les solutions $-1\\pm 2i$ et fais varier $a$ avec le curseur.",
      preset: { ...DEF, a: cx(2), z1: cx(-1, 2), z2: cx(-1, -2) },
      manipulation: "Passe $a$ de $1$ à $2$, puis à $-1$. Lis $b$, $c$, $-b/a$ et $c/a$ dans le tableau.",
      observation: "Quelles valeurs changent quand $a$ change ? Lesquelles restent identiques ?",
      question: {
        enonce: "Si on remplace $a=1$ par $a=3$ sans changer les solutions, la somme $S=z_1+z_2$ ...",
        saisie: {
          type: "choix",
          options: [
            { id: "inchangee", libelle: "reste inchangée" },
            { id: "triple", libelle: "est multipliée par $3$" },
            { id: "tiers", libelle: "est divisée par $3$" },
          ],
        },
        verifier: (id) => (id === "inchangee" ? bravo("La somme des solutions ne dépend que des solutions, pas de $a$.") : rate("✗ Les solutions ne changent pas, donc leur somme non plus : c'est $b$ qui est multiplié par $a$.")),
        solution: "inchangee",
        fausse: "triple",
      },
      explication: "Multiplier $P(z)$ par un nombre non nul ne change pas ses solutions. Les coefficients $b=-aS$ et $c=aP$ sont multipliés par $a$, mais $-b/a=S$ et $c/a=P$ sont inchangés.",
      propriete: "a(z-z_1)(z-z_2)=az^2-aS\\,z+aP",
    },
  ],
  defis,
};

export default function E09(props: PropsExperience16) {
  return <Cadre16 spec={SPEC} {...props} />;
}
export { SPEC };
