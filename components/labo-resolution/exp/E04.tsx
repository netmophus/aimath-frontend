"use client";

import { Arc, Bouton, Curseur, Fleche, PlanSvg, type PointPlan } from "@/components/labo-moivre/ui";
import { Alerte, Legende, Resultats } from "@/components/labo-moivre/lab12/commun";
import Mixte from "@/components/labo-moivre/lab12/Mixte";
import type { DefiGen, Etape, ExperienceSpec, PropsVue, Verdict } from "@/components/labo-moivre/lab12/types";
import { argument, cx, depuisPolaire, enDegres, modC, oppose, type Cx } from "@/lib/complexes";
import { lireReel, texAngle, texNombre, texReel } from "@/lib/complexesTex";
import { estApprochee, exactVrai } from "@/lib/equationsComplexesAffichage";
import { racineCarree } from "@/lib/equationsComplexes";
import { choisir, generateur, reduireAngle } from "@/lib/moivre12/outils";
import { verifAngle, verifChoix, verifReel } from "@/lib/moivre12/reponses";
import { comparerMethodes, procheC, racinesTrigo, tc } from "@/lib/resolution16/racinesCarrees16";
import { bravo, ecrireListe, lireListeComplexes, rate, verifEnsemble } from "@/lib/resolution16/reponses16";
import { COUL16 } from "@/lib/resolution16/registre";
import Cadre16 from "../Cadre16";
import type { PropsExperience16 } from "../Labo16";

interface P {
  r: number;
  /** Argument réglé, en degrés, dans [−270 ; 270] : peut sortir de ]−180 ; 180]. */
  thetaDeg: number;
}

const DEF: P = { r: 4, thetaDeg: 60 };
const BORNE = 7;
const RMAX = 6;
const rad = (d: number) => (d * Math.PI) / 180;
const mk = (r: number, thetaDeg: number): P => ({ r, thetaDeg });
const val = (x: number) => (exactVrai(x) ? texReel(x) : texNombre(x));
const eqv = (x: number) => (exactVrai(x) ? "=" : "\\approx");
const egC = (z: Cx) => (estApprochee(z) ? "\\approx" : "=");

/** Angle en degrés puis, s'il est remarquable, en radians exacts : « 60^\circ = \frac{\pi}{3} ». */
function angDeg(d: number): string {
  const dd = Number(d.toFixed(2));
  const s = texAngle(rad(dd));
  const base = `${texNombre(dd, 2)}^\\circ`;
  return /\\pi/.test(s) ? `${base} = ${s}` : base;
}
/** Angle en radians pour une formule (exact si remarquable, sinon approché). */
function angRad(t: number): string {
  const s = texAngle(t);
  return /\\pi|^0$/.test(s) ? s : `${s}\\text{ rad}`;
}

