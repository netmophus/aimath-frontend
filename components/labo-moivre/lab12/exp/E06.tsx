"use client";

import { Bouton, COULEURS, Courbes, Curseur, Stepper, Tex, type CourbeDef } from "@/components/labo-moivre/ui";
import { enRadians } from "@/lib/complexes";
import { texNombre } from "@/lib/complexesTex";
import { anglesMultiples, binomial, evaluerCosMultiple, evaluerSinMultiple, polyEval } from "@/lib/moivreEulerSymbolique";
import { COULEUR_IMAG, COULEUR_REEL, texDevBinome, texDevBinomeBrut, texMoivreBinome, texPartie, texPolynomeTrig, texSinMultipleSimplifie, texTermeBinome } from "@/lib/moivreEulerAffichage";
import { chaineComplexe, choisir, entierEntre, generateur, net } from "@/lib/moivre12/outils";
import { verifComplexe, verifEntier, verifReel } from "@/lib/moivre12/reponses";
import Cadre from "../Cadre";
import { Legende, Resultats } from "../commun";
import type { PropsExperience } from "../Lab12";
import type { DefiGen, Etape, ExperienceSpec, PropsVue } from "../types";

type Quoi = "cos" | "sin" | "les deux";
interface P {
  n: number;
  xDeg: number;
  quoi: Quoi;
  /** Coefficient sélectionné dans le triangle de Pascal (indice k), ou −1. */
  kSel: number;
  diff: boolean;
}
const DEF: P = { n: 3, xDeg: 40, quoi: "les deux", kSel: -1, diff: false };

const I_TEX = ["1", "i", "-1", "-i"];
/** cos^e x ou sin^e x en TeX (rien si e = 0, pas d'exposant 1). */
const pw = (f: "cos" | "sin", e: number) => (e === 0 ? "" : e === 1 ? `\\${f}\\,x\\,` : `\\${f}^{${e}}x\\,`);
const iPuiss = (k: number) => (k <= 1 ? (k === 0 ? "1" : "i") : `i^{${k}}=${I_TEX[k % 4]}`);

/** Triangle de Pascal : les lignes 0..n-1 sont de simples repères, la ligne n est composée de boutons (un par coefficient). */
function Pascal({ n, kSel, onSel }: { n: number; kSel: number; onSel?: (k: number) => void }) {
  return (
    <div role="group" aria-label="Triangle de Pascal" className="flex min-w-0 flex-col items-center gap-1 overflow-x-auto rounded-xl border border-fh-sable bg-white p-2">
      {Array.from({ length: n + 1 }, (_, ligne) => (
        <div key={ligne} className="flex items-center justify-center gap-1">
          <span className="w-8 shrink-0 text-right text-[0.7rem] text-fh-ardoise/60">n={ligne}</span>
          {Array.from({ length: ligne + 1 }, (_, k) =>
            ligne === n && onSel ? (
              <button
                key={k}
                type="button"
                aria-pressed={kSel === k}
                aria-label={`Coefficient C(${n},${k}) = ${binomial(n, k)} : afficher le terme k = ${k}`}
                onClick={() => onSel(kSel === k ? -1 : k)}
                className={`inline-flex h-11 min-w-11 items-center justify-center rounded-lg border-2 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${
                  kSel === k ? "text-white" : "bg-white"
                }`}
                style={{ borderColor: k % 2 === 0 ? COULEUR_REEL : COULEUR_IMAG, color: kSel === k ? "#fff" : k % 2 === 0 ? COULEUR_REEL : COULEUR_IMAG, background: kSel === k ? (k % 2 === 0 ? COULEUR_REEL : COULEUR_IMAG) : "#fff" }}
              >
                {binomial(n, k)}
              </button>
            ) : (
              <span key={k} className={`inline-flex h-7 min-w-8 items-center justify-center rounded text-xs ${ligne === n ? "font-bold text-fh-bleu" : "text-fh-ardoise/70"}`}>
                {binomial(ligne, k)}
              </span>
            ),
          )}
        </div>
      ))}
    </div>
  );
}

