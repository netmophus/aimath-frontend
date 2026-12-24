"use client";

import type { DefiGen, Etape, ExperienceSpec, PropsVue } from "@/components/labo-moivre/lab12/types";
import { Tex, type PointPlan } from "@/components/labo-moivre/ui";
import { PlanEquations, Verdict as BlocVerdict } from "@/components/labo-equations/ui";
import { Alerte, Legende, Resultats } from "@/components/labo-moivre/lab12/commun";
import Mixte from "@/components/labo-moivre/lab12/Mixte";
import { cx, modC, mul, oppose, sub, type Cx } from "@/lib/complexes";
import { texComplexe } from "@/lib/complexesTex";
import { parC, texPolynome, texReelPrecis, texScientifique } from "@/lib/equationsComplexesAffichage";
import { choisir, entierEntre, generateur } from "@/lib/moivre12/outils";
import { calculerPdeAlpha, lireNombre, SEUIL_PROCHE, type CalculPdeAlpha, type StatutRacine } from "@/lib/resolution16/factorisation16";
import { bravo, rate } from "@/lib/resolution16/reponses16";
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
}
const DEF: P = { a: cx(1), b: cx(-6), c: cx(11), d: cx(-6), alpha: cx(1) };
const polyDe = (p: P): Cx[] => [p.a, p.b, p.c, p.d];

/** Valeur P(α) en TeX : 0 si nulle, sinon valeurs avec assez de décimales pour ne jamais écrire « 0 » à tort. */
function texValeur(z: Cx, statut: StatutRacine): string {
  if (statut === "nul-exact" || (statut === "nul-tolerance" && modC(z) === 0)) return "0";
  const re = z.re;
  const im = z.im;
  if (im === 0) return texReelPrecis(re);
  if (re === 0) return `${texReelPrecis(im)}\\,i`;
  return `${texReelPrecis(re)} ${im < 0 ? "-" : "+"} ${texReelPrecis(Math.abs(im))}\\,i`;
}

const MESSAGES: Record<StatutRacine, string> = {
  "nul-exact": "✓ $P(\\alpha)=0$ exactement (calcul en nombres entiers : c'est une certitude). $\\alpha$ est une racine : $z-\\alpha$ divise $P$ et le reste de la division est $0$.",
  "nul-tolerance": "✓ $P(\\alpha)=0$ à la tolérance près (calcul en nombres décimaux : $|P(\\alpha)|\\le 10^{-9}\\times$ échelle). $\\alpha$ est racine ; le reste de la division est nul.",
  proche: "✗ $P(\\alpha)$ est petit mais non nul : $\\alpha$ n'est PAS une racine. $z-\\alpha$ ne divise pas $P$.",
  "non-nul": "✗ $P(\\alpha)\\neq 0$ : $\\alpha$ n'est pas une racine. Le reste de la division de $P$ par $z-\\alpha$ est $P(\\alpha)\\neq 0$.",
};