function Vue({ p, setP, etape }: PropsVue<P>) {
  const t = racinesTrigo(p.r, rad(p.thetaDeg));
  if (!t.ok) return <Alerte>{t.erreur}</Alerte>;
  const libre = etape === null;
  const e = etape ?? 99;
  const points: PointPlan[] = [];
  if (t.nul) {
    points.push({ id: "Z", z: cx(0, 0), couleur: COUL16.donnee, etiquette: "Z = 0 (pas d'argument)", deplacable: libre });
  } else {
    points.push({ id: "Z", z: t.Z, couleur: COUL16.donnee, etiquette: "Z", deplacable: libre });
    if (libre || e >= 5) points.push({ id: "z1", z: t.z1, couleur: COUL16.r1, etiquette: "z₁" });
    if (libre || e >= 6) points.push({ id: "z2", z: t.z2, couleur: COUL16.r2, etiquette: "z₂ = −z₁" });
  }
  const th = rad(p.thetaDeg);
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <PlanSvg
        bornes={{ xmin: -BORNE, xmax: BORNE, ymin: -BORNE, ymax: BORNE }}
        unite={Math.min(30, 330 / (2 * BORNE))}
        etiquette="Plan complexe : Z, son argument, la moitié de cet argument et les deux racines carrées"
        aimant={0.5}
        points={points}
        onDeplacer={
          libre
            ? (id, w) => {
                if (id !== "Z") return;
                const m = Math.min(RMAX, modC(w));
                const a = argument(w);
                setP({ r: Number(m.toFixed(2)), thetaDeg: a === null ? p.thetaDeg : Math.round(enDegres(a)) });
              }
            : undefined
        }
        dessous={(o) => (
          <g>
            {/* coupure de l'argument principal : demi-axe réel négatif */}
            <line x1={o.X(-BORNE)} y1={o.Y(0)} x2={o.X(0)} y2={o.Y(0)} stroke={COUL16.erreur} strokeWidth={2.5} strokeDasharray="1 4" strokeLinecap="round" opacity={0.65} />
            <text x={o.X(-BORNE) + 4} y={o.Y(0) - 22} fontSize={10} fontWeight={700} fill={COUL16.erreur}>
              argument = π ou −π
            </text>
            {!t.nul && (libre || e >= 3) && <circle cx={o.X(0)} cy={o.Y(0)} r={o.L(t.sqrtR)} fill="none" stroke={COUL16.gris} strokeWidth={1.3} strokeDasharray="5 4" />}
            {!t.nul && (libre || e >= 1) && <circle cx={o.X(0)} cy={o.Y(0)} r={o.L(t.r)} fill="none" stroke={COUL16.donnee} strokeWidth={1} strokeDasharray="2 4" opacity={0.6} />}
          </g>
        )}
        dessus={(o) =>
          t.nul ? null : (
            <g>
              {(libre || e >= 1) && <Fleche o={o} de={cx(0, 0)} vers={t.Z} couleur={COUL16.donnee} />}
              {(libre || e >= 2) && <Arc o={o} centre={cx(0, 0)} rayon={Math.min(BORNE * 0.3, Math.max(0.5, t.r * 0.35))} a1={0} a2={th} couleur={COUL16.donnee} epaisseur={2.5} />}
              {(libre || e >= 4) && <Arc o={o} centre={cx(0, 0)} rayon={Math.min(BORNE * 0.18, Math.max(0.35, t.sqrtR * 0.5))} a1={0} a2={th / 2} couleur={COUL16.r1} epaisseur={2.5} />}
              {(libre || e >= 5) && <Fleche o={o} de={cx(0, 0)} vers={t.z1} couleur={COUL16.r1} />}
              {(libre || e >= 6) && <Fleche o={o} de={cx(0, 0)} vers={t.z2} couleur={COUL16.r2} />}
              {(libre || e >= 6) && <Arc o={o} centre={cx(0, 0)} rayon={Math.max(0.5, t.sqrtR * 0.75)} a1={th / 2} a2={th / 2 + Math.PI} couleur={COUL16.r2} epaisseur={2.5} />}
            </g>
          )
        }
      />
      <Legende
        items={[
          { couleur: COUL16.donnee, texte: "Z : module r, argument θ" },
          { couleur: COUL16.r1, texte: "z₁ : module √r, argument θ/2" },
          { couleur: COUL16.r2, texte: "z₂ : argument θ/2 + π (rotation de π)" },
          { couleur: COUL16.erreur, texte: "pointillé rouge : là où l'argument principal saute" },
        ]}
      />
    </div>
  );
}

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  const red = reduireAngle(rad(p.thetaDeg));
  const alt = p.thetaDeg <= -90 ? p.thetaDeg + 360 : p.thetaDeg >= 90 ? p.thetaDeg - 360 : null;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        <Curseur etiquette="Module r de Z" valeur={p.r} min={0} max={RMAX} pas={0.5} decimales={1} onChange={(r) => setP({ ...p, r })} />
        <Curseur etiquette="Argument θ de Z" valeur={p.thetaDeg} min={-270} max={270} pas={1} decimales={0} unite="degrés" onChange={(thetaDeg) => setP({ ...p, thetaDeg })} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Bouton onClick={() => alt !== null && setP({ ...p, thetaDeg: alt })} disabled={alt === null}>
          Changer de détermination (θ ± 360°)
        </Bouton>
        <Bouton onClick={() => setP({ ...p, thetaDeg: Math.round(enDegres(red.reduit)) })} disabled={red.tours === 0}>
          Revenir à l&apos;argument principal
        </Bouton>
      </div>
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  const t = racinesTrigo(p.r, rad(p.thetaDeg));
  if (!t.ok) return <Alerte>{t.erreur}</Alerte>;
  if (t.nul) {
    return (
      <Resultats
        items={[
          { e: "Z", tex: "Z = 0" },
          { e: "Argument", tex: "\\text{non défini : 0 n'a pas d'argument}" },
          { e: "Méthode trigonométrique", tex: "\\text{impossible pour } Z=0" },
          { e: "Racine carrée", tex: "w^2=0 \\iff w=0 \\quad(\\text{une seule racine})" },
        ]}
      />
    );
  }
  const comp = comparerMethodes(t.Z.re, t.Z.im);
  const alg = racineCarree(t.Z.re, t.Z.im);
  const th = rad(p.thetaDeg);
  const dp = enDegres(t.thetaPrincipal);
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Resultats
        items={[
          { e: "Z : forme trigonométrique", tex: `Z = ${val(t.r)}\\left(\\cos ${angRad(th)} + i\\sin ${angRad(th)}\\right) ${egC(t.Z)} ${tc(t.Z)}` },
          { e: "Module des racines : √r", tex: `\\sqrt{r} ${eqv(t.sqrtR)} ${val(t.sqrtR)}` },
          { e: "Argument de z₁ : θ/2", tex: `\\dfrac{\\theta}{2} = ${angDeg(p.thetaDeg / 2)}` },
          { e: "Racine z₁", tex: `z_1 ${egC(t.z1)} ${tc(t.z1)}` },
          { e: "Racine z₂ : rotation de π", tex: `z_2 = z_1 e^{i\\pi} = -z_1 ${egC(t.z2)} ${tc(t.z2)}` },
          { e: "Argument de z₂ réduit", tex: `\\arg z_2 \\equiv \\dfrac{\\theta}{2}+\\pi = ${angDeg(enDegres(t.arg2))}\\ (2\\pi)` },
          { e: "Méthode algébrique", tex: alg.ok ? `\\delta ${egC(alg.delta)} ${tc(alg.delta)}\\ ;\\ ${comp?.accord ? "\\text{mêmes racines}\\ \\checkmark" : "\\text{écart}\\ \\times"}` : "" },
        ]}
      />
      <div role="status" className={`rounded-lg border px-3 py-2 text-sm ${t.horsPrincipal ? "border-amber-300 bg-amber-50 text-amber-900" : "border-fh-sable bg-white text-fh-ardoise"}`}>
        {t.horsPrincipal ? (
          <Mixte
            className="inline"
            t={`Détermination : $\\theta=${texNombre(p.thetaDeg, 1)}^\\circ$ sort de $]-180^\\circ\\,;180^\\circ]$. L'argument principal de $Z$ est $${texNombre(dp, 1)}^\\circ$. Avec lui, la racine à partie réelle positive est $${tc(t.z1Principal)}$ : on obtient $-z_1$ au lieu de $z_1$. Les deux racines sont échangées, mais l'ensemble des racines ne change pas.`}
          />
        ) : (
          <Mixte className="inline" t={`Détermination : $\\theta=${texNombre(p.thetaDeg, 1)}^\\circ$ est l'argument principal de $Z$ ; $z_1$ est la racine de partie réelle positive (ou nulle). Si $\\theta$ franchit $180^\\circ$, l'argument principal saute à $-180^\\circ$ et $z_1$ devient $-z_1$.`} />
        )}
      </div>
    </div>
  );
}

