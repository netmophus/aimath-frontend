"use client";

import type { DefiGen, Etape, ExperienceSpec, PropsVue } from "@/components/labo-moivre/lab12/types";
import { Bouton, Tex } from "@/components/labo-moivre/ui";
import { ChampComplexe, Verdict as BlocVerdict } from "@/components/labo-equations/ui";
import { Alerte, Resultats } from "@/components/labo-moivre/lab12/commun";
import Mixte from "@/components/labo-moivre/lab12/Mixte";
import { add, cx, modC, mul, oppose, sub, type Cx } from "@/lib/complexes";
import { texComplexe } from "@/lib/complexesTex";
import { parC, texPolynome } from "@/lib/equationsComplexesAffichage";
import { choisir, entierEntre, generateur } from "@/lib/moivre12/outils";
import {
  comparerQuotient,
  developperProduitLineaire,
  identifierQuotient,
  lireNombre,
  messageComparaison,
  texFacteur,
  type ComparaisonQuotient,
  type IdentificationQuotient,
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
  d: Cx;
  alpha: Cx;
  /** Valeurs de A, B, C proposées par l'élève (texte). */
  pA: string;
  pB: string;
  pC: string;
}
const DEF: P = { a: cx(2), b: cx(-5), c: cx(-4), d: cx(3), alpha: cx(3), pA: "", pB: "", pC: "" };
const polyDe = (p: P): Cx[] => [p.a, p.b, p.c, p.d];
/** Couleur de chaque coefficient (z³, z², z, constante), reprise dans toutes les formules. */
const COUL = [COUL16.donnee, COUL16.r1, COUL16.r2, COUL16.r3] as const;
const col = (k: number, t: string) => `\\textcolor{${COUL[k]}}{${t}}`;
/** Ligne d'un environnement aligned : le « & » doit rester hors du groupe de couleur. */
const lig = (k: number, g: string, d: string) => `${col(k, g)} &${col(k, `= ${d}`)}`;

type Prop = { kind: "vide" } | { kind: "erreur"; erreur: string } | { kind: "ok"; q: Cx[]; comp: ComparaisonQuotient };

function lireProp(p: P): Prop {
  if (p.pA.trim() === "" && p.pB.trim() === "" && p.pC.trim() === "") return { kind: "vide" };
  const ls = [p.pA, p.pB, p.pC].map((t) => (t.trim() === "" ? null : lireNombre(t)));
  if (ls.some((l) => l === null)) return { kind: "erreur", erreur: "Écris les trois coefficients A, B et C de ton quotient." };
  for (const l of ls) if (l && !l.ok) return { kind: "erreur", erreur: l.erreur };
  const q = ls.map((l) => (l && l.ok ? l.valeur : cx(0)));
  const r = comparerQuotient(polyDe(p), p.alpha, q);
  return r.ok ? { kind: "ok", q, comp: r.comparaison } : { kind: "erreur", erreur: r.erreur };
}

