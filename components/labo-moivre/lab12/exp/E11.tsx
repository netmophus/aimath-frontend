"use client";

import { useEffect, useRef, useState } from "react";

import { Arc, Bouton, COULEURS, Curseur, Fleche, PlanSvg, Stepper, Tex, borneNette } from "@/components/labo-moivre/ui";
import { argument, depuisPolaire, enDegres, enRadians } from "@/lib/complexes";
import { texAngle, texNombre, texReel } from "@/lib/complexesTex";
import { cadreRacines, verifierRacines } from "@/lib/moivreEuler";
import { chaineComplexe, choisir, generateur, net } from "@/lib/moivre12/outils";
import { algebrique, racinesDeComplexe, texArgRacine } from "@/lib/moivre12/racines";
import { verifAngle, verifComplexe, verifReel } from "@/lib/moivre12/reponses";
import { useMouvementReduit } from "@/lib/useMouvementReduit";
import Cadre from "../Cadre";
import { Alerte, Legende, Resultats } from "../commun";
import type { PropsExperience } from "../Lab12";
import type { DefiGen, Etape, ExperienceSpec, PropsVue } from "../types";

interface P {
  re: number;
  im: number;
  /** Module et argument (degrés) de a, tenus à jour avec (re, im) ; phi garde la dernière valeur quand a = 0. */
  rho: number;
  phi: number;
  saisie: "alg" | "trig";
  n: number;
  m: number;
  /** Demi-largeur du plan de a (fixée à l'ouverture d'un exemple pour que le point ne saute pas pendant un glissement). */
  ba: number;
  voirPoly: boolean;
  voirEcart: boolean;
}

const nette = (x: number) => Number(net(x, 1e-9).toFixed(6));

function depuisAlg(p: P, re: number, im: number): P {
  const rho = Math.hypot(re, im);
  const phi = rho === 0 ? p.phi : enDegres(argument({ re, im }) ?? 0);
  return { ...p, re: nette(re), im: nette(im), rho: nette(rho), phi: nette(phi) };
}
function depuisTrig(p: P, rho: number, phi: number): P {
  const z = depuisPolaire(rho, enRadians(phi));
  return { ...p, re: nette(z.re), im: nette(z.im), rho, phi };
}
const cadreA = (rho: number) => borneNette(Math.max(2.5, rho));
function ex(re: number, im: number, n: number): P {
  return { ...depuisAlg({ re: 0, im: 0, rho: 0, phi: 0, saisie: "alg", n, m: n, ba: 4, voirPoly: true, voirEcart: true }, re, im), ba: cadreA(Math.hypot(re, im)), m: n };
}
const DEF = ex(0, 8, 3);
const pasA = (ba: number) => (ba <= 4 ? 0.1 : ba <= 12 ? 0.5 : 1);

