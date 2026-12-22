"use client";

import { useEffect, useRef, useState } from "react";

import { Arc, COULEURS, Curseur, Fleche, PlanSvg, Stepper, borneNette } from "@/components/labo-moivre/ui";
import { Bouton } from "@/components/labo-moivre/ui";
import { texComplexe, texNombre } from "@/lib/complexesTex";
import { depuisPolaire } from "@/lib/complexes";
import { polygoneRacines, puissanceParProduits, racinesDe } from "@/lib/moivreEuler";
import { chaineComplexe, choisir, entierEntre, generateur, net } from "@/lib/moivre12/outils";
import { algebrique, nomFigure, somme, sommesPartielles, texArgUnite } from "@/lib/moivre12/racines";
import { verifComplexe, verifEntier, verifReel } from "@/lib/moivre12/reponses";
import { useMouvementReduit } from "@/lib/useMouvementReduit";
import Cadre from "../Cadre";
import { Alerte, Legende, Resultats } from "../commun";
import type { PropsExperience } from "../Lab12";
import type { DefiGen, Etape, ExperienceSpec, PropsVue } from "../types";

interface P {
  n: number;
  /** Racine sélectionnée. */
  k: number;
  /** Nombre de racines (ou de vecteurs) déjà construites. */
  m: number;
  vue: "racines" | "somme";
  voirArgs: boolean;
  voirNum: boolean;
  voirPoly: boolean;
}
const base = (n: number, k = 1): P => ({ n, k: Math.min(k, n - 1), m: n, vue: "racines", voirArgs: true, voirNum: true, voirPoly: true });
const DEF = base(6);
const couleurK = (k: number, n: number) => `hsl(${Math.round((k * 360) / n)},70%,42%)`;

function racinesUnite(n: number) {
  const r = racinesDe(1, 0, n);
  return r.ok ? r.racines.map((x) => x.z) : [];
}

