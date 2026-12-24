"use client";

import { Curseur, PlanSvg, type PointPlan } from "@/components/labo-moivre/ui";
import { Alerte, Legende, Resultats } from "@/components/labo-moivre/lab12/commun";
import Mixte from "@/components/labo-moivre/lab12/Mixte";
import type { DefiGen, Etape, ExperienceSpec, PropsVue, Verdict } from "@/components/labo-moivre/lab12/types";
import { cx, oppose, type Cx } from "@/lib/complexes";
import { lireComplexe, lireReel, texNombre, texReel } from "@/lib/complexesTex";
import { estApprochee } from "@/lib/equationsComplexesAffichage";
import { choisir, entierEntre, generateur } from "@/lib/moivre12/outils";
import { verifChoix } from "@/lib/moivre12/reponses";
import { diagnostiquerCouple, diagnostiquerRacines, identification, procheC, tc, texIdentification, verifPaire, type Identification } from "@/lib/resolution16/racinesCarrees16";
import { bravo, ecrireListe, lireListeComplexes, rate } from "@/lib/resolution16/reponses16";
import { COUL16 } from "@/lib/resolution16/registre";
import Cadre16 from "../Cadre16";
import type { PropsExperience16 } from "../Labo16";

interface P {
  A: number;
  B: number;
  /** Signes choisis pour x et y (mode Manipuler). */
  sx: 1 | -1;
  sy: 1 | -1;
  /** Montrer les deux vraies racines. */
  solution: boolean;
}

const DEF: P = { A: -3, B: 4, sx: 1, sy: 1, solution: false };
const BORNE = 6.5;
const MAXZ = 6;
const mk = (A: number, B: number): P => ({ A, B, sx: 1, sy: 1, solution: false });
const sgn = (v: number) => (v > 0 ? "+" : v < 0 ? "−" : "0");

type IdOk = Extract<Identification, { ok: true }>;

function Vue({ p, setP, etape }: PropsVue<P>) {
  const id = identification(p.A, p.B);
  if (!id.ok) return <Alerte>{id.erreur}</Alerte>;
  const libre = etape === null;
  const e = etape ?? 99;
  const rayon = Math.sqrt(id.m);
  const nul = id.cas === "nul";
  // candidats sans doublons (Z réel : un des deux nombres est nul)
  const vus = new Set<string>();
  const cands = id.candidats.filter((c) => {
    const k = `${c.x.toFixed(9)}|${c.y.toFixed(9)}`;
    if (vus.has(k)) return false;
    vus.add(k);
    return true;
  });
  const choisi = cx(p.sx * id.xAbs, p.sy * id.yAbs);
  const montrerCercle = libre || e >= 3;
  const montrerRect = (libre || e >= 5) && !nul;
  const montrerCandidats = (libre || e >= 5) && !nul;
  const trier = libre ? p.solution : e >= 6;
  const points: PointPlan[] = [{ id: "Z", z: cx(p.A, p.B), couleur: COUL16.donnee, etiquette: "Z", deplacable: libre }];
  if (montrerCandidats) {
    let n1 = 0;
    for (const c of cands) {
      const w = cx(c.x, c.y);
      if (libre && !p.solution && procheC(w, choisi, 1e-9)) continue; // remplacé par le choix de l'élève
      const etiq = `(${sgn(c.x)};${sgn(c.y)})${trier && !c.compatible ? " ✗" : ""}`;
      let couleur: string = COUL16.gris;
      let label = etiq;
      if (trier && c.compatible) {
        n1 += 1;
        couleur = n1 === 1 ? COUL16.r1 : COUL16.r2;
        label = `w${n1 === 1 ? "₁" : "₂"} ✓`;
      } else if (trier) couleur = COUL16.erreur;
      points.push({ id: `c${points.length}`, z: w, couleur, etiquette: label });
    }
  }
  if (libre && !p.solution && !nul) points.push({ id: "choix", z: choisi, couleur: COUL16.r3, etiquette: `ton choix (${sgn(choisi.re)};${sgn(choisi.im)})` });
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <PlanSvg
        bornes={{ xmin: -BORNE, xmax: BORNE, ymin: -BORNE, ymax: BORNE }}
        unite={Math.min(40, 330 / (2 * BORNE))}
        etiquette="Plan complexe : Z et les quatre candidats x plus i y, dont deux seulement ont le bon signe pour xy"
        aimant={1}
        points={points}
        onDeplacer={
          libre
            ? (idp, w) => {
                if (idp !== "Z") return;
                setP({ ...p, A: Math.max(-MAXZ, Math.min(MAXZ, w.re)), B: Math.max(-MAXZ, Math.min(MAXZ, w.im)) });
              }
            : undefined
        }
        dessous={(o) => (
          <g>
            {montrerCercle && !nul && <circle cx={o.X(0)} cy={o.Y(0)} r={o.L(rayon)} fill="none" stroke={COUL16.gris} strokeWidth={1.3} strokeDasharray="5 4" />}
            {montrerRect && (
              <rect x={o.X(-id.xAbs)} y={o.Y(id.yAbs)} width={o.L(2 * id.xAbs)} height={o.L(2 * id.yAbs)} fill="none" stroke={COUL16.gris} strokeWidth={1} strokeDasharray="2 3" />
            )}
          </g>
        )}
      />
      <Legende
        items={[
          { couleur: COUL16.donnee, texte: "Z (donnée)" },
          { couleur: COUL16.gris, texte: "candidats (±|x| ; ±|y|), cercle x²+y² = |Z|" },
          { couleur: COUL16.r1, texte: "w₁ (racine)" },
          { couleur: COUL16.r2, texte: "w₂ = −w₁ (racine)" },
          { couleur: COUL16.erreur, texte: "✗ signe de xy incompatible avec B" },
        ]}
      />
    </div>
  );
}