function etapes(p: P): Etape[] {
  const t = racinesTrigo(p.r, rad(p.thetaDeg));
  if (!t.ok) return [];
  if (t.nul) {
    return [
      { que: "On place le point $Z=0$.", pourquoi: "On examine d'abord le cas où la méthode trigonométrique ne s'applique pas.", obtient: "$Z$ est l'origine $O$.", tex: ["Z=0"] },
      { que: "On cherche le module $r$ de $Z$.", pourquoi: "Le module est la distance $OZ$.", obtient: "$r=|Z|=0$.", tex: ["r=|Z|=0"] },
      { que: "On cherche l'argument de $Z$.", pourquoi: "Un argument est l'angle de $\\overrightarrow{OZ}$ avec l'axe réel : le vecteur nul n'a pas de direction.", obtient: "Le nombre $0$ n'a pas d'argument : on n'en calcule jamais.", tex: ["\\arg 0\\ \\text{n'existe pas}"] },
      { que: "On renonce à la forme trigonométrique.", pourquoi: "La formule $\\sqrt r\\,(\\cos\\frac\\theta2+i\\sin\\frac\\theta2)$ a besoin de $\\theta$.", obtient: "On utilise $w^2=0$.", tex: ["w^2=0"] },
      { que: "On conclut.", pourquoi: "Un produit de complexes est nul seulement si un facteur est nul : $w\\times w=0$ donne $w=0$.", obtient: "$Z=0$ n'a qu'une racine carrée : $0$.", tex: ["w^2=0\\iff w=0"] },
    ];
  }
  const alg = racineCarree(t.Z.re, t.Z.im);
  const comp = comparerMethodes(t.Z.re, t.Z.im);
  const th = rad(p.thetaDeg);
  const liste: Etape[] = [
    { que: "On place $Z$ à partir de son module $r$ et de son argument $\\theta$.", pourquoi: "La forme trigonométrique est la donnée de départ : $Z=r(\\cos\\theta+i\\sin\\theta)$.", obtient: `$r${eqv(t.r)}${val(t.r)}$ et $\\theta=${angDeg(p.thetaDeg)}$.`, tex: [`Z=${val(t.r)}\\left(\\cos ${angRad(th)}+i\\sin ${angRad(th)}\\right)`] },
    { que: "On marque l'argument $\\theta$ de $Z$ sur la figure.", pourquoi: "On veut chercher $w$ tel que $w^2=Z$ ; en écrivant $w=\\rho(\\cos\\varphi+i\\sin\\varphi)$, on aura $w^2=\\rho^2(\\cos2\\varphi+i\\sin2\\varphi)$.", obtient: "Il faut donc $\\rho^2=r$ et $2\\varphi\\equiv\\theta\\ (2\\pi)$.", tex: ["w=\\rho(\\cos\\varphi+i\\sin\\varphi)\\Rightarrow w^2=\\rho^2(\\cos2\\varphi+i\\sin2\\varphi)"] },
    { que: "On prend la racine carrée du module.", pourquoi: "Le module d'un carré est le carré du module : $\\rho^2=r$ avec $\\rho>0$.", obtient: `$\\rho=\\sqrt r ${eqv(t.sqrtR)} ${val(t.sqrtR)}$ (cercle en pointillé gris).`, tex: [`\\rho=\\sqrt{r} ${eqv(t.sqrtR)} ${val(t.sqrtR)}`] },
    { que: "On divise l'argument par 2.", pourquoi: "$2\\varphi=\\theta$ donne $\\varphi=\\frac\\theta2$ (à $\\pi$ près, car $2\\varphi$ est défini à $2\\pi$ près).", obtient: `$\\varphi=\\dfrac{\\theta}{2}=${angDeg(p.thetaDeg / 2)}$.`, tex: [`\\varphi=\\dfrac{\\theta}{2}=${angDeg(p.thetaDeg / 2)}`] },
    { que: "On écrit la première racine $z_1$.", pourquoi: "Elle a pour module $\\sqrt r$ et pour argument $\\frac\\theta2$.", obtient: `$z_1=\\sqrt r\\left(\\cos\\frac\\theta2+i\\sin\\frac\\theta2\\right) ${egC(t.z1)} ${tc(t.z1)}$.`, tex: [`z_1=\\sqrt{r}\\left(\\cos\\dfrac{\\theta}{2}+i\\sin\\dfrac{\\theta}{2}\\right) ${egC(t.z1)} ${tc(t.z1)}`] },
    { que: "On obtient la seconde racine par une rotation de $\\pi$.", pourquoi: "Ajouter $\\pi$ à l'argument de $z_1$ donne $\\varphi+\\pi$, et $2(\\varphi+\\pi)=2\\varphi+2\\pi$ : même carré.", obtient: `$z_2=\\sqrt r\\,e^{i(\\theta/2+\\pi)}=-z_1 ${egC(t.z2)} ${tc(t.z2)}$.`, tex: [`z_2=-z_1 ${egC(t.z2)} ${tc(t.z2)}`] },
    { que: "On compare avec la méthode algébrique.", pourquoi: "Deux méthodes correctes donnent les mêmes racines, au signe près : le contrôle protège des erreurs.", obtient: `La méthode algébrique donne $\\delta ${alg.ok ? `${egC(alg.delta)} ${tc(alg.delta)}` : ""}$ et $-\\delta$ : mêmes racines ${comp?.accord ? "✓" : "✗"}.`, tex: [alg.ok ? `\\delta ${egC(alg.delta)} ${tc(alg.delta)}\\ \\text{ou}\\ -\\delta` : "\\delta"] },
  ];
  if (t.horsPrincipal) {
    liste.push({
      que: "On change de détermination : on remplace $\\theta$ par l'argument principal.",
      pourquoi: `$\\theta=${texNombre(p.thetaDeg, 1)}^\\circ$ n'est pas dans $]-180^\\circ\\,;180^\\circ]$ : l'argument principal est $${texNombre(enDegres(t.thetaPrincipal), 1)}^\\circ$, qui diffère de $\\theta$ de $${t.tours}\\times360^\\circ$.`,
      obtient: `La moitié est décalée de $${t.tours}\\times180^\\circ$ : $z_1$ devient $-z_1$ (la racine de partie réelle positive est $${tc(t.z1Principal)}$). Les racines sont échangées, l'ensemble ne change pas.`,
      tex: [`\\dfrac{\\theta}{2}=\\dfrac{\\theta_{\\text{princ.}}}{2}+${t.tours}\\pi \\Rightarrow z_1=-z_1^{\\text{princ.}}`],
    });
  }
  return liste;
}

