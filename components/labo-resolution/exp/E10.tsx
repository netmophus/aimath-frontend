"use client";

import type { DefiGen, Etape, ExperienceSpec, PropsVue } from "@/components/labo-moivre/lab12/types";
import { Tex } from "@/components/labo-moivre/ui";
import { ChampComplexe, PlanEquations, Verdict as BlocVerdict } from "@/components/labo-equations/ui";
import { Alerte, Legende, Resultats } from "@/components/labo-moivre/lab12/commun";
import Mixte from "@/components/labo-moivre/lab12/Mixte";
import { Bouton } from "@/components/labo-moivre/ui";
import { cx, modC, oppose, sub, type Cx } from "@/lib/complexes";
import { texComplexe } from "@/lib/complexesTex";
import { parC, texPolynome } from "@/lib/equationsComplexesAffichage";
import { choisir, entierEntre, generateur } from "@/lib/moivre12/outils";
import {
  developperFactorisation,
  diagnostiquerFactorisation,
  factoriserTrinome,
  lireNombre,
  messageDiagnostic,
  texFacteur,
  type DiagnosticFactorisation,
  type FactorisationProposee,
} from "@/lib/resolution16/factorisation16";
import { bravo, ecrireComplexe, rate } from "@/lib/resolution16/reponses16";
import { COUL16 } from "@/lib/resolution16/registre";
import Cadre16 from "../Cadre16";
import type { PropsExperience16 } from "../Labo16";
import { ChampCx, ecr, Verif } from "./E09";

interface P {
  a: Cx;
  b: Cx;
  c: Cx;
  /** Proposition de l'élève (texte) : coefficient dominant et deux solutions. */
  pa: string;
  p1: string;
  p2: string;
  /** Montrer les vraies solutions dans le plan. */
  voir: boolean;
}
const DEF: P = { a: cx(2), b: cx(4), c: cx(10), pa: "2", p1: "-1+2i", p2: "-1-2i", voir: false };

type Etat =
  | { kind: "vide" }
  | { kind: "erreur"; erreur: string }
  | { kind: "ok"; q: FactorisationProposee; d: DiagnosticFactorisation; vraies: { a: Cx; racines: [Cx, Cx]; double: boolean } };

function lireProposition(p: P): Etat {
  if (p.pa.trim() === "" && p.p1.trim() === "" && p.p2.trim() === "") return { kind: "vide" };
  const la = lireNombre(p.pa);
  const l1 = lireNombre(p.p1);
  const l2 = lireNombre(p.p2);
  for (const l of [la, l1, l2]) if (!l.ok) return { kind: "erreur", erreur: l.erreur };
  if (!la.ok || !l1.ok || !l2.ok) return { kind: "erreur", erreur: "Saisie illisible." };
  const q = { a: la.valeur, z1: l1.valeur, z2: l2.valeur };
  const dg = diagnostiquerFactorisation([p.a, p.b, p.c], q);
  if (!dg.ok) return { kind: "erreur", erreur: dg.erreur };
  const f = factoriserTrinome([p.a, p.b, p.c]);
  if (!f.ok) return { kind: "erreur", erreur: f.erreur };
  return { kind: "ok", q, d: dg.diagnostic, vraies: f };
}

const rangFr = (k: number) => ["de z²", "de z", "constant"][k];