function Signe({ etiquette, valeur, onChange }: { etiquette: string; valeur: 1 | -1; onChange: (v: 1 | -1) => void }) {
  const b = (v: 1 | -1, t: string) => (
    <button
      type="button"
      aria-pressed={valeur === v}
      onClick={() => onChange(v)}
      className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border px-3 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${
        valeur === v ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-fh-bleu-vif/40 bg-white text-fh-bleu-vif hover:bg-fh-bleu-vif/10"
      }`}
    >
      {t}
    </button>
  );
  return (
    <div role="group" aria-label={etiquette} className="flex items-center gap-1.5">
      <span className="text-xs font-semibold text-fh-ardoise/80">{etiquette}</span>
      {b(1, "+")}
      {b(-1, "−")}
    </div>
  );
}

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap gap-3">
        <Curseur etiquette="Partie réelle A de Z" valeur={p.A} min={-MAXZ} max={MAXZ} pas={1} decimales={1} onChange={(A) => setP({ ...p, A })} />
        <Curseur etiquette="Partie imaginaire B de Z" valeur={p.B} min={-MAXZ} max={MAXZ} pas={1} decimales={1} onChange={(B) => setP({ ...p, B })} />
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <Signe etiquette="Signe de x :" valeur={p.sx} onChange={(sx) => setP({ ...p, sx })} />
        <Signe etiquette="Signe de y :" valeur={p.sy} onChange={(sy) => setP({ ...p, sy })} />
        <label className="flex min-h-11 items-center gap-2 text-sm text-fh-ardoise">
          <input type="checkbox" checked={p.solution} onChange={(ev) => setP({ ...p, solution: ev.target.checked })} className="h-5 w-5" />
          Montrer le tri des signes
        </label>
      </div>
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  const id = identification(p.A, p.B);
  if (!id.ok) return <Alerte>{id.erreur}</Alerte>;
  const t = texIdentification(id);
  const ap = t.approche ? "\\approx" : "=";
  const choisi = { x: p.sx * id.xAbs, y: p.sy * id.yAbs };
  const d = diagnostiquerCouple(p.A, p.B, choisi.x, choisi.y);
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Resultats
        items={[
          { e: "Système obtenu", tex: `x^2-y^2=${texReel(p.A)}\\ ;\\ 2xy=${texReel(p.B)}` },
          { e: "Module", tex: `x^2+y^2=|Z|=${t.m}${id.mEntier === null ? ` \\approx ${texNombre(id.m, 3)}` : ""}` },
          { e: "Carrés x² et y²", tex: `x^2 ${ap} ${t.x2}\\ ;\\ y^2 ${ap} ${t.y2}` },
          { e: "Valeurs de |x| et |y|", tex: `|x| ${ap} ${t.x}\\ ;\\ |y| ${ap} ${t.y}` },
          { e: `Signe de B : ${id.signeB > 0 ? "B > 0" : id.signeB < 0 ? "B < 0" : "B = 0"}`, tex: id.signeB === 0 ? "xy=0" : `xy ${id.signeB > 0 ? ">" : "<"} 0` },
          { e: "Racines", tex: id.cas === "nul" ? "w=0" : `w_1 ${estApprochee(id.w1) ? "\\approx" : "="} ${tc(id.w1)},\\ w_2=-w_1` },
        ]}
      />
      {id.cas !== "nul" && (
        <div role="status" className={`rounded-lg border px-3 py-2 text-sm ${d.ok ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-red-200 bg-red-50 text-red-900"}`}>
          <strong>{d.ok ? "✓ Ton choix de signes convient." : "✗ Ton choix de signes ne convient pas."}</strong> <Mixte t={d.message} className="inline" />
        </div>
      )}
    </div>
  );
}