function Vue({ p, etape }: PropsVue<P>) {
  const libre = etape === null;
  const e = etape ?? 99;
  const id = identifierQuotient(polyDe(p), p.alpha);
  if (!id.ok) return <Alerte>{id.erreur}</Alerte>;
  const I: IdentificationQuotient = id.identification;
  const prop = libre ? lireProp(p) : ({ kind: "vide" } as Prop);
  const al = parC(p.alpha);
  const valeurs = [I.A, I.B, I.C];
  const [pa, pb, pc, pd] = polyDe(p);
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex min-w-0 flex-col gap-1 rounded-xl border border-fh-sable bg-white p-3">
        {e >= 1 && <Tex bloc expr={`P(z)=${col(0, "a")}z^3+${col(1, "b")}z^2+${col(2, "c")}z+${col(3, "d")}=${texPolynome(polyDe(p))}`} />}
        {e >= 2 && <Tex bloc expr={`P(z)=(z-\\alpha)(Az^2+Bz+C)\\qquad \\alpha=${texComplexe(p.alpha)}`} />}
        {e >= 3 && <Tex bloc expr={`(z-\\alpha)(Az^2+Bz+C)=${col(0, "Az^3")}+${col(1, "(B-\\alpha A)z^2")}+${col(2, "(C-\\alpha B)z")}${col(3, "-\\alpha C")}`} />}
        {e >= 4 && (
          <Tex
            bloc
            expr={`\\begin{aligned} ${lig(0, "A", `a = ${texComplexe(pa)}`)} \\\\ ${lig(1, "B-\\alpha A", `b = ${texComplexe(pb)}`)} \\\\ ${lig(2, "C-\\alpha B", `c = ${texComplexe(pc)}`)} \\\\ ${lig(3, "-\\alpha C", `d = ${texComplexe(pd)}`)} \\end{aligned}`}
          />
        )}
        {e >= 5 && <Tex bloc expr={col(0, `A=${texComplexe(I.A)}`)} />}
        {e >= 6 && <Tex bloc expr={col(1, `B=b+\\alpha A=${texComplexe(pb)}+${al}\\times ${parC(I.A)}=${texComplexe(I.B)}`)} />}
        {e >= 7 && <Tex bloc expr={col(2, `C=c+\\alpha B=${texComplexe(pc)}+${al}\\times ${parC(I.B)}=${texComplexe(I.C)}`)} />}
        {e >= 8 && <Tex bloc expr={col(3, `-\\alpha C=-${al}\\times ${parC(I.C)}=${texComplexe(oppose(cxMul(p.alpha, I.C)))}`)} />}
        {e >= 8 && <Tex bloc expr={`d+\\alpha C=${texComplexe(I.reste)}\\ ${I.alphaRacine ? "(=0)" : "(\\neq 0)"}`} />}
        {e >= 9 && <Tex bloc expr={`(z-\\alpha)(${texPolynome(valeurs)})=${texPolynome(I.redeveloppe)}`} />}
      </div>
      {(libre || e >= 8) && (
        <BlocVerdict ton={I.alphaRacine ? "ok" : "non"}>
          <span aria-hidden="true">{I.alphaRacine ? "✓ " : "✗ "}</span>
          {I.alphaRacine ? "La quatrième relation −αC = d est vérifiée : α est racine, la factorisation est possible." : "La quatrième relation −αC = d n'est pas vérifiée : α n'est pas racine de P, donc z − α ne divise pas P."}
        </BlocVerdict>
      )}
      {libre && prop.kind === "erreur" && <Alerte>{prop.erreur}</Alerte>}
      {libre && prop.kind === "ok" && (
        <div className="flex min-w-0 flex-col gap-2">
          <div className="min-w-0 overflow-x-auto rounded-xl border border-fh-sable bg-white p-2" role="table" aria-label="Comparaison des relations avec tes valeurs">
            <div role="row" className="grid min-w-[21rem] grid-cols-[7rem_1fr_1fr_5.5rem] gap-2 px-1 pb-1 text-[0.7rem] font-bold text-fh-ardoise/70">
              <span role="columnheader">Relation</span>
              <span role="columnheader">Avec tes valeurs</span>
              <span role="columnheader">Dans P</span>
              <span role="columnheader">Verdict</span>
            </div>
            {prop.comp.lignes.map((l, k) => (
              <div role="row" key={k} className={`grid min-w-[21rem] grid-cols-[7rem_1fr_1fr_5.5rem] items-center gap-2 border-t border-fh-sable px-1 py-1 text-sm ${l.egal ? "" : "bg-rose-50"}`}>
                <span role="cell"><Tex expr={col(k, l.relation)} /></span>
                <span role="cell"><Tex expr={texComplexe(l.gauche)} /></span>
                <span role="cell"><Tex expr={texComplexe(l.droite)} /></span>
                <span role="cell"><Verif ok={l.egal}>{l.egal ? "égal" : "différent"}</Verif></span>
              </div>
            ))}
          </div>
          <Tex bloc expr={`(z-\\alpha)\\left(${texPolynome(prop.q)}\\right)=${texPolynome(prop.comp.redeveloppe)}`} />
          <BlocVerdict ton={prop.comp.ok ? "ok" : prop.comp.type === "approche" ? "info" : "non"}>
            <Mixte t={messageComparaison(prop.comp.type)} className="inline" />
          </BlocVerdict>
        </div>
      )}
      {libre && prop.kind === "vide" && <p className="m-0 text-xs text-fh-ardoise/80">Écris ton quotient A, B, C ci-dessous : le tableau de comparaison apparaît ici.</p>}
      <p className="m-0 text-xs text-fh-ardoise/80" aria-label="Légende des couleurs">
        Couleurs : <span style={{ color: COUL[0] }}>■ z³</span> · <span style={{ color: COUL[1] }}>■ z²</span> · <span style={{ color: COUL[2] }}>■ z</span> · <span style={{ color: COUL[3] }}>■ constante</span> (chaque relation reprend la couleur du coefficient qu&apos;elle identifie).
      </p>
    </div>
  );
}

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  const id = identifierQuotient(polyDe(p), p.alpha);
  const idMoins = identifierQuotient(polyDe(p), oppose(p.alpha));
  const t = (z: Cx) => ecrireComplexe(z, 12);
  const remplir = (q: Cx[]) => setP({ ...p, pA: t(q[0]), pB: t(q[1]), pC: t(q[2]) });
  const aUn = p.a.re === 1 && p.a.im === 0;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="grid min-w-0 grid-cols-2 gap-3 sm:grid-cols-5">
        <ChampCx etiquette="a (z³)" valeur={p.a} onChange={(a) => setP({ ...p, a })} />
        <ChampCx etiquette="b (z²)" valeur={p.b} onChange={(b) => setP({ ...p, b })} />
        <ChampCx etiquette="c (z)" valeur={p.c} onChange={(c) => setP({ ...p, c })} />
        <ChampCx etiquette="d (constante)" valeur={p.d} onChange={(d) => setP({ ...p, d })} />
        <ChampCx etiquette="Racine α" valeur={p.alpha} onChange={(alpha) => setP({ ...p, alpha })} />
      </div>
      <div className="grid min-w-0 gap-3 sm:grid-cols-3">
        <ChampComplexe etiquette="Ton A" valeur={p.pA} onChange={(pA) => setP({ ...p, pA })} placeholder="ex. 2" />
        <ChampComplexe etiquette="Ton B" valeur={p.pB} onChange={(pB) => setP({ ...p, pB })} placeholder="ex. 1" />
        <ChampComplexe etiquette="Ton C" valeur={p.pC} onChange={(pC) => setP({ ...p, pC })} placeholder="ex. −1" />
      </div>
      <div role="group" aria-label="Aides et erreurs typiques" className="flex flex-wrap items-center gap-2">
        <Bouton onClick={() => id.ok && remplir([id.identification.A, id.identification.B, id.identification.C])} disabled={!id.ok}>Afficher la solution</Bouton>
        <Bouton onClick={() => idMoins.ok && remplir([idMoins.identification.A, idMoins.identification.B, idMoins.identification.C])} disabled={!idMoins.ok}>Erreur de signe sur α</Bouton>
        <Bouton onClick={() => { const B1 = add(p.b, p.alpha); remplir([cx(1), B1, add(p.c, mul(p.alpha, B1))]); }} disabled={!id.ok || aUn}>Oubli de a</Bouton>
        <Bouton onClick={() => setP({ ...p, pA: "", pB: "", pC: "" })}>Effacer</Bouton>
      </div>
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  const id = identifierQuotient(polyDe(p), p.alpha);
  if (!id.ok) return <Alerte>{id.erreur}</Alerte>;
  const I = id.identification;
  const items = [
    { e: "Polynôme", tex: `P(z)=${texPolynome(polyDe(p))}` },
    { e: "Quotient par identification", tex: `Q(z)=${texPolynome([I.A, I.B, I.C])}` },
    { e: "Relations (A, B, C)", tex: `A=${texComplexe(I.A)},\\ B=${texComplexe(I.B)},\\ C=${texComplexe(I.C)}` },
    { e: "Contrôle −αC = d", tex: `d+\\alpha C=${texComplexe(I.reste)}` },
  ];
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Resultats items={items} />
      {I.alphaRacine ? (
        <p className="m-0 text-sm text-fh-ardoise"><Verif ok>vérification complète</Verif> {" "}<Tex expr={`P(z)=(z-\\alpha)\\left(${texPolynome([I.A, I.B, I.C])}\\right)`} /></p>
      ) : (
        <Alerte>α n&apos;est pas racine de P : le contrôle −αC = d échoue, le quotient affiché n&apos;est donc pas un vrai quotient (le reste vaut {texComplexe(I.reste).replace(/\\,/g, " ")}).</Alerte>
      )}
    </div>
  );
}