function courbesDe(p: P): CourbeDef[] {
  const a = anglesMultiples(p.n);
  const cosOn = p.quoi !== "sin";
  const sinOn = p.quoi !== "cos";
  const L: CourbeDef[] = [];
  if (cosOn) {
    L.push({ id: "c1", libelle: `cos ${p.n}x`, f: (x) => evaluerCosMultiple(a, x).direct, couleur: COULEURS.z, epaisseur: 3.5, visible: true });
    L.push({ id: "c2", libelle: "polynôme en cos x", f: (x) => evaluerCosMultiple(a, x).polynome, couleur: COULEURS.resultat, epaisseur: 2, pointille: true, visible: true });
    if (p.diff) L.push({ id: "c3", libelle: "différence", f: (x) => net(evaluerCosMultiple(a, x).direct - evaluerCosMultiple(a, x).polynome), couleur: COULEURS.conjugue, epaisseur: 2.5, visible: true });
  }
  if (sinOn) {
    L.push({ id: "s1", libelle: `sin ${p.n}x`, f: (x) => evaluerSinMultiple(a, x).direct, couleur: COULEURS.imaginaire, epaisseur: 3.5, visible: true });
    L.push({ id: "s2", libelle: "expression en sin x", f: (x) => evaluerSinMultiple(a, x).polynome, couleur: "#0f766e", epaisseur: 2, pointille: true, visible: true });
    if (p.diff) L.push({ id: "s3", libelle: "différence", f: (x) => net(evaluerSinMultiple(a, x).direct - evaluerSinMultiple(a, x).polynome), couleur: COULEURS.alerte, epaisseur: 2.5, visible: true });
  }
  return L;
}

function Vue({ p, setP, etape }: PropsVue<P>) {
  const libre = etape === null;
  const e = etape ?? 99;
  const a = anglesMultiples(p.n);
  const t = p.kSel >= 0 && p.kSel <= p.n ? a.termes[p.kSel] : null;
  const montrerPascal = libre || e >= 3;
  const montrerCourbes = libre || e >= 8;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      {montrerPascal && <Pascal n={p.n} kSel={libre ? p.kSel : -1} onSel={libre ? (k) => setP({ ...p, kSel: k }) : undefined} />}
      {libre && (
        <div className="min-w-0 rounded-xl border border-fh-sable bg-white p-3 text-sm text-fh-ardoise" aria-live="polite">
          {t ? (
            <div className="flex flex-col gap-1">
              <p className="m-0 font-semibold text-fh-bleu">Terme k = {t.k} du développement de <Tex expr={texMoivreBinome(p.n)} /></p>
              <Tex expr={`\\binom{${p.n}}{${t.k}}\\,${iPuiss(t.k)}\\,${pw("cos", p.n - t.k)}${pw("sin", t.k)}`} bloc />
              <Tex expr={`=${texTermeBinome(p.n, t).replace(/^\+/, "")}`} bloc />
              <p className="m-0">{t.reel ? <>Ce terme est <strong style={{ color: COULEUR_REEL }}>réel</strong> : il contribue à <Tex expr={`\\cos ${p.n}x`} />.</> : <>Ce terme est <strong style={{ color: COULEUR_IMAG }}>imaginaire pur</strong> : il contribue à <Tex expr={`\\sin ${p.n}x`} />.</>}</p>
            </div>
          ) : (
            <p className="m-0">Clique sur un coefficient de la dernière ligne du triangle de Pascal (<span style={{ color: COULEUR_REEL }}>bleu : terme réel</span>, <span style={{ color: COULEUR_IMAG }}>orange : terme imaginaire</span>) pour voir le terme correspondant du développement.</p>
          )}
        </div>
      )}
      {montrerCourbes && (
        <div className="flex min-w-0 flex-col gap-1">
          <Courbes courbes={courbesDe(libre ? p : { ...p, quoi: "les deux", diff: false })} xmin={-2.05 * Math.PI} xmax={2.05 * Math.PI} etiquette={`Courbes de cos ${p.n}x et sin ${p.n}x et de leurs expressions polynomiales`} />
          <Legende items={courbesDe(libre ? p : { ...p, quoi: "les deux", diff: false }).map((c) => ({ couleur: c.couleur, texte: c.libelle + (c.pointille ? " (pointillé)" : "") }))} />
          <p className="m-0 text-xs text-fh-ardoise/80">Deux courbes superposées illustrent une égalité vérifiée numériquement, ce qui ne remplace pas la démonstration.</p>
        </div>
      )}
    </div>
  );
}

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-fh-ardoise/80">Valeur de n</span>
          <Stepper etiquette="Valeur de n" valeur={p.n} min={2} max={5} onChange={(n) => setP({ ...p, n, kSel: -1 })} />
        </div>
        <Curseur etiquette="Angle x" valeur={p.xDeg} min={-180} max={180} pas={1} decimales={0} unite="degrés" onChange={(xDeg) => setP({ ...p, xDeg })} />
      </div>
      <div role="group" aria-label="Expression recherchée" className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-bold text-fh-ardoise/70">Expression :</span>
        {(["cos", "sin", "les deux"] as const).map((q) => (
          <button key={q} type="button" aria-pressed={p.quoi === q} onClick={() => setP({ ...p, quoi: q })} className={`min-h-11 rounded-full border px-3 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${p.quoi === q ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-fh-bleu-vif/40 bg-white text-fh-bleu-vif hover:bg-fh-bleu-vif/10"}`}>
            {q === "les deux" ? "cos et sin" : `${q}(nx)`}
          </button>
        ))}
        <label className="flex min-h-11 items-center gap-2 text-sm text-fh-ardoise">
          <input type="checkbox" checked={p.diff} onChange={(ev) => setP({ ...p, diff: ev.target.checked })} className="h-5 w-5" />
          Afficher la différence
        </label>
        {p.kSel >= 0 && <Bouton onClick={() => setP({ ...p, kSel: -1 })}>Désélectionner le coefficient</Bouton>}
      </div>
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  const a = anglesMultiples(p.n);
  const x = enRadians(p.xDeg);
  const c = evaluerCosMultiple(a, x);
  const s = evaluerSinMultiple(a, x);
  const items: Array<{ e: string; tex: string }> = [];
  if (p.quoi !== "sin") {
    items.push({ e: "cos(nx) = polynôme en cos x", tex: `\\cos ${p.n}x=${texPolynomeTrig(a.polyCos, "cos")}` });
    items.push({ e: `Contrôle en x = ${p.xDeg}°`, tex: `\\cos ${p.n}x=${texNombre(net(c.direct), 4)}\\ ;\\ \\text{polynôme}=${texNombre(net(c.polynome), 4)}\\ ;\\ \\text{écart}=${texNombre(net(c.direct - c.polynome), 4)}` });
  }
  if (p.quoi !== "cos") {
    items.push({ e: "sin(nx) = expression en sin x", tex: `\\sin ${p.n}x=${texSinMultipleSimplifie(a)}` });
    items.push({ e: `Contrôle en x = ${p.xDeg}°`, tex: `\\sin ${p.n}x=${texNombre(net(s.direct), 4)}\\ ;\\ \\text{expression}=${texNombre(net(s.polynome), 4)}\\ ;\\ \\text{écart}=${texNombre(net(s.direct - s.polynome), 4)}` });
  }
  return <Resultats items={items} />;
}

