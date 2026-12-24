"use client";

import { Fleche, Curseur, PlanSvg } from "@/components/labo-moivre/ui";
import { Alerte, Legende, Resultats } from "@/components/labo-moivre/lab12/commun";
import type { DefiGen, Etape, ExperienceSpec, PropsVue } from "@/components/labo-moivre/lab12/types";
import { cx, oppose, type Cx } from "@/lib/complexes";
import { lireComplexe, texNombre, texReel } from "@/lib/complexesTex";
import { exactVrai } from "@/lib/equationsComplexesAffichage";
import { chaineComplexe, choisir, entierEntre, generateur } from "@/lib/moivre12/outils";
import { verifChoix, verifReel } from "@/lib/moivre12/reponses";
import { diagnostiquerAutreRacine, procheC, racinesDeZ, tc } from "@/lib/resolution16/racinesCarrees16";
import { lireListeComplexes, rate, verifEnsemble } from "@/lib/resolution16/reponses16";
import { COUL16 } from "@/lib/resolution16/registre";
import Cadre16 from "../Cadre16";
import type { PropsExperience16 } from "../Labo16";

interface P {
  A: number;
  B: number;
  /** Cercle de centre O et de rayon √|Z|. */
  cercle: boolean;
  /** Segment z₁ z₂ passant par O (symétrie centrale). */
  lien: boolean;
}

const DEF: P = { A: 3, B: 4, cercle: true, lien: true };
const BORNE = 6.5;
const MAXZ = 6;

const mk = (A: number, B: number): P => ({ A, B, cercle: true, lien: true });
const eq = (x: number) => (exactVrai(x) ? "=" : "\\approx");
const val = (x: number) => (exactVrai(x) ? texReel(x) : texNombre(x));

const TEXTE_CAS: Record<string, string> = {
  nul: "Z = 0 : une seule racine carrée, 0 (z₁ = z₂ = 0).",
  "reel-positif": "Z réel positif : deux racines réelles opposées, √Z et −√Z.",
  "reel-negatif": "Z réel négatif : deux imaginaires purs opposés, i√(−Z) et −i√(−Z).",
  "imaginaire-pur": "Z imaginaire pur : les racines ont des parties réelle et imaginaire égales en valeur absolue.",
  quelconque: "Z quelconque : deux racines opposées, symétriques par rapport à l'origine.",
};