function Vue({ p, etape }: PropsVue<P>) {
  const libre = etape === null;
  const e = etape ?? 99;
  const et = lireProposition(p);
  if (et.kind === "erreur") return <Alerte>{et.erreur}</Alerte>;
  if (et.kind === "vide") return <Alerte>Écris ta factorisation : le coefficient dominant et les deux solutions (champs ci-dessous). Le développement apparaît ici.</Alerte>;
  const { q, d, vraies } = et;
  const dev = developperFactorisation(q.a, q.z1, q.z2);
  const polyTex = texPolynome([p.a, p.b, p.c]);
  const fact = `${q.a.re === 1 && q.a.im === 0 ? "" : parC(q.a)}\\left(${texFacteur(q.z1)}\\right)\\left(${texFacteur(q.z2)}\\right)`;
  const montrerVraies = p.voir || (!libre && e >= 7);
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex min-w-0 flex-col gap-1 rounded-xl border border-fh-sable bg-white p-3">
        {e >= 1 && <Tex bloc expr={`P(z)=${polyTex}`} />}
        {e >= 2 && <Tex bloc expr={`\\text{Ta factorisation : } ${fact}`} />}
        {e >= 3 && <Tex bloc expr={`\\left(${texFacteur(q.z1)}\\right)\\left(${texFacteur(q.z2)}\\right)=z^2-(z_1+z_2)z+z_1z_2=${texPolynome(dev.monique)}`} />}
        {e >= 4 && <Tex bloc expr={`${parC(q.a)}\\left(${texPolynome(dev.monique)}\\right)=${texPolynome(dev.poly)}`} />}
      </div>
      {e >= 5 && (
        <div className="min-w-0 overflow-x-auto rounded-xl border border-fh-sable bg-white p-2" role="table" aria-label="Comparaison des coefficients">
          <div role="row" className="grid min-w-[19rem] grid-cols-[5.5rem_1fr_1fr_5.5rem] gap-2 px-1 pb-1 text-[0.7rem] font-bold text-fh-ardoise/70">
            <span role="columnheader">Coefficient</span>
            <span role="columnheader" style={{ color: COUL16.donnee }}>Dans P</span>
            <span role="columnheader" style={{ color: COUL16.r1 }}>Après développement</span>
            <span role="columnheader">Verdict</span>
          </div>
          {d.lignes.map((l, k) => {
            if (!libre && e < 5 + k) return null;
            return (
              <div role="row" key={k} className={`grid min-w-[19rem] grid-cols-[5.5rem_1fr_1fr_5.5rem] items-center gap-2 border-t border-fh-sable px-1 py-1 text-sm ${l.egal ? "" : "bg-rose-50"}`}>
                <span role="cell" className="text-xs font-semibold text-fh-ardoise">{rangFr(k)}</span>
                <span role="cell" style={{ color: COUL16.donnee }}><Tex expr={texComplexe(l.attendu)} /></span>
                <span role="cell" style={{ color: l.egal ? COUL16.r1 : COUL16.erreur }}><Tex expr={texComplexe(l.obtenu)} /></span>
                <span role="cell"><Verif ok={l.egal}>{l.egal ? "égal" : "différent"}</Verif></span>
              </div>
            );
          })}
        </div>
      )}
      {(libre || e >= 8) && (
        <BlocVerdict ton={d.ok ? "ok" : d.type === "approche" ? "info" : "non"}>
          <Mixte t={messageDiagnostic(d.type)} className="inline" />
        </BlocVerdict>
      )}
      <PlanEquations
        titre="Tes solutions proposées dans le plan"
        etiquette="Plan complexe : solutions proposées z₁ et z₂, et vraies solutions si affichées"
        racines={[
          { id: "p1", nom: "z₁ proposé", z: q.z1, couleur: COUL16.r1, etiquette: "z₁" },
          { id: "p2", nom: "z₂ proposé", z: q.z2, couleur: COUL16.r2, etiquette: "z₂" },
        ]}
        points={montrerVraies ? [{ id: "v1", z: vraies.racines[0], couleur: COUL16.donnee, etiquette: "vraie 1" }, ...(vraies.double ? [] : [{ id: "v2", z: vraies.racines[1], couleur: COUL16.ok, etiquette: "vraie 2" }])] : []}
        legende={
          <Legende
            items={[
              { couleur: COUL16.r1, texte: "z₁ proposé (orange)" },
              { couleur: COUL16.r2, texte: "z₂ proposé (violet)" },
              ...(montrerVraies ? [{ couleur: COUL16.donnee, texte: "vraies solutions (bleu, vert)" }] : []),
            ]}
          />
        }
      />
    </div>
  );
}

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  const f = factoriserTrinome([p.a, p.b, p.c]);
  const t = (z: Cx) => ecrireComplexe(z, 12);
  const remplir = (pa: Cx, z1: Cx, z2: Cx) => setP({ ...p, pa: t(pa), p1: t(z1), p2: t(z2) });
  const aUn = p.a.re === 1 && p.a.im === 0;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="grid min-w-0 gap-3 sm:grid-cols-3">
        <ChampCx etiquette="a (coefficient de z²)" valeur={p.a} onChange={(a) => setP({ ...p, a })} />
        <ChampCx etiquette="b (coefficient de z)" valeur={p.b} onChange={(b) => setP({ ...p, b })} />
        <ChampCx etiquette="c (terme constant)" valeur={p.c} onChange={(c) => setP({ ...p, c })} />
      </div>
      <div className="grid min-w-0 gap-3 sm:grid-cols-3">
        <ChampComplexe etiquette="Ton coefficient dominant" valeur={p.pa} onChange={(pa) => setP({ ...p, pa })} placeholder="ex. 2" />
        <ChampComplexe etiquette="Ta solution z₁" valeur={p.p1} onChange={(p1) => setP({ ...p, p1 })} placeholder="ex. −1 + 2i" />
        <ChampComplexe etiquette="Ta solution z₂" valeur={p.p2} onChange={(p2) => setP({ ...p, p2 })} placeholder="ex. −1 − 2i" />
      </div>
      <div role="group" aria-label="Erreurs typiques à visualiser" className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-fh-ardoise/70">Voir une erreur typique :</span>
        <Bouton onClick={() => f.ok && remplir(f.a, f.racines[0], f.racines[1])} disabled={!f.ok}>Factorisation juste</Bouton>
        <Bouton onClick={() => f.ok && remplir(f.a, oppose(f.racines[0]), oppose(f.racines[1]))} disabled={!f.ok}>Erreur de signe</Bouton>
        <Bouton onClick={() => f.ok && remplir(cx(1), f.racines[0], f.racines[1])} disabled={!f.ok || aUn}>Oubli de a</Bouton>
        <Bouton onClick={() => f.ok && remplir(f.a, f.racines[0], f.double ? cx(f.racines[0].re + 1, f.racines[0].im) : f.racines[0])} disabled={!f.ok}>Multiplicité</Bouton>
        <Bouton onClick={() => setP({ ...p, pa: "", p1: "", p2: "" })}>Effacer</Bouton>
      </div>
      {aUn && <p className="m-0 text-xs text-fh-ardoise/70">« Oubli de a » demande a différent de 1 : choisis par exemple a = 2.</p>}
      <label className="flex min-h-11 items-center gap-2 text-sm text-fh-ardoise">
        <input type="checkbox" checked={p.voir} onChange={(ev) => setP({ ...p, voir: ev.target.checked })} className="h-5 w-5" />
        Montrer les vraies solutions dans le plan
      </label>
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  const et = lireProposition(p);
  const f = factoriserTrinome([p.a, p.b, p.c]);
  if (!f.ok) return <Alerte>{f.erreur}</Alerte>;
  const items = [{ e: "Polynôme P(z)", tex: `P(z)=${texPolynome([p.a, p.b, p.c])}` }];
  if (et.kind === "ok") {
    const { q, d } = et;
    items.push({ e: "Ta factorisation développée", tex: `${parC(q.a)}\\left(${texFacteur(q.z1)}\\right)\\left(${texFacteur(q.z2)}\\right)=${texPolynome(d.developpe)}` });
  }
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Resultats items={items} />
      {et.kind === "erreur" && <Alerte>{et.erreur}</Alerte>}
      {et.kind === "ok" && (
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <Verif ok={et.d.racinesValides[0]}>z₁ {et.d.racinesValides[0] ? "annule P" : "n'annule pas P"}</Verif>
          <Verif ok={et.d.racinesValides[1]}>z₂ {et.d.racinesValides[1] ? "annule P" : "n'annule pas P"}</Verif>
          <Verif ok={et.d.ok}>{et.d.ok ? "factorisation exacte" : et.d.type === "approche" ? "factorisation approchée" : "factorisation fausse"}</Verif>
        </div>
      )}
      {et.kind !== "ok" && et.kind !== "erreur" && <p className="m-0 text-xs text-fh-ardoise/80">Solutions exactes (à ne pas regarder avant d&apos;avoir essayé) : coche « Montrer les vraies solutions ».</p>}
      {p.voir && (
        <Resultats items={[{ e: "Factorisation exacte", tex: `P(z)=${parC(f.a)}\\left(${texFacteur(f.racines[0])}\\right)\\left(${texFacteur(f.racines[1])}\\right)${f.double ? "\\ \\ (\\text{racine double})" : ""}` }]} />
      )}
    </div>
  );
}

