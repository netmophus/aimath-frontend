"use client";

import { Arc, Bouton, Curseur, Fleche, PlanSvg, borneNette } from "@/components/labo-moivre/ui";
import { Alerte, Legende, Resultats } from "@/components/labo-moivre/lab12/commun";
import type { DefiGen, Etape, ExperienceSpec, PropsVue, Verdict } from "@/components/labo-moivre/lab12/types";
import { cx, depuisPolaire, enDegres, modC, type Cx } from "@/lib/complexes";
import { lireAngle, lireComplexe, lireReel, reponseEgale, texAngle, texComplexe, texNombre, texReel } from "@/lib/complexesTex";
import { chaineComplexe, choisir, entierEntre, generateur, nb } from "@/lib/moivre12/outils";
import { verifChoix, verifComplexe } from "@/lib/moivre12/reponses";
import { carreComplexe, diagnostiquerAutreRacine, diagnostiquerCarre, tc, type CarreComplexe } from "@/lib/resolution16/racinesCarrees16";
import { COUL16 } from "@/lib/resolution16/registre";
import { estApprochee, exactVrai } from "@/lib/equationsComplexesAffichage";
import { rate, bravo } from "@/lib/resolution16/reponses16";
import Cadre16 from "../Cadre16";
import type { PropsExperience16 } from "../Labo16";

interface P {
  re: number;
  im: number;
  /** Afficher aussi −z (même carré). */
  voirOppose: boolean;
  /** Curseur de transformation : 0 = z, 1 = z². */
  t: number;
}

const DEF: P = { re: 1, im: 1, voirOppose: false, t: 0 };
const RAYON_MAX = 3;

const zDe = (p: P): Cx => cx(p.re, p.im);
/** « = valeur exacte » ou « ≈ valeur décimale » pour un réel. */
const egv = (x: number) => (exactVrai(x) ? `= ${texReel(x)}` : `\\approx ${texNombre(x)}`);
const egC = (z: Cx) => (estApprochee(z) ? "\\approx" : "=");
/** Angle en TeX : valeur exacte (multiple remarquable de π) ou décimale en radians. */
function tAng(t: number): string {
  const s = texAngle(t);
  return /\\pi|^0$/.test(s) ? s : `${s}\\text{ rad}`;
}
const aprox = (t: number) => (/\\pi|^0$/.test(texAngle(t)) ? "=" : "\\approx");

function cadre(c: CarreComplexe): number {
  return borneNette(Math.max(2, c.module * 1.1, c.module2 * 1.05));
}