function Vue({ p, setP, etape }: PropsVue<P>) {
  const r = racinesDeZ(p.A, p.B);
  if (!r.ok) return <Alerte>{r.erreur}</Alerte>;
  const libre = etape === null;
  const e = etape ?? 99;
  const montrerZ = libre || e >= 1;
  const montrerZ1 = libre || e >= 2;
  const montrerZ2 = (libre || e >= 3) && !r.unique;
  const montrerLien = (libre ? p.lien : e >= 4) && !r.unique;
  const montrerCercle = (libre ? p.cercle : e >= 5) && !r.unique;
  const fusion = procheC(r.Z, r.z1);
  const points = [];
  if (montrerZ) points.push({ id: "Z", z: r.Z, couleur: COUL16.donnee, etiquette: r.unique ? "Z = z₁ = 0" : fusion ? "Z = z₁" : "Z", deplacable: libre });
  if (montrerZ1 && !r.unique && !fusion) points.push({ id: "z1", z: r.z1, couleur: COUL16.r1, etiquette: "z₁" });
  if (montrerZ2) points.push({ id: "z2", z: r.z2, couleur: COUL16.r2, etiquette: "z₂ = −z₁" });
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <PlanSvg
        bornes={{ xmin: -BORNE, xmax: BORNE, ymin: -BORNE, ymax: BORNE }}
        unite={Math.min(40, 330 / (2 * BORNE))}
        etiquette="Plan complexe : le nombre Z et ses deux racines carrées opposées z un et z deux"
        aimant={1}
        points={points}
        onDeplacer={
          libre
            ? (id, w) => {
                if (id !== "Z") return;
                setP({ ...p, A: Math.max(-MAXZ, Math.min(MAXZ, w.re)), B: Math.max(-MAXZ, Math.min(MAXZ, w.im)) });
              }
            : undefined
        }
        dessous={(o) =>
          montrerCercle ? <circle cx={o.X(0)} cy={o.Y(0)} r={o.L(r.rayon)} fill="none" stroke={COUL16.gris} strokeWidth={1.4} strokeDasharray="5 4" /> : null
        }
        dessus={(o) => (
          <g>
            {montrerLien && <line x1={o.X(r.z1.re)} y1={o.Y(r.z1.im)} x2={o.X(r.z2.re)} y2={o.Y(r.z2.im)} stroke={COUL16.gris} strokeWidth={1.4} strokeDasharray="2 3" />}
            {montrerZ1 && !r.unique && <Fleche o={o} de={cx(0, 0)} vers={r.z1} couleur={COUL16.r1} />}
            {montrerZ2 && <Fleche o={o} de={cx(0, 0)} vers={r.z2} couleur={COUL16.r2} />}
            {montrerLien && (
              <text x={o.X(0) + 8} y={o.Y(0) + 16} fontSize={11} fontWeight={700} fill="#334155">
                O milieu
              </text>
            )}
          </g>
        )}
      />
      <Legende
        items={[
          { couleur: COUL16.donnee, texte: "Z (donnée)" },
          { couleur: COUL16.r1, texte: "z₁ (1re racine)" },
          { couleur: COUL16.r2, texte: "z₂ = −z₁ (2e racine)" },
          { couleur: COUL16.gris, texte: "cercle de rayon √|Z|" },
        ]}
      />
    </div>
  );
}

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  const case_ = (cle: "cercle" | "lien", lib: string) => (
    <label className="flex min-h-11 items-center gap-2 text-sm text-fh-ardoise">
      <input type="checkbox" checked={p[cle]} onChange={(ev) => setP({ ...p, [cle]: ev.target.checked })} className="h-5 w-5" />
      {lib}
    </label>
  );
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        <Curseur etiquette="Partie réelle A de Z" valeur={p.A} min={-MAXZ} max={MAXZ} pas={1} decimales={1} onChange={(A) => setP({ ...p, A })} />
        <Curseur etiquette="Partie imaginaire B de Z" valeur={p.B} min={-MAXZ} max={MAXZ} pas={1} decimales={1} onChange={(B) => setP({ ...p, B })} />
      </div>
      <div className="flex flex-wrap gap-x-4">
        {case_("lien", "Afficher la symétrie (segment z₁z₂)")}
        {case_("cercle", "Afficher le cercle de rayon √|Z|")}
      </div>
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  const r = racinesDeZ(p.A, p.B);
  if (!r.ok) return <Alerte>{r.erreur}</Alerte>;
  const ap = r.exact ? "=" : "\\approx";
  const c1 = cx(r.z1.re * r.z1.re - r.z1.im * r.z1.im, 2 * r.z1.re * r.z1.im);
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <p className="m-0 rounded-lg border border-fh-sable bg-white px-3 py-2 text-sm text-fh-ardoise">{TEXTE_CAS[r.cas]}</p>
      <Resultats
        items={[
          { e: "Nombre Z", tex: `Z = ${tc(r.Z)}` },
          { e: r.unique ? "Racine z₁ = z₂" : "Première racine z₁", tex: `z_1 ${ap} ${tc(r.z1)}` },
          ...(r.unique ? [] : [{ e: "Seconde racine z₂ = −z₁", tex: `z_2 = -z_1 ${ap} ${tc(r.z2)}` }]),
          { e: `Vérification de z₁ ${r.verifie ? "✓" : "✗"}`, tex: `z_1^2 = ${tc(c1)} = Z\\ ${r.verifie ? "\\checkmark" : "\\times"}` },
          ...(r.unique ? [] : [{ e: `Vérification de z₂ ${r.verifie ? "✓" : "✗"}`, tex: `z_2^2 = (-z_1)^2 = z_1^2 = ${tc(c1)} = Z\\ ${r.verifie ? "\\checkmark" : "\\times"}` }]),
          { e: "Rayon du cercle : √|Z|", tex: `${r.unique ? "|z_1|" : "|z_1| = |z_2|"} = \\sqrt{|Z|} ${eq(r.rayon)} ${val(r.rayon)}` },
        ]}
      />
      {!r.exact && <p className="m-0 text-xs text-fh-ardoise/70">Les valeurs marquées « ≈ » sont des approximations : les racines exactes sont des radicaux imbriqués, et la vérification est faite avec la précision de l&apos;ordinateur.</p>}
    </div>
  );
}