function etapes(p: P): Etape[] {
  const et = lireProposition(p);
  if (et.kind !== "ok") return [];
  const { q, d } = et;
  const dev = developperFactorisation(q.a, q.z1, q.z2);
  const fact = `${parC(q.a)}\\left(${texFacteur(q.z1)}\\right)\\left(${texFacteur(q.z2)}\\right)`;
  const verdict = d.ok ? "✓ Les trois coefficients sont égaux : la factorisation est exacte." : `✗ ${messageDiagnostic(d.type).replace(/^[✓✗≈]\s*/, "")}`;
  const ligne = (k: number): Etape => ({
    que: `On compare les coefficients ${rangFr(k)}.`,
    pourquoi: "Deux polynômes sont égaux si et seulement si leurs coefficients sont égaux deux à deux.",
    obtient: `${d.lignes[k].egal ? "✓" : "✗"} Dans $P$ : $${texComplexe(d.lignes[k].attendu)}$ ; après développement : $${texComplexe(d.lignes[k].obtenu)}$.`,
    tex: [`${["a", "b", "c"][k]}:\\ ${texComplexe(d.lignes[k].attendu)} \\ ${d.lignes[k].egal ? "=" : "\\neq"} \\ ${texComplexe(d.lignes[k].obtenu)}`],
  });
  return [
    { que: "On part du polynôme $P$ et des solutions proposées.", pourquoi: "Avant de dire qu'une factorisation est juste, il faut la vérifier.", obtient: `$P(z)=${texPolynome([p.a, p.b, p.c])}$.`, tex: [`P(z)=${texPolynome([p.a, p.b, p.c])}`] },
    { que: "On écrit la forme $a(z-z_1)(z-z_2)$ avec tes valeurs.", pourquoi: "C'est la forme factorisée : chaque facteur s'annule en une solution.", obtient: `$${fact}$.`, tex: [`\\text{Ta factorisation : } ${fact}`] },
    { que: "On développe d'abord $(z-z_1)(z-z_2)$.", pourquoi: "On commence par le produit des deux facteurs, sans $a$.", obtient: `$z^2-Sz+P=${texPolynome(dev.monique)}$.`, tex: [`\\left(${texFacteur(q.z1)}\\right)\\left(${texFacteur(q.z2)}\\right)=${texPolynome(dev.monique)}`] },
    { que: "On multiplie le résultat par $a$.", pourquoi: "Le coefficient dominant multiplie tous les termes : on ne doit pas l'oublier.", obtient: `$${texPolynome(dev.poly)}$.`, tex: [`${parC(q.a)}\\left(${texPolynome(dev.monique)}\\right)=${texPolynome(dev.poly)}`] },
    ligne(0),
    ligne(1),
    ligne(2),
    { que: "On conclut.", pourquoi: "Les trois comparaisons suffisent à décider.", obtient: verdict, tex: [] },
  ];
}