function Vue({ p, setP, etape }: PropsVue<P>) {
  const z = zDe(p);
  const c = carreComplexe(z);
  const B = cadre(c);
  const libre = etape === null;
  const e = etape ?? 99;
  const montrerM = libre || e >= 1;
  const montrerRayon = libre || e >= 2;
  const montrerAngle = libre || e >= 3;
  const montrerCercle2 = libre || e >= 5;
  const montrerAngle2 = libre || e >= 6;
  const montrerN = libre || e >= 7;
  const montrerOppose = libre ? p.voirOppose : e >= 8;
  const th = c.argument ?? 0;
  const points = [];
  if (montrerM) points.push({ id: "z", z, couleur: COUL16.donnee, etiquette: c.nul ? "M = N = O" : "M(z)", deplacable: libre });
  if (montrerN && !c.nul) points.push({ id: "n", z: c.carre, couleur: COUL16.r1, etiquette: "N(z²)" });
  if (montrerOppose && !c.nul) points.push({ id: "o", z: c.oppose, couleur: COUL16.r2, etiquette: "M′(−z)" });
  const tM = libre && p.t > 0 && p.t < 1 && !c.nul;
  const zt = tM ? depuisPolaire(Math.pow(c.module, 1 + p.t), (1 + p.t) * th) : null;
  if (zt) points.push({ id: "t", z: zt, couleur: COUL16.gris, etiquette: "M_t" });
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <PlanSvg
        bornes={{ xmin: -B, xmax: B, ymin: -B, ymax: B }}
        unite={Math.min(36, 330 / (2 * B))}
        etiquette="Plan complexe : le point M d'affixe z et le point N d'affixe z au carré"
        aimant={0.1}
        points={points}
        onDeplacer={
          libre
            ? (id, w) => {
                if (id !== "z") return;
                const m = modC(w);
                const f = m > RAYON_MAX ? RAYON_MAX / m : 1;
                setP({ ...p, re: Number((w.re * f).toFixed(2)), im: Number((w.im * f).toFixed(2)) });
              }
            : undefined
        }
        dessous={(o) =>
          !c.nul ? (
            <g>
              {montrerRayon && <circle cx={o.X(0)} cy={o.Y(0)} r={o.L(c.module)} fill="none" stroke={COUL16.donnee} strokeWidth={1.2} strokeDasharray="4 4" opacity={0.7} />}
              {montrerCercle2 && montrerN && <circle cx={o.X(0)} cy={o.Y(0)} r={o.L(c.module2)} fill="none" stroke={COUL16.r1} strokeWidth={1.2} strokeDasharray="4 4" opacity={0.7} />}
              {libre && p.t > 0 && (
                <polyline
                  points={Array.from({ length: 41 }, (_, i) => {
                    const s = (p.t * i) / 40;
                    const w = depuisPolaire(Math.pow(c.module, 1 + s), (1 + s) * th);
                    return o.P(w);
                  }).join(" ")}
                  fill="none"
                  stroke={COUL16.gris}
                  strokeWidth={1.5}
                  strokeDasharray="2 3"
                />
              )}
            </g>
          ) : null
        }
        dessus={(o) =>
          !c.nul ? (
            <g>
              {montrerM && <Fleche o={o} de={cx(0, 0)} vers={z} couleur={COUL16.donnee} />}
              {montrerN && <Fleche o={o} de={cx(0, 0)} vers={c.carre} couleur={COUL16.r1} />}
              {montrerAngle && montrerM && <Arc o={o} centre={cx(0, 0)} rayon={Math.min(B * 0.2, Math.max(0.25, c.module * 0.4))} a1={0} a2={th} couleur={COUL16.donnee} />}
              {montrerAngle2 && montrerM && <Arc o={o} centre={cx(0, 0)} rayon={Math.min(B * 0.3, Math.max(0.4, c.module * 0.6))} a1={0} a2={2 * th} couleur={COUL16.r1} epaisseur={2.5} />}
              {montrerOppose && <Fleche o={o} de={cx(0, 0)} vers={c.oppose} couleur={COUL16.r2} pointille />}
            </g>
          ) : null
        }
      />
      <Legende
        items={[
          { couleur: COUL16.donnee, texte: "M(z) : module r, argument θ" },
          { couleur: COUL16.r1, texte: "N(z²) : module r², argument 2θ" },
          ...(montrerOppose ? [{ couleur: COUL16.r2, texte: "M′(−z) : même carré que z" }] : []),
        ]}
      />
    </div>
  );
}

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  const c = carreComplexe(zDe(p));
  const th = c.argument ?? 0;
  const polaire = (r: number, t: number) => {
    const w = depuisPolaire(r, t);
    setP({ ...p, re: Number(w.re.toFixed(2)), im: Number(w.im.toFixed(2)) });
  };
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        <Curseur etiquette="Partie réelle a" valeur={p.re} min={-RAYON_MAX} max={RAYON_MAX} pas={0.1} decimales={1} onChange={(re) => setP({ ...p, re })} />
        <Curseur etiquette="Partie imaginaire b" valeur={p.im} min={-RAYON_MAX} max={RAYON_MAX} pas={0.1} decimales={1} onChange={(im) => setP({ ...p, im })} />
      </div>
      <div className="flex flex-wrap gap-3">
        <Curseur etiquette="Module r" valeur={c.module} min={0} max={RAYON_MAX} pas={0.1} decimales={1} onChange={(r) => polaire(r, th)} />
        <Curseur etiquette="Argument θ" valeur={enDegres(th)} min={-180} max={180} pas={5} decimales={0} unite="degrés" onChange={(d) => polaire(c.module === 0 ? 1 : c.module, (d * Math.PI) / 180)} />
      </div>
      <Curseur etiquette="De z vers z² (0 = z, 1 = z²)" valeur={p.t} min={0} max={1} pas={0.02} decimales={2} onChange={(t) => setP({ ...p, t })} />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <label className="flex min-h-11 items-center gap-2 text-sm text-fh-ardoise">
          <input type="checkbox" checked={p.voirOppose} onChange={(ev) => setP({ ...p, voirOppose: ev.target.checked })} className="h-5 w-5" />
          Afficher −z
        </label>
        <Bouton onClick={() => setP({ ...p, re: p.re === 0 ? 0 : -p.re, im: p.im === 0 ? 0 : -p.im })}>Remplacer z par −z</Bouton>
      </div>
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  const z = zDe(p);
  const c = carreComplexe(z);
  if (!Number.isFinite(c.carre.re) || !Number.isFinite(c.carre.im)) return <Alerte>Choisis un nombre de module plus petit.</Alerte>;
  if (c.nul) {
    return (
      <Resultats
        items={[
          { e: "z", tex: "z = 0" },
          { e: "Module", tex: "|z| = 0" },
          { e: "Argument", tex: "\\text{non défini : le nombre 0 n'a pas d'argument}" },
          { e: "z²", tex: "z^2 = 0 \\quad (M = N = O)" },
        ]}
      />
    );
  }
  const th = c.argument as number;
  const t2 = c.argumentCarre as number;
  return (
    <Resultats
      items={[
        { e: "z : forme algébrique", tex: `z = ${texComplexe(z)}` },
        { e: "z : forme trigonométrique", tex: `z ${exactVrai(c.module) && aprox(th) === "=" ? "=" : "\\approx"} ${exactVrai(c.module) ? texReel(c.module) : texNombre(c.module)}\\left(\\cos ${tAng(th)} + i\\sin ${tAng(th)}\\right)` },
        { e: "Module : |z²| = |z|²", tex: `|z^2| = |z|^2 ${egv(c.module2)}` },
        { e: "Argument : doublé, puis réduit", tex: `2\\theta ${aprox(2 * th)} ${tAng(2 * th)}${c.tours !== 0 ? `\\;\\equiv\\; ${tAng(t2)}\\ (2\\pi)` : ""}` },
        { e: "z² : forme algébrique", tex: `z^2 ${egC(c.carre)} ${texComplexe(c.carre)}` },
        { e: "Et pour −z ?", tex: `(-z)^2 = z^2 ${c.memeCarre ? "\\ \\checkmark" : ""}` },
      ]}
    />
  );
}