function etapes(p: P): Etape[] {
  const r = racinesDeZ(p.A, p.B);
  if (!r.ok) return [];
  const ap = r.exact ? "=" : "\\approx";
  if (r.unique) {
    return [
      { que: "On place $Z=0$ à l'origine.", pourquoi: "On commence par le cas où les deux racines se confondent.", obtient: "$Z=O$.", tex: ["Z=0"] },
      { que: "On cherche $w$ tel que $w^2=0$.", pourquoi: "Un produit de nombres complexes est nul seulement si l'un des facteurs est nul : $w\\times w=0$ impose $w=0$.", obtient: "La seule solution est $w=0$.", tex: ["w^2=0\\iff w=0"] },
      { que: "On cherche la seconde racine $-w$.", pourquoi: "En général, si $w$ convient alors $-w$ aussi.", obtient: "Ici $-0=0$ : on retrouve la même racine.", tex: ["-0=0"] },
      { que: "On regarde la symétrie par rapport à $O$.", pourquoi: "Le symétrique de $O$ par rapport à $O$ est $O$.", obtient: "Il n'y a qu'un seul point : le cercle de rayon $\\sqrt{|Z|}=0$ est réduit au point $O$.", tex: ["\\sqrt{|Z|}=0"] },
      { que: "On vérifie.", pourquoi: "Une racine carrée de $Z$ est un nombre dont le carré vaut $Z$.", obtient: "$0^2=0=Z$ : $Z=0$ a une seule racine carrée, $0$.", tex: ["0^2=0=Z"] },
    ];
  }
  const c1 = cx(r.z1.re * r.z1.re - r.z1.im * r.z1.im, 2 * r.z1.re * r.z1.im);
  return [
    { que: "On place le point d'affixe $Z$.", pourquoi: "C'est le nombre dont on cherche les racines carrées.", obtient: `$Z=${tc(r.Z)}$.`, tex: [`Z=${tc(r.Z)}`] },
    { que: "On place une première racine carrée $z_1$.", pourquoi: "Une racine carrée de $Z$ est un nombre $z_1$ tel que $z_1^2=Z$ ; les méthodes suivantes permettent de la calculer.", obtient: `$z_1 ${ap} ${tc(r.z1)}$.`, tex: [`z_1 ${ap} ${tc(r.z1)}`] },
    { que: "On place $z_2=-z_1$.", pourquoi: "Un carré ne dépend pas du signe : $(-z_1)^2=(-1)^2z_1^2=z_1^2=Z$. Donc $-z_1$ est aussi une racine.", obtient: `$z_2=-z_1 ${ap} ${tc(r.z2)}$.`, tex: ["z_2=-z_1", "z_2^2=(-1)^2z_1^2=z_1^2=Z"] },
    { que: "On relie $z_1$ et $z_2$.", pourquoi: "Le segment $[z_1z_2]$ passe par l'origine, qui en est le milieu : $\\dfrac{z_1+z_2}{2}=0$.", obtient: "Les deux racines sont symétriques par rapport à $O$ (symétrie centrale).", tex: ["\\dfrac{z_1+z_2}{2}=0"] },
    { que: "On trace le cercle de centre $O$ passant par $z_1$.", pourquoi: "Comme $|z_1|^2=|z_1^2|=|Z|$, les deux racines ont pour module $\\sqrt{|Z|}$.", obtient: `Rayon $\\sqrt{|Z|} ${eq(r.rayon)} ${val(r.rayon)}$ : $z_1$ et $z_2$ sont sur ce cercle.`, tex: [`|z_1|=|z_2|=\\sqrt{|Z|} ${eq(r.rayon)} ${val(r.rayon)}`] },
    { que: "On vérifie en élevant au carré.", pourquoi: "Une racine carrée de $Z$ est définie par $w^2=Z$ : il faut le contrôler pour $z_1$ et pour $z_2$.", obtient: `$z_1^2=${tc(c1)}=Z$ et $z_2^2=z_1^2=Z$ ${r.verifie ? "✓" : "✗"}.`, tex: [`z_1^2=${tc(c1)}=Z`, "z_2^2=z_1^2=Z"] },
  ];
}