// --- Défis ---------------------------------------------------------------------------------------------------------

const ent = (rng: () => number): number => choisir(rng, [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]);

function texPoly3(a: number, b: number, c: number): string {
  return texPolynome([cx(a), cx(b), cx(c)]);
}

const D1: DefiGen = (g) => {
  const rng = generateur(g * 41 + 2);
  const r1 = ent(rng);
  let r2 = ent(rng);
  while (r2 === r1 || r1 + r2 === 0) r2 = ent(rng);
  const juste = rng() < 0.5;
  const b = -(r1 + r2);
  const c = r1 * r2;
  const x1 = juste ? r1 : -r1;
  const x2 = juste ? r2 : -r2;
  const sol = juste ? "oui" : "non";
  return {
    niveau: 1,
    enonce: `Est-il vrai que $${texPoly3(1, b, c)}=\\left(${texFacteur(cx(x1))}\\right)\\left(${texFacteur(cx(x2))}\\right)$ pour tout $z$ ?`,
    saisie: { type: "choix", options: [{ id: "oui", libelle: "Oui" }, { id: "non", libelle: "Non" }] },
    verifier: (id) => {
      if (id !== "oui" && id !== "non") return rate("Choisis « Oui » ou « Non ».");
      if (id === sol) return bravo((juste ? `En développant : $z^2-(${r1}+${r2})z+${r1<0?`(${r1})`:r1}\\times ${r2<0?`(${r2})`:r2}$ redonne bien le trinôme.` : `Les facteurs sont écrits avec les mauvais signes : leurs solutions sont opposées aux vraies. Le développement donne $${texPoly3(1, -(x1 + x2), x1 * x2)}$, pas $${texPoly3(1, b, c)}$.`).replace(/\+-/g, "-"));
      return rate(juste ? "✗ Développe : $(z-r_1)(z-r_2)=z^2-(r_1+r_2)z+r_1r_2$ donne bien le trinôme, donc l'égalité est vraie." : `✗ Développe : on obtient $${texPoly3(1, -(x1 + x2), x1 * x2)}$ (le coefficient de $z$ a un signe contraire), donc l'égalité est fausse.`);
    },
    indices: ["Développe le produit des deux facteurs.", "$(z-r_1)(z-r_2)=z^2-(r_1+r_2)z+r_1r_2$ : compare le coefficient de $z$ et le terme constant."],
    correction: `Le développement du membre de droite est $z^2-(${x1}+${x2})z+${x1}\\times ${x2}=${texPoly3(1, -(x1 + x2), x1 * x2)}$. ${juste ? "C'est le trinôme de gauche : l'égalité est vraie." : "Ce n'est pas le trinôme de gauche (les facteurs sont écrits avec les mauvais signes) : l'égalité est fausse."}`.replace(/\+\s?-/g, "-"),
    solution: sol,
    fausse: juste ? "non" : "oui",
  };
};