/** Vérificateur d'un ensemble de racines avec messages ciblés sur les confusions courantes de la méthode trigonométrique. */
function verifRacinesTrigo(att: Cx[], r: number, th: number, lisible: string): (s: string) => Verdict {
  const base = verifEnsemble(att, "Vérifie : module $\\sqrt r$ et argument $\\theta/2$, puis l'opposé.", lisible);
  return (s) => {
    const v = base(s);
    if (v.ok) return v;
    const l = lireListeComplexes(s);
    if (!l.ok) return v;
    const sr = Math.sqrt(r);
    for (const w of l.valeurs) {
      if (procheC(w, depuisPolaire(sr, th), 5e-3) || procheC(w, depuisPolaire(sr, th + Math.PI), 5e-3)) return rate("Tu as pris le bon module mais l'angle $\\theta$ entier : il faut diviser l'argument par 2 ($\\theta/2$).");
      if (procheC(w, depuisPolaire(r, th / 2), 5e-3) || procheC(w, depuisPolaire(r, th / 2 + Math.PI), 5e-3)) return rate("L'argument $\\theta/2$ est bon mais le module ne l'est pas : le module de la racine est $\\sqrt r$, pas $r$.");
    }
    return v;
  };
}

const defis: DefiGen[] = [
  // Niveau 1 : prédire le module des racines
  (g) => {
    const rng = generateur(g * 101 + 1);
    const s = choisir(rng, [2, 3, 4, 5, 6, 7]);
    const [num, den] = choisir(rng, [[1, 3], [2, 3], [1, 4], [-1, 3], [5, 6]] as const);
    return {
      niveau: 1,
      enonce: `Un nombre complexe $Z$ a pour module $${s * s}$ et pour argument $${texAngle((num * Math.PI) / den)}$. Quel est le module de chacune de ses racines carrées ?`,
      saisie: { type: "texte", placeholder: "un nombre" },
      verifier: (x) => {
        const l = lireReel(x);
        if (l.ok && Math.abs(l.valeur - s) < 1e-9) return bravo(`$|w|=\\sqrt{${s * s}}=${s}$.`);
        if (l.ok && Math.abs(l.valeur - s * s) < 1e-9) return rate(`$${s * s}$ est le module de $Z$. Si $w^2=Z$, alors $|w|^2=|Z|$ : le module de $w$ est la racine carrée de $|Z|$.`);
        if (l.ok && Math.abs(l.valeur - (s * s) / 2) < 1e-9) return rate("Le module n'est pas divisé par 2 : c'est l'argument qui est divisé par 2. Pour le module, on prend la racine carrée.");
        return verifReel(s, "Si $w^2=Z$, alors $|w|^2=|Z|$ : prends la racine carrée du module de $Z$.", `$|w|=\\sqrt{${s * s}}=${s}$.`)(x);
      },
      indices: ["$|w^2|=|w|^2$.", "Cherche le nombre positif dont le carré est le module de $Z$."],
      correction: `$|w|^2=|Z|=${s * s}$ donc $|w|=\\sqrt{${s * s}}=${s}$. L'argument n'intervient pas dans le module.`,
      solution: String(s),
      fausse: String(s * s),
    };
  },
  // Niveau 2 : argument de la seconde racine (rotation de π)
  (g) => {
    const rng = generateur(g * 103 + 2);
    const k = choisir(rng, [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]);
    const th = (k * Math.PI) / 6;
    const demi = th / 2;
    const att = reduireAngle(demi + Math.PI).reduit;
    const v = verifAngle(att, "Pars de $\\frac\\theta2$ et ajoute $\\pi$, puis ramène l'angle dans $]-\\pi\\,;\\pi]$.", `$\\arg z_2\\equiv\\frac\\theta2+\\pi=${texAngle(att)}$.`, true);
    return {
      niveau: 2,
      enonce: `Un nombre $Z$ a pour argument $\\theta=${texAngle(th)}$. Sa première racine carrée $z_1$ a pour argument $\\dfrac{\\theta}{2}$. Donne l'argument de la seconde racine $z_2$, dans $]-\\pi\\,;\\pi]$ (par exemple 2π/3 ou -π/4).`,
      saisie: { type: "texte", placeholder: "ex. -π/4" },
      verifier: (x) => {
        const b = v(x);
        if (b.ok) return b;
        return verifAngle(demi, "", "", true)(x).ok ? rate("C'est l'argument de $z_1$. La seconde racine s'obtient par une rotation de $\\pi$ : ajoute $\\pi$.") : b;
      },
      indices: ["$z_2=-z_1$ : le point opposé est tourné de $\\pi$.", "Ajoute $\\pi$ à $\\frac\\theta2$ puis retire $2\\pi$ si l'angle dépasse $\\pi$."],
      correction: `$\\dfrac\\theta2=${texAngle(demi)}$ ; on ajoute $\\pi$ : $${texAngle(demi + Math.PI)}$ ; dans $]-\\pi\\,;\\pi]$ cela donne $${texAngle(att)}$.`,
      solution: `${att / Math.PI}π`,
      fausse: `${demi / Math.PI}π`,
    };
  },
  // Niveau 3 : changement de détermination (choix unique)
  (g) => {
    const rng = generateur(g * 107 + 3);
    const [num, den] = choisir(rng, [[-5, 6], [-3, 4], [-2, 3], [-3, 5]] as const);
    const thP = (num * Math.PI) / den;
    const thH = thP + 2 * Math.PI;
    const opts = [
      { id: "a", libelle: "Elles sont égales.", expl: `Non : $\\frac{\\theta'}{2}=\\frac{\\theta}{2}+\\pi$, donc $z_1'$ est tourné de $\\pi$ par rapport à $z_1$ : ils sont opposés, pas égaux.` },
      { id: "b", libelle: "Elles sont opposées : l'ensemble des deux racines est le même.", expl: `Oui : $\\frac{\\theta'}{2}=\\frac{\\theta}{2}+\\pi$, donc $z_1'=-z_1$. Chaque méthode trouve les deux racines $\\pm z_1$ : seule l'étiquette « première » change.` },
      { id: "c", libelle: "Elles sont conjuguées.", expl: "Non : des conjuguées ont des arguments opposés ($-\\varphi$ et $\\varphi$), ici les arguments diffèrent de $\\pi$." },
      { id: "d", libelle: "L'une des deux méthodes est fausse.", expl: "Non : les deux sont correctes. Les racines carrées sont définies par $w^2=Z$ et le choix de l'argument de $Z$ (à $2\\pi$ près) n'y change rien." },
    ];
    const ordre = [...opts].sort(() => rng() - 0.5);
    return {
      niveau: 3,
      enonce: `Un nombre $Z$ non nul a pour argument principal $\\theta=${texAngle(thP)}$. Léa prend $\\theta$ et en déduit une racine $z_1$ d'argument $\\dfrac{\\theta}{2}$. Malik prend l'argument $\\theta'=\\theta+2\\pi=${texAngle(thH)}$ et en déduit une racine $z_1'$ d'argument $\\dfrac{\\theta'}{2}$. Que peut-on dire de $z_1$ et $z_1'$ ?`,
      saisie: { type: "choix", options: ordre.map((o) => ({ id: o.id, libelle: o.libelle })) },
      verifier: verifChoix("b", Object.fromEntries(opts.map((o) => [o.id, o.expl]))),
      indices: ["Compare $\\frac{\\theta'}{2}$ et $\\frac{\\theta}{2}$ : de combien diffèrent-ils ?", "Un angle qui augmente de $\\pi$ correspond à une rotation de centre $O$ et d'angle $\\pi$."],
      correction: `$\\dfrac{\\theta'}{2}=\\dfrac{\\theta}{2}+\\pi$ : $z_1'=-z_1$. Les deux élèves trouvent les mêmes racines $\\{z_1\\,;-z_1\\}$ ; l'ordre est simplement échangé. Le saut de l'argument principal en $\\pm\\pi$ échange $z_1$ et $z_2$.`,
      solution: "b",
      fausse: "a",
    };
  },
  // Niveau 4 : résolution à partir de la forme trigonométrique
  (g) => {
    const rng = generateur(g * 109 + 4);
    const s = choisir(rng, [2, 3, 4, 6]);
    const [num, den] = choisir(rng, [[1, 3], [2, 3], [-1, 3], [-2, 3], [1, 2], [-1, 2], [1, 1]] as const);
    const th = (num * Math.PI) / den;
    const z1 = depuisPolaire(s, th / 2);
    const att = [z1, oppose(z1)];
    const Z = depuisPolaire(s * s, th);
    return {
      niveau: 4,
      enonce: `Soit $Z=${s * s}\\left(\\cos ${texAngle(th)}+i\\sin ${texAngle(th)}\\right)$. Détermine ses racines carrées en forme algébrique (valeurs exactes, par exemple 1+√3i, ou décimales), séparées par « ; ».`,
      saisie: { type: "texte", placeholder: "ex. 7-2i ; -7+2i" },
      verifier: verifRacinesTrigo(att, s * s, th, `$z_1=${s}\\left(\\cos ${texAngle(th / 2)}+i\\sin ${texAngle(th / 2)}\\right)=${tc(z1)}$ et $z_2=-z_1$. Vérification : $z_1^2=${tc(Z)}=Z$.`),
      indices: [`Module des racines : $\\sqrt{${s * s}}=${s}$.`, `Argument de $z_1$ : $\\dfrac12\\times${texAngle(th)}=${texAngle(th / 2)}$.`, "La seconde racine est $-z_1$."],
      correction: `$z_1=${s}\\left(\\cos ${texAngle(th / 2)}+i\\sin ${texAngle(th / 2)}\\right)=${tc(z1)}$ et $z_2=-z_1=${tc(att[1])}$.`,
      solution: ecrireListe(att),
      fausse: ecrireListe([depuisPolaire(s, th), depuisPolaire(s, th + Math.PI)]),
    };
  },
  // Niveau 5 : Z en forme algébrique → module, argument, racines
  (g) => {
    const rng = generateur(g * 113 + 5);
    const r = choisir(rng, [2, 4, 8, 16, 18]);
    const [num, den] = choisir(rng, [[1, 3], [2, 3], [-1, 3], [-2, 3]] as const);
    const th = (num * Math.PI) / den;
    const Z = depuisPolaire(r, th);
    const z1 = depuisPolaire(Math.sqrt(r), th / 2);
    const att = [z1, oppose(z1)];
    return {
      niveau: 5,
      enonce: `Soit $Z=${tc(Z)}$. Calcule son module et son argument, puis détermine ses racines carrées par la forme trigonométrique. Donne-les en forme algébrique (valeurs exactes, par exemple √6+√2i, ou décimales), séparées par « ; ».`,
      saisie: { type: "texte", placeholder: "ex. 5+4i ; -5-4i" },
      verifier: verifRacinesTrigo(att, r, th, `$|Z|=${r}$, $\\arg Z=${texAngle(th)}$ ; $z_1=${tc(z1)}$ et $z_2=-z_1$.`),
      indices: [`Le module est $|Z|=\\sqrt{a^2+b^2}$ : ici $${r}$.`, `$\\cos\\theta=\\dfrac{\\text{partie réelle}}{|Z|}$ donne $|\\theta|=${texAngle(Math.abs(th))}$ ; le signe de la partie imaginaire donne le signe de $\\theta$.`, "Module des racines : $\\sqrt{|Z|}$ ; argument : $\\theta/2$."],
      correction: `$|Z|=${r}$ et $\\arg Z=${texAngle(th)}$. Donc $z_1=\\sqrt{${r}}\\left(\\cos ${texAngle(th / 2)}+i\\sin ${texAngle(th / 2)}\\right)=${tc(z1)}$ et $z_2=-z_1=${tc(att[1])}$. Contrôle : $z_1^2=${tc(Z)}$.`,
      solution: ecrireListe(att),
      fausse: ecrireListe([depuisPolaire(Math.sqrt(r), th), depuisPolaire(Math.sqrt(r), th + Math.PI)]),
    };
  },
];