function Vue({ p, setP, etape }: PropsVue<P>) {
  const libre = etape === null;
  const e = etape ?? 99;
  const r = calculerPdeAlpha(polyDe(p), p.alpha);
  if (!r.ok) return <Alerte>{r.erreur}</Alerte>;
  const k = r.calcul;
  // α est ajouté en dernier : sa poignée reste au-dessus de α² et α³ quand ils coïncident (par exemple α = 1).
  const points: PointPlan[] = [];
  if (e >= 2) points.push({ id: "a2", z: k.alpha2, couleur: COUL16.r2, etiquette: "α²", deplacable: false });
  if (e >= 3) points.push({ id: "a3", z: k.alpha3, couleur: COUL16.r3, etiquette: "α³", deplacable: false });
  points.push({ id: "alpha", z: p.alpha, couleur: COUL16.r1, etiquette: "α", deplacable: libre });
  const terme = (c: Cx, puiss: string, v: Cx) => `${parC(c)}\\times ${puiss}=${texComplexe(v)}`;
  const [t3, t2, t1] = k.termes;
  const lignes: Array<{ e: number; tex: string }> = [
    { e: 2, tex: `\\alpha^2=${parC(p.alpha)}^2=${texComplexe(k.alpha2)}` },
    { e: 3, tex: `\\alpha^3=\\alpha^2\\times\\alpha=${texComplexe(k.alpha3)}` },
    { e: 4, tex: `a\\alpha^3=${terme(p.a, "\\alpha^3", t3)}` },
    { e: 4, tex: `b\\alpha^2=${terme(p.b, "\\alpha^2", t2)}` },
    { e: 4, tex: `c\\alpha=${terme(p.c, "\\alpha", t1)}` },
    { e: 5, tex: `d=${texComplexe(p.d)}` },
    { e: 6, tex: `P(\\alpha)=${[t3, t2, t1, p.d].map((t) => parC(t)).join("+")}=${texValeur(k.somme, k.statut)}` },
  ];
  const q = k.quotient;
  const horner = `\\begin{array}{c|cccc} & a & b & c & d \\\\ \\alpha & & ${[0, 1, 2].map((i) => texComplexe(mul(p.alpha, q[i]))).join(" & ")} \\\\ \\hline & ${q.map((w) => texComplexe(w)).join(" & ")} & ${texValeur(k.reste, k.statut)} \\end{array}`;
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <PlanEquations
        titre="Plan complexe : α et ses puissances"
        etiquette="Plan complexe orthonormé : α, α² et α³"
        racines={[]}
        points={points}
        cadre={6}
        aimant={0.5}
        onDeplacer={libre ? (_, z) => setP({ ...p, alpha: z }) : undefined}
        dessous={(o) => (
          <g>
            <line x1={o.X(0)} y1={o.Y(0)} x2={o.X(p.alpha.re)} y2={o.Y(p.alpha.im)} stroke={COUL16.r1} strokeWidth={2} />
            {e >= 2 && <line x1={o.X(0)} y1={o.Y(0)} x2={o.X(k.alpha2.re)} y2={o.Y(k.alpha2.im)} stroke={COUL16.r2} strokeWidth={1.6} strokeDasharray="5 3" />}
            {e >= 3 && <line x1={o.X(0)} y1={o.Y(0)} x2={o.X(k.alpha3.re)} y2={o.Y(k.alpha3.im)} stroke={COUL16.r3} strokeWidth={1.6} strokeDasharray="5 3" />}
          </g>
        )}
        legende={<Legende items={[{ couleur: COUL16.r1, texte: "α (orange, déplaçable)" }, { couleur: COUL16.r2, texte: "α² (violet)" }, { couleur: COUL16.r3, texte: "α³ (turquoise)" }]} />}
      />
      <div className="flex min-w-0 flex-col gap-1 rounded-xl border border-fh-sable bg-white p-3" aria-label="Calcul progressif de P(α)">
        {lignes.filter((l) => libre || e >= l.e).map((l, i) => <Tex key={i} bloc expr={l.tex} />)}
      </div>
      {(libre || e >= 7) && (
        <BlocVerdict ton={k.divisible ? "ok" : "non"}>
          <MixteInline t={MESSAGES[k.statut]} />
        </BlocVerdict>
      )}
      {(libre || e >= 8) && (
        <div className="min-w-0 rounded-xl border border-fh-sable bg-white p-3">
          <p className="m-0 text-xs font-bold text-fh-ardoise/70">Division de P par z − α (schéma de Horner) : le reste est P(α)</p>
          <Tex bloc expr={horner} />
          <p className="m-0 text-sm text-fh-ardoise">
            <Verif ok={k.divisible}>{k.divisible ? "reste nul : z − α divise P" : "reste non nul : z − α ne divise pas P"}</Verif>
          </p>
        </div>
      )}
    </div>
  );
}