const D2: DefiGen = (g) => {
  const rng = generateur(g * 59 + 9);
  const a = choisir(rng, [2, 3, 4, -2, -3]);
  const r1 = ent(rng);
  let r2 = ent(rng);
  while (r2 === r1 || r1 + r2 === 0) r2 = ent(rng);
  const b = -a * (r1 + r2);
  const c = a * r1 * r2;
  return {
    niveau: 2,
    enonce: `Développe $${a < 0 ? `(${a})` : a}\\left(${texFacteur(cx(r1))}\\right)\\left(${texFacteur(cx(r2))}\\right)=az^2+bz+c$. Donne $a$, $b$ et $c$ (écris « a ; b ; c »).`,
    saisie: { type: "texte", placeholder: "a ; b ; c" },
    verifier: (s) => {
      const l = lireListeN(s, 3);
      if (!l) return rate("Écris trois nombres séparés par « ; », par exemple 2 ; −6 ; 4.");
      if (close(l[0], a) && close(l[1], b) && close(l[2], c)) return bravo(`$${texPoly3(a, b, c)}$ : tous les coefficients ont été multipliés par $${a}$.`);
      if (close(l[0], a) && close(l[1], b / a) && close(l[2], c / a)) return rate(`✗ Tu as développé $(z-r_1)(z-r_2)$ sans multiplier $b$ et $c$ par $a=${a}$.`);
      if (close(l[0], a) && close(l[1], -b) && close(l[2], c)) return rate("✗ Le signe de $b$ est faux : $b=-a(r_1+r_2)$.");
      return rate("✗ Développe d'abord $(z-r_1)(z-r_2)=z^2-Sz+P$, puis multiplie chaque coefficient par $a$.");
    },
    indices: ["Développe d'abord $(z-r_1)(z-r_2)$.", "Multiplie ensuite chacun des trois coefficients par $a$."],
    correction: `$(z-${r1<0?`(${r1})`:r1})(z-${r2<0?`(${r2})`:r2})=z^2-${r1 + r2 < 0 ? `(${r1 + r2})` : r1 + r2}z+${r1 * r2 < 0 ? `(${r1 * r2})` : r1 * r2}$. Puis on multiplie par $${a}$ : $${texPoly3(a, b, c)}$. Donc $a=${a}$, $b=${b}$, $c=${c}$.`,
    solution: `${a} ; ${b} ; ${c}`,
    fausse: `${a} ; ${b / a} ; ${c / a}`,
  };
};

function lireListeN(s: string, n: number): Cx[] | null {
  const morceaux = s.split(";").map((m) => m.trim()).filter((m) => m !== "");
  if (morceaux.length !== n) return null;
  const r: Cx[] = [];
  for (const m of morceaux) {
    const l = lireNombre(m);
    if (!l.ok) return null;
    r.push(l.valeur);
  }
  return r;
}
const close = (z: Cx, x: number): boolean => modC(sub(z, cx(x))) <= 5e-3 * Math.max(1, Math.abs(x));