const nomsOpts = ["a", "b", "c", "d"];

const defis: DefiGen[] = [
  // Niveau 1 : choisir une racine carrée (choix unique)
  (g) => {
    const rng = generateur(g * 53 + 1);
    const p = entierEntre(rng, 1, 4);
    let q = entierEntre(rng, 1, 4);
    if (q === p) q = p === 4 ? 3 : p + 1;
    const w = cx(p, q);
    const Z = cx(p * p - q * q, 2 * p * q);
    const bon = rng() < 0.5 ? w : oppose(w);
    const cand = [bon, cx(p, -q), cx(q, p), cx(-q, p)];
    const lib = cand.map((z) => `$${tc(z)}$`);
    const sq = (z: Cx) => cx(z.re * z.re - z.im * z.im, 2 * z.re * z.im);
    const ordre = nomsOpts.map((id, i) => ({ id, i })).sort(() => rng() - 0.5);
    const explications: Record<string, string> = {};
    for (const { id, i } of ordre) {
      explications[id] = i === 0 ? `$(${tc(cand[0])})^2=${tc(sq(cand[0]))}=Z$ ✓` : `$(${tc(cand[i])})^2=${tc(sq(cand[i]))}$ : ce n'est pas $Z=${tc(Z)}$ ✗`;
    }
    const idBon = ordre.find((o) => o.i === 0)!.id;
    return {
      niveau: 1,
      enonce: `Soit $Z=${tc(Z)}$. Lequel de ces nombres est une racine carrée de $Z$ ? (Calcule son carré.)`,
      saisie: { type: "choix", options: ordre.map((o) => ({ id: o.id, libelle: lib[o.i] })) },
      verifier: verifChoix(idBon, explications),
      indices: ["Une racine carrée de $Z$ est un nombre $w$ tel que $w^2=Z$ : élève chaque proposition au carré.", "Développe $(a+bi)^2=a^2-b^2+2abi$."],
      correction: `$(${tc(bon)})^2=${tc(Z)}$ : c'est une racine carrée de $Z$ (l'autre est $${tc(oppose(bon))}$). Les autres propositions ont un carré différent de $Z$ : conjugué, échange des parties, multiplication par $i$.`,
      solution: idBon,
      fausse: ordre.find((o) => o.i === 1)!.id,
    };
  },
  // Niveau 2 : donner l'autre racine
  (g) => {
    const rng = generateur(g * 59 + 2);
    const p = choisir(rng, [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]);
    const q = choisir(rng, [-4, -3, -2, -1, 1, 2, 3, 4]);
    const w = cx(p, q);
    const Z = cx(p * p - q * q, 2 * p * q);
    return {
      niveau: 2,
      enonce: `Le nombre $w=${tc(w)}$ est une racine carrée de $Z=${tc(Z)}$. Donne l'autre racine carrée de $Z$ (forme algébrique).`,
      saisie: { type: "texte", placeholder: "ex. 2-3i" },
      verifier: (s) => {
        const l = lireComplexe(s);
        return l.ok ? diagnostiquerAutreRacine(w, l.valeur) : rate(l.erreur);
      },
      indices: ["Un nombre complexe non nul a exactement deux racines carrées.", "Elles sont opposées : si $w^2=Z$ alors $(-w)^2=Z$."],
      correction: `L'autre racine est $-w=${tc(oppose(w))}$ : $(-w)^2=w^2=Z$. Ce n'est pas le conjugué $${tc(cx(p, -q))}$, dont le carré est $\\overline Z$.`,
      solution: chaineComplexe(-p, -q),
      fausse: chaineComplexe(p, -q),
    };
  },
  // Niveau 3 : Z réel (positif ou négatif), les deux racines
  (g) => {
    const rng = generateur(g * 61 + 3);
    const k = entierEntre(rng, 2, 12);
    const neg = rng() < 0.5;
    const Z = neg ? -k * k : k * k;
    const att = neg ? [cx(0, k), cx(0, -k)] : [cx(k, 0), cx(-k, 0)];
    const base = verifEnsemble(att, neg ? "Pour un réel négatif, les racines sont des imaginaires purs." : "Pour un réel positif, les racines sont réelles.", `Les racines carrées de $${Z}$ sont $${tc(att[0])}$ et $${tc(att[1])}$.`);
    return {
      niveau: 3,
      enonce: `Donne les deux racines carrées de $Z=${Z}$ (sépare-les par « ; », par exemple 2 ; -2).`,
      saisie: { type: "texte", placeholder: "ex. 3i ; -3i" },
      verifier: (s) => {
        const v = base(s);
        if (v.ok || !neg) return v;
        const l = lireListeComplexes(s);
        if (l.ok && l.valeurs.length > 0 && l.valeurs.every((z) => Math.abs(z.im) < 1e-9 && Math.abs(Math.abs(z.re) - k) < 1e-9)) {
          return rate(`Un réel au carré est positif : $${k}^2=${k * k}$, pas $${Z}$. Comme $Z<0$, les racines sont des imaginaires purs : $(ki)^2=-k^2$.`);
        }
        return v;
      },
      indices: neg ? ["$i^2=-1$ : cherche un nombre de la forme $ki$.", "Les deux racines sont opposées."] : ["Ce sont les racines carrées usuelles : $\\sqrt Z$ et $-\\sqrt Z$."],
      correction: neg ? `$(${k}i)^2=${k * k}\\,i^2=${Z}$ et $(-${k}i)^2=${Z}$ : les racines sont $${k}i$ et $-${k}i$.` : `$${k}^2=${Z}$ et $(-${k})^2=${Z}$ : les racines sont $${k}$ et $-${k}$.`,
      solution: neg ? `${k}i ; -${k}i` : `${k} ; -${k}`,
      fausse: neg ? `${k} ; -${k}` : `${k}i ; -${k}i`,
    };
  },
  // Niveau 4 : retrouver un coefficient
  (g) => {
    const rng = generateur(g * 67 + 4);
    const p = entierEntre(rng, 1, 5);
    const q = choisir(rng, [-5, -4, -3, -2, 2, 3, 4, 5]);
    const A = p * p - q * q;
    const m = 2 * p * q;
    const w = cx(p, q);
    const Zm = `${A === 0 ? "" : A}${A === 0 ? "" : "+"}mi`.replace("+-", "-");
    return {
      niveau: 4,
      enonce: `Le nombre $w=${tc(w)}$ est une racine carrée de $Z=${Zm}$, où $m$ est un nombre réel. Détermine $m$.`,
      saisie: { type: "texte", placeholder: "un nombre entier" },
      verifier: (s) => {
        const base = verifReel(m, "Calcule la partie imaginaire de $w^2$ : $2ab$.", `$m=2\\times${p}\\times${q < 0 ? `(${q})` : q}=${m}$ : $w^2=${tc(cx(A, m))}$.`)(s);
        if (base.ok) return base;
        if (verifReel(p * q, "")(s).ok) return rate("Tu as calculé $ab$ ; la partie imaginaire de $(a+bi)^2$ est le double produit $2ab$.");
        if (verifReel(-m, "")(s).ok) return rate(`Attention au signe : $b=${q}$ est ${q < 0 ? "négatif" : "positif"}, donc $2ab$ est ${m < 0 ? "négatif" : "positif"}.`);
        return base;
      },
      indices: ["$w^2=Z$ : développe $w^2=(a+bi)^2$.", "Identifie les parties imaginaires : $2ab=m$."],
      correction: `$w^2=${p}^2-(${q})^2+2\\times${p}\\times(${q})\\,i=${tc(cx(A, m))}$. En identifiant la partie imaginaire : $m=${m}$ (la partie réelle $${A}$ confirme le calcul).`,
      solution: String(m),
      fausse: String(p * q),
    };
  },
  // Niveau 5 : rayon du cercle des racines
  (g) => {
    const rng = generateur(g * 71 + 5);
    const [a, b, n] = choisir(rng, [[3, 4, 5], [5, 12, 13], [8, 6, 10], [15, 8, 17], [7, 24, 25], [20, 21, 29]] as const);
    const sa = rng() < 0.5 ? -1 : 1;
    const sb = rng() < 0.5 ? -1 : 1;
    const Z = cx(sa * a, sb * b);
    const att = Math.sqrt(n);
    return {
      niveau: 5,
      enonce: `Les deux racines carrées de $Z=${tc(Z)}$ sont situées sur un même cercle de centre $O$. Quel est le rayon de ce cercle ? (valeur exacte, par exemple √7, ou décimale)`,
      saisie: { type: "texte", placeholder: "ex. √7" },
      verifier: (s) => {
        const v = verifReel(att, "Le rayon est le module commun de $z_1$ et $z_2$ : $|z_1|^2=|Z|$.", `$|Z|=${n}$ donc le rayon est $\\sqrt{${n}}$.`)(s);
        if (v.ok) return v;
        if (verifReel(n, "")(s).ok) return rate(`$${n}$ est le module de $Z$. Les racines ont pour module $\\sqrt{|Z|}$ : $|z_1|^2=|z_1^2|=|Z|$.`);
        return v;
      },
      indices: [`Calcule d'abord $|Z|=\\sqrt{${a}^2+${b}^2}$.`, "Si $z_1^2=Z$, alors $|z_1|^2=|Z|$."],
      correction: `$|Z|=\\sqrt{${a * a}+${b * b}}=${n}$. Si $z_1^2=Z$, $|z_1|^2=|Z|=${n}$, donc $|z_1|=|z_2|=\\sqrt{${n}}${Number.isInteger(att) ? `=${att}` : `\\approx${texNombre(att)}`}$. Le rayon vaut $\\sqrt{${n}}$.`,
      solution: `√${n}`,
      fausse: String(n),
    };
  },
];