function MixteInline({ t }: { t: string }) {
  return <Mixte t={t} className="inline" />;
}

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <Mixte t="Écris ton polynôme $P(z)=az^3+bz^2+cz+d$ puis le nombre $\alpha$ à tester, ou déplace $\alpha$ dans le plan." className="text-xs text-fh-ardoise/80" />
      <div className="grid min-w-0 grid-cols-2 gap-3 sm:grid-cols-4">
        <ChampCx etiquette="a (z³)" valeur={p.a} onChange={(a) => setP({ ...p, a })} />
        <ChampCx etiquette="b (z²)" valeur={p.b} onChange={(b) => setP({ ...p, b })} />
        <ChampCx etiquette="c (z)" valeur={p.c} onChange={(c) => setP({ ...p, c })} />
        <ChampCx etiquette="d (constante)" valeur={p.d} onChange={(d) => setP({ ...p, d })} />
      </div>
      <div className="max-w-xs">
        <ChampCx etiquette="Ton nombre α (orange)" valeur={p.alpha} onChange={(alpha) => setP({ ...p, alpha })} />
      </div>
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  const r = calculerPdeAlpha(polyDe(p), p.alpha);
  if (!r.ok) return <Alerte>{r.erreur}</Alerte>;
  const k: CalculPdeAlpha = r.calcul;
  const items = [
    { e: "Polynôme", tex: `P(z)=${texPolynome(polyDe(p))}` },
    { e: "Valeur P(α)", tex: `P(${texComplexe(p.alpha)})=${texValeur(k.somme, k.statut)}` },
    { e: "Module et tolérance", tex: `|P(\\alpha)|=${k.module === 0 ? "0" : texScientifique(k.module)},\\quad \\text{seuil}=${texScientifique(k.seuil)}` },
    { e: "Reste de la division par z − α", tex: `r=P(\\alpha)=${texValeur(k.reste, k.statut)}` },
  ];
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Resultats items={items} />
      <Mixte
        t={`Règle : $P(\\alpha)$ est jugé nul si le calcul est fait en entiers exacts et donne exactement $0$, ou si $|P(\\alpha)|\\le 10^{-9}\\times\\sum|a_k||\\alpha|^k$. « Proche de 0 » signifie : moins de ${Math.round(SEUIL_PROCHE * 100)} % de cette échelle sans être nul. Ce n'est jamais une racine.`}
        className="text-xs text-fh-ardoise/80"
      />
      <BlocVerdict ton={k.divisible ? "ok" : "non"}>
        <MixteInline t={MESSAGES[k.statut]} />
      </BlocVerdict>
    </div>
  );
}