function etapes(p: P): Etape[] {
  const z = zDe(p);
  const c = carreComplexe(z);
  if (c.nul) {
    return [
      { que: "On place le point $M$ d'affixe $z=0$.", pourquoi: "On commence par le cas limite : le nombre nul.", obtient: "$M$ est confondu avec l'origine $O$.", tex: ["z=0"] },
      { que: "On cherche le module de $z$.", pourquoi: "Le module est la distance $OM$.", obtient: "$|z|=0$.", tex: ["|z|=OM=0"] },
      { que: "On cherche l'argument de $z$.", pourquoi: "Un argument est un angle entre l'axe réel et le vecteur $\\overrightarrow{OM}$ : ici ce vecteur est nul.", obtient: "Le nombre $0$ n'a pas d'argument : on n'en calcule jamais.", tex: ["\\arg(0)\\ \\text{n'existe pas}"] },
      { que: "On élève $z$ au carré.", pourquoi: "On applique la définition du produit.", obtient: "$z^2=0\\times0=0$.", tex: ["z^2=0"] },
      { que: "On place le point $N$ d'affixe $z^2$.", pourquoi: "On compare $M$ et $N$.", obtient: "$N=M=O$ : le seul nombre dont le carré est nul est $0$.", tex: ["z^2=0\\iff z=0"] },
    ];
  }
  const th = c.argument as number;
  const t2 = c.argumentCarre as number;
  return [
    { que: "On place le point $M$ d'affixe $z$ dans le plan.", pourquoi: "Avant de calculer, on repère le nombre dans le plan.", obtient: `$M$ a pour coordonnées $(${nb(z.re, 2)}\\,;\\,${nb(z.im, 2)})$.`, tex: [`z=${texComplexe(z)}`] },
    { que: "On lit le module $r=|z|=OM$.", pourquoi: "Le module est la distance de $M$ à l'origine.", obtient: `$r${egv(c.module)}$.`, tex: [`r=|z|=OM ${egv(c.module)}`] },
    { que: "On lit l'argument $\\theta$ : l'angle de l'axe réel vers $\\overrightarrow{OM}$.", pourquoi: "Module et argument décrivent $z$ en coordonnées polaires.", obtient: `$\\theta ${aprox(th)} ${tAng(th)}$.`, tex: [`\\theta=\\arg z ${aprox(th)} ${tAng(th)}`] },
    { que: "On écrit la forme trigonométrique.", pourquoi: "Elle rend visibles les deux grandeurs qui vont changer.", obtient: "$z=r(\\cos\\theta+i\\sin\\theta)$.", tex: ["z=r\\,(\\cos\\theta+i\\sin\\theta)"] },
    { que: "On élève le module au carré : $|z^2|=|z|^2$.", pourquoi: "Le module d'un produit est le produit des modules : $|z\\times z|=|z|\\times|z|$.", obtient: `Le cercle de $N$ a pour rayon $r^2${egv(c.module2)}$.`, tex: [`|z^2|=|z|^2=r^2 ${egv(c.module2)}`] },
    { que: "On double l'argument : $\\arg(z^2)=2\\theta$.", pourquoi: "L'argument d'un produit est la somme des arguments : $\\theta+\\theta=2\\theta$.", obtient: `$2\\theta ${aprox(2 * th)} ${tAng(2 * th)}$${c.tours !== 0 ? `, soit $${tAng(t2)}$ une fois réduit dans $]-\\pi\\,;\\pi]$` : ""}.`, tex: [`\\arg(z^2)\\equiv 2\\theta ${aprox(2 * th)} ${tAng(2 * th)}\\ (2\\pi)`] },
    { que: "On place $N$ : c'est l'image de $M$ par la rotation de centre $O$ et d'angle $\\theta$, suivie de la multiplication du module par $r$.", pourquoi: "Le vecteur $\\overrightarrow{ON}$ a pour module $r^2$ et pour angle $2\\theta$ : on lit le résultat sur la figure.", obtient: `$z^2 ${egC(c.carre)} ${texComplexe(c.carre)}$.`, tex: [`z^2=r^2(\\cos 2\\theta+i\\sin 2\\theta) ${egC(c.carre)} ${texComplexe(c.carre)}`] },
    { que: "On place aussi $M'$ d'affixe $-z$, symétrique de $M$ par rapport à $O$.", pourquoi: "On vérifie que deux nombres opposés ont le même carré : $(-z)^2=(-1)^2z^2$.", obtient: `$(-z)^2=z^2 ${egC(c.carre)} ${texComplexe(c.carre)}$ : $M$ et $M'$ ont la même image $N$.`, tex: ["(-z)^2=z^2"] },
  ];
}