const D3: DefiGen = (g) => {
  const rng = generateur(g * 67 + 4);
  const a = choisir(rng, [2, 3, -2, 4]);
  const r1 = ent(rng);
  let r2 = ent(rng);
  while (r2 === r1 || r1 + r2 === 0) r2 = ent(rng);
  const genre = choisir(rng, ["signe", "oubli", "multi", "aucune"] as const);
  const q: FactorisationProposee =
    genre === "signe" ? { a: cx(a), z1: cx(-r1), z2: cx(-r2) } : genre === "oubli" ? { a: cx(1), z1: cx(r1), z2: cx(r2) } : genre === "multi" ? { a: cx(a), z1: cx(r1), z2: cx(r1) } : { a: cx(a), z1: cx(r1), z2: cx(r2) };
  const poly = [cx(a), cx(-a * (r1 + r2)), cx(a * r1 * r2)];
  const dg = diagnostiquerFactorisation(poly, q);
  const type = dg.ok ? dg.diagnostic.type : "autre";
  const id = type === "ok" ? "aucune" : type === "signe" ? "signe" : type === "oubli-a" ? "oubli" : "multi";
  const noms: Record<string, string> = {
    signe: "Les solutions sont écrites avec le mauvais signe (par exemple $z+2$ au lieu de $z-2$).",
    oubli: "Le coefficient dominant $a$ est oublié.",
    multi: "Une même solution est écrite deux fois : erreur de multiplicité.",
  };
  return {
    niveau: 3,
    enonce: `On sait que les solutions de $${texPoly3(a, -a * (r1 + r2), a * r1 * r2)}=0$ sont $${r1}$ et $${r2}$. Élodie écrit : $${texPoly3(a, -a * (r1 + r2), a * r1 * r2)}=${parC(q.a) === "1" ? "" : parC(q.a)}\\left(${texFacteur(q.z1)}\\right)\\left(${texFacteur(q.z2)}\\right)$. Quelle est son erreur ?`,
    saisie: {
      type: "choix",
      options: [
        { id: "signe", libelle: "Erreur de signe" },
        { id: "oubli", libelle: "Oubli de $a$" },
        { id: "multi", libelle: "Même solution écrite deux fois" },
        { id: "aucune", libelle: "Aucune erreur" },
      ],
    },
    verifier: (rep) => {
      if (!["signe", "oubli", "multi", "aucune"].includes(rep)) return rate("Choisis une réponse.");
      if (rep === id) return bravo(id === "aucune" ? "La factorisation se redéveloppe exactement en $P$." : (noms[id] ?? ""));
      return rate(id === "aucune" ? "✗ Redéveloppe : la factorisation est exacte, il n'y a pas d'erreur." : `✗ Redéveloppe la factorisation et compare : ${noms[id] ?? ""}`);
    },
    indices: ["Redéveloppe l'expression d'Élodie et compare avec le polynôme.", "Regarde le coefficient de $z^2$, puis le signe du coefficient de $z$."],
    correction: `En redéveloppant : $${texPolynome(dg.ok ? dg.diagnostic.developpe : poly)}$. ${id === "aucune" ? "C'est exactement le polynôme : pas d'erreur." : `Ce n'est pas le polynôme. ${noms[id] ?? ""}`}`,
    solution: id,
    fausse: id === "aucune" ? "signe" : "aucune",
  };
};

const D4: DefiGen = (g) => {
  const rng = generateur(g * 83 + 6);
  const a = choisir(rng, [2, 3, -1, -2, 5]);
  const r = choisir(rng, [-3, -2, -1, 1, 2, 3]);
  const s = entierEntre(rng, 1, 3);
  const z1 = cx(r, s);
  const z2 = cx(r, -s);
  const poly = [cx(a), cx(-2 * a * r), cx(a * (r * r + s * s))];
  return {
    niveau: 4,
    enonce: `Factorise $P(z)=${texPolynome(poly)}$ sous la forme $a(z-z_1)(z-z_2)$. Écris « a ; z₁ ; z₂ » (les deux solutions dans l'ordre que tu veux).`,
    saisie: { type: "texte", placeholder: "a ; z₁ ; z₂" },
    verifier: (txt) => {
      const l = lireListeN(txt, 3);
      if (!l) return rate("Écris trois nombres séparés par « ; » : le coefficient dominant puis les deux solutions.");
      const dg = diagnostiquerFactorisation(poly, { a: l[0], z1: l[1], z2: l[2] });
      if (!dg.ok) return rate(dg.erreur);
      return dg.diagnostic.ok ? bravo(`$P(z)=${parC(cx(a))}\\left(${texFacteur(z1)}\\right)\\left(${texFacteur(z2)}\\right)$.`) : rate(messageDiagnostic(dg.diagnostic.type));
    },
    indices: ["Le coefficient dominant est le coefficient de $z^2$.", "Résous $P(z)=0$ avec le discriminant, puis écris $a(z-z_1)(z-z_2)$."],
    correction: `Ici $a=${a}$. $\\Delta=b^2-4ac=${texComplexe(cx((2 * a * r) ** 2 - 4 * a * a * (r * r + s * s)))}$, donc les solutions sont $${texComplexe(z1)}$ et $${texComplexe(z2)}$. Donc $P(z)=${parC(cx(a))}\\left(${texFacteur(z1)}\\right)\\left(${texFacteur(z2)}\\right)$.`,
    solution: `${a} ; ${ecr(z1)} ; ${ecr(z2)}`,
    fausse: `1 ; ${ecr(z1)} ; ${ecr(z2)}`,
  };
};