function etapes(p: P): Etape[] {
  const id = identifierQuotient(polyDe(p), p.alpha);
  if (!id.ok) return [];
  const I = id.identification;
  const [a, b, c, d] = polyDe(p);
  const al = parC(p.alpha);
  return [
    { que: "On écrit $P$ avec ses quatre coefficients.", pourquoi: "On va identifier ces coefficients un par un, chacun avec sa couleur.", obtient: `$P(z)=${texPolynome(polyDe(p))}$.`, tex: [`P(z)=${texPolynome(polyDe(p))}`] },
    { que: "On écrit la forme cherchée $(z-\\alpha)(Az^2+Bz+C)$.", pourquoi: "Si $\\alpha$ est racine, $z-\\alpha$ divise $P$, et le quotient est du second degré.", obtient: `$\\alpha=${texComplexe(p.alpha)}$ ; il reste à trouver $A$, $B$, $C$.`, tex: [`P(z)=(z-\\alpha)(Az^2+Bz+C)`] },
    { que: "On développe le produit.", pourquoi: "Pour comparer avec $P$, il faut les coefficients de chaque puissance de $z$.", obtient: "$Az^3+(B-\\alpha A)z^2+(C-\\alpha B)z-\\alpha C$.", tex: [`(z-\\alpha)(Az^2+Bz+C)=${col(0, "Az^3")}+${col(1, "(B-\\alpha A)z^2")}+${col(2, "(C-\\alpha B)z")}${col(3, "-\\alpha C")}`] },
    { que: "On identifie les coefficients de même degré.", pourquoi: "Deux polynômes sont égaux si et seulement si leurs coefficients sont égaux.", obtient: "Quatre relations : $A=a$, $B-\\alpha A=b$, $C-\\alpha B=c$, $-\\alpha C=d$.", tex: [`\\begin{aligned} ${lig(0, "A", texComplexe(a))} \\\\ ${lig(1, "B-\\alpha A", texComplexe(b))} \\\\ ${lig(2, "C-\\alpha B", texComplexe(c))} \\\\ ${lig(3, "-\\alpha C", texComplexe(d))} \\end{aligned}`] },
    { que: "On lit $A$ dans la première relation.", pourquoi: "Elle donne $A=a$.", obtient: `$A=${texComplexe(I.A)}$.`, tex: [col(0, `A=${texComplexe(I.A)}`)] },
    { que: "On déduit $B$ de la deuxième relation.", pourquoi: "$B-\\alpha A=b$ donne $B=b+\\alpha A$ (le signe de $\\alpha$ change).", obtient: `$B=${texComplexe(b)}+${al}\\times${parC(I.A)}=${texComplexe(I.B)}$.`, tex: [col(1, `B=b+\\alpha A=${texComplexe(I.B)}`)] },
    { que: "On déduit $C$ de la troisième relation.", pourquoi: "$C-\\alpha B=c$ donne $C=c+\\alpha B$.", obtient: `$C=${texComplexe(c)}+${al}\\times${parC(I.B)}=${texComplexe(I.C)}$.`, tex: [col(2, `C=c+\\alpha B=${texComplexe(I.C)}`)] },
    { que: "On contrôle avec la quatrième relation $-\\alpha C=d$.", pourquoi: "Cette relation n'a servi à rien jusqu'ici : c'est elle qui exprime que $\\alpha$ est racine.", obtient: `${I.alphaRacine ? "✓" : "✗"} $d+\\alpha C=${texComplexe(I.reste)}$ : ${I.alphaRacine ? "la relation est vérifiée" : "la relation n'est pas vérifiée, $\\alpha$ n'est pas racine"}.`, tex: [col(3, `d+\\alpha C=${texComplexe(I.reste)}`)] },
    { que: "On redéveloppe $(z-\\alpha)(Az^2+Bz+C)$ pour vérifier.", pourquoi: "Un contrôle complet : on doit retrouver $P$ coefficient par coefficient.", obtient: `${I.alphaRacine ? "✓ On retrouve $P$." : "✗ On ne retrouve pas $P$."}`, tex: [`(z-\\alpha)(${texPolynome([I.A, I.B, I.C])})=${texPolynome(developperProduitLineaire(p.alpha, [I.A, I.B, I.C]))}`] },
  ];
}