const sg = (x: number) => (x < 0 ? "-" : "+");
const pi = (num: number, den: number) => `${num < 0 ? "-" : ""}${Math.abs(num) === 1 ? "" : Math.abs(num)}π${den === 1 ? "" : `/${den}`}`;

const defis: DefiGen[] = [
  // Niveau 1 : prédire la transformation (choix unique)
  (g) => {
    const rng = generateur(g * 31 + 1);
    const r = choisir(rng, [3, 4, 5]);
    const [num, den] = choisir(rng, [[1, 6], [1, 4], [1, 3]] as const);
    const th = (num * Math.PI) / den;
    const lib = (m: string, a: string) => `module $${m}$, argument $${a}$`;
    const opts = [
      { id: "a", libelle: lib(String(r * r), texAngle(2 * th)), expl: `Le module est élevé au carré ($${r}^2=${r * r}$) et l'argument est doublé ($2\\times${texAngle(th)}=${texAngle(2 * th)}$).` },
      { id: "b", libelle: lib(String(2 * r), texAngle(2 * th)), expl: `Le module de $z^2$ est $|z|^2=${r * r}$, pas $2|z|$ : multiplier $z$ par lui-même multiplie les modules, $${r}\\times${r}$.` },
      { id: "c", libelle: lib(String(r * r), texAngle(th)), expl: "L'argument de $z^2$ n'est pas celui de $z$ : il est doublé, car $\\arg(z\\times z)=\\theta+\\theta$." },
      { id: "d", libelle: lib(String(r * r), texAngle(th / 2)), expl: "L'argument est doublé, pas divisé par 2 : $\\arg(z\\times z)=\\theta+\\theta$." },
    ];
    const ordre = [...opts].sort(() => rng() - 0.5);
    const bonne = "a";
    return {
      niveau: 1,
      enonce: `Le point $M$ d'affixe $z$ a pour module $${r}$ et pour argument $${texAngle(th)}$. Le point $N$ a pour affixe $z^2$. Quel est le module et l'argument de $z^2$ ?`,
      saisie: { type: "choix", options: ordre.map((o) => ({ id: o.id, libelle: o.libelle })) },
      verifier: verifChoix(bonne, Object.fromEntries(opts.map((o) => [o.id, o.expl]))),
      indices: ["Le module d'un produit est le produit des modules : $|z\\times z|=|z|\\times|z|$.", "L'argument d'un produit est la somme des arguments : $\\theta+\\theta$."],
      correction: `$|z^2|=|z|^2=${r}^2=${r * r}$ et $\\arg(z^2)=2\\theta=${texAngle(2 * th)}$.`,
      solution: bonne,
      fausse: "b",
    };
  },
  // Niveau 2 : compléter un calcul algébrique
  (g) => {
    const rng = generateur(g * 37 + 2);
    const a = entierEntre(rng, 1, 5);
    const b = choisir(rng, [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]);
    const att = cx(a * a - b * b, 2 * a * b);
    return {
      niveau: 2,
      enonce: `Soit $z=${tc(cx(a, b))}$. Calcule $z^2$ sous forme algébrique (par exemple $-3+4i$).`,
      saisie: { type: "texte", placeholder: "ex. 11-60i" },
      verifier: (s) => {
        const l = lireComplexe(s);
        return l.ok ? diagnostiquerCarre(a, b, l.valeur) : rate(l.erreur);
      },
      indices: ["Développe $(a+bi)^2=a^2+2abi+(bi)^2$.", "Rappelle-toi que $i^2=-1$ : $(bi)^2=-b^2$."],
      correction: `$(${tc(cx(a, b))})^2=${a}^2${sg(b)}2\\times${a}\\times${Math.abs(b)}\\,i+(${b < 0 ? `-${Math.abs(b)}` : b}i)^2=${a * a}${sg(2 * a * b)}${Math.abs(2 * a * b)}i-${b * b}=${tc(att)}$.`,
      solution: chaineComplexe(att.re, att.im),
      fausse: String(a * a + b * b),
    };
  },
  // Niveau 3 : trouver un autre nombre de même carré
  (g) => {
    const rng = generateur(g * 41 + 3);
    const a = choisir(rng, [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]);
    const b = choisir(rng, [-4, -3, -2, -1, 1, 2, 3, 4]);
    const w = cx(a, b);
    return {
      niveau: 3,
      enonce: `On donne $z=${tc(w)}$. Écris le nombre complexe $z'$, différent de $z$, tel que $z'^2=z^2$ (forme algébrique).`,
      saisie: { type: "texte", placeholder: "ex. 12-35i" },
      verifier: (s) => {
        const l = lireComplexe(s);
        return l.ok ? diagnostiquerAutreRacine(w, l.valeur) : rate(l.erreur);
      },
      indices: ["Un carré ne « voit » pas le signe : pense à $(-1)^2$.", "Calcule $(-z)^2=(-1)^2z^2$."],
      correction: `$(-z)^2=(-1)^2z^2=z^2$. Donc $z'=-z=${tc(cx(-a, -b))}$. Le conjugué ne convient pas : $\\overline z^{\\,2}=\\overline{z^2}\\neq z^2$ dès que $z^2$ n'est pas réel.`,
      solution: chaineComplexe(-a, -b),
      fausse: chaineComplexe(a, -b),
    };
  },
  // Niveau 4 : retrouver le nombre dont on connaît le carré (module ; argument)
  (g) => {
    const rng = generateur(g * 43 + 4);
    const r = choisir(rng, [2, 3, 4, 5]);
    const [num, den] = choisir(rng, [[1, 3], [2, 3], [-1, 2], [-1, 3], [1, 2], [-2, 3], [5, 6]] as const);
    const phi = (num * Math.PI) / den;
    const demi = phi / 2;
    return {
      niveau: 4,
      enonce: `Un nombre $z$ vérifie : $z^2$ a pour module $${r * r}$ et pour argument $${texAngle(phi)}$. Donne le module de $z$ et un argument de $z$, sous la forme « module ; argument » (argument en radians, par exemple 5 ; π/4).`,
      saisie: { type: "texte", placeholder: "ex. 9 ; π/7" },
      verifier: (s): Verdict => {
        const m = s.split(";").map((x) => x.trim());
        if (m.length !== 2 || m[0] === "" || m[1] === "") return rate("Écris deux nombres séparés par « ; » : le module, puis l'argument (en radians).");
        const lr = lireReel(m[0]);
        if (!lr.ok) return rate(`Module : ${lr.erreur}`);
        const la = lireAngle(m[1]);
        if (!la.ok) return rate(`Argument : ${la.erreur}`);
        const dm = (u: number) => Math.abs(Math.atan2(Math.sin(la.valeur - u), Math.cos(la.valeur - u)));
        const moduleOk = reponseEgale(lr.valeur, r);
        const argOk = dm(demi) <= 5e-3 || dm(demi + Math.PI) <= 5e-3;
        if (moduleOk && argOk) return bravo(`$|z|=\\sqrt{${r * r}}=${r}$ et un argument de $z$ est $${texAngle(demi)}$ (l'autre convient aussi : $-z$ a le même carré).`);
        if (!moduleOk && reponseEgale(lr.valeur, r * r)) return rate("Tu as donné le module de $z^2$. Comme $|z^2|=|z|^2$, le module de $z$ est la racine carrée de ce nombre.");
        if (moduleOk && dm(phi) <= 5e-3) return rate("Le module est bon. Mais $\\arg(z^2)=2\\arg z$ : l'argument de $z$ est la moitié de celui de $z^2$.");
        return rate(moduleOk ? "Le module est bon, mais l'argument ne l'est pas : $\\arg z$ est la moitié de $\\arg(z^2)$ (à $\\pi$ près)." : "Le module de $z$ n'est pas bon : $|z|^2=|z^2|$.");
      },
      indices: ["$|z^2|=|z|^2$ : prends la racine carrée.", "$\\arg(z^2)=2\\arg z$ : divise l'angle par 2.", "Deux réponses sont possibles pour l'argument ($z$ et $-z$ ont le même carré)."],
      correction: `$|z|^2=${r * r}$ donc $|z|=${r}$. $2\\arg z\\equiv${texAngle(phi)}\\ (2\\pi)$ donc $\\arg z=${texAngle(demi)}$ ou $${texAngle(demi)}+\\pi$ : deux nombres opposés, de même carré.`,
      solution: `${r} ; ${pi(num, 2 * den)}`,
      fausse: `${r * r} ; ${pi(num, 2 * den)}`,
    };
  },
  // Niveau 5 : carré exact à partir du module et de l'argument
  (g) => {
    const rng = generateur(g * 47 + 5);
    const r = choisir(rng, [2, 3, 4]);
    const [num, den] = choisir(rng, [[1, 6], [1, 3], [2, 3], [-1, 3], [-1, 6], [-2, 3]] as const);
    const th = (num * Math.PI) / den;
    const res = depuisPolaire(r * r, 2 * th);
    return {
      niveau: 5,
      enonce: `Un nombre $z$ a pour module $${r}$ et pour argument $${texAngle(th)}$. Écris $z^2$ sous forme algébrique, en valeurs exactes (par exemple $2+2\\sqrt3\\,i$ s'écrit 2+2√3i) ou décimales.`,
      saisie: { type: "texte", placeholder: "ex. 2+2√3i" },
      verifier: verifComplexe(res, `Le module de $z^2$ est $${r * r}$ et son argument $2\\theta=${texAngle(2 * th)}$ : utilise $\\cos$ et $\\sin$ de cet angle.`, `$z^2=${r * r}\\left(\\cos ${texAngle(2 * th)}+i\\sin ${texAngle(2 * th)}\\right)=${texComplexe(res)}$.`),
      indices: [`$|z^2|=${r * r}$.`, `$\\arg(z^2)=2\\times${texAngle(th)}=${texAngle(2 * th)}$.`, "Utilise les valeurs usuelles de $\\cos$ et $\\sin$ pour les angles multiples de $\\frac\\pi3$ (par exemple $\\frac\\pi3$, $\\frac{2\\pi}3$, $\\frac{4\\pi}3$, $-\\frac\\pi3$)."],
      correction: `$z^2=${r * r}\\left(\\cos ${texAngle(2 * th)}+i\\sin ${texAngle(2 * th)}\\right)=${texComplexe(res)}$.`,
      solution: chaineComplexe(res.re, res.im),
      fausse: String(r * r),
    };
  },
];