function etapes(p: P): Etape[] {
  const id = identification(p.A, p.B);
  if (!id.ok) return [];
  const t = texIdentification(id);
  const A = texReel(p.A);
  const B = texReel(p.B);
  const ap = t.approche ? "\\approx" : "=";
  const w1 = id.w1;
  const apw = estApprochee(w1) ? "\\approx" : "=";
  const carre = cx(w1.re * w1.re - w1.im * w1.im, 2 * w1.re * w1.im);
  const nul = id.cas === "nul";
  const texteSigne: Record<IdOk["cas"], string> = {
    nul: "$Z=0$ : $x^2+y^2=0$ impose $x=y=0$, et il n'y a pas de choix de signe.",
    "reel-positif": "$B=0$ et $A>0$ : $2xy=0$ avec $x^2=A>0$ impose $y=0$ ; les racines sont réelles.",
    "reel-negatif": "$B=0$ et $A<0$ : $2xy=0$ avec $y^2=-A>0$ impose $x=0$ ; les racines sont imaginaires pures.",
    "y-positif": "$B>0$ : le produit $2xy$ est positif, donc $x$ et $y$ ont le même signe.",
    "y-negatif": "$B<0$ : le produit $2xy$ est négatif, donc $x$ et $y$ ont des signes contraires.",
  };
  return [
    { que: "On pose $w=x+iy$ avec $x$ et $y$ réels et on développe $w^2$.", pourquoi: "On veut $w^2=Z$ ; développer permet de séparer partie réelle et partie imaginaire (avec $i^2=-1$).", obtient: "$(x+iy)^2=x^2-y^2+2ixy$.", tex: ["(x+iy)^2=x^2-y^2+2ixy", `Z=${tc(cx(p.A, p.B))}`] },
    { que: "On identifie les parties réelle et imaginaire.", pourquoi: "Deux complexes sont égaux si et seulement si leurs parties réelles sont égales et leurs parties imaginaires aussi.", obtient: `$x^2-y^2=${A}$ et $2xy=${B}$.`, tex: [`\\left\\{\\begin{aligned} x^2-y^2&=${A}\\\\ 2xy&=${B}\\end{aligned}\\right.`] },
    { que: "On utilise le module : $|w|^2=|w^2|=|Z|$.", pourquoi: "Cela donne une troisième équation, plus simple, en $x^2+y^2$.", obtient: `$x^2+y^2=|Z|=${t.m}$${id.mEntier !== null ? " (valeur exacte : $|Z|$ est un carré parfait)" : " (valeur exacte avec un radical)"}.`, tex: [`x^2+y^2=|Z|=\\sqrt{${p.A < 0 ? `(${A})` : A}^2+${p.B < 0 ? `(${B})` : B}^2}=${t.m}`] },
    { que: "On calcule $x^2$ et $y^2$.", pourquoi: "En additionnant puis en soustrayant $x^2-y^2=A$ et $x^2+y^2=|Z|$, on isole $x^2$ et $y^2$.", obtient: `$x^2${ap}${t.x2}$ et $y^2${ap}${t.y2}$.`, tex: [`x^2=\\frac{|Z|+A}{2}=${t.x2}`, `y^2=\\frac{|Z|-A}{2}=${t.y2}`] },
    { que: "On en déduit les valeurs de $|x|$ et de $|y|$.", pourquoi: "Un réel strictement positif a deux racines carrées opposées (et $0$ n'a que $0$) : on connaît $x$ et $y$ au signe près.", obtient: nul ? "$x=y=0$." : `$|x|${ap}${t.x}$ et $|y|${ap}${t.y}$${t.approche && id.mEntier === null ? " (valeurs approchées : radicaux imbriqués)" : ""}.`, tex: [nul ? "x=y=0" : `|x|${ap}${t.x},\\quad |y|${ap}${t.y}`] },
    { que: "On choisit les signes grâce à $2xy=B$.", pourquoi: "Les équations sur $x^2$ et $y^2$ ne voient pas le signe de $B$ ; seule $2xy=B$ le détermine.", obtient: `${texteSigne[id.cas]} Il reste deux couples, opposés l'un de l'autre.`, tex: [nul ? "w=0" : id.signeB === 0 ? "xy=0" : `2xy=${B}\\ \\Longrightarrow\\ xy ${id.signeB > 0 ? ">" : "<"} 0`] },
    { que: "On vérifie en élevant au carré.", pourquoi: "Les signes ne sont garantis que par ce contrôle : on calcule $w_1^2$ et on le compare à $Z$.", obtient: nul ? "$0^2=0=Z$ ✓." : `$w_1=${tc(w1)}$ et $w_1^2=${tc(carre)}=Z$ ✓ ; les racines sont $w_1$ et $w_2=-w_1$.`, tex: nul ? ["0^2=0=Z"] : [`w_1 ${apw} ${tc(w1)},\\quad w_2=-w_1 ${apw} ${tc(oppose(w1))}`, `w_1^2 ${apw} ${tc(carre)}=Z`] },
  ];
}