// --- Défis ---------------------------------------------------------------------------------------------------------

const proche = (u: Cx, v: Cx): boolean => modC(sub(u, v)) <= 5e-3 * Math.max(1, modC(v));
function lireListe(s: string, n: number): Cx[] | null {
  const m = s.split(";").map((x) => x.trim()).filter((x) => x !== "");
  if (m.length !== n) return null;
  const out: Cx[] = [];
  for (const x of m) {
    const l = lireNombre(x);
    if (!l.ok) return null;
    out.push(l.valeur);
  }
  return out;
}
const sg = (rng: () => number, lo: number, hi: number): number => entierEntre(rng, lo, hi);

const D1: DefiGen = (g) => {
  const rng = generateur(g * 23 + 5);
  const al = choisir(rng, [-3, -2, -1, 1, 2, 3, 4]);
  const B = sg(rng, -3, 3);
  const C = sg(rng, -4, 4);
  const dev = developperProduitLineaire(cx(al), [cx(1), cx(B), cx(C)]);
  return {
    niveau: 1,
    enonce: `Complète le développement : $\\left(${texFacteur(cx(al))}\\right)\\left(${texPolynome([cx(1), cx(B), cx(C)])}\\right)=z^3+pz^2+qz+r$. Donne $p$, $q$ et $r$ (écris « p ; q ; r »).`,
    saisie: { type: "texte", placeholder: "p ; q ; r" },
    verifier: (s) => {
      const l = lireListe(s, 3);
      if (!l) return rate("Écris trois nombres séparés par « ; ».");
      if (proche(l[0], dev[1]) && proche(l[1], dev[2]) && proche(l[2], dev[3])) return bravo(`$p=B-\\alpha=${dev[1].re}$, $q=C-\\alpha B=${dev[2].re}$, $r=-\\alpha C=${dev[3].re}$.`);
      if (proche(l[0], cx(B + al))) return rate("✗ Signe : le coefficient de $z^2$ est $B-\\alpha$ (et non $B+\\alpha$), car le facteur est $z-\\alpha$.");
      return rate("✗ Développe : $z\\times z^2$, puis $z\\times Bz$ et $-\\alpha\\times z^2$ pour le terme en $z^2$, etc.");
    },
    indices: ["Distribue : $z\\times(z^2+Bz+C)$ puis $-\\alpha\\times(z^2+Bz+C)$.", "$p=B-\\alpha$, $q=C-\\alpha B$, $r=-\\alpha C$."],
    correction: `$p=B-\\alpha=${B}-${al < 0 ? `(${al})` : al}=${dev[1].re}$ ; $q=C-\\alpha B=${dev[2].re}$ ; $r=-\\alpha C=${dev[3].re}$. Donc $${texPolynome(dev)}$.`,
    solution: `${dev[1].re} ; ${dev[2].re} ; ${dev[3].re}`,
    fausse: `${B + al} ; ${dev[2].re} ; ${dev[3].re}`,
  };
};