function etapes(p: P): Etape[] {
  const r = calculerPdeAlpha(polyDe(p), p.alpha);
  if (!r.ok) return [];
  const k = r.calcul;
  const [t3, t2, t1] = k.termes;
  return [
    { que: "On place le nombre $\\alpha$ dans le plan.", pourquoi: "C'est le candidat : on teste s'il annule $P$.", obtient: `$\\alpha=${texComplexe(p.alpha)}$.`, tex: [`P(z)=${texPolynome(polyDe(p))},\\quad \\alpha=${texComplexe(p.alpha)}`] },
    { que: "On calcule $\\alpha^2$.", pourquoi: "Le terme $b\\alpha^2$ en a besoin.", obtient: `$\\alpha^2=${texComplexe(k.alpha2)}$.`, tex: [`\\alpha^2=${parC(p.alpha)}^2=${texComplexe(k.alpha2)}`] },
    { que: "On calcule $\\alpha^3=\\alpha^2\\times\\alpha$.", pourquoi: "Le terme $a\\alpha^3$ en a besoin.", obtient: `$\\alpha^3=${texComplexe(k.alpha3)}$.`, tex: [`\\alpha^3=${texComplexe(k.alpha3)}`] },
    { que: "On calcule les trois premiers termes $a\\alpha^3$, $b\\alpha^2$ et $c\\alpha$.", pourquoi: "On remplace $z$ par $\\alpha$ dans chaque terme de $P$.", obtient: `$a\\alpha^3=${texComplexe(t3)}$, $b\\alpha^2=${texComplexe(t2)}$, $c\\alpha=${texComplexe(t1)}$.`, tex: [`a\\alpha^3=${texComplexe(t3)},\\ b\\alpha^2=${texComplexe(t2)},\\ c\\alpha=${texComplexe(t1)}`] },
    { que: "On ajoute le terme constant $d$.", pourquoi: "$P(\\alpha)=a\\alpha^3+b\\alpha^2+c\\alpha+d$ : il manque $d$.", obtient: `$d=${texComplexe(p.d)}$.`, tex: [`d=${texComplexe(p.d)}`] },
    { que: "On additionne les quatre termes.", pourquoi: "La somme est la valeur $P(\\alpha)$.", obtient: `$P(\\alpha)=${texValeur(k.somme, k.statut)}$.`, tex: [`P(\\alpha)=${texValeur(k.somme, k.statut)}`] },
    { que: "On conclut avec la tolérance explicite.", pourquoi: "On ne présente jamais une valeur approchée non nulle comme une racine exacte.", obtient: MESSAGES[k.statut], tex: [] },
    { que: "On relie au reste de la division par $z-\\alpha$.", pourquoi: "Le reste de la division de $P$ par $z-\\alpha$ est $P(\\alpha)$ : $P(\\alpha)=0$ si et seulement si $P$ est divisible par $z-\\alpha$.", obtient: `Reste $=${texValeur(k.reste, k.statut)}$ : ${k.divisible ? "✓ divisible" : "✗ non divisible"}.`, tex: [`P(z)=(z-\\alpha)Q(z)+P(\\alpha)`] },
  ];
}

// --- Défis ---------------------------------------------------------------------------------------------------------

const GAUSS: Array<[number, number]> = [[1, 1], [1, -1], [-1, 1], [0, 2], [2, 1], [0, 1], [-1, -1], [2, -1], [0, -2], [1, 2]];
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

const D1: DefiGen = (g) => {
  const rng = generateur(g * 29 + 3);
  const [x, y] = choisir(rng, GAUSS);
  const al = cx(x, y);
  const k = calculerPdeAlpha([cx(1), cx(0), cx(0), cx(0)], al);
  if (!k.ok) throw new Error("défi 1");
  const { alpha2, alpha3 } = k.calcul;
  return {
    niveau: 1,
    enonce: `Pour $\\alpha=${texComplexe(al)}$, complète le calcul : $\\alpha^2=\\,?$ puis $\\alpha^3=\\alpha^2\\times\\alpha=\\,?$ (écris « α² ; α³ »).`,
    saisie: { type: "texte", placeholder: "α² ; α³" },
    verifier: (s) => {
      const l = lireListe(s, 2);
      if (!l) return rate("Écris deux nombres séparés par « ; ».");
      if (proche(l[0], alpha2) && proche(l[1], alpha3)) return bravo(`$\\alpha^2=${texComplexe(alpha2)}$ et $\\alpha^3=${texComplexe(alpha3)}$.`);
      if (proche(l[0], cx(2 * x, 2 * y))) return rate("✗ $\\alpha^2$ n'est pas $2\\alpha$ : c'est $\\alpha\\times\\alpha$. Utilise $(x+iy)^2=x^2-y^2+2ixy$.");
      if (proche(l[0], alpha2)) return rate("✓ pour $\\alpha^2$, mais $\\alpha^3$ est faux : calcule $\\alpha^2\\times\\alpha$.");
      return rate("✗ Utilise $(x+iy)^2=x^2-y^2+2ixy$ avec $i^2=-1$.");
    },
    indices: ["$\\alpha^2=\\alpha\\times\\alpha$ : développe avec $i^2=-1$.", "Pour $\\alpha^3$, multiplie le résultat par $\\alpha$."],
    correction: `$\\alpha^2=${parC(al)}^2=${texComplexe(alpha2)}$ ; $\\alpha^3=\\alpha^2\\times\\alpha=${parC(alpha2)}\\times${parC(al)}=${texComplexe(alpha3)}$.`,
    solution: `${ecr(alpha2)} ; ${ecr(alpha3)}`,
    fausse: `${ecr(cx(2 * x, 2 * y))} ; ${ecr(alpha3)}`,
  };
};