/** Vérifie une seule racine attendue, en expliquant précisément une erreur de signe. */
function verifRacine(A: number, B: number, attendue: Cx, precis: string): (s: string) => Verdict {
  return (s) => {
    const l = lireComplexe(s);
    if (!l.ok) return rate(l.erreur);
    if (procheC(l.valeur, attendue, 5e-3)) return bravo(`La racine ${precis} est $${tc(attendue)}$.`);
    if (procheC(l.valeur, oppose(attendue), 5e-3)) return rate(`C'est l'autre racine carrée de $Z$ (l'opposée). On demande celle ${precis}.`);
    const v = diagnostiquerRacines(A, B, [l.valeur]);
    return v.ok ? rate("Ce n'est pas la racine demandée.") : rate(v.message);
  };
}

const defis: DefiGen[] = [
  // Niveau 1 : identification (choix unique)
  (g) => {
    const rng = generateur(g * 73 + 1);
    const A = choisir(rng, [-5, -3, -2, 2, 3, 5, 7]);
    const B = choisir(rng, [-8, -6, -4, 4, 6, 8, 12]);
    const opts = [
      { id: "a", libelle: `$2xy=${B}$`, expl: `Dans $(x+iy)^2=x^2-y^2+2ixy$, la partie imaginaire est $2xy$ ; on l'égale à $B=${B}$.` },
      { id: "b", libelle: `$xy=${B}$`, expl: `Il manque le facteur 2 : la partie imaginaire de $x^2-y^2+2ixy$ est $2xy$, pas $xy$.` },
      { id: "c", libelle: `$x^2-y^2=${B}$`, expl: `$x^2-y^2$ est la partie réelle : elle est égale à $A=${A}$, pas à $B$.` },
      { id: "d", libelle: `$x^2+y^2=${B}$`, expl: `$x^2+y^2$ n'est pas une partie de $w^2$ : c'est $|w|^2=|Z|$, qui vient du module.` },
    ];
    const ordre = [...opts].sort(() => rng() - 0.5);
    return {
      niveau: 1,
      enonce: `On cherche $w=x+iy$ ($x$ et $y$ réels) tel que $w^2=Z$ avec $Z=${tc(cx(A, B))}$. En identifiant les parties imaginaires de $(x+iy)^2$ et de $Z$, quelle équation obtient-on ?`,
      saisie: { type: "choix", options: ordre.map((o) => ({ id: o.id, libelle: o.libelle })) },
      verifier: verifChoix("a", Object.fromEntries(opts.map((o) => [o.id, o.expl]))),
      indices: ["Développe $(x+iy)^2$ avec $i^2=-1$.", "La partie imaginaire est le coefficient de $i$."],
      correction: `$(x+iy)^2=x^2-y^2+2xy\\,i$. Partie réelle : $x^2-y^2=${A}$. Partie imaginaire : $2xy=${B}$.`,
      solution: "a",
      fausse: "b",
    };
  },
  // Niveau 2 : compléter x² et y²
  (g) => {
    const rng = generateur(g * 79 + 2);
    const p = entierEntre(rng, 1, 6);
    let q = entierEntre(rng, 1, 6);
    if (q === p) q = p === 6 ? 5 : p + 1;
    const A = p * p - q * q;
    const B = 2 * p * q;
    const m = p * p + q * q;
    return {
      niveau: 2,
      enonce: `Pour $Z=${tc(cx(A, B))}$, on a $|Z|=${m}$. On cherche $w=x+iy$ avec $w^2=Z$. Calcule $x^2$ et $y^2$ (écris « $x^2$ ; $y^2$ », par exemple 9 ; 4).`,
      saisie: { type: "texte", placeholder: "ex. 9 ; 4" },
      verifier: verifPaire(p * p, q * q, "Utilise $x^2=\\frac{|Z|+A}{2}$ et $y^2=\\frac{|Z|-A}{2}$.", `$x^2=\\frac{${m}${A < 0 ? `-${-A}` : `+${A}`}}{2}=${p * p}$ et $y^2=\\frac{${m}${A < 0 ? `+${-A}` : `-${A}`}}{2}=${q * q}$.`, lireReel),
      indices: ["Additionne $x^2-y^2=A$ et $x^2+y^2=|Z|$ pour trouver $2x^2$.", "Soustrais-les pour trouver $2y^2$."],
      correction: `$2x^2=|Z|+A=${m}${A < 0 ? "-" : "+"}${Math.abs(A)}=${m + A}$ donc $x^2=${p * p}$ ; $2y^2=|Z|-A=${m - A}$ donc $y^2=${q * q}$.`,
      solution: `${p * p} ; ${q * q}`,
      fausse: `${q * q} ; ${p * p}`,
    };
  },
  // Niveau 3 : repérer une erreur de signe
  (g) => {
    const rng = generateur(g * 83 + 3);
    const p = entierEntre(rng, 1, 5);
    let q = entierEntre(rng, 1, 5);
    if (q === p) q = p === 5 ? 4 : p + 1;
    const A = p * p - q * q;
    const B = -2 * p * q;
    const opts = [
      { id: "a", libelle: "Le calcul de $x^2$ et $y^2$ est faux.", expl: `Non : $x^2=${p * p}$ et $y^2=${q * q}$ sont corrects (ils ne dépendent pas du signe de $B$).` },
      { id: "b", libelle: "Comme $B<0$, $x$ et $y$ doivent avoir des signes contraires.", expl: `Oui : $2xy=B=${B}<0$ donc $xy<0$. Les couples sont $(${p} ; ${-q})$ et $(${-p} ; ${q})$.` },
      { id: "c", libelle: "Il faut toujours prendre $x$ et $y$ positifs.", expl: "Non : les signes de $x$ et $y$ se choisissent d'après $2xy=B$, jamais « tous positifs » par principe." },
      { id: "d", libelle: "Il n'y a aucune erreur.", expl: `Si : $(${p}+${q}i)^2=${tc(cx(A, 2 * p * q))}$, ce qui est $\\overline Z$ et non $Z=${tc(cx(A, B))}$.` },
    ];
    const ordre = [...opts].sort(() => rng() - 0.5);
    return {
      niveau: 3,
      enonce: `Un élève cherche les racines carrées de $Z=${tc(cx(A, B))}$. Il trouve $|Z|=${p * p + q * q}$, $x^2=${p * p}$, $y^2=${q * q}$, puis écrit : « donc $x=${p}$ et $y=${q}$, et les racines sont $${p}+${q}i$ et $-${p}-${q}i$ ». Où est l'erreur ?`,
      saisie: { type: "choix", options: ordre.map((o) => ({ id: o.id, libelle: o.libelle })) },
      verifier: verifChoix("b", Object.fromEntries(opts.map((o) => [o.id, o.expl]))),
      indices: ["Calcule $(p+qi)^2$ pour la racine proposée et compare à $Z$.", "Quelle équation donne le lien entre les signes de $x$ et de $y$ ?"],
      correction: `$(${p}+${q}i)^2=${tc(cx(A, 2 * p * q))}$ : c'est le conjugué de $Z$. Comme $2xy=${B}<0$, $x$ et $y$ sont de signes contraires : les racines sont $${p}-${q}i$ et $-${p}+${q}i$.`,
      solution: "b",
      fausse: "d",
    };
  },
  // Niveau 4 : résolution complète, valeurs exactes
  (g) => {
    const rng = generateur(g * 89 + 4);
    const p = entierEntre(rng, 1, 6);
    let q = entierEntre(rng, 1, 6);
    if (q === p) q = p === 6 ? 5 : p + 1;
    const sq = rng() < 0.5 ? -1 : 1;
    const sp = rng() < 0.5 ? -1 : 1;
    const w = cx(sp * p, sq * q);
    const A = p * p - q * q;
    const B = 2 * w.re * w.im;
    const att = [w, oppose(w)];
    return {
      niveau: 4,
      enonce: `Détermine les racines carrées de $Z=${tc(cx(A, B))}$ par la méthode algébrique ($|Z|$ est un carré parfait). Donne-les séparées par « ; » (par exemple 2+i ; -2-i).`,
      saisie: { type: "texte", placeholder: "ex. 7+3i ; -7-3i" },
      verifier: (s) => {
        const l = lireListeComplexes(s);
        return l.ok ? diagnostiquerRacines(A, B, l.valeurs) : rate(l.erreur);
      },
      indices: [`Calcule $|Z|=\\sqrt{${A<0?`(${A})`:A}^2+${B<0?`(${B})`:B}^2}$.`, "Déduis $x^2$ et $y^2$, puis $|x|$ et $|y|$.", `Le signe de $B=${B}$ te dit si $x$ et $y$ ont le même signe ou des signes contraires.`],
      correction: `$|Z|=${p * p + q * q}$, $x^2=${p * p}$, $y^2=${q * q}$. Comme $B=${B}${B < 0 ? "<" : ">"}0$, $xy$ est ${B < 0 ? "négatif" : "positif"} : les racines sont $${tc(att[0])}$ et $${tc(att[1])}$. Vérification : $(${tc(att[0])})^2=${tc(cx(A, B))}$.`,
      solution: ecrireListe(att),
      fausse: ecrireListe([cx(w.re, -w.im), cx(-w.re, w.im)]),
    };
  },
  // Niveau 5 : résolution avec radicaux (valeurs approchées au millième)
  (g) => {
    const rng = generateur(g * 97 + 5);
    let A = 0;
    let B = 0;
    let n = 0;
    let essai = 0;
    do {
      A = choisir(rng, [-7, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 7]);
      B = choisir(rng, [-7, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 7]);
      n = A * A + B * B;
      essai += 1;
    } while (Math.sqrt(n) === Math.round(Math.sqrt(n)) && essai < 50);
    const id = identification(A, B);
    const w = id.ok ? id.w1 : cx(1, 0);
    return {
      niveau: 5,
      enonce: `Détermine les racines carrées de $Z=${tc(cx(A, B))}$. Ici $|Z|=\\sqrt{${n}}$ n'est pas un entier : donne les deux racines avec trois décimales (séparées par « ; », par exemple 1,234+0,567i ; -1,234-0,567i).`,
      saisie: { type: "texte", placeholder: "ex. 1,234+0,567i ; ..." },
      verifier: (s) => {
        const l = lireListeComplexes(s);
        return l.ok ? diagnostiquerRacines(A, B, l.valeurs) : rate(l.erreur);
      },
      indices: [`$|Z|=\\sqrt{${n}}\\approx${Number(Math.sqrt(n).toFixed(3)).toString().replace(".", "{,}")}$.`, "$x^2=\\frac{|Z|+A}{2}$ et $y^2=\\frac{|Z|-A}{2}$ : prends les racines carrées à la calculatrice.", `Le signe de $B=${B}$ décide des signes de $x$ et $y$.`],
      correction: `$|Z|=\\sqrt{${n}}$, $x^2=\\frac{\\sqrt{${n}}${A < 0 ? "-" : "+"}${Math.abs(A)}}{2}$, $y^2=\\frac{\\sqrt{${n}}${A < 0 ? "+" : "-"}${Math.abs(A)}}{2}$ ; $B${B < 0 ? "<" : ">"}0$ donc $xy$ est ${B < 0 ? "négatif" : "positif"}. Racines : $\\approx${tc(cx(Number(w.re.toFixed(3)), Number(w.im.toFixed(3))))}$ et son opposée.`,
      solution: ecrireListe([w, oppose(w)]),
      fausse: ecrireListe([cx(w.re, -w.im), cx(-w.re, w.im)]),
    };
  },
];