function etapes(p: P): Etape[] {
  const n = p.n;
  const a = anglesMultiples(n);
  const coefs = a.termes.map((t) => t.binom).join(",\\ ");
  const puissI = a.termes.map((t) => `i^{${t.k}}=${I_TEX[t.k % 4]}`).join(",\\ ");
  return [
    { que: "On écrit la formule de Moivre pour $(\\cos x+i\\sin x)^{n}$.", pourquoi: "Elle relie une puissance de $e^{ix}$ à l'angle multiple $nx$.", obtient: `$(\\cos x+i\\sin x)^{${n}}=\\cos ${n}x+i\\sin ${n}x$.`, tex: [`${texMoivreBinome(n)}=\\cos ${n}x+i\\sin ${n}x`] },
    { que: "On développe le membre de gauche avec le binôme de Newton.", pourquoi: "Le binôme transforme la puissance en une somme de termes $\\cos^{n-k}x\\,(i\\sin x)^k$.", obtient: `Une somme de ${n + 1} termes, de $k=0$ à $k=${n}$.`, tex: [`${texMoivreBinome(n)}=\\sum_{k=0}^{${n}}\\binom{${n}}{k}\\cos^{${n}-k}x\\,(i\\sin x)^{k}`] },
    { que: "On lit les coefficients binomiaux dans le triangle de Pascal.", pourquoi: "La ligne $n$ du triangle donne $\\binom{n}{0},\\dots,\\binom{n}{n}$ sans calcul.", obtient: `Les coefficients $${coefs}$.`, tex: [`\\binom{${n}}{0},\\dots,\\binom{${n}}{${n}}=${coefs}`, texDevBinomeBrut(n, a)] },
    { que: "On calcule les puissances de $i$.", pourquoi: "$i^2=-1$ : les puissances de $i$ prennent seulement les valeurs $1,\\ i,\\ -1,\\ -i$.", obtient: `$${puissI}$.`, tex: [puissI, `${texMoivreBinome(n)}=${texDevBinome(n, a)}`] },
    { que: "On regroupe les termes réels ($k$ pair).", pourquoi: "Quand $k$ est pair, $i^k=\\pm1$ : le terme est un nombre réel.", obtient: "La partie réelle du développement.", tex: [`\\mathrm{Re}=${texPartie(n, a, "cos")}`] },
    { que: "On regroupe les termes imaginaires ($k$ impair).", pourquoi: "Quand $k$ est impair, $i^k=\\pm i$ : on met $i$ en facteur.", obtient: "La partie imaginaire (le coefficient de $i$).", tex: [`\\mathrm{Im}=${texPartie(n, a, "sin")}`] },
    { que: "On identifie les parties réelles, puis les parties imaginaires.", pourquoi: "Deux nombres complexes sont égaux si et seulement si leurs parties réelles et leurs parties imaginaires sont égales.", obtient: "Deux égalités entre fonctions de $x$.", tex: [`\\cos ${n}x=${texPartie(n, a, "cos")}`, `\\sin ${n}x=${texPartie(n, a, "sin")}`] },
    { que: "On simplifie avec $\\sin^2x=1-\\cos^2x$ (puis $\\cos^2x=1-\\sin^2x$).", pourquoi: "Pour n'avoir qu'une seule variable, $\\cos x$ ou $\\sin x$.", obtient: "Les formes finales, que les courbes confirment.", tex: [`\\cos ${n}x=${texPolynomeTrig(a.polyCos, "cos")}`, `\\sin ${n}x=${texSinMultipleSimplifie(a)}`] },
  ];
}