const SPEC: ExperienceSpec<P> = {
  id: "racines-opposees",
  objectif: "Règle un nombre complexe $Z$ et observe ses deux racines carrées $z_1$ et $z_2=-z_1$ : elles sont opposées, symétriques par rapport à l'origine, et situées sur un cercle de rayon $\\sqrt{|Z|}$.",
  defaut: DEF,
  exemples: [
    { libelle: "Z = 3 + 4i", p: mk(3, 4) },
    { libelle: "Z = −4 (réel négatif)", p: mk(-4, 0) },
    { libelle: "Z = 5 (réel positif)", p: mk(5, 0) },
    { libelle: "Z = 4i (imaginaire pur)", p: mk(0, 4) },
    { libelle: "Z = 0 (cas limite)", p: mk(0, 0) },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  decouvrir: {
    notion: "Une racine carrée du nombre complexe $Z$ est un nombre $w$ tel que $w^2=Z$. Contrairement aux réels, on ne dit pas « la » racine carrée : il y en a deux, et aucune n'est privilégiée.",
    situation: "On te donne $Z=3+4i$ et on t'indique que $z_1=2+i$ en est une racine carrée. Où est l'autre ? Déplace $Z$ dans le plan et observe les deux racines.",
    observer: [
      "$z_2=-z_1$ : les deux racines sont symétriques par rapport à l'origine, qui est le milieu de $[z_1z_2]$.",
      "Elles ont le même module $\\sqrt{|Z|}$ : elles sont sur le cercle de centre $O$ et de rayon $\\sqrt{|Z|}$.",
      "Pour $Z$ réel positif les racines sont réelles ; pour $Z$ réel négatif elles sont imaginaires pures.",
      "Pour $Z=0$, les deux racines se confondent : il n'y en a qu'une, $0$.",
    ],
    conclusion: "Si $Z\\neq0$, $Z$ a exactement deux racines carrées, $w$ et $-w$. Si $Z=0$, il n'en a qu'une : $0$. Les racines ne sont conjuguées que si $Z$ est un réel négatif.",
  },
  guidees: [
    {
      titre: "Les racines de 3 + 4i",
      objectif: "Trouver la seconde racine de $Z=3+4i$ connaissant la première.",
      consigne: "Le réglage est $Z=3+4i$. La première racine est $z_1=2+i$ (en orange).",
      preset: mk(3, 4),
      manipulation: "Lis les valeurs de $z_1$ et de $z_2$ dans les résultats, puis déplace $Z$ pour voir comment les deux racines bougent ensemble.",
      observation: "Quelle relation y a-t-il entre $z_1$ et $z_2$ ? Où est le milieu du segment qui les relie ?",
      question: { enonce: "Donne $z_2$ sous forme algébrique.", saisie: { type: "texte", placeholder: "ex. 1-4i" }, verifier: (s) => { const l = lireComplexe(s); return l.ok ? diagnostiquerAutreRacine(cx(2, 1), l.valeur) : rate(l.erreur); }, solution: "-2-i", fausse: "2-i" },
      explication: "$(2+i)^2=4+4i+i^2=3+4i$, donc $z_1=2+i$ convient, et $z_2=-z_1=-2-i$ aussi : $(-2-i)^2=3+4i$. Les deux racines sont symétriques par rapport à $O$.",
      propriete: "w^2=Z \\implies (-w)^2=Z \\quad\\text{et}\\quad z_1+z_2=0",
    },
    {
      titre: "Les racines d'un réel négatif",
      objectif: "Voir où se placent les racines carrées de $Z=-4$.",
      consigne: "Le réglage est $Z=-4$ (sur l'axe réel, à gauche de $O$).",
      preset: mk(-4, 0),
      manipulation: "Regarde où sont placées $z_1$ et $z_2$ par rapport aux axes. Passe ensuite à $Z=4$ avec le curseur « Partie réelle A ».",
      observation: "Pour $Z=-4$, sur quel axe sont les racines ? Que se passe-t-il pour $Z=4$ ?",
      question: { enonce: "Donne les deux racines carrées de $-4$, séparées par « ; ».", saisie: { type: "texte", placeholder: "ex. 3i ; -3i" }, verifier: verifEnsemble([cx(0, 2), cx(0, -2)], "Cherche des nombres $ki$ dont le carré vaut $-4$.", "Les racines de $-4$ sont $2i$ et $-2i$."), solution: "2i ; -2i", fausse: "2 ; -2" },
      explication: "$(2i)^2=4i^2=-4$ et $(-2i)^2=-4$. Un réel au carré est positif : pour $Z<0$, les racines sont des imaginaires purs.",
      propriete: "Z<0 \\implies \\text{les racines carrées de } Z \\text{ sont } \\pm i\\sqrt{-Z}",
    },
  ],
  defis,
};

export default function E02(props: PropsExperience16) {
  return <Cadre16 spec={SPEC} {...props} />;
}
export { SPEC };