const D2: DefiGen = (g) => {
  const rng = generateur(g * 37 + 8);
  const pool = [-4, -3, -2, -1, 1, 2, 3, 4];
  const r = [choisir(rng, pool), choisir(rng, pool), choisir(rng, pool)];
  const [r1, r2, r3] = r;
  const b = -(r1 + r2 + r3);
  const c = r1 * r2 + r1 * r3 + r2 * r3;
  const d = -r1 * r2 * r3;
  const poly = [cx(1), cx(b), cx(c), cx(d)];
  const bonne = r1;
  const autres = [-5, -3, 3, 5, 6, -6, 0, 7].filter((v) => !r.includes(v));
  const faux: number[] = [];
  while (faux.length < 3) {
    const v = choisir(rng, autres);
    if (!faux.includes(v)) faux.push(v);
  }
  const liste = [bonne, ...faux].sort(() => rng() - 0.5);
  const options = liste.map((v, i) => ({ id: `o${i}`, v }));
  const bon = options.find((o) => o.v === bonne)!;
  const mauvais = options.find((o) => o.v !== bonne)!;
  const val = (v: number) => {
    const k = calculerPdeAlpha(poly, cx(v));
    return k.ok ? k.calcul.somme.re : 0;
  };
  return {
    niveau: 2,
    enonce: `Parmi ces nombres, lequel est une racine de $P(z)=${texPolynome(poly)}$ ?`,
    saisie: { type: "choix", options: options.map((o) => ({ id: o.id, libelle: `$\\alpha=${o.v}$` })) },
    verifier: (id) => {
      const o = options.find((x) => x.id === id);
      if (!o) return rate("Choisis un des nombres proposés.");
      return o.id === bon.id ? bravo(`$P(${bonne})=0$ : $z-${bonne < 0 ? `(${bonne})` : bonne}$ divise $P$.`) : rate(`✗ $P(${o.v})=${val(o.v)}\\neq 0$ : ce nombre n'est pas une racine.`);
    },
    indices: ["Calcule $P(\\alpha)$ pour chaque proposition : une racine donne $0$.", "Commence par les petits nombres, et par un diviseur du terme constant."],
    correction: `$P(${bonne})=0$, alors que ${options.filter((o) => o.v !== bonne).map((o) => `$P(${o.v})=${val(o.v)}$`).join(", ")}. La seule racine parmi les propositions est $${bonne}$.`,
    solution: bon.id,
    fausse: mauvais.id,
  };
};

const D3: DefiGen = (g) => {
  const rng = generateur(g * 43 + 1);
  const [x, y] = choisir(rng, GAUSS);
  const al = cx(x, y);
  const a = choisir(rng, [1, 2, -1]);
  const poly = [cx(a), cx(entierEntre(rng, -3, 3)), cx(entierEntre(rng, -3, 3)), cx(entierEntre(rng, -4, 4))];
  const k = calculerPdeAlpha(poly, al);
  if (!k.ok) throw new Error("défi 3");
  const v = k.calcul.somme;
  return {
    niveau: 3,
    enonce: `Calcule $P(\\alpha)$ pour $P(z)=${texPolynome(poly)}$ et $\\alpha=${texComplexe(al)}$. Écris le résultat sous la forme $x+iy$.`,
    saisie: { type: "texte", placeholder: "ex. 3 − 2i" },
    verifier: (s) => {
      const l = lireNombre(s);
      if (!l.ok) return rate(l.erreur);
      if (proche(l.valeur, v)) return bravo(`$P(\\alpha)=${texComplexe(v)}$${modC(v) === 0 ? " : $\\alpha$ est une racine." : " : $\\alpha$ n'est pas une racine."}`);
      return rate("✗ Recalcule $\\alpha^2$ et $\\alpha^3$, puis chaque terme $a\\alpha^3$, $b\\alpha^2$, $c\\alpha$ et additionne avec $d$.");
    },
    indices: ["Calcule d'abord $\\alpha^2$, puis $\\alpha^3=\\alpha^2\\times\\alpha$.", "Calcule chaque terme, puis additionne les quatre termes."],
    correction: `$\\alpha^2=${texComplexe(k.calcul.alpha2)}$, $\\alpha^3=${texComplexe(k.calcul.alpha3)}$. Termes : $${k.calcul.termes.map((t) => texComplexe(t)).join(" ;\\ ")}$. Somme : $P(\\alpha)=${texComplexe(v)}$.`,
    solution: ecr(v),
    fausse: ecr(cx(v.re + 1, v.im)),
  };
};