function Vue({ p, setP, etape }: PropsVue<P>) {
  const libre = etape === null;
  const e = etape ?? 99;
  const a = { re: p.re, im: p.im };
  const res = racinesDeComplexe(a, p.n);
  const nul = !res.ok && res.nul;
  const R = res.ok ? res.R : 1;
  const Br = res.ok ? cadreRacines(R) : 1.5;
  const ba = p.ba;
  const th = enRadians(p.phi);
  const montres = !res.ok ? (nul ? 1 : 0) : libre ? p.m : e < 4 ? 0 : e === 4 ? 1 : e === 5 ? Math.min(2, p.n) : p.n;
  const ecart = res.ok && (libre ? p.voirEcart : e >= 5);
  const poly = res.ok && p.n >= 3 && (libre ? p.voirPoly : e >= 6);
  const uA = 300 / (2 * ba);
  const uR = 300 / (2 * Br);
  return (
    <div className="grid min-w-0 gap-3 md:grid-cols-2">
      <figure className="m-0 flex min-w-0 flex-col gap-1">
        <figcaption className="text-xs font-bold text-fh-ardoise/70">Plan de a{libre ? " (déplace le point)" : ""}</figcaption>
        <PlanSvg
          bornes={{ xmin: -ba, xmax: ba, ymin: -ba, ymax: ba }}
          unite={uA}
          largeurMax="max-w-[22rem]"
          etiquette="Plan du complexe a dont on cherche les racines"
          aimant={pasA(ba)}
          points={e >= 1 ? [{ id: "a", z: a, couleur: COULEURS.z, etiquette: "a", deplacable: libre }] : []}
          onDeplacer={libre ? (_id, z) => setP(depuisAlg(p, z.re, z.im)) : undefined}
          dessous={(o) =>
            e >= 1 && p.rho > 0 ? <circle cx={o.X(0)} cy={o.Y(0)} r={o.L(p.rho)} fill="none" stroke={COULEURS.z} strokeWidth={1.2} strokeDasharray="4 4" opacity={0.7} /> : null
          }
          dessus={(o) =>
            e >= 1 && p.rho > 0 ? (
              <g>
                <Fleche o={o} de={{ re: 0, im: 0 }} vers={a} couleur={COULEURS.z} />
                {e >= 2 && <Arc o={o} centre={{ re: 0, im: 0 }} rayon={Math.max(0.12 * ba, Math.min(0.3 * ba, p.rho * 0.5))} a1={0} a2={th} couleur={COULEURS.resultat} epaisseur={2.5} />}
              </g>
            ) : null
          }
        />
      </figure>
      <figure className="m-0 flex min-w-0 flex-col gap-1">
        <figcaption className="text-xs font-bold text-fh-ardoise/70">{nul ? "Plan des solutions : une seule, 0" : `Plan des ${p.n} racines`}</figcaption>
        <PlanSvg
          bornes={{ xmin: -Br, xmax: Br, ymin: -Br, ymax: Br }}
          unite={uR}
          largeurMax="max-w-[22rem]"
          etiquette="Racines n-ièmes de a"
          aimant={0.05}
          points={nul ? [{ id: "zero", z: { re: 0, im: 0 }, couleur: COULEURS.alerte, etiquette: "0" }] : []}
          dessous={(o) =>
            res.ok && e >= 3 ? (
              <g>
                <circle cx={o.X(0)} cy={o.Y(0)} r={o.L(R)} fill="none" stroke={COULEURS.gris} strokeWidth={1.4} strokeDasharray="5 4" />
                {poly && montres >= 3 && (
                  <polygon points={res.racines.slice(0, montres).map((r) => o.P(r.z)).join(" ")} fill="rgba(31,44,162,0.07)" stroke={COULEURS.z} strokeWidth={2} strokeLinejoin="round" />
                )}
              </g>
            ) : null
          }
          dessus={(o) =>
            res.ok ? (
              <g>
                {e >= 3 && (libre || e < 4) && <Fleche o={o} de={{ re: 0, im: 0 }} vers={{ re: R * Math.cos(0), im: 0 }} couleur={COULEURS.gris} pointille />}
                {ecart && montres >= 2 && p.n >= 2 && (
                  <Arc o={o} centre={{ re: 0, im: 0 }} rayon={R * 0.3} a1={res.racines[0].argument} a2={res.racines[1].argument} couleur={COULEURS.resultat} epaisseur={2.5} />
                )}
                {res.racines.slice(0, montres).map((r, k) => (
                  <g key={k}>
                    <circle cx={o.X(r.z.re)} cy={o.Y(r.z.im)} r={p.n > 8 ? 4.5 : 5.5} fill={COULEURS.conjugue} stroke="#fff" strokeWidth={2} />
                    <text x={o.X(1.18 * r.z.re)} y={o.Y(1.18 * r.z.im) + 4} fontSize={11} fontWeight={700} textAnchor="middle" fill="#0f172a" stroke="#fff" strokeWidth={3} paintOrder="stroke">
                      {k}
                    </text>
                  </g>
                ))}
                {!libre && e >= 7 && <text x={o.X(-Br) + 8} y={o.Y(Br) + 16} fontSize={12} fontWeight={700} fill={COULEURS.conjugue}>zₖⁿ = a ✓</text>}
              </g>
            ) : null
          }
        />
        {nul && <Alerte>a = 0 : une seule solution distincte, z = 0. Aucun polygone.</Alerte>}
      </figure>
      <div className="md:col-span-2">
        <Legende items={[{ couleur: COULEURS.z, texte: "a, son module et son argument" }, { couleur: COULEURS.conjugue, texte: "racines z_k (k = 0, 1, …)" }, { couleur: COULEURS.resultat, texte: "écart angulaire entre deux racines" }]} />
      </div>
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
    }, 700);
    return () => clearTimeout(t);
  }, [anim, p.m, p.n, setP]);
  const enCours = anim && p.m < p.n;
  const ba = p.ba;
  const pas = pasA(ba);
  const lancer = () => {
    if (reduit) return setP({ ...p, m: p.n });
    setP({ ...p, m: 0 });
    setAnim(true);
  };
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div role="group" aria-label="Mode de saisie de a" className="flex flex-wrap gap-2">
        {([["alg", "Saisie algébrique a = x + iy"], ["trig", "Saisie trigonométrique (ρ, φ)"]] as const).map(([v, l]) => (
          <button key={v} type="button" aria-pressed={p.saisie === v} onClick={() => setP({ ...p, saisie: v })} className={`min-h-11 rounded-full border px-3 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${p.saisie === v ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-fh-bleu-vif/40 bg-white text-fh-bleu-vif"}`}>
            {l}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        {p.saisie === "alg" ? (
          <>
            <Curseur etiquette="Partie réelle x" valeur={p.re} min={-ba} max={ba} pas={pas} onChange={(x) => setP(depuisAlg(p, x, p.im))} />
            <Curseur etiquette="Partie imaginaire y" valeur={p.im} min={-ba} max={ba} pas={pas} onChange={(y) => setP(depuisAlg(p, p.re, y))} />
          </>
        ) : (
          <>
            <Curseur etiquette="Module ρ" valeur={p.rho} min={0} max={ba} pas={pas} onChange={(r) => setP(depuisTrig(p, r, p.phi))} />
            <Curseur etiquette="Argument φ" valeur={p.phi} min={-180} max={180} pas={1} decimales={0} unite="degrés" onChange={(f) => setP(depuisTrig(p, p.rho, f))} />
          </>
        )}
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-fh-ardoise/80">Nombre de racines n</span>
          <Stepper etiquette="Nombre de racines n" valeur={p.n} min={1} max={12} onChange={(n) => { setAnim(false); setP({ ...p, n, m: n }); }} />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {enCours ? <Bouton onClick={() => setAnim(false)}>Pause</Bouton> : <Bouton variante="plein" onClick={lancer}>Construire les racines</Bouton>}
        {!enCours && p.m > 0 && p.m < p.n && <Bouton onClick={() => setAnim(true)} disabled={reduit}>Reprendre</Bouton>}
        <Bouton onClick={() => { setAnim(false); setP({ ...p, m: p.n }); }} disabled={p.m >= p.n}>Tout afficher</Bouton>
        <Bouton onClick={() => { setAnim(false); setP({ ...p, m: 0 }); }} disabled={p.m === 0}>Recommencer</Bouton>
      </div>
      <div className="flex flex-wrap gap-x-4">
        <label className="flex min-h-11 items-center gap-2 text-sm text-fh-ardoise">
          <input type="checkbox" checked={p.voirEcart} onChange={(e) => setP({ ...p, voirEcart: e.target.checked })} className="h-5 w-5" /> Écart angulaire
        </label>
        <label className="flex min-h-11 items-center gap-2 text-sm text-fh-ardoise">
          <input type="checkbox" checked={p.voirPoly} onChange={(e) => setP({ ...p, voirPoly: e.target.checked })} className="h-5 w-5" /> Polygone (n ≥ 3)
        </label>
      </div>
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  const a = { re: p.re, im: p.im };
  const res = racinesDeComplexe(a, p.n);
  const aAlg = algebrique(a);
  if (!res.ok) {
    return <Alerte>{res.nul ? "a = 0 : l'équation zⁿ = 0 n'a qu'une solution, z = 0. Le complexe nul n'a pas d'argument, la formule des racines ne s'applique pas et aucun polygone n'existe." : res.erreur}</Alerte>;
  }
  const bil = verifierRacines(res);
  const Rtex = texReel(res.R);
  const arg0 = texArgRacine(res.phi, p.n, 0);
  const approx = !aAlg.exact || Rtex.includes("{,}") || !arg0.exact;
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Resultats
        items={[
          { e: "Complexe a", tex: `a=${aAlg.tex}=${texNombre(p.rho)}\\,e^{i\\,${texAngle(res.phi)}}` },
          { e: "Rayon du cercle", tex: `R=\\sqrt[${p.n}]{${texNombre(p.rho)}}${Rtex.includes("{,}") ? "\\approx" : "="}${Rtex}` },
          { e: "Premier argument", tex: `\\dfrac{\\varphi}{n}=${arg0.tex}` },
          { e: "Écart angulaire", tex: p.n === 1 ? "\\text{une seule racine}" : `\\dfrac{2\\pi}{${p.n}}=${texNombre(360 / p.n, 2)}^\\circ` },
        ]}
      />
      <div className="max-w-full overflow-x-auto rounded-xl border border-fh-sable bg-white">
        <table className="w-full min-w-[18rem] border-collapse text-sm" aria-label="Les racines">
          <thead>
            <tr className="bg-sky-50 text-left text-xs text-fh-ardoise/80">
              <th className="px-2 py-1">k</th>
              <th className="px-2 py-1">Argument</th>
              <th className="px-2 py-1">Forme algébrique</th>
            </tr>
          </thead>
          <tbody>
            {res.racines.map((r) => {
              const al = algebrique(r.z);
              const ar = texArgRacine(res.phi, p.n, r.k);
              return (
                <tr key={r.k} className="border-t border-fh-sable">
                  <td className="px-2 py-1 font-bold">{r.k}</td>
                  <td className="px-2 py-1"><Tex expr={`${ar.exact ? "" : "\\approx"}${ar.tex}`} /></td>
                  <td className="px-2 py-1"><Tex expr={`${al.exact ? "" : "\\approx"}${al.tex}`} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="m-0 text-xs text-fh-ardoise/70">
        {bil.toutesVerifient && bil.distinctes ? `Vérification numérique : les ${p.n} racines vérifient z_k^n = a et sont toutes distinctes. ` : "Attention : la vérification numérique signale un écart. "}
        {approx && "Le signe ≈ signale une valeur approchée (écriture exacte non simple)."}
      </p>
    </div>
  );
}

function etapes(p: P): Etape[] {
  const a = { re: p.re, im: p.im };
  const res = racinesDeComplexe(a, p.n);
  if (!res.ok) return [];
  const n = p.n;
  const aAlg = algebrique(a);
  const Rtex = texReel(res.R);
  const arg0 = texArgRacine(res.phi, n, 0);
  const r0 = algebrique(res.racines[0].z);
  return [
    { que: "On lit le module de $a$.", pourquoi: "Le module d'une racine ne dépend que de celui de $a$ : $|z|^n=|a|$.", obtient: `$|a|=${texNombre(p.rho)}$.`, tex: [`a=${aAlg.tex}\\ ,\\quad |a|=${texNombre(p.rho)}`] },
    { que: "On lit l'argument de $a$.", pourquoi: "Il fixe l'orientation de la figure des racines.", obtient: `$\\varphi=${texAngle(res.phi)}$.`, tex: [`\\arg a=\\varphi=${texAngle(res.phi)}`] },
    { que: "On calcule le rayon commun des racines.", pourquoi: `Si $z^{${n}}=a$, alors $|z|^{${n}}=|a|$, donc $|z|=\\sqrt[${n}]{|a|}$.`, obtient: `$R=${Rtex.includes("{,}") ? "\\approx" : ""}${Rtex}$ : les racines sont sur le cercle de rayon $R$.`, tex: [`R=\\sqrt[${n}]{${texNombre(p.rho)}}=${Rtex}`] },
    { que: "On calcule le premier argument ($k=0$).", pourquoi: `De $${n}\\theta=\\varphi+2k\\pi$ on tire $\\theta=\\dfrac{\\varphi+2k\\pi}{${n}}$ ; pour $k=0$ : $\\dfrac{\\varphi}{${n}}$.`, obtient: `$\\theta_0=${arg0.tex}$ et $z_0 ${r0.signe} ${r0.tex}$.`, tex: [`\\theta_k=\\dfrac{\\varphi+2k\\pi}{${n}},\\quad \\theta_0=${arg0.tex}`] },
    { que: "On calcule l'écart angulaire entre deux racines consécutives.", pourquoi: "Passer de $k$ à $k+1$ ajoute $\\dfrac{2\\pi}{n}$ à l'argument.", obtient: n === 1 ? "Il n'y a qu'une racine." : `$\\dfrac{2\\pi}{${n}}=${texNombre(360 / n, 2)}^\\circ$.`, tex: [`\\theta_{k+1}-\\theta_k=\\dfrac{2\\pi}{${n}}`] },
    { que: "On construit successivement toutes les racines.", pourquoi: `Les valeurs $k=0,\\dots,${n - 1}$ donnent ${n} arguments distincts ; pour $k=${n}$ on retombe sur $z_0$.`, obtient: n >= 3 ? `$${n}$ points sur le cercle : les sommets d'un polygone régulier.` : `$${n}$ point${n > 1 ? "s" : ""} sur le cercle.`, tex: [`z_k=${Rtex.includes("{,}") ? "" : Rtex}\\,e^{i\\theta_k},\\quad k=0,\\dots,${n - 1}`] },
    { que: "On vérifie en élevant à la puissance $n$.", pourquoi: "Un calcul indépendant confirme la construction.", obtient: `$z_k^{${n}}=a$ pour chaque racine ✓.`, tex: [`\\left(Re^{i\\theta_k}\\right)^{${n}}=R^{${n}}e^{i(\\varphi+2k\\pi)}=|a|\\,e^{i\\varphi}=a`] },
  ];
}

const SPEC: ExperienceSpec<P> = {
  id: "racines-quelconque",
  objectif: "Choisis un complexe $a$ (en écriture algébrique ou trigonométrique, ou en déplaçant son point) et observe où se placent les solutions de $z^n=a$.",
  defaut: DEF,
  exemples: [
    { libelle: "z² = −1", p: ex(-1, 0, 2) },
    { libelle: "z³ = 8", p: ex(8, 0, 3) },
    { libelle: "z³ = 8i", p: ex(0, 8, 3) },
    { libelle: "z⁴ = −16", p: ex(-16, 0, 4) },
    { libelle: "z⁴ = 16i", p: ex(0, 16, 4) },
    { libelle: "z⁵ = 32", p: ex(32, 0, 5) },
    { libelle: "z⁶ = −64", p: ex(-64, 0, 6) },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  guidees: [
    {
      titre: "z² = −1",
      objectif: "Retrouver les deux racines carrées de $-1$ avec la méthode du module et de l'argument.",
      consigne: "Le réglage est $a=-1$ et $n=2$.",
      preset: ex(-1, 0, 2),
      manipulation: "Appuie sur « Construire les racines » et regarde où se placent les deux points.",
      observation: "Où sont les deux racines ? Que remarques-tu sur leur position l'une par rapport à l'autre ?",
      question: { enonce: "Quelle est la racine de partie imaginaire positive ?", saisie: { type: "texte", placeholder: "ex. 1+i" }, verifier: verifComplexe({ re: 0, im: 1 }, "$|a|=1$ et $\\arg a=\\pi$ : $z_0=e^{i\\pi/2}$."), solution: "i", fausse: "-i" },
      explication: "Le rayon est $\\sqrt1=1$, le premier argument est $\\pi/2$ : $z_0=i$, et $z_1=e^{i3\\pi/2}=-i$.",
      propriete: "z^2=-1\\iff z=i\\ \\text{ou}\\ z=-i",
    },
    {
      titre: "z³ = 8 : le rayon",
      objectif: "Relier le rayon du cercle au module de $a$.",
      consigne: "Le réglage est $a=8$ et $n=3$.",
      preset: ex(8, 0, 3),
      manipulation: "Passe en saisie trigonométrique et fais varier ρ : observe comment le cercle des racines grandit.",
      observation: "Si tu multiplies le module de $a$ par 8, par combien le rayon est-il multiplié ?",
      question: { enonce: "Quel est le rayon du cercle contenant les solutions de $z^3=8$ ?", saisie: { type: "texte", placeholder: "ex. 3" }, verifier: verifReel(2, "$R=\\sqrt[3]{|a|}$."), solution: "2", fausse: "8" },
      explication: "$|z|^3=8$ donne $|z|=\\sqrt[3]{8}=2$. Multiplier $|a|$ par 8 multiplie le rayon par 2 seulement.",
      propriete: "|z^n|=|a|\\iff |z|=\\sqrt[n]{|a|}",
    },
    {
      titre: "z⁴ = −16 : le premier argument",
      objectif: "Calculer l'argument de la première racine.",
      consigne: "Le réglage est $a=-16$ et $n=4$ ; $a$ a pour argument $\\pi$.",
      preset: ex(-16, 0, 4),
      manipulation: "Avec « Construire les racines », regarde où apparaît la première racine, $z_0$.",
      observation: "L'angle de $z_0$ est-il celui de $a$ ? Que s'est-il passé ?",
      question: { enonce: "Quel est l'argument de $z_0$ (en radians, par exemple $\\pi/3$) ?", saisie: { type: "texte", placeholder: "ex. π/3" }, verifier: verifAngle(Math.PI / 4, "$\\theta_0=\\varphi/n$ avec $\\varphi=\\pi$ et $n=4$."), solution: "π/4", fausse: "π" },
      explication: "L'argument est divisé par $n$ : $\\theta_0=\\pi/4$. Les racines sont ensuite espacées de $2\\pi/4=\\pi/2$ : elles forment un carré.",
      propriete: "\\theta_k=\\dfrac{\\varphi+2k\\pi}{n}",
    },
    {
      titre: "z³ = 8i : une racine exacte",
      objectif: "Écrire une racine sous forme algébrique exacte.",
      consigne: "Le réglage est $a=8i$ et $n=3$ : $|a|=8$, $\\arg a=\\pi/2$.",
      preset: ex(0, 8, 3),
      manipulation: "Lis la racine $z_0$ dans le tableau « Les racines ».",
      observation: "Quel est le module de $z_0$ ? Quel est son argument ?",
      question: { enonce: "Quelle est la forme algébrique de $z_0$ ? (valeurs exactes ou décimales)", saisie: { type: "texte", placeholder: "ex. 1+2i" }, verifier: verifComplexe({ re: Math.sqrt(3), im: 1 }, "$z_0=2e^{i\\pi/6}$."), solution: "√3+i", fausse: "2i" },
      explication: "$z_0=2e^{i\\pi/6}=2\\left(\\frac{\\sqrt3}{2}+\\frac12 i\\right)=\\sqrt3+i$.",
      propriete: "z_0=\\sqrt[n]{|a|}\\,e^{i\\varphi/n}",
    },
  ],
  defis: ((): DefiGen[] => {
    const d1: DefiGen = (g) => {
      const rng = generateur(g * 53 + 1);
      const rho = choisir(rng, [4, 9, 16, 25, 49]);
      const r = Math.sqrt(rho);
      return { niveau: 1, enonce: `Résous $z^2=${rho}$ et donne la solution positive.`, saisie: { type: "texte", placeholder: "un nombre" }, verifier: verifReel(r, "Cherche le nombre positif dont le carré vaut " + rho + "."), indices: ["$a=" + rho + "$ est un réel positif : une des racines est sur l'axe réel positif."], correction: `$|z|^2=${rho}$ donne $|z|=${r}$ ; l'argument de $${rho}$ est $0$, donc $z_0=${r}$ (l'autre racine est $-${r}$).`, solution: String(r), fausse: String(rho) };
    };
    const d2: DefiGen = (g) => {
      const rng = generateur(g * 59 + 2);
      const R = choisir(rng, [2, 3]);
      const n = choisir(rng, [3, 4, 5]);
      const a = Math.pow(R, n);
      return { niveau: 2, enonce: `Les solutions de $z^{${n}}=${a}i$ sont sur un cercle de centre $O$. Quel est son rayon ?`, saisie: { type: "texte", placeholder: "un nombre" }, verifier: verifReel(R, `$R=\\sqrt[${n}]{|a|}$ avec $|a|=${a}$.`), indices: ["Le module de $i$ vaut 1."], correction: `$|z|^{${n}}=|${a}i|=${a}$ donc $|z|=\\sqrt[${n}]{${a}}=${R}$.`, solution: String(R), fausse: String(R + 1) };
    };
    const d3: DefiGen = (g) => {
      const rng = generateur(g * 61 + 3);
      const phi = choisir(rng, [Math.PI / 2, Math.PI, Math.PI / 3, (2 * Math.PI) / 3, -Math.PI / 2]);
      const n = choisir(rng, [2, 3, 4, 6]);
      const rho = choisir(rng, [16, 64]);
      return { niveau: 3, enonce: `Soit $a=${rho}\\,e^{i\\,${texAngle(phi)}}$. Quel est l'argument (en radians) de la racine $z_0$ de $z^{${n}}=a$ ? Écris par exemple $\\pi/6$.`, saisie: { type: "texte", placeholder: "ex. π/6" }, verifier: verifAngle(phi / n, `$\\theta_0=\\dfrac{\\varphi}{n}$ avec $\\varphi=${texAngle(phi)}$.`), indices: ["Pour $k=0$, l'argument est $\\varphi/n$."], correction: `$\\theta_0=\\dfrac{${texAngle(phi)}}{${n}}=${texAngle(phi / n)}$.`, solution: `${phi / n / Math.PI}π`, fausse: "7π/8" };
    };
    const d4: DefiGen = (g) => {
      const rng = generateur(g * 67 + 4);
      const R = choisir(rng, [2, 3]);
      const n = choisir(rng, [3, 5]);
      const a = Math.pow(R, n);
      return { niveau: 4, enonce: `L'équation $z^{${n}}=-${a}$ a une solution réelle. Laquelle ?`, saisie: { type: "texte", placeholder: "un nombre" }, verifier: verifReel(-R, `Une racine réelle $x$ vérifie $x^{${n}}=-${a}$ : le signe de $x$ est celui de $-${a}$ car $n$ est impair.`), indices: [`$|a|=${a}$, donc le rayon est $${R}$.`, "L'argument de $-a$ est $\\pi$ : cherche $k$ tel que $\\dfrac{\\pi+2k\\pi}{n}=\\pi$."], correction: `Le rayon est $\\sqrt[${n}]{${a}}=${R}$. Pour $k=${(n - 1) / 2}$, l'argument est $\\dfrac{\\pi+${n - 1}\\pi}{${n}}=\\pi$ : $z=${R}e^{i\\pi}=-${R}$. Vérification : $(-${R})^{${n}}=-${a}$.`, solution: String(-R), fausse: String(R) };
    };
    const d5: DefiGen = (g) => {
      const rng = generateur(g * 71 + 5);
      const cas = choisir(rng, [{ re: -16, im: 0, n: 4, txt: "-16" }, { re: -64, im: 0, n: 6, txt: "-64" }, { re: 0, im: 16, n: 4, txt: "16i" }, { re: 0, im: 8, n: 3, txt: "8i" }] as const);
      const res = racinesDeComplexe({ re: cas.re, im: cas.im }, cas.n);
      const k = 1 + Math.floor(rng() * (cas.n - 1));
      if (!res.ok) throw new Error("racines");
      const z = res.racines[k].z;
      const ar = texArgRacine(res.phi, cas.n, k);
      const al = algebrique(z);
      return { niveau: 5, enonce: `Les solutions de $z^{${cas.n}}=${cas.txt}$ sont $z_k=R\\,e^{i\\theta_k}$ pour $k=0,\\dots,${cas.n - 1}$. Donne $z_{${k}}$ sous forme algébrique (valeurs exactes ou décimales à $10^{-2}$ près).`, saisie: { type: "texte", placeholder: "ex. 1,41+1,41i" }, verifier: verifComplexe(z, "Calcule $R$, puis $\\theta_k=\\frac{\\varphi+2k\\pi}{n}$, puis $R\\cos\\theta_k+iR\\sin\\theta_k$."), indices: [`Le rayon est $R=${texReel(res.R)}$.`, `L'argument de $z_{${k}}$ est $${ar.tex}$.`], correction: `$R=${texReel(res.R)}$ et $\\theta_{${k}}=${ar.tex}$, donc $z_{${k}}=${al.signe} ${al.tex}$.`, solution: chaineComplexe(z.re, z.im), fausse: "0" };
    };
    return [d1, d2, d3, d4, d5];
  })(),
};

export default function E11(props: PropsExperience) {
  return <Cadre spec={SPEC} {...props} />;
}
export { SPEC };