const D2: DefiGen = (g) => {
  const rng = generateur(g * 47 + 11);
  const { al, A, B, p } = polyEntier(rng);
  const b = p[1].re;
  const faux = b - al * A;
  return {
    niveau: 2,
    enonce: `$${al}$ est racine de $P(z)=${texPolynome(p)}$ et $P(z)=(z-${al < 0 ? `(${al})` : al})(Az^2+Bz+C)$. Avec $A=a=${A}$, calcule $B$ grâce à la relation $B-\\alpha A=b$.`,
    saisie: { type: "texte", placeholder: "B" },
    verifier: (s) => {
      const l = lireNombre(s);
      if (!l.ok) return rate(l.erreur);
      if (proche(l.valeur, cx(B))) return bravo(`$B=b+\\alpha A=${b}+${al < 0 ? `(${al})` : al}\\times ${A < 0 ? `(${A})` : A}=${B}$.`);
      if (proche(l.valeur, cx(faux))) return rate("✗ Signe : de $B-\\alpha A=b$ on tire $B=b+\\alpha A$ (on ajoute $\\alpha A$ des deux côtés).");
      return rate("✗ Utilise $A=a$ puis $B=b+\\alpha A$.");
    },
    indices: ["La première relation donne $A=a$.", "$B-\\alpha A=b$ donc $B=b+\\alpha A$."],
    correction: `$A=a=${A}$. $B-\\alpha A=b$ donne $B=b+\\alpha A=${b}+${al < 0 ? `(${al})` : al}\\times ${A < 0 ? `(${A})` : A}=${B}$.`,
    solution: String(B),
    fausse: String(faux === B ? B + 1 : faux),
  };
};