const D4: DefiGen = (g) => {
  const rng = generateur(g * 61 + 5);
  const [k, approx] = choisir(rng, [[2, 1.41], [3, 1.73], [5, 2.24], [6, 2.45]] as Array<[number, number]>);
  const poly = [cx(1), cx(0), cx(-k), cx(0)];
  const calc = calculerPdeAlpha(poly, cx(approx));
  if (!calc.ok) throw new Error("défi 4");
  const val = calc.calcul.somme.re;
  const aff4 = String(Number(val.toPrecision(2))).replace(".", ",").replace("-", "\\!-");
  return {
    niveau: 4,
    enonce: `Pour $P(z)=z^3-${k}z$, Fatou propose $\\alpha=${String(approx).replace(".", "{,}")}$ comme valeur de $\\sqrt{${k}}$. Que dire de $\\alpha$ ?`,
    saisie: {
      type: "choix",
      options: [
        { id: "racine", libelle: "C'est une racine de $P$" },
        { id: "proche", libelle: "$P(\\alpha)$ est proche de $0$ mais non nul : ce n'est pas une racine" },
        { id: "loin", libelle: "$P(\\alpha)$ est très loin de $0$" },
      ],
    },
    verifier: (id) => {
      if (id === "proche") return bravo(`$P(\\alpha)\\approx ${aff4}$ : petit, mais non nul. $\\alpha$ est seulement une valeur approchée de la racine $\\sqrt{${k}}$.`);
      if (id === "racine") return rate(`✗ $P(\\alpha)\\approx ${aff4}\\neq 0$ : une approximation n'est pas une racine exacte.`);
      return rate(`✗ $P(\\alpha)\\approx ${aff4}$ est petit devant l'échelle du calcul : la valeur est proche de $0$ (mais non nulle).`);
    },
    indices: ["Calcule $P(\\alpha)=\\alpha(\\alpha^2-" + k + ")$.", "Compare $\\alpha^2$ à $" + k + "$ : l'écart est-il nul ? est-il petit ?"],
    correction: `$\\alpha^2=${String(Number((approx * approx).toFixed(4))).replace(".", "{,}")}$, donc $P(\\alpha)=\\alpha(\\alpha^2-${k})\\approx ${aff4}$. Ce nombre n'est pas $0$ : $\\alpha$ n'est pas une racine, mais $P(\\alpha)$ est proche de $0$ car $\\alpha$ approche $\\sqrt{${k}}$.`,
    solution: "proche",
    fausse: "racine",
  };
};