function Vue({ p, setP, etape }: PropsVue<P>) {
  const libre = etape === null;
  const e = etape ?? 99;
  const n = p.n;
  const zs = racinesUnite(n);
  const sp = sommesPartielles(zs);
  const rayonSomme = Math.max(...sp.map((s) => Math.hypot(s.re, s.im)), 1);
  // Étapes : 1-2 cercle, 3 : z0, 4 : z1 + écart, 5 : toutes, 6 : polygone, 7 : vérification, 8 : somme.
  const modeSomme = libre ? p.vue === "somme" : e >= 8;
  const montres = libre ? p.m : e <= 2 ? 0 : e === 3 ? 1 : e === 4 ? Math.min(2, n) : n;
  const poly = libre ? p.voirPoly : e >= 6;
  const arcs = libre ? p.voirArgs : e >= 4;
  const nums = libre ? p.voirNum : e >= 5;
  const B = modeSomme ? borneNette(rayonSomme) : 1.5;
  const sel = libre ? p.k : Math.min(1, n - 1);
  const rayonPt = n > 12 ? 4 : 5.5;
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <PlanSvg
        bornes={{ xmin: -B, xmax: B, ymin: -B, ymax: B }}
        unite={330 / (2 * B)}
        etiquette={modeSomme ? "Somme vectorielle des racines n-ièmes de l'unité" : "Racines n-ièmes de l'unité sur le cercle unité"}
        aimant={0.05}
        points={[]}
        dessous={(o) => (
          <g>
            {!modeSomme && <circle cx={o.X(0)} cy={o.Y(0)} r={o.L(1)} fill="none" stroke={COULEURS.gris} strokeWidth={1.4} strokeDasharray="5 4" />}
            {!modeSomme && poly && montres >= 2 && (
              <polyline
                points={[...zs.slice(0, montres), ...(montres === n && n >= 3 ? [zs[0]] : [])].map((z) => o.P(z)).join(" ")}
                fill={montres === n && n >= 3 ? "rgba(31,44,162,0.07)" : "none"}
                stroke={COULEURS.z}
                strokeWidth={2}
                strokeLinejoin="round"
              />
            )}
          </g>
        )}
        dessus={(o) => (
          <g>
            {!modeSomme && arcs && montres >= 2 && n >= 2 && (
              <>
                <Arc o={o} centre={{ re: 0, im: 0 }} rayon={0.32} a1={0} a2={(2 * Math.PI) / n} couleur={COULEURS.resultat} epaisseur={2.5} />
                <text x={o.X(0.5 * Math.cos(Math.PI / n))} y={o.Y(0.5 * Math.sin(Math.PI / n)) + 4} fontSize={n > 12 ? 9 : 12} fontWeight={700} fill={COULEURS.resultat} textAnchor="middle" stroke="#fff" strokeWidth={3} paintOrder="stroke">
                  {n > 12 ? "" : `2π/${n}`}
                </text>
              </>
            )}
            {!modeSomme &&
              zs.slice(0, montres).map((z, k) => {
                const actif = k === sel;
                const cliquable = libre;
                return (
                  <g key={k}>
                    {actif && <circle cx={o.X(z.re)} cy={o.Y(z.im)} r={rayonPt + 5} fill="none" stroke={COULEURS.resultat} strokeWidth={2.5} />}
                    <circle cx={o.X(z.re)} cy={o.Y(z.im)} r={actif ? rayonPt + 1.5 : rayonPt} fill={actif ? COULEURS.resultat : COULEURS.conjugue} stroke="#fff" strokeWidth={2} />
                    {nums && (
                      <text x={o.X(1.2 * z.re)} y={o.Y(1.2 * z.im) + 4} fontSize={n > 12 ? 10 : 12} fontWeight={700} textAnchor="middle" fill="#0f172a" stroke="#fff" strokeWidth={3} paintOrder="stroke">
                        {k}
                      </text>
                    )}
                    {cliquable && (
                      <circle
                        cx={o.X(z.re)}
                        cy={o.Y(z.im)}
                        r={18}
                        fill="transparent"
                        tabIndex={0}
                        role="button"
                        aria-label={`Sélectionner la racine ${k}`}
                        style={{ cursor: "pointer" }}
                        onClick={() => setP({ ...p, k })}
                        onKeyDown={(ev) => {
                          if (ev.key === "Enter" || ev.key === " ") {
                            ev.preventDefault();
                            setP({ ...p, k });
                          }
                        }}
                      />
                    )}
                  </g>
                );
              })}
            {modeSomme && (
              <>
                {zs.slice(0, libre ? p.m : n).map((z, k) => (
                  <Fleche key={k} o={o} de={sp[k]} vers={sp[k + 1]} couleur={couleurK(k, n)} epaisseur={2.6} />
                ))}
                <circle cx={o.X(0)} cy={o.Y(0)} r={5} fill="#0f172a" />
                {(libre ? p.m : n) === n && (
                  <text x={o.X(-B) + 8} y={o.Y(B) + 18} fontSize={12} fontWeight={700} fill={COULEURS.resultat}>
                    {n === 1 ? "n = 1 : somme = 1 ≠ 0" : "retour au départ : somme = 0"}
                  </text>
                )}
                {(() => {
                  const fin = sp[libre ? p.m : n];
                  return fin.re === 0 && fin.im === 0 ? null : <circle cx={o.X(fin.re)} cy={o.Y(fin.im)} r={5.5} fill={COULEURS.resultat} stroke="#fff" strokeWidth={2} />;
                })()}
              </>
            )}
            {e >= 7 && !libre && !modeSomme && zs[sel] && (
              <text x={o.X(zs[sel].re) + 8} y={o.Y(zs[sel].im) + (zs[sel].im >= 0 ? -16 : 22)} fontSize={11} fontWeight={700} fill={COULEURS.resultat} stroke="#fff" strokeWidth={3} paintOrder="stroke">
                z₁ⁿ = 1 ✓
              </text>
            )}
          </g>
        )}
      />
      <Legende items={modeSomme ? [{ couleur: COULEURS.resultat, texte: "extrémité de la chaîne de vecteurs" }, { couleur: "#0f172a", texte: "origine O" }] : [{ couleur: COULEURS.conjugue, texte: "racines (numérotées par k)" }, { couleur: COULEURS.resultat, texte: "racine choisie et écart 2π/n" }]} />
    </div>
  );
}

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  const reduit = useMouvementReduit();
  const [anim, setAnim] = useState(false);
  const ref = useRef(p);
  useEffect(() => {
    ref.current = p;
  }, [p]);
  useEffect(() => {
    if (!anim) return;
    const t = setTimeout(() => {
      const q = ref.current;
      if (q.m >= q.n) return setAnim(false);
      setP({ ...q, m: q.m + 1 });
    }, 650);
    return () => clearTimeout(t);
  }, [anim, p.m, p.n, setP]);
  const enCours = anim && p.m < p.n;
  const lancer = () => {
    if (reduit) return setP({ ...p, m: p.n });
    setP({ ...p, m: 0 });
    setAnim(true);
  };
  const case_ = (cle: "voirArgs" | "voirNum" | "voirPoly", lib: string) => (
    <label className="flex min-h-11 items-center gap-2 text-sm text-fh-ardoise">
      <input type="checkbox" checked={p[cle]} onChange={(ev) => setP({ ...p, [cle]: ev.target.checked })} className="h-5 w-5" />
      {lib}
    </label>
  );
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div role="group" aria-label="Vue affichée" className="flex flex-wrap gap-2">
        {([["racines", "Racines sur le cercle"], ["somme", "Somme des vecteurs (approfondissement)"]] as const).map(([v, l]) => (
          <button key={v} type="button" aria-pressed={p.vue === v} onClick={() => setP({ ...p, vue: v })} className={`min-h-11 rounded-full border px-3 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${p.vue === v ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-fh-bleu-vif/40 bg-white text-fh-bleu-vif"}`}>
            {l}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <Curseur etiquette="Nombre de racines n" valeur={p.n} min={1} max={24} pas={1} decimales={0} onChange={(n) => { setAnim(false); setP({ ...p, n: Math.round(n), m: Math.round(n), k: Math.min(p.k, Math.round(n) - 1) }); }} />
        <Curseur etiquette={p.vue === "somme" ? "Vecteurs mis bout à bout" : "Racines construites"} valeur={p.m} min={0} max={p.n} pas={1} decimales={0} onChange={(m) => { setAnim(false); setP({ ...p, m: Math.round(m) }); }} />
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-fh-ardoise/80">Racine choisie k</span>
          <Stepper etiquette="Racine choisie k" valeur={p.k} min={0} max={p.n - 1} onChange={(k) => setP({ ...p, k })} />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {enCours ? <Bouton onClick={() => setAnim(false)}>Pause</Bouton> : <Bouton variante="plein" onClick={lancer}>Construire pas à pas</Bouton>}
        {!enCours && p.m > 0 && p.m < p.n && <Bouton onClick={() => setAnim(true)} disabled={reduit}>Reprendre</Bouton>}
        <Bouton onClick={() => { setAnim(false); setP({ ...p, m: p.n }); }} disabled={p.m >= p.n}>Tout afficher</Bouton>
        <Bouton onClick={() => { setAnim(false); setP({ ...p, m: 0 }); }} disabled={p.m === 0}>Recommencer</Bouton>
      </div>
      {reduit && <p className="m-0 text-xs text-fh-ardoise/70">Animation automatique désactivée (préférence « réduire les animations ») : utilise le curseur « Racines construites ».</p>}
      <div className="flex flex-wrap gap-x-4">
        {case_("voirArgs", "Écart angulaire")}
        {case_("voirNum", "Numéros k")}
        {case_("voirPoly", "Polygone")}
      </div>
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  const n = p.n;
  const zs = racinesUnite(n);
  const k = Math.min(p.k, n - 1);
  const z = zs[k];
  if (!z) return <Alerte>Choisis n entre 1 et 24.</Alerte>;
  const al = algebrique(z);
  const verif = puissanceParProduits(z, n);
  const s = somme(zs);
  const deg = (360 * k) / n;
  const pol = polygoneRacines(1, 0, n);
  const items = [
    { e: `Racine choisie z_${k}`, tex: `z_{${k}}=e^{i\\,${texArgUnite(k, n)}}\\ ${al.signe}\\ ${al.tex}` },
    { e: "Module et argument", tex: `|z_{${k}}|=1,\\quad \\arg z_{${k}}=${texArgUnite(k, n)}\\ (${texNombre(deg, 2)}^\\circ)` },
    { e: "Vérification", tex: `z_{${k}}^{${n}}=${texComplexe({ re: net(verif.re, 1e-9), im: net(verif.im, 1e-9) })}` },
    { e: "Écart entre deux racines consécutives", tex: n === 1 ? "\\text{une seule racine : }1" : `\\dfrac{2\\pi}{${n}}=${texNombre(360 / n, 2)}^\\circ` },
    { e: "Figure obtenue", noeud: <span>{nomFigure(n)}{pol.ok && pol.cote !== null ? `, côté ${texNombre(pol.cote).replace("{,}", ",")}` : ""}</span> },
    { e: "Somme des n racines", tex: n === 1 ? "z_0=1\\neq0\\ (n=1)" : `\\sum_{k=0}^{${n - 1}} z_k=${texComplexe(s)}` },
  ];
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Resultats items={items} />
      {!al.exact && <p className="m-0 text-xs text-fh-ardoise/70">Le signe ≈ signale une valeur approchée : la forme algébrique exacte n&apos;est pas une écriture simple.</p>}
    </div>
  );
}

function etapes(p: P): Etape[] {
  const n = p.n;
  const zs = racinesUnite(n);
  const al1 = algebrique(zs[Math.min(1, n - 1)]);
  const cote = n >= 3 ? texNombre(2 * Math.sin(Math.PI / n)) : "";
  return [
    { que: `On écrit l'équation $z^{${n}}=1$ et on cherche le module de $z$.`, pourquoi: "Un produit de complexes multiplie les modules : $|z|^n=|1|=1$.", obtient: "$|z|=1$ : toutes les racines sont sur le cercle unité.", tex: [`z^{${n}}=1\\ \\Rightarrow\\ |z|^{${n}}=1\\ \\Rightarrow\\ |z|=1`] },
    { que: "On écrit l'argument : $z=e^{i\\theta}$ donne $z^n=e^{in\\theta}$.", pourquoi: "Pour que $e^{in\\theta}=1$, il faut que $n\\theta$ soit un multiple de $2\\pi$.", obtient: `$n\\theta=2k\\pi$, donc $\\theta=\\dfrac{2k\\pi}{${n}}$.`, tex: [`e^{i${n}\\theta}=1\\ \\Rightarrow\\ ${n}\\theta=2k\\pi\\ \\Rightarrow\\ \\theta=\\dfrac{2k\\pi}{${n}}`] },
    { que: "On place la première racine, $k=0$.", pourquoi: "Elle existe toujours : $1^n=1$.", obtient: "$z_0=1$, sur l'axe réel.", tex: ["z_0=e^{0}=1"] },
    { que: "On place $z_1$ : on tourne de $\\dfrac{2\\pi}{n}$.", pourquoi: "Passer de $k$ à $k+1$ ajoute $\\dfrac{2\\pi}{n}$ à l'argument.", obtient: n === 1 ? "Il n'y a qu'une racine." : `L'écart angulaire est $\\dfrac{2\\pi}{${n}}=${texNombre(360 / n, 2)}^\\circ$ ; $z_1 ${al1.signe} ${al1.tex}$.`, tex: [`z_1=e^{i\\,2\\pi/${n}}\\ ${al1.signe}\\ ${al1.tex}`] },
    { que: "On construit toutes les racines, $k=0,\\dots,n-1$.", pourquoi: `Pour $k=n$, on retrouve $z_0$ : l'argument a fait un tour complet. Il y a donc exactement $${n}$ racines.`, obtient: `$${n}$ points régulièrement espacés sur le cercle.`, tex: [`S=\\{z_0,\\dots,z_{${n - 1}}\\},\\ \\#S=${n}`] },
    { que: "On relie les points consécutifs.", pourquoi: "Les points sont à égale distance du centre et séparés par le même angle.", obtient: n >= 3 ? `${nomFigure(n)[0].toUpperCase()}${nomFigure(n).slice(1)} de côté $2\\sin\\frac{\\pi}{${n}}\\approx${cote}$.` : `${nomFigure(n)[0].toUpperCase()}${nomFigure(n).slice(1)} (pas de polygone avec moins de 3 points).`, tex: n >= 3 ? [`c=2\\sin\\dfrac{\\pi}{${n}}\\approx${cote}`] : [] },
    { que: "On vérifie que $z_1^n=1$.", pourquoi: "On contrôle la solution par un calcul indépendant du raisonnement.", obtient: `$z_1^{${n}}=e^{i\\,2\\pi}=1$ ✓`, tex: [`z_1^{${n}}=e^{i\\,${n}\\times 2\\pi/${n}}=e^{2i\\pi}=1`] },
    { que: "Approfondissement : on met les vecteurs $z_0,\\dots,z_{n-1}$ bout à bout.", pourquoi: n === 1 ? "Avec $n=1$, il n'y a qu'un vecteur : la somme ne peut pas être nulle." : "La chaîne dessine un polygone fermé : on revient au point de départ.", obtient: n === 1 ? "$S=1\\neq0$." : "$z_0+z_1+\\dots+z_{n-1}=0$.", tex: [n === 1 ? "S=z_0=1\\neq0" : `\\displaystyle\\sum_{k=0}^{${n - 1}}z_k=0\\quad(n\\geqslant2)`] },
  ];
}

const nomsOptions = (n: number) => `$z^{${n}}=1$`;

const SPEC: ExperienceSpec<P> = {
  id: "racines-unite",
  objectif: "Découvre où se trouvent les solutions de $z^n=1$ : toutes sur le cercle unité, régulièrement espacées. Fais varier $n$ de 1 à 24.",
  defaut: DEF,
  exemples: [
    { libelle: "n = 3 (triangle)", p: base(3) },
    { libelle: "n = 6 (hexagone)", p: base(6) },
    { libelle: "n = 8 (octogone)", p: base(8) },
    { libelle: "n = 12 (dodécagone)", p: base(12) },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  guidees: [
    {
      titre: "n = 2 : deux points opposés",
      objectif: "Voir que $z^2=1$ a deux solutions diamétralement opposées.",
      consigne: "Le réglage est $n=2$ : les racines sont $z_0$ et $z_1$.",
      preset: base(2),
      manipulation: "Sélectionne la racine 1 avec le bouton « + » de « Racine choisie k », puis passe à la vue « Somme des vecteurs ».",
      observation: "Où se trouve $z_1$ par rapport à $z_0$ ? Que devient la chaîne de vecteurs ?",
      question: { enonce: "Quelle est la valeur de $z_1$ ?", saisie: { type: "texte", placeholder: "ex. 5" }, verifier: verifComplexe({ re: -1, im: 0 }, "$z_1=e^{i\\,2\\pi/2}=e^{i\\pi}$."), solution: "-1", fausse: "1" },
      explication: "L'écart angulaire est $2\\pi/2=\\pi$ : $z_1$ est le symétrique de $z_0=1$ par rapport à $O$. Les deux vecteurs s'annulent.",
      propriete: "z^2=1\\iff z=1\\ \\text{ou}\\ z=-1",
    },
    {
      titre: "n = 3 : le triangle équilatéral",
      objectif: "Mesurer l'écart angulaire entre deux racines consécutives de $z^3=1$.",
      consigne: "Le réglage est $n=3$ avec le polygone affiché.",
      preset: base(3),
      manipulation: "Active « Écart angulaire » si besoin et observe l'arc orange entre $z_0$ et $z_1$.",
      observation: "Quelle figure forment les trois points ? Que peux-tu dire des trois angles au centre ?",
      question: { enonce: "Quelle est la mesure, en degrés, de l'écart entre deux racines consécutives ?", saisie: { type: "texte", placeholder: "ex. 90" }, verifier: verifReel(120, "Un tour complet fait $360^\\circ$ à partager en $3$ parts égales."), solution: "120", fausse: "60" },
      explication: "Trois points équidistants se partagent le tour complet : $360^\\circ/3=120^\\circ$, d'où un triangle équilatéral.",
      propriete: "\\theta_k=\\dfrac{2k\\pi}{n}\\quad\\text{écart}=\\dfrac{2\\pi}{n}",
    },
    {
      titre: "n = 4 : le carré",
      objectif: "Trouver les racines quatrièmes de l'unité sous forme algébrique.",
      consigne: "Le réglage est $n=4$ ; sélectionne la racine $k=1$.",
      preset: base(4),
      manipulation: "Utilise « Racine choisie k » pour parcourir $k=0,1,2,3$ et lis la forme algébrique dans la zone « Valeurs lues ».",
      observation: "Quelles sont les quatre racines ? Sur quels axes se trouvent-elles ?",
      question: { enonce: "Quelle est la forme algébrique de $z_1$ ?", saisie: { type: "texte", placeholder: "ex. 2+3i" }, verifier: verifComplexe({ re: 0, im: 1 }, "$z_1=e^{i\\pi/2}$."), solution: "i", fausse: "1" },
      explication: "$z_1=e^{i\\pi/2}=\\cos\\frac{\\pi}{2}+i\\sin\\frac{\\pi}{2}=i$. Les quatre racines sont $1,\\ i,\\ -1,\\ -i$ : les sommets d'un carré.",
      propriete: "z^4=1\\iff z\\in\\{1,\\,i,\\,-1,\\,-i\\}",
    },
    {
      titre: "n = 6 : l'hexagone",
      objectif: "Relier le côté d'un polygone régulier inscrit au rayon du cercle.",
      consigne: "Le réglage est $n=6$ avec le polygone affiché.",
      preset: base(6),
      manipulation: "Regarde la ligne « Figure obtenue » dans « Valeurs lues », qui donne la longueur du côté.",
      observation: "Compare la longueur d'un côté de l'hexagone avec le rayon du cercle.",
      question: { enonce: "Quelle est la longueur d'un côté de l'hexagone (le rayon vaut 1) ?", saisie: { type: "texte", placeholder: "ex. 1,5" }, verifier: verifReel(1, "Côté $=2\\sin\\frac{\\pi}{6}$."), solution: "1", fausse: "2" },
      explication: "$c=2\\sin\\frac{\\pi}{6}=2\\times\\frac12=1$ : dans un hexagone régulier, le côté est égal au rayon.",
      propriete: "c=2R\\sin\\dfrac{\\pi}{n}",
    },
    {
      titre: "n = 12 : racines réelles",
      objectif: "Repérer les racines de l'unité qui sont réelles.",
      consigne: "Le réglage est $n=12$ avec les numéros affichés.",
      preset: base(12),
      manipulation: "Parcours les racines avec « Racine choisie k » et note celles dont la partie imaginaire est nulle.",
      observation: "Combien de racines sont sur l'axe réel ? À quels indices ?",
      question: { enonce: "Combien des douze racines sont des nombres réels ?", saisie: { type: "texte", placeholder: "un entier" }, verifier: verifEntier(2, "Cherche les indices $k$ tels que $\\frac{2k\\pi}{12}$ est un multiple de $\\pi$."), solution: "2", fausse: "1" },
      explication: "Il faut $\\frac{2k\\pi}{12}=m\\pi$, soit $k=0$ ou $k=6$ : les racines réelles sont $1$ et $-1$.",
      propriete: "n\\ \\text{pair}\\Rightarrow z=\\pm1\\ \\text{sont solutions de }z^n=1",
    },
  ],
  defis: ((): DefiGen[] => {
    const d1: DefiGen = (g) => {
      const rng = generateur(g * 31 + 1);
      const n = choisir(rng, [5, 7, 9, 12, 15]);
      return { niveau: 1, enonce: `Combien de nombres complexes $z$ vérifient ${nomsOptions(n)} ?`, saisie: { type: "texte", placeholder: "un entier" }, verifier: verifEntier(n, `Il y a autant de racines que l'exposant : cherche le nombre de valeurs de $k$ distinctes, de 0 à ${n - 1}.`), indices: ["Les arguments sont $\\dfrac{2k\\pi}{n}$ ; à partir de $k=n$ on retombe sur une racine déjà comptée."], correction: `Les racines sont $z_k=e^{2ik\\pi/${n}}$ pour $k=0,1,\\dots,${n - 1}$ : ${n} solutions distinctes.`, solution: String(n), fausse: String(n + 1) };
    };
    const d2: DefiGen = (g) => {
      const rng = generateur(g * 37 + 2);
      const n = choisir(rng, [5, 8, 9, 10, 12, 18]);
      return { niveau: 2, enonce: `Les solutions de ${nomsOptions(n)} sont régulièrement espacées sur le cercle unité. Quel est l'écart angulaire entre deux solutions consécutives, en degrés ?`, saisie: { type: "texte", placeholder: "en degrés" }, verifier: verifReel(360 / n, `Partage le tour complet, $360^\\circ$, en ${n} parts égales.`), indices: [`L'écart est $\\dfrac{2\\pi}{${n}}$ en radians.`], correction: `$\\dfrac{360}{${n}}=${texNombre(360 / n, 3)}$ degrés, soit $\\dfrac{2\\pi}{${n}}$ radians.`, solution: String(360 / n), fausse: String(360 / n + 10) };
    };
    const d3: DefiGen = (g) => {
      const rng = generateur(g * 41 + 3);
      const n = choisir(rng, [4, 6, 8, 12]);
      const k = entierEntre(rng, 1, n - 1);
      const z = depuisPolaire(1, (2 * k * Math.PI) / n);
      const al = algebrique(z);
      return { niveau: 3, enonce: `Pour $n=${n}$, donne la racine $z_{${k}}=e^{2i\\cdot${k}\\pi/${n}}$ de ${nomsOptions(n)} sous forme algébrique (valeurs exactes ou décimales à $10^{-2}$ près).`, saisie: { type: "texte", placeholder: "ex. 0,5+0,87i" }, verifier: verifComplexe(z, "Calcule l'argument $\\frac{2k\\pi}{n}$ puis $\\cos$ et $\\sin$."), indices: [`L'argument est $\\dfrac{${2 * k}\\pi}{${n}}$.`, "Utilise $z=\\cos\\theta+i\\sin\\theta$."], correction: `L'argument vaut $${texArgUnite(k, n)}$, donc $z_{${k}}=\\cos(${texArgUnite(k, n)})+i\\sin(${texArgUnite(k, n)}) ${al.signe} ${al.tex}$.`, solution: chaineComplexe(z.re, z.im), fausse: "0" };
    };
    const d4: DefiGen = (g) => {
      const rng = generateur(g * 43 + 4);
      const n = choisir(rng, [5, 6, 9, 10, 12, 15]);
      const att = n % 2 === 0 ? 2 : 1;
      return { niveau: 4, enonce: `Parmi les solutions de ${nomsOptions(n)}, combien sont des nombres réels ?`, saisie: { type: "texte", placeholder: "un entier" }, verifier: verifEntier(att, "Une racine $e^{i\\theta}$ est réelle quand $\\theta$ est un multiple de $\\pi$."), indices: ["$1$ est toujours solution.", "$-1$ est solution seulement si $(-1)^n=1$."], correction: `$1$ est toujours solution. $-1$ l'est si et seulement si $n$ est pair. Ici $n=${n}$ est ${n % 2 === 0 ? "pair" : "impair"} : il y a ${att} racine${att > 1 ? "s" : ""} réelle${att > 1 ? "s" : ""}.`, solution: String(att), fausse: "3" };
    };
    const d5: DefiGen = (g) => {
      const rng = generateur(g * 47 + 5);
      const n = choisir(rng, [3, 4, 6, 12]);
      const per = n * 2 * Math.sin(Math.PI / n);
      return { niveau: 5, enonce: `Les solutions de ${nomsOptions(n)} sont les sommets d'un polygone régulier. Quel est son périmètre (valeur exacte ou décimale à $10^{-2}$ près) ?`, saisie: { type: "texte", placeholder: "ex. 5,66" }, verifier: verifReel(per, `Côté $=2\\sin\\frac{\\pi}{${n}}$ (le rayon vaut 1) ; multiplie par ${n}.`), indices: ["Le rayon du cercle est $1$.", `Le côté d'un polygone régulier à $n$ côtés inscrit dans un cercle de rayon $R$ vaut $2R\\sin\\frac{\\pi}{n}$.`], correction: `Côté : $c=2\\sin\\frac{\\pi}{${n}}\\approx${texNombre(2 * Math.sin(Math.PI / n))}$. Périmètre : $${n}c\\approx${texNombre(per)}$.`, solution: String(per), fausse: "0" };
    };
    return [d1, d2, d3, d4, d5];
  })(),
};

export default function E10(props: PropsExperience) {
  return <Cadre spec={SPEC} {...props} />;
}
export { SPEC };