/** Construit P = A'(z−α)(…) avec α entier : renvoie P, Q exact. */
function polyEntier(rng: () => number) {
  const al = choisir(rng, [-3, -2, -1, 1, 2, 3, 4]);
  const A = choisir(rng, [1, 2, 3, -1]);
  const B = sg(rng, -4, 4);
  const C = sg(rng, -5, 5);
  const q = [cx(A), cx(B), cx(C)];
  return { al, A, B, C, q, p: developperProduitLineaire(cx(al), q) };
}

const D3: DefiGen = (g) => {
  const rng = generateur(g * 71 + 13);
  const { al, A, B, C, q, p } = polyEntier(rng);
  return {
    niveau: 3,
    enonce: `$${al}$ est racine de $P(z)=${texPolynome(p)}$. Trouve $A$, $B$, $C$ tels que $P(z)=(z-${al < 0 ? `(${al})` : al})(Az^2+Bz+C)$ (écris « A ; B ; C »).`,
    saisie: { type: "texte", placeholder: "A ; B ; C" },
    verifier: (s) => {
      const l = lireListe(s, 3);
      if (!l) return rate("Écris trois nombres séparés par « ; ».");
      const r = comparerQuotient(p, cx(al), l);
      if (!r.ok) return rate(r.erreur);
      return r.comparaison.ok ? bravo(`$Q(z)=${texPolynome(q)}$ : en redéveloppant on retrouve $P$.`) : rate(messageComparaison(r.comparaison.type));
    },
    indices: ["$A=a$, puis $B=b+\\alpha A$, puis $C=c+\\alpha B$.", "Contrôle : $-\\alpha C$ doit être égal au terme constant $d$."],
    correction: `$A=${A}$ ; $B=b+\\alpha A=${p[1].re}+${al < 0 ? `(${al})` : al}\\times ${A}=${B}$ ; $C=c+\\alpha B=${p[2].re}+${al < 0 ? `(${al})` : al}\\times ${B < 0 ? `(${B})` : B}=${C}$. Contrôle : $-\\alpha C=${-al * C}=d$.`,
    solution: `${A} ; ${B} ; ${C}`,
    fausse: `${A + 1} ; ${B} ; ${C}`,
  };
};

const D4: DefiGen = (g) => {
  const rng = generateur(g * 89 + 3);
  const { al, B, q, p } = polyEntier(rng);
  const juste = rng() < 0.5;
  const faux = [q[0], cx(B + 1), q[2]];
  const prop = juste ? q : faux;
  const comp = comparerQuotient(p, cx(al), prop);
  const sol = juste ? "oui" : "non";
  const ligneFausse = comp.ok ? comp.comparaison.lignes.find((l) => !l.egal) : undefined;
  return {
    niveau: 4,
    enonce: `Est-il vrai que $${texPolynome(p)}=(z-${al < 0 ? `(${al})` : al})\\left(${texPolynome(prop)}\\right)$ ? Redéveloppe le produit pour répondre.`,
    saisie: { type: "choix", options: [{ id: "oui", libelle: "Oui" }, { id: "non", libelle: "Non" }] },
    verifier: (id) => {
      if (id !== "oui" && id !== "non") return rate("Choisis « Oui » ou « Non ».");
      if (id === sol) return bravo(juste ? "Le produit redéveloppé redonne $P$ : les quatre relations sont vérifiées." : `La relation $${ligneFausse?.relation ?? "B-\\alpha A=b"}$ n'est pas vérifiée : l'égalité est fausse.`);
      return rate(juste ? "✗ Redéveloppe : $(z-\\alpha)(Az^2+Bz+C)$ donne bien $P$, l'égalité est vraie." : `✗ Redéveloppe : la relation $${ligneFausse?.relation ?? "B-\\alpha A=b"}$ échoue, l'égalité est fausse.`);
    },
    indices: ["Redéveloppe $(z-\\alpha)(Az^2+Bz+C)$ en $Az^3+(B-\\alpha A)z^2+(C-\\alpha B)z-\\alpha C$.", "Compare les quatre coefficients à ceux de $P$ ; une seule différence suffit pour répondre « non »."],
    correction: `Le produit redéveloppé est $${texPolynome(comp.ok ? comp.comparaison.redeveloppe : p)}$. ${juste ? "C'est exactement $P$ : l'égalité est vraie." : `Il diffère de $P$ (relation $${ligneFausse?.relation ?? ""}$) : l'égalité est fausse.`}`,
    solution: sol,
    fausse: juste ? "non" : "oui",
  };
};