const D5: DefiGen = (g) => {
  const rng = generateur(g * 79 + 17);
  const [x, y] = choisir(rng, GAUSS);
  const al = cx(x, y);
  const a = choisir(rng, [1, 2]);
  const b = cx(entierEntre(rng, -3, 3), entierEntre(rng, -2, 2));
  const c = cx(entierEntre(rng, -3, 3), entierEntre(rng, -2, 2));
  const sans = calculerPdeAlpha([cx(a), b, c, cx(0)], al);
  if (!sans.ok) throw new Error("défi 5");
  const d = oppose(sans.calcul.somme);
  const poly = [cx(a), b, c, d];
  return {
    niveau: 5,
    enonce: `On veut que $\\alpha=${texComplexe(al)}$ soit racine de $P(z)=${texPolynome([cx(a), b, c, cx(0)])} + d$ (le terme constant $d$ est à trouver). Donne $d$.`,
    saisie: { type: "texte", placeholder: "ex. −2 + 3i" },
    verifier: (s) => {
      const l = lireNombre(s);
      if (!l.ok) return rate(l.erreur);
      if (proche(l.valeur, d)) return bravo(`$d=-(a\\alpha^3+b\\alpha^2+c\\alpha)=${texComplexe(d)}$ : alors $P(\\alpha)=0$.`);
      if (proche(l.valeur, oppose(d))) return rate("✗ Signe : $P(\\alpha)=a\\alpha^3+b\\alpha^2+c\\alpha+d=0$ donne $d=-(a\\alpha^3+b\\alpha^2+c\\alpha)$.");
      return rate("✗ Calcule $S=a\\alpha^3+b\\alpha^2+c\\alpha$, puis $d=-S$ pour que $S+d=0$.");
    },
    indices: ["$P(\\alpha)=0$ s'écrit $a\\alpha^3+b\\alpha^2+c\\alpha+d=0$.", "Calcule $S=a\\alpha^3+b\\alpha^2+c\\alpha$ ; alors $d=-S$."],
    correction: `$a\\alpha^3+b\\alpha^2+c\\alpha=${texComplexe(sans.calcul.somme)}$, donc $d=${texComplexe(d)}$. Vérification : $P(\\alpha)=${texComplexe(sans.calcul.somme)}+${parC(d)}=0$ pour $P(z)=${texPolynome(poly)}$.`,
    solution: ecr(d),
    fausse: ecr(cx(d.re + 1, d.im)),
  };
};

// --- Spécification ----------------------------------------------------------------------------------------------------