const D5: DefiGen = (g) => {
  const rng = generateur(g * 101 + 13);
  const a = choisir(rng, [2, 3, -1, 4]);
  const z0 = cx(entierEntre(rng, -3, 3), choisir(rng, [-2, -1, 1, 2]));
  const b = cx(-2 * a * z0.re, -2 * a * z0.im);
  const c = cx(a * (z0.re * z0.re - z0.im * z0.im), a * 2 * z0.re * z0.im);
  const poly = [cx(a), b, c];
  return {
    niveau: 5,
    enonce: `Le polynôme $P(z)=${texPolynome(poly)}$ a un discriminant nul : il a une racine double $z_0$. Écris sa factorisation $a(z-z_0)^2$ en donnant « a ; z₀ ».`,
    saisie: { type: "texte", placeholder: "a ; z₀" },
    verifier: (txt) => {
      const l = lireListeN(txt, 2);
      if (!l) return rate("Écris deux nombres séparés par « ; » : $a$ puis $z_0$.");
      const dg = diagnostiquerFactorisation(poly, { a: l[0], z1: l[1], z2: l[1] });
      if (!dg.ok) return rate(dg.erreur);
      if (dg.diagnostic.ok) return bravo(`$P(z)=${parC(cx(a))}\\left(${texFacteur(z0)}\\right)^2$ : $z_0$ compte deux fois.`);
      const opp = diagnostiquerFactorisation(poly, { a: l[0], z1: oppose(l[1]), z2: oppose(l[1]) });
      if (opp.ok && opp.diagnostic.ok) return rate("✗ Erreur de signe : le facteur est $z-z_0$, donc $z_0$ est l'opposé de ce que tu as écrit.");
      return rate("✗ Pour une racine double, $z_0=-\\dfrac{b}{2a}$ et $P(z)=a(z-z_0)^2$ : redéveloppe pour vérifier.");
    },
    indices: ["Pour $\\Delta=0$, la racine double est $z_0=-\\dfrac{b}{2a}$.", "La factorisation est $a(z-z_0)^2$ : le facteur $z-z_0$ est répété deux fois."],
    correction: `$a=${a}$ et $z_0=-\\dfrac{b}{2a}=-\\dfrac{${texComplexe(b)}}{${2 * a}}=${texComplexe(z0)}$. Donc $P(z)=${parC(cx(a))}\\left(${texFacteur(z0)}\\right)^2$. Vérification : $(z-z_0)^2=z^2-2z_0z+z_0^2$, puis on multiplie par $a$.`,
    solution: `${a} ; ${ecr(z0)}`,
    fausse: `${a} ; ${ecr(oppose(z0))}`,
  };
};

// --- Spécification ----------------------------------------------------------------------------------------------------