const D5: DefiGen = (g) => {
  const rng = generateur(g * 107 + 29);
  const al = cx(sg(rng, -2, 2), choisir(rng, [-2, -1, 1, 2]));
  const A = choisir(rng, [1, 2]);
  const B = cx(sg(rng, -3, 3), sg(rng, -2, 2));
  const C = cx(sg(rng, -3, 3), sg(rng, -2, 2));
  const q = [cx(A), B, C];
  const p = developperProduitLineaire(al, q);
  return {
    niveau: 5,
    enonce: `$\\alpha=${texComplexe(al)}$ est racine de $P(z)=${texPolynome(p)}$. Trouve $A$, $B$, $C$ tels que $P(z)=(z-\\alpha)(Az^2+Bz+C)$ (écris « A ; B ; C »).`,
    saisie: { type: "texte", placeholder: "A ; B ; C" },
    verifier: (s) => {
      const l = lireListe(s, 3);
      if (!l) return rate("Écris trois nombres complexes séparés par « ; ».");
      const r = comparerQuotient(p, al, l);
      if (!r.ok) return rate(r.erreur);
      return r.comparaison.ok ? bravo(`$Q(z)=${texPolynome(q)}$.`) : rate(messageComparaison(r.comparaison.type));
    },
    indices: ["$A=a$, puis $B=b+\\alpha A$, puis $C=c+\\alpha B$ : ce sont des produits de nombres complexes.", "Contrôle : $-\\alpha C=d$."],
    correction: `$A=${A}$. $B=b+\\alpha A=${texComplexe(p[1])}+${parC(al)}\\times ${A}=${texComplexe(B)}$. $C=c+\\alpha B=${texComplexe(p[2])}+${parC(al)}\\times${parC(B)}=${texComplexe(C)}$. Contrôle : $-\\alpha C=${texComplexe(oppose(cxMul(al, C)))}=d$.`,
    solution: `${A} ; ${ecr(B)} ; ${ecr(C)}`,
    fausse: `${A + 1} ; ${ecr(B)} ; ${ecr(C)}`,
  };
};
const cxMul = (u: Cx, v: Cx): Cx => cx(u.re * v.re - u.im * v.im, u.re * v.im + u.im * v.re);

// --- Spécification ----------------------------------------------------------------------------------------------------