const SPEC: ExperienceSpec<P> = {
  id: "racine-connue",
  objectif:
    "Objectif O2 : savoir si un nombre $\\alpha$ est racine de $P(z)=az^3+bz^2+cz+d$ en calculant $P(\\alpha)$ pas à pas, et relier $P(\\alpha)=0$ à la divisibilité de $P$ par $z-\\alpha$.",
  defaut: DEF,
  exemples: [
    { libelle: "α est une racine", p: { ...DEF, alpha: cx(1) } },
    { libelle: "α n'est pas une racine", p: { ...DEF, alpha: cx(4) } },
    { libelle: "Racine complexe 1 + i", p: { a: cx(1), b: cx(-4), c: cx(6), d: cx(-4), alpha: cx(1, 1) } },
    { libelle: "Coefficients complexes, α = i", p: { a: cx(1), b: cx(2, -1), c: cx(5, -2), d: cx(0, -5), alpha: cx(0, 1) } },
    { libelle: "Valeur approchée 1,414", p: { a: cx(1), b: cx(0), c: cx(-2), d: cx(0), alpha: cx(1.414) } },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  decouvrir: {
    notion:
      "Pour résoudre une équation du troisième degré, on a besoin d'une première solution $\\alpha$. Un nombre $\\alpha$ est une racine de $P$ si $P(\\alpha)=0$. Et alors $P$ est divisible par $z-\\alpha$ : le reste de la division de $P$ par $z-\\alpha$ vaut $P(\\alpha)$.",
    situation:
      "On te donne $P(z)=az^3+bz^2+cz+d$ avec $a\\neq 0$ et un nombre $\\alpha$. Pour savoir si $\\alpha$ est une racine, on remplace $z$ par $\\alpha$ et on calcule soigneusement chaque terme.",
    observer: [
      "On calcule d'abord $\\alpha^2$, puis $\\alpha^3=\\alpha^2\\times\\alpha$ : les points $\\alpha$, $\\alpha^2$ et $\\alpha^3$ se lisent dans le plan.",
      "Quand $P(\\alpha)=0$, le reste de la division par $z-\\alpha$ est nul : $z-\\alpha$ divise $P$.",
      "Avec une valeur approchée (comme $1{,}414$ pour $\\sqrt2$), $P(\\alpha)$ est petit mais non nul : ce n'est pas une racine.",
    ],
    conclusion:
      "$\\alpha$ est racine de $P$ $\\iff$ $P(\\alpha)=0$ $\\iff$ $P(z)=(z-\\alpha)Q(z)$. Une égalité à $0$ se juge sur un calcul exact ; une valeur proche de $0$ ne prouve jamais qu'un nombre est racine.",
  },
  guidees: [
    {
      titre: "Calculer P(α) et lire le reste",
      objectif: "Calculer $P(\\alpha)$ terme à terme et comprendre qu'il est égal au reste de la division par $z-\\alpha$.",
      consigne: "Prends $P(z)=z^3-6z^2+11z-6$ et $\\alpha=4$ (réglage de départ).",
      preset: { ...DEF, alpha: cx(4) },
      manipulation: "Lis les valeurs de $\\alpha^2$, $\\alpha^3$, de chaque terme, de la somme, puis le reste dans la table de Horner.",
      observation: "Compare la valeur de $P(\\alpha)$ avec le dernier nombre de la table de Horner.",
      question: {
        enonce: "Que vaut $P(4)$ pour $P(z)=z^3-6z^2+11z-6$ ?",
        saisie: { type: "texte", placeholder: "un nombre" },
        verifier: (s) => {
          const l = lireNombre(s);
          if (!l.ok) return rate(l.erreur);
          return proche(l.valeur, cx(6)) ? bravo("$64-96+44-6=6$ : ce n'est pas $0$, donc $4$ n'est pas racine, et le reste vaut $6$.") : rate("✗ Calcule $4^3=64$, $6\\times 4^2=96$, $11\\times 4=44$, puis additionne avec $-6$.");
        },
        solution: "6",
        fausse: "0",
      },
      explication: "$P(4)=64-96+44-6=6\\neq 0$. Le reste de la division de $P$ par $z-4$ est $6$ : $z-4$ ne divise pas $P$.",
      propriete: "P(z)=(z-\\alpha)Q(z)+P(\\alpha)",
    },
    {
      titre: "Une valeur proche de 0 n'est pas une racine",
      objectif: "Distinguer une valeur exacte d'une valeur approchée.",
      consigne: "Prends $P(z)=z^3-2z$ et $\\alpha=1{,}414$ (approximation de $\\sqrt2$).",
      preset: { a: cx(1), b: cx(0), c: cx(-2), d: cx(0), alpha: cx(1.414) },
      manipulation: "Observe $P(\\alpha)$, son module, et le message de conclusion. Essaie ensuite $\\alpha=0$.",
      observation: "$P(\\alpha)$ est-elle égale à $0$ ? Que dit le message ?",
      question: {
        enonce: "$\\alpha=1{,}414$ est-il une racine de $z^3-2z$ ?",
        saisie: { type: "choix", options: [{ id: "oui", libelle: "Oui" }, { id: "non", libelle: "Non" }] },
        verifier: (id) => (id === "non" ? bravo("$P(1{,}414)$ est proche de $0$ mais pas nul : ce n'est qu'une valeur approchée de $\\sqrt2$.") : rate("✗ $P(1{,}414)\\neq 0$ : une petite valeur n'est pas $0$.")),
        solution: "non",
        fausse: "oui",
      },
      explication: "Les racines de $z^3-2z=z(z^2-2)$ sont $0$, $\\sqrt2$ et $-\\sqrt2$. Le nombre $1{,}414$ n'est pas égal à $\\sqrt2$ : $P(1{,}414)\\approx-0{,}0009\\neq0$.",
      propriete: "P(\\alpha)=0\\iff \\alpha\\ \\text{est racine}",
    },
  ],
  defis: [D1, D2, D3, D4, D5],
};

export default function E11(props: PropsExperience16) {
  return <Cadre16 spec={SPEC} {...props} />;
}
export { SPEC };