const mk = (n: number, quoi: Quoi = "les deux", extra: Partial<P> = {}): P => ({ n, xDeg: 40, quoi, kSel: -1, diff: false, ...extra });
const mkpoly = (n: number) => anglesMultiples(n);

const SPEC: ExperienceSpec<P> = {
  id: "euler-cos-sin-nx",
  objectif: "Développe $(\\cos x+i\\sin x)^n$ avec le binôme, sépare parties réelle et imaginaire, et obtiens $\\cos nx$ et $\\sin nx$ comme polynômes en $\\cos x$ ou $\\sin x$.",
  defaut: DEF,
  exemples: [
    { libelle: "n = 3", p: mk(3) },
    { libelle: "n = 4", p: mk(4) },
    { libelle: "n = 5", p: mk(5, "les deux", { diff: true }) },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  guidees: [
    {
      titre: "Le cas n = 2",
      objectif: "Retrouver $\\cos2x$ à partir du triangle de Pascal.",
      consigne: "Le réglage est $n=2$ : la dernière ligne du triangle est $1,\\ 2,\\ 1$.",
      preset: mk(2, "cos"),
      manipulation: "Clique sur chacun des coefficients de la ligne $n=2$ et lis le terme correspondant : repère ceux qui sont réels.",
      observation: "Quels termes sont réels ? Que vaut le terme du milieu ?",
      question: { enonce: "Dans $\\cos2x=2\\cos^2x-1$, quel est le coefficient de $\\cos^2x$ ?", saisie: { type: "texte", placeholder: "ex. 3" }, verifier: verifEntier(mkpoly(2).polyCos[2], "Utilise $\\cos^2x-\\sin^2x$ puis $\\sin^2x=1-\\cos^2x$."), solution: "2", fausse: "1" },
      explication: "Les termes réels sont $\\cos^2x$ ($k=0$) et $-\\sin^2x$ ($k=2$). Avec $\\sin^2x=1-\\cos^2x$ : $\\cos^2x-(1-\\cos^2x)=2\\cos^2x-1$.",
      propriete: "\\cos 2x=2\\cos^2x-1",
    },
    {
      titre: "Compter les termes réels",
      objectif: "Comprendre pourquoi seuls les $k$ pairs contribuent à $\\cos nx$.",
      consigne: "Le réglage est $n=3$ ; les coefficients de la ligne sont $1,\\ 3,\\ 3,\\ 1$.",
      preset: mk(3, "les deux"),
      manipulation: "Clique sur les quatre coefficients de la dernière ligne et note, pour chacun, si le terme est réel ou imaginaire pur.",
      observation: "Quels $k$ donnent un terme réel ? quels $k$ donnent un terme imaginaire ?",
      question: { enonce: "Dans le développement de $(\\cos x+i\\sin x)^3$, combien de termes sont réels ?", saisie: { type: "texte", placeholder: "un entier" }, verifier: verifEntier(2, "Compte les entiers $k$ pairs entre 0 et 3."), solution: "2", fausse: "3" },
      explication: "Les termes $k=0$ et $k=2$ sont réels ($i^0=1$, $i^2=-1$) ; $k=1$ et $k=3$ sont imaginaires purs ($i$ et $-i$).",
      propriete: "i^k\\in\\{1,-1\\}\\iff k\\text{ pair}",
    },
    {
      titre: "Superposer les courbes",
      objectif: "Vérifier graphiquement une identité, en sachant que cela ne remplace pas la démonstration.",
      consigne: "Le réglage est $n=4$, cos seul, avec la différence affichée.",
      preset: mk(4, "cos", { diff: true }),
      manipulation: "Observe la courbe bleue et la courbe orange pointillée, puis la courbe verte (leur différence).",
      observation: "Que remarques-tu sur la courbe verte ?",
      question: { enonce: "Quelle est la valeur de $\\cos4x-\\left(8\\cos^4x-8\\cos^2x+1\\right)$ pour tout $x$ ?", saisie: { type: "texte", placeholder: "ex. 1" }, verifier: verifReel(0, "Les deux expressions sont égales."), solution: "0", fausse: "1" },
      explication: "La différence est identiquement nulle : $\\cos4x=8\\cos^4x-8\\cos^2x+1$ est une identité, vérifiée ici par les courbes et démontrée par la formule de Moivre.",
      propriete: "\\cos 4x=8\\cos^4x-8\\cos^2x+1",
    },
    {
      titre: "Le terme dominant pour n = 5",
      objectif: "Repérer le coefficient de la plus haute puissance de $\\cos x$ dans $\\cos5x$.",
      consigne: "Le réglage est $n=5$ ; la ligne du triangle est $1,\\ 5,\\ 10,\\ 10,\\ 5,\\ 1$.",
      preset: mk(5, "cos"),
      manipulation: "Lis dans « Valeurs lues » l'expression de $\\cos5x$ en fonction de $\\cos x$.",
      observation: "Quelle est la plus haute puissance de $\\cos x$ et quel est son coefficient ?",
      question: { enonce: "Quel est le coefficient de $\\cos^5x$ dans l'expression de $\\cos5x$ ?", saisie: { type: "texte", placeholder: "un entier" }, verifier: verifEntier(mkpoly(5).polyCos[5], "Additionne les contributions de $k=0,2,4$."), solution: "16", fausse: "5" },
      explication: "Les termes $k=0$, $2$ et $4$ donnent respectivement $1$, $10$ et $5$ fois $\\cos^5x$ (après $\\sin^2x=1-\\cos^2x$) : $1+10+5=16$.",
      propriete: "\\cos 5x=16\\cos^5x-20\\cos^3x+5\\cos x",
    },
  ],
  defis: ((): DefiGen[] => {
    const d1: DefiGen = (g) => {
      const rng = generateur(g * 73 + 1);
      const n = entierEntre(rng, 4, 6);
      const k = choisir(rng, [1, 2, 3].filter((v) => v <= n));
      const v = binomial(n, k);
      return { niveau: 1, enonce: `Donne le coefficient binomial $\\binom{${n}}{${k}}$ (lis la ligne $n=${n}$ du triangle de Pascal).`, saisie: { type: "texte", placeholder: "un entier" }, verifier: verifEntier(v, "Additionne les deux nombres au-dessus dans le triangle de Pascal."), indices: ["Chaque coefficient est la somme des deux voisins de la ligne précédente."], correction: `$\\binom{${n}}{${k}}=\\dfrac{${n}!}{${k}!\\,${n - k}!}=${v}$.`, solution: String(v), fausse: String(v + 1) };
    };
    const d2: DefiGen = (g) => {
      const rng = generateur(g * 79 + 2);
      const k = choisir(rng, [5, 6, 7, 9, 10, 11]);
      const t = [{ re: 1, im: 0 }, { re: 0, im: 1 }, { re: -1, im: 0 }, { re: 0, im: -1 }][k % 4];
      return { niveau: 2, enonce: `Calcule $i^{${k}}$ (écris par exemple $-1$ ou $i$).`, saisie: { type: "texte", placeholder: "ex. -i" }, verifier: verifComplexe(t, "Les puissances de $i$ se répètent tous les 4 : $i^4=1$."), indices: ["$i^4=1$ : retire les multiples de 4 de l'exposant."], correction: `$${k}=4\\times${Math.floor(k / 4)}+${k % 4}$, donc $i^{${k}}=i^{${k % 4}}=${I_TEX[k % 4]}$.`, solution: chaineComplexe(t.re, t.im), fausse: "7" };
    };
    const d3: DefiGen = (g) => {
      const rng = generateur(g * 83 + 3);
      const [n, k] = choisir(rng, [[3, 2], [4, 2], [5, 2], [4, 4], [5, 4], [6, 2]] as const);
      const v = binomial(n, k) * (k % 4 === 0 ? 1 : -1);
      return { niveau: 3, enonce: `Dans le développement de $(\\cos x+i\\sin x)^{${n}}$, quel est le coefficient réel du terme $\\cos^{${n - k}}x\\,\\sin^{${k}}x$ (avec $i^{${k}}$ déjà calculé) ?`, saisie: { type: "texte", placeholder: "ex. -3" }, verifier: verifEntier(v, `Le coefficient vaut $\\binom{${n}}{${k}}\\,i^{${k}}$.`), indices: [`Le terme est $\\binom{${n}}{${k}}\\,i^{${k}}\\cos^{${n - k}}x\\sin^{${k}}x$.`, `$i^{${k}}=${I_TEX[k % 4]}$.`], correction: `$\\binom{${n}}{${k}}=${binomial(n, k)}$ et $i^{${k}}=${I_TEX[k % 4]}$, donc le coefficient est $${v}$.`, solution: String(v), fausse: String(v + 1) };
    };
    const d4: DefiGen = (g) => {
      const rng = generateur(g * 89 + 4);
      const n = entierEntre(rng, 3, 5);
      const a = mkpoly(n);
      const ms = a.polyCos.map((c, m) => ({ c, m })).filter((o) => o.m >= 1 && o.c !== 0);
      const o = choisir(rng, ms);
      return { niveau: 4, enonce: `Exprime $\\cos${n}x$ comme un polynôme en $\\cos x$ (formule de Moivre, puis $\\sin^2x=1-\\cos^2x$). Quel est le coefficient de $\\cos^{${o.m}}x$ ? (un entier)`, saisie: { type: "texte", placeholder: "ex. -8" }, verifier: verifEntier(o.c, "Remplace $\\sin^2x$ par $1-\\cos^2x$ dans chaque terme réel."), indices: ["Seuls les termes de $k$ pair interviennent.", "Développe $(1-\\cos^2x)^{k/2}$."], correction: `Les termes réels sont $${texPartie(n, a, "cos")}$. En remplaçant $\\sin^2x$ par $1-\\cos^2x$ et en regroupant, on trouve $\\cos${n}x=${texPolynomeTrig(a.polyCos, "cos")}$ : le coefficient de $\\cos^{${o.m}}x$ est $${o.c}$.`, solution: String(o.c), fausse: String(o.c + 1) };
    };
    const d5: DefiGen = (g) => {
      const rng = generateur(g * 97 + 5);
      const n = entierEntre(rng, 3, 5);
      const [lib, c] = choisir(rng, [["\\dfrac12", 0.5], ["\\dfrac13", 1 / 3], ["\\dfrac14", 0.25]] as const);
      const v = polyEval(mkpoly(n).polyCos, c);
      return { niveau: 5, enonce: `Sachant que $\\cos x=${lib}$, calcule $\\cos${n}x$ (une fraction ou un décimal).`, saisie: { type: "texte", placeholder: "ex. -1/2" }, verifier: verifReel(v, `Utilise $\\cos${n}x=${texPolynomeTrig(mkpoly(n).polyCos, "cos")}$.`), indices: [`$\\cos${n}x$ s'écrit comme un polynôme en $\\cos x$.`, "Remplace $\\cos x$ par sa valeur."], correction: `$\\cos${n}x=${texPolynomeTrig(mkpoly(n).polyCos, "cos")}$. Avec $\\cos x=${lib}$ on obtient $${texNombre(net(v), 4)}$.`, solution: String(v), fausse: String(v + 1) };
    };
    return [d1, d2, d3, d4, d5];
  })(),
};

export default function E06(props: PropsExperience) {
  return <Cadre spec={SPEC} {...props} />;
}
export { SPEC };