const SPEC: ExperienceSpec<P> = {
  id: "racines-identification",
  objectif: "Détermine les racines carrées de $Z=A+iB$ en cherchant $w=x+iy$ avec $(x+iy)^2=Z$ : identification, module, valeurs de $x^2$ et $y^2$, puis choix des signes d'après le signe de $B$.",
  defaut: DEF,
  exemples: [
    { libelle: "Z = −3 + 4i", p: mk(-3, 4) },
    { libelle: "Z = 3 − 4i", p: mk(3, -4) },
    { libelle: "Z = 1 + i (radicaux)", p: mk(1, 1) },
    { libelle: "Z = −4 (réel négatif)", p: mk(-4, 0) },
    { libelle: "Z = 0 (cas limite)", p: mk(0, 0) },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  decouvrir: {
    notion: "Pour trouver une racine carrée de $Z=A+iB$ sans connaître sa forme trigonométrique, on écrit $w=x+iy$ et on traduit $w^2=Z$ par deux équations réelles, que l'on résout en sept étapes.",
    situation: "Prends $Z=-3+4i$. Cherche $x$ et $y$ réels tels que $(x+iy)^2=-3+4i$. Les étapes du calcul s'affichent une à une, avec les candidats sur le plan.",
    observer: [
      "Le système $x^2-y^2=A$, $2xy=B$ vient du développement de $(x+iy)^2$.",
      "L'équation $x^2+y^2=|Z|$ (le module) donne $x^2$ et $y^2$ : il reste quatre candidats $(\\pm|x|\\,;\\,\\pm|y|)$ au sommet d'un rectangle.",
      "Seule $2xy=B$ trie les signes : deux candidats sur quatre conviennent (✓), les deux autres sont refusés (✗).",
      "Les deux racines trouvées sont opposées l'une de l'autre.",
    ],
    conclusion: "Les sept étapes : développer, identifier ($x^2-y^2=A$ et $2xy=B$), module ($x^2+y^2=|Z|$), $x^2$ et $y^2$, valeurs de $|x|$ et $|y|$, signes d'après $B$ ($xy$ a le signe de $B$), vérification en élevant au carré. Les valeurs sont exactes quand $|Z|$ est un carré parfait ; sinon elles contiennent des radicaux et on donne une valeur approchée signalée comme telle.",
  },
  guidees: [
    {
      titre: "Z = 3 + 4i",
      objectif: "Dérouler la méthode algébrique sur $Z=3+4i$, où $|Z|$ est un entier.",
      consigne: "Le réglage de départ est $Z=3+4i$. Passe par « Montrer le tri des signes » pour voir quels candidats conviennent.",
      preset: mk(3, 4),
      manipulation: "Lis $|Z|$, $x^2$, $y^2$ dans les résultats. Choisis les signes de $x$ et de $y$ avec les boutons + et − : le message te dit si le couple convient.",
      observation: "Quels sont les signes de $x$ et $y$ pour les deux couples qui conviennent ? Pourquoi ?",
      question: { enonce: "Donne la racine carrée de $Z=3+4i$ dont la partie réelle est positive.", saisie: { type: "texte", placeholder: "ex. 1+2i" }, verifier: verifRacine(3, 4, cx(2, 1), "dont la partie réelle est positive"), solution: "2+i", fausse: "2-i" },
      explication: "$|Z|=5$, $x^2=\\frac{5+3}{2}=4$, $y^2=\\frac{5-3}{2}=1$. Comme $B=4>0$, $x$ et $y$ ont le même signe : $2+i$ et $-2-i$. Vérification : $(2+i)^2=4-1+4i=3+4i$.",
      propriete: "(x+iy)^2=A+iB\\iff x^2-y^2=A\\ \\text{et}\\ 2xy=B",
    },
    {
      titre: "Z = 3 − 4i : le signe de B",
      objectif: "Voir comment le signe de $B$ change les signes de $x$ et $y$ sans changer leurs valeurs absolues.",
      consigne: "Le réglage est $Z=3-4i$. Compare avec $3+4i$ : $x^2$ et $y^2$ sont les mêmes.",
      preset: mk(3, -4),
      manipulation: "Teste les quatre choix de signes pour $x$ et $y$ et regarde le message. Cherche ceux qui conviennent.",
      observation: "Que remarques-tu sur les signes de $x$ et de $y$ pour les couples qui conviennent, maintenant que $B<0$ ?",
      question: { enonce: "Donne la racine carrée de $Z=3-4i$ dont la partie réelle est positive.", saisie: { type: "texte", placeholder: "ex. 1-2i" }, verifier: verifRacine(3, -4, cx(2, -1), "dont la partie réelle est positive"), solution: "2-i", fausse: "2+i" },
      explication: "Les valeurs absolues sont les mêmes que pour $3+4i$ ($|x|=2$, $|y|=1$), mais $B=-4<0$ impose $xy<0$ : $x$ et $y$ sont de signes contraires, d'où $2-i$ et $-2+i$.",
      propriete: "xy \\text{ a le signe de } B \\quad(2xy=B)",
    },
  ],
  defis,
};

export default function E03(props: PropsExperience16) {
  return <Cadre16 spec={SPEC} {...props} />;
}
export { SPEC };