const SPEC: ExperienceSpec<P> = {
  id: "verification-factorisation",
  objectif:
    "Objectif O1 : vérifier qu'une factorisation $a(z-z_1)(z-z_2)$ est exacte en la développant, et repérer les erreurs typiques (signe, oubli de $a$, multiplicité).",
  defaut: DEF,
  exemples: [
    { libelle: "Factorisation juste", p: { ...DEF, voir: true } },
    { libelle: "Erreur de signe", p: { a: cx(1), b: cx(-5), c: cx(6), pa: "1", p1: "-2", p2: "-3", voir: true } },
    { libelle: "Oubli du coefficient a", p: { ...DEF, pa: "1", voir: true } },
    { libelle: "Racine double (multiplicité)", p: { a: cx(1), b: cx(-4), c: cx(4), pa: "1", p1: "2", p2: "-2", voir: true } },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  decouvrir: {
    notion:
      "Une factorisation $a(z-z_1)(z-z_2)$ du trinôme $az^2+bz+c$ est exacte si, une fois développée, elle redonne les trois mêmes coefficients : $a$, $b$ et $c$.",
    situation:
      "Un camarade te propose les solutions d'une équation et la factorisation qui va avec. Comment décider, sans refaire toute la résolution, si c'est juste ? Et si c'est faux, quelle erreur a-t-il commise ?",
    observer: [
      "Le développement se fait en deux temps : $(z-z_1)(z-z_2)=z^2-(z_1+z_2)z+z_1z_2$, puis on multiplie par $a$.",
      "Une erreur de signe donne les bons nombres au signe près : les points proposés sont les symétriques des vraies solutions par rapport à l'origine.",
      "Si on oublie $a$, les trois coefficients sont à diviser par $a$ : le plan montre pourtant les bons points.",
      "Une racine double compte deux fois : $(z-z_0)^2$, et non $(z-z_0)(z+z_0)$.",
    ],
    conclusion:
      "Pour vérifier une factorisation : on développe $a(z-z_1)(z-z_2)=az^2-aSz+aP$ et on compare chaque coefficient à ceux de $P$. Un seul coefficient différent suffit à conclure que c'est faux.",
  },
  guidees: [
    {
      titre: "L'oubli du coefficient dominant",
      objectif: "Voir pourquoi $(z-z_1)(z-z_2)$ ne suffit pas quand $a\\neq 1$.",
      consigne: "Le trinôme est $2z^2+4z+10$ et la proposition est $(z+1-2i)(z+1+2i)$ : le $2$ a été oublié.",
      preset: { ...DEF, pa: "1", voir: true },
      manipulation: "Lis le tableau des coefficients : compare la colonne « Dans P » et la colonne « Après développement ».",
      observation: "Que remarques-tu quand tu compares chaque coefficient développé à celui de $P$ ?",
      question: {
        enonce: "Par quel nombre faut-il multiplier $(z+1-2i)(z+1+2i)$ pour retrouver $2z^2+4z+10$ ?",
        saisie: { type: "texte", placeholder: "un nombre" },
        verifier: (s) => {
          const l = lireNombre(s);
          if (!l.ok) return rate(l.erreur);
          return close(l.valeur, 2) ? bravo("Le produit vaut $z^2+2z+5$ ; multiplié par $2$, il donne $2z^2+4z+10$.") : rate("✗ Développe $(z+1-2i)(z+1+2i)=z^2+2z+5$ : par quel nombre multiplier $1$, $2$ et $5$ pour obtenir $2$, $4$ et $10$ ?");
        },
        solution: "2",
        fausse: "1",
      },
      explication: "Le produit des deux facteurs est toujours un trinôme de coefficient dominant $1$. Pour retrouver $az^2+bz+c$, il faut multiplier par $a$ : c'est le coefficient dominant devant les parenthèses.",
      propriete: "az^2+bz+c=a(z-z_1)(z-z_2)",
    },
    {
      titre: "L'erreur de signe",
      objectif: "Reconnaître une erreur de signe dans les facteurs.",
      consigne: "Le trinôme $z^2-5z+6$ a pour solutions $2$ et $3$. Un camarade écrit $(z+2)(z+3)$.",
      preset: { a: cx(1), b: cx(-5), c: cx(6), pa: "1", p1: "-2", p2: "-3", voir: true },
      manipulation: "Regarde le plan : où sont les solutions proposées par rapport aux vraies solutions (afficher les vraies solutions) ?",
      observation: "Décris la position des points proposés par rapport aux vraies solutions, et ce qui se passe pour le coefficient de $z$.",
      question: {
        enonce: "$(z+2)(z+3)$ se développe en $z^2+bz+c$. Donne $b$ et $c$ (écris « b ; c »).",
        saisie: { type: "texte", placeholder: "b ; c" },
        verifier: (s) => {
          const l = lireListeN(s, 2);
          if (!l) return rate("Écris deux nombres séparés par « ; ».");
          return close(l[0], 5) && close(l[1], 6) ? bravo("$(z+2)(z+3)=z^2+5z+6$ : le coefficient de $z$ est $+5$, alors que $P$ a $-5$.") : rate("✗ Développe : $(z+2)(z+3)=z^2+(2+3)z+2\\times 3$.");
        },
        solution: "5 ; 6",
        fausse: "-5 ; 6",
      },
      explication: "Le facteur d'une solution $r$ est $z-r$. Écrire $z+2$ revient à choisir la solution $-2$ : le coefficient de $z$ devient $+5$ au lieu de $-5$.",
      propriete: "(z-z_1)(z-z_2)=z^2-(z_1+z_2)z+z_1z_2",
    },
  ],
  defis: [D1, D2, D3, D4, D5],
};

export default function E10(props: PropsExperience16) {
  return <Cadre16 spec={SPEC} {...props} />;
}
export { SPEC };