const SPEC: ExperienceSpec<P> = {
  id: "carre-complexe",
  objectif: "Observe ce que devient un nombre complexe $z$ quand on le met au carré : le module est élevé au carré, l'argument est doublé, et $z$ et $-z$ ont le même carré.",
  defaut: DEF,
  exemples: [
    { libelle: "z = 1 + i", p: { re: 1, im: 1, voirOppose: false, t: 0 } },
    { libelle: "z = −2 + i", p: { re: -2, im: 1, voirOppose: true, t: 0 } },
    { libelle: "z = 2i", p: { re: 0, im: 2, voirOppose: false, t: 0 } },
    { libelle: "z = 0 (cas limite)", p: { re: 0, im: 0, voirOppose: false, t: 0 } },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  decouvrir: {
    notion: "Le carré d'un nombre complexe $z$ est $z^2=z\\times z$. Dans le plan, au point $M$ d'affixe $z$ correspond le point $N$ d'affixe $z^2$. Pour résoudre $w^2=Z$, il faut d'abord comprendre ce que « mettre au carré » fait au module et à l'argument.",
    situation: "On part d'un point $M(z)$ et on cherche où se trouve $N(z^2)$. Tu peux déplacer $M$ à la souris, au doigt ou avec les flèches du clavier, et suivre l'animation étape par étape.",
    observer: [
      "La distance $ON$ est le carré de la distance $OM$ : $|z^2|=|z|^2$.",
      "L'angle de $\\overrightarrow{ON}$ est le double de celui de $\\overrightarrow{OM}$ : $\\arg(z^2)=2\\arg z$.",
      "Les points $M(z)$ et $M'(-z)$, symétriques par rapport à $O$, ont le même point image $N$.",
      "Pour $z=0$, il n'y a pas d'argument, et $N=O$.",
    ],
    conclusion: "Si $z=r(\\cos\\theta+i\\sin\\theta)$, alors $z^2=r^2(\\cos2\\theta+i\\sin2\\theta)$. Comme $(-z)^2=z^2$, un nombre non nul a toujours deux antécédents par le carré : $z$ et $-z$. C'est pourquoi un complexe non nul a deux racines carrées opposées.",
  },
  guidees: [
    {
      titre: "Le carré de z = 1 + i",
      objectif: "Constater que le module est élevé au carré et l'argument doublé pour $z=1+i$.",
      consigne: "Le réglage de départ est $z=1+i$ : module $\\sqrt2$, argument $45^\\circ$. Déplace le curseur « De z vers z² » de 0 à 1.",
      preset: { re: 1, im: 1, voirOppose: false, t: 0 },
      manipulation: "Fais glisser le curseur « De z vers z² » et regarde le point gris $M_t$ aller de $M$ vers $N$ en tournant. Lis ensuite la valeur de $z^2$ dans les résultats.",
      observation: "Dans quelle direction pointe le vecteur $\\overrightarrow{ON}$ ? Que vaut sa longueur par rapport à $OM$ ?",
      question: { enonce: "Donne $z^2$ sous forme algébrique pour $z=1+i$.", saisie: { type: "texte", placeholder: "ex. 3+4i" }, verifier: verifComplexe(cx(0, 2), "Utilise $(1+i)^2=1+2i+i^2$ avec $i^2=-1$."), solution: "2i", fausse: "2" },
      explication: "Le module de $z$ est $\\sqrt2$, donc celui de $z^2$ est $2$. L'argument $45^\\circ$ est doublé : $90^\\circ$. Le point $N$ est sur l'axe imaginaire, à 2 unités de $O$ : $z^2=2i$.",
      propriete: "(1+i)^2=1+2i+i^2=2i,\\qquad |z^2|=|z|^2,\\quad \\arg(z^2)=2\\arg z",
    },
    {
      titre: "z et −z ont le même carré",
      objectif: "Voir que deux points symétriques par rapport à l'origine ont la même image.",
      consigne: "Le réglage est $z=2+i$ avec le point $M'(-z)$ affiché. Déplace $M$ : que fait $N$ ?",
      preset: { re: 2, im: 1, voirOppose: true, t: 0 },
      manipulation: "Déplace $M$ et observe que $M'$ reste son symétrique par rapport à $O$ ; clique sur « Remplacer z par −z » et regarde si $N$ bouge.",
      observation: "Que se passe-t-il pour le point $N$ quand tu remplaces $z$ par $-z$ ?",
      question: { enonce: "Pour $z=2+i$, donne $(-z)^2$ sous forme algébrique.", saisie: { type: "texte", placeholder: "ex. 3+4i" }, verifier: verifComplexe(cx(3, 4), "Calcule d'abord $z^2=(2+i)^2$ : $(-z)^2$ lui est égal."), solution: "3+4i", fausse: "-3-4i" },
      explication: "$z^2=(2+i)^2=4+4i-1=3+4i$ et $(-z)^2=(-1)^2z^2=z^2$ : $M$ et $M'$ ont la même image $N$.",
      propriete: "(-z)^2=z^2 \\quad\\text{donc}\\quad w^2=Z \\text{ a pour solutions } w \\text{ et } -w",
    },
  ],
  defis,
};

export default function E01(props: PropsExperience16) {
  return <Cadre16 spec={SPEC} {...props} />;
}
export { SPEC };