const SPEC: ExperienceSpec<P> = {
  id: "racines-trigonometrique",
  objectif: "Règle le module et l'argument de $Z$ : les racines carrées ont pour module $\\sqrt r$ et pour argument $\\frac\\theta2$ (puis $\\frac\\theta2+\\pi$). Observe aussi ce qui se passe quand l'argument franchit $\\pi$.",
  defaut: DEF,
  exemples: [
    { libelle: "r = 4, θ = 60°", p: mk(4, 60) },
    { libelle: "r = 9, θ = 120°", p: mk(9, 120) },
    { libelle: "r = 4, θ = −90°", p: mk(4, -90) },
    { libelle: "θ = 179° (juste avant π)", p: mk(4, 179) },
    { libelle: "θ = 181° (juste après π)", p: mk(4, 181) },
    { libelle: "Z = 0 (pas d'argument)", p: mk(0, 0) },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  decouvrir: {
    notion: "Si $Z=r(\\cos\\theta+i\\sin\\theta)$ avec $r>0$, on cherche $w=\\rho(\\cos\\varphi+i\\sin\\varphi)$ tel que $w^2=Z$. Comme $w^2=\\rho^2(\\cos2\\varphi+i\\sin2\\varphi)$, il suffit de prendre $\\rho=\\sqrt r$ et $\\varphi=\\frac\\theta2$.",
    situation: "Prends $Z$ de module $4$ et d'argument $60^\\circ$. Où se trouvent ses racines carrées ? Suis les étapes, puis fais varier l'argument jusqu'à franchir $180^\\circ$.",
    observer: [
      "Le module des racines est la racine carrée de $r$, leur argument est la moitié de $\\theta$.",
      "La seconde racine s'obtient par une rotation de $\\pi$ : $z_2=-z_1$.",
      "Quand $\\theta$ passe de $179^\\circ$ à $181^\\circ$, l'argument principal saute de $180^\\circ$ à $-179^\\circ$ : $z_1$ devient $-z_1$, mais l'ensemble des deux racines ne change pas.",
      "Pour $Z=0$, il n'y a pas d'argument : cette méthode ne s'applique pas, la racine est $0$.",
    ],
    conclusion: "Les racines carrées de $Z=r(\\cos\\theta+i\\sin\\theta)$ ($r>0$) sont $\\sqrt r\\left(\\cos\\frac\\theta2+i\\sin\\frac\\theta2\\right)$ et son opposé. Changer $\\theta$ en $\\theta+2\\pi$ échange les deux racines sans changer l'ensemble. La méthode algébrique donne les mêmes racines : elle sert de contrôle.",
  },
  guidees: [
    {
      titre: "Z de module 4 et d'argument 60°",
      objectif: "Passer du module et de l'argument de $Z$ à ceux de ses racines carrées.",
      consigne: "Le réglage est $r=4$ et $\\theta=60^\\circ$. Regarde l'arc orange : c'est la moitié de l'arc bleu.",
      preset: mk(4, 60),
      manipulation: "Change $\\theta$ avec le curseur et vérifie que l'arc orange reste la moitié de l'arc bleu. Change $r$ et vérifie que le cercle pointillé gris a pour rayon $\\sqrt r$.",
      observation: "Que valent le module et l'argument de $z_1$ par rapport à ceux de $Z$ ? Où se trouve $z_2$ ?",
      question: { enonce: "Quel est l'argument de $z_1$, en radians (par exemple π/4) ?", saisie: { type: "texte", placeholder: "ex. π/4" }, verifier: verifAngle(Math.PI / 6, "L'argument de $z_1$ est la moitié de celui de $Z$ ($60^\\circ=\\frac\\pi3$).", "", true), solution: "π/6", fausse: "π/3" },
      explication: "$\\arg Z=60^\\circ=\\frac\\pi3$ donc $\\arg z_1=\\frac\\pi6=30^\\circ$, et $|z_1|=\\sqrt4=2$ : $z_1=2\\left(\\cos\\frac\\pi6+i\\sin\\frac\\pi6\\right)=\\sqrt3+i$. L'autre racine est $-\\sqrt3-i$.",
      propriete: "w^2=r(\\cos\\theta+i\\sin\\theta)\\iff w=\\pm\\sqrt r\\left(\\cos\\dfrac{\\theta}{2}+i\\sin\\dfrac{\\theta}{2}\\right)",
    },
    {
      titre: "Franchir π : changement de détermination",
      objectif: "Voir ce qui se passe quand l'argument de $Z$ dépasse $\\pi$.",
      consigne: "Le réglage est $r=4$ et $\\theta=190^\\circ$, qui n'est pas l'argument principal : $190^\\circ\\equiv-170^\\circ$.",
      preset: mk(4, 190),
      manipulation: "Lis dans les résultats la racine $z_1$ obtenue avec $190^\\circ$. Clique sur « Revenir à l'argument principal » ($-170^\\circ$) et regarde de nouveau $z_1$.",
      observation: "Les points $Z$ sont-ils les mêmes ? Que deviennent $z_1$ et $z_2$ ?",
      question: {
        enonce: "Avec $\\theta=190^\\circ$, $z_1$ a pour argument $95^\\circ$ ; avec $\\theta=-170^\\circ$, il a pour argument $-85^\\circ$. Que peut-on dire des deux racines obtenues ?",
        saisie: { type: "choix", options: [{ id: "a", libelle: "Elles sont égales" }, { id: "b", libelle: "Elles sont opposées : même ensemble de racines" }, { id: "c", libelle: "Elles sont conjuguées" }] },
        verifier: verifChoix("b", { a: "Non : $95^\\circ$ et $-85^\\circ$ diffèrent de $180^\\circ$, pas de $0$.", b: "Les arguments diffèrent de $180^\\circ=\\pi$ : les nombres sont opposés.", c: "Non : des conjugués auraient des arguments opposés, par exemple $95^\\circ$ et $-95^\\circ$." }),
        solution: "b",
        fausse: "a",
      },
      explication: "$Z$ est le même point : $190^\\circ$ et $-170^\\circ$ diffèrent de $360^\\circ$. Mais les moitiés diffèrent de $180^\\circ$ : $z_1$ devient $-z_1$. L'ensemble $\\{z_1\\,;-z_1\\}$ reste le même.",
      propriete: "\\theta\\mapsto\\theta+2\\pi\\ \\Longrightarrow\\ \\dfrac{\\theta}{2}\\mapsto\\dfrac{\\theta}{2}+\\pi,\\quad z_1\\mapsto -z_1",
    },
  ],
  defis,
};

export default function E04(props: PropsExperience16) {
  return <Cadre16 spec={SPEC} {...props} />;
}
export { SPEC };