const SPEC: ExperienceSpec<P> = {
  id: "identification-quotient",
  objectif:
    "Objectif O2 : factoriser $P(z)=az^3+bz^2+cz+d$ en $(z-\\alpha)(Az^2+Bz+C)$ en identifiant les coefficients, puis vérifier en redéveloppant.",
  defaut: DEF,
  exemples: [
    { libelle: "α = 3, a = 2", p: { ...DEF } },
    { libelle: "α = 1, a = 1", p: { a: cx(1), b: cx(-6), c: cx(11), d: cx(-6), alpha: cx(1), pA: "", pB: "", pC: "" } },
    { libelle: "α complexe 1 + i", p: { a: cx(1), b: cx(-4), c: cx(6), d: cx(-4), alpha: cx(1, 1), pA: "", pB: "", pC: "" } },
    { libelle: "α n'est pas racine", p: { ...DEF, alpha: cx(2) } },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  decouvrir: {
    notion:
      "Quand $\\alpha$ est racine de $P$, on peut écrire $P(z)=(z-\\alpha)(Az^2+Bz+C)$. On trouve $A$, $B$, $C$ par identification des coefficients : on développe le produit et on égale les coefficients de même degré.",
    situation:
      "On connaît $P(z)=az^3+bz^2+cz+d$ et une racine $\\alpha$. On cherche le quotient du second degré qu'il restera à résoudre, sans poser de division.",
    observer: [
      "Le développement donne quatre coefficients, chacun avec sa couleur : $A$, $B-\\alpha A$, $C-\\alpha B$ et $-\\alpha C$.",
      "Les trois premières relations donnent $A$, $B$, $C$ de proche en proche ; la quatrième ($-\\alpha C=d$) sert de contrôle.",
      "Si $\\alpha$ n'est pas racine, la quatrième relation est fausse : l'identification est impossible.",
    ],
    conclusion:
      "$A=a$, $B=b+\\alpha A$, $C=c+\\alpha B$, et contrôle $-\\alpha C=d$. On vérifie toujours en redéveloppant $(z-\\alpha)(Az^2+Bz+C)$.",
  },
  guidees: [
    {
      titre: "Retrouver le coefficient B",
      objectif: "Utiliser la deuxième relation $B-\\alpha A=b$ sans se tromper de signe.",
      consigne: "$P(z)=2z^3-5z^2-4z+3$ admet la racine $\\alpha=3$. On cherche $Q(z)=Az^2+Bz+C$.",
      preset: { ...DEF },
      manipulation: "Lis le système des quatre relations, puis écris ta proposition pour A, B, C et regarde le tableau de comparaison.",
      observation: "Quelle relation sert à trouver $A$ ? Laquelle à trouver $B$ ? Laquelle sert de contrôle ?",
      question: {
        enonce: "Avec $A=2$, $\\alpha=3$ et $b=-5$, que vaut $B$ ?",
        saisie: { type: "texte", placeholder: "B" },
        verifier: (s) => {
          const l = lireNombre(s);
          if (!l.ok) return rate(l.erreur);
          if (proche(l.valeur, cx(1))) return bravo("$B=b+\\alpha A=-5+3\\times 2=1$.");
          if (proche(l.valeur, cx(-11))) return rate("✗ Tu as calculé $b-\\alpha A$ : de $B-\\alpha A=b$ on tire $B=b+\\alpha A$.");
          return rate("✗ Utilise $B-\\alpha A=b$, donc $B=b+\\alpha A$.");
        },
        solution: "1",
        fausse: "-11",
      },
      explication: "$B-\\alpha A=b$ donne $B=b+\\alpha A=-5+6=1$. Ensuite $C=c+\\alpha B=-4+3=-1$ et $-\\alpha C=3=d$ : le contrôle est vérifié.",
      propriete: "B=b+\\alpha A,\\quad C=c+\\alpha B,\\quad -\\alpha C=d",
    },
    {
      titre: "La quatrième relation : α est-il racine ?",
      objectif: "Voir que $-\\alpha C=d$ échoue quand $\\alpha$ n'est pas racine.",
      consigne: "Garde le même polynôme mais prends $\\alpha=2$ (qui n'est pas racine).",
      preset: { ...DEF, alpha: cx(2) },
      manipulation: "Observe les valeurs de $A$, $B$, $C$ trouvées, puis le contrôle $-\\alpha C$ comparé à $d=3$.",
      observation: "La quatrième relation est-elle vérifiée ? Que dit le message ?",
      question: {
        enonce: "Pour $\\alpha=2$ on trouve $A=2$, $B=-1$, $C=-6$. Que vaut $-\\alpha C$ ? (Compare ensuite à $d=3$.)",
        saisie: { type: "texte", placeholder: "un nombre" },
        verifier: (s) => {
          const l = lireNombre(s);
          if (!l.ok) return rate(l.erreur);
          return proche(l.valeur, cx(12)) ? bravo("$-\\alpha C=-2\\times(-6)=12\\neq 3$ : la relation est fausse, $2$ n'est pas racine.") : rate("✗ $-\\alpha C=-2\\times(-6)$ : attention aux deux signes moins.");
        },
        solution: "12",
        fausse: "-12",
      },
      explication: "$-\\alpha C=12$ mais $d=3$ : la quatrième relation n'est pas vérifiée, donc $\\alpha=2$ n'est pas racine de $P$ et $z-2$ ne divise pas $P$.",
      propriete: "-\\alpha C=d\\iff P(\\alpha)=0",
    },
  ],
  defis: [D1, D2, D3, D4, D5],
};

export default function E12(props: PropsExperience16) {
  return <Cadre16 spec={SPEC} {...props} />;
}
export { SPEC };
