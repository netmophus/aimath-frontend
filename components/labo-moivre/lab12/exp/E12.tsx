"use client";

import { useState } from "react";

import { Arc, Bouton, COULEURS, Curseur, PlanSvg, Stepper, Zone } from "@/components/labo-moivre/ui";
import { depuisPolaire, distance, type Cx } from "@/lib/complexes";
import { lireAngle, lireReel, reponseEgale, texAngle, texNombre, texReel } from "@/lib/complexesTex";
import { cadreRacines, racinesDe } from "@/lib/moivreEuler";
import { aireRegulier, choisir, coteRegulier, entierEntre, generateur, nb, net } from "@/lib/moivre12/outils";
import { algebrique, apparier, aire, depuisPolaireDeg, nomFigure, perimetre, racinesDeComplexe, texArgRacine, texPolaire } from "@/lib/moivre12/racines";
import { verifEntier, verifReel } from "@/lib/moivre12/reponses";
import Cadre from "../Cadre";
import { Alerte, Legende, Resultats } from "../commun";
import type { PropsExperience } from "../Lab12";
import Mixte from "../Mixte";
import type { DefiGen, Etape, ExperienceSpec, PropsVue } from "../types";

interface Eq {
  n: number;
  rho: number;
  /** Argument en degrés. */
  phi: number;
}
type Act = "decouverte" | "geometrie" | "comparaison" | "zero";
type Outil = "dist" | "cotes" | "angles" | "peri" | "aire";
interface Pred {
  nb: string;
  mod: string;
  ecart: string;
  fig: number | null;
}
interface P {
  act: Act;
  e1: Eq;
  e2: Eq;
  pred: Pred;
  /** Résultat de la vérification des prédictions (null tant que l'élève n'a pas vérifié). */
  verdict: null | { nb: boolean; mod: boolean; ecart: boolean; fig: boolean };
  places: Cx[];
  revele: boolean;
  mesures: Outil[];
  /** Module de a dans l'expérience « zⁿ = 0 » (0 = complexe nul). */
  rhoZ: number;
}

const PRED0: Pred = { nb: "", mod: "", ecart: "", fig: null };
const mk = (act: Act, e1: Eq, e2: Eq = { n: 3, rho: 8, phi: 90 }, extra: Partial<P> = {}): P => ({ act, e1, e2, pred: PRED0, verdict: null, places: [], revele: false, mesures: [], rhoZ: 0, ...extra });
const DEF = mk("decouverte", { n: 3, rho: 8, phi: 0 });
const ACTS: Array<{ id: Act; l: string }> = [
  { id: "decouverte", l: "Découverte" },
  { id: "geometrie", l: "Géométrie" },
  { id: "comparaison", l: "Comparer deux équations" },
  { id: "zero", l: "Le cas zⁿ = 0" },
];
const OUTILS: Array<{ id: Outil; l: string }> = [
  { id: "dist", l: "Distances à l'origine" },
  { id: "cotes", l: "Côtés" },
  { id: "angles", l: "Angles au centre" },
  { id: "peri", l: "Périmètre" },
  { id: "aire", l: "Aire" },
];
const PAIRES: Array<{ l: string; e1: Eq; e2: Eq }> = [
  { l: "z³ = 8 et z³ = 8i", e1: { n: 3, rho: 8, phi: 0 }, e2: { n: 3, rho: 8, phi: 90 } },
  { l: "z⁴ = 16 et z⁴ = −16", e1: { n: 4, rho: 16, phi: 0 }, e2: { n: 4, rho: 16, phi: 180 } },
  { l: "z⁴ = −16 et z⁴ = 16i", e1: { n: 4, rho: 16, phi: 180 }, e2: { n: 4, rho: 16, phi: 90 } },
];

function solutions(eq: Eq): { ok: true; R: number; pts: Cx[]; args: number[]; phi: number } | { ok: false } {
  const r = racinesDeComplexe(depuisPolaireDeg(eq.rho, eq.phi), eq.n);
  return r.ok ? { ok: true, R: r.R, pts: r.racines.map((x) => x.z), args: r.racines.map((x) => x.argument), phi: r.phi } : { ok: false };
}
const texEq = (eq: Eq) => `z^{${eq.n}}=${algebrique(depuisPolaireDeg(eq.rho, eq.phi)).tex}`;
const chip = (actif: boolean) =>
  `min-h-11 rounded-full border px-3 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${actif ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-fh-bleu-vif/40 bg-white text-fh-bleu-vif hover:bg-fh-bleu-vif/10"}`;

function Vue({ p, setP, etape }: PropsVue<P>) {
  const libre = etape === null;
  const e = etape ?? 99;
  const act = p.act;
  const s1 = solutions(p.e1);
  const s2 = solutions(p.e2);
  const nZ = p.e1.n;
  const zeroNul = act === "zero" && p.rhoZ === 0;
  const sz = zeroNul ? null : act === "zero" ? racinesDe(p.rhoZ, 0, nZ) : null;
  const szOk = sz && sz.ok ? sz : null;
  const comp = act === "comparaison";
  const R1 = s1.ok ? s1.R : 1;
  const R2 = s2.ok ? s2.R : 1;
  const Br = act === "zero" ? cadreRacines(Math.max(1, szOk ? szOk.R : 1)) : comp ? cadreRacines(Math.max(R1, R2)) : cadreRacines(R1);
  const unite = 330 / (2 * Br);
  const roots1 = s1.ok ? (libre ? s1.pts.length : e >= 5 ? s1.pts.length : e === 4 ? Math.min(2, s1.pts.length) : 0) : 0;
  const dessineR1 = libre || e >= 3;
  const mesureForme = act === "geometrie" && p.mesures.some((m) => m === "cotes" || m === "peri" || m === "aire");
  const poly1 = s1.ok && p.e1.n >= 3 && (libre ? mesureForme || (act === "decouverte" && p.revele) : e >= 6);
  const peri = s1.ok && s1.pts.length >= 3 && (libre ? act === "geometrie" && (p.mesures.includes("peri") || p.mesures.includes("cotes")) : e >= 7);
  const rempli = s1.ok && s1.pts.length >= 3 && (libre ? act === "geometrie" && p.mesures.includes("aire") : e >= 8);
  const montrerSol = act === "decouverte" ? (libre ? p.revele : true) : true;
  const app = act === "decouverte" && libre && p.revele && s1.ok ? apparier(p.places, s1.pts, 0.15 * s1.R) : null;

  const cliquer = (ev: React.MouseEvent<SVGRectElement>) => {
    if (!libre || act !== "decouverte" || p.revele) return;
    const r = ev.currentTarget.getBoundingClientRect();
    if (r.width === 0) return;
    const z = { re: Number((-Br + ((ev.clientX - r.left) / r.width) * 2 * Br).toFixed(3)), im: Number((Br - ((ev.clientY - r.top) / r.height) * 2 * Br).toFixed(3)) };
    const proche = p.places.findIndex((q) => distance(q, z) < Br * 0.07);
    if (proche >= 0) return setP({ ...p, places: p.places.filter((_, i) => i !== proche) });
    if (p.places.length >= p.e1.n) return;
    setP({ ...p, places: [...p.places, z] });
  };

  return (
    <div className="flex min-w-0 flex-col gap-2">
      {libre && (
        <div role="group" aria-label="Activité" className="flex flex-wrap gap-2">
          {ACTS.map((a) => (
            <button key={a.id} type="button" aria-pressed={act === a.id} onClick={() => setP({ ...p, act: a.id, places: [], revele: false, verdict: null })} className={chip(act === a.id)}>
              {a.l}
            </button>
          ))}
        </div>
      )}
      <PlanSvg
        bornes={{ xmin: -Br, xmax: Br, ymin: -Br, ymax: Br }}
        unite={unite}
        etiquette="Solutions de l'équation z puissance n égale a dans le plan complexe"
        aimant={0.05}
        points={zeroNul ? [{ id: "zero", z: { re: 0, im: 0 }, couleur: COULEURS.alerte, etiquette: "0" }] : []}
        dessous={(o) => (
          <g>
            {act === "decouverte" && libre && !p.revele && <rect x={o.X(-Br)} y={o.Y(Br)} width={o.L(2 * Br)} height={o.L(2 * Br)} fill="transparent" style={{ cursor: "crosshair" }} onClick={cliquer} />}
            {act !== "zero" && s1.ok && montrerSol && dessineR1 && <circle cx={o.X(0)} cy={o.Y(0)} r={o.L(R1)} fill="none" stroke={COULEURS.z} strokeWidth={1.3} strokeDasharray="5 4" opacity={0.8} />}
            {comp && s2.ok && (libre || e >= 3) && <circle cx={o.X(0)} cy={o.Y(0)} r={o.L(R2)} fill="none" stroke={COULEURS.resultat} strokeWidth={1.3} strokeDasharray="2 4" opacity={0.8} />}
            {act === "zero" && !libre && e >= 6 && <circle cx={o.X(0)} cy={o.Y(0)} r={o.L(1)} fill="none" stroke={COULEURS.gris} strokeWidth={1.2} strokeDasharray="3 4" />}
            {act === "zero" && szOk && <circle cx={o.X(0)} cy={o.Y(0)} r={o.L(szOk.R)} fill="none" stroke={COULEURS.z} strokeWidth={1.3} strokeDasharray="5 4" opacity={0.8} />}
            {rempli && s1.ok && <polygon points={s1.pts.map((z) => o.P(z)).join(" ")} fill="rgba(209,66,5,0.18)" stroke="none" />}
            {(poly1 || peri) && s1.ok && s1.pts.length >= 3 && montrerSol && !comp && <polygon points={s1.pts.map((z) => o.P(z)).join(" ")} fill="none" stroke={peri ? COULEURS.resultat : COULEURS.z} strokeWidth={peri ? 3.2 : 2} strokeLinejoin="round" />}
            {comp && s1.ok && p.e1.n >= 3 && <polygon points={s1.pts.map((z) => o.P(z)).join(" ")} fill="none" stroke={COULEURS.z} strokeWidth={2} />}
            {comp && s2.ok && p.e2.n >= 3 && (libre || e >= 4) && <polygon points={s2.pts.map((z) => o.P(z)).join(" ")} fill="none" stroke={COULEURS.resultat} strokeWidth={2} strokeDasharray="6 4" />}
            {act === "zero" && szOk && nZ >= 3 && <polygon points={szOk.racines.map((r) => o.P(r.z)).join(" ")} fill="none" stroke={COULEURS.z} strokeWidth={1.6} strokeDasharray="6 4" />}
          </g>
        )}
        dessus={(o) => (
          <g>
            {act === "geometrie" && libre && s1.ok && p.mesures.includes("dist") && s1.pts.map((z, k) => <line key={`d${k}`} x1={o.X(0)} y1={o.Y(0)} x2={o.X(z.re)} y2={o.Y(z.im)} stroke={COULEURS.imaginaire} strokeWidth={1.6} strokeDasharray="4 3" />)}
            {act === "geometrie" && libre && s1.ok && p.mesures.includes("angles") && s1.pts.length >= 2 && s1.args.map((t, k) => <Arc key={`a${k}`} o={o} centre={{ re: 0, im: 0 }} rayon={R1 * (0.2 + 0.05 * (k % 2))} a1={t} a2={t + (2 * Math.PI) / p.e1.n} couleur={k % 2 ? COULEURS.imaginaire : COULEURS.resultat} epaisseur={2.2} />)}
            {!libre && act !== "zero" && !comp && e >= 4 && s1.ok && s1.pts.length >= 2 && <Arc o={o} centre={{ re: 0, im: 0 }} rayon={R1 * 0.3} a1={s1.args[0]} a2={s1.args[1]} couleur={COULEURS.resultat} epaisseur={2.5} />}
            {act !== "zero" && !comp && s1.ok && montrerSol && act !== "decouverte" && s1.pts.slice(0, roots1).map((z, k) => (
              <g key={k}>
                <circle cx={o.X(z.re)} cy={o.Y(z.im)} r={5.5} fill={COULEURS.conjugue} stroke="#fff" strokeWidth={2} />
                <text x={o.X(1.18 * z.re)} y={o.Y(1.18 * z.im) + 4} fontSize={11} fontWeight={700} textAnchor="middle" fill="#0f172a" stroke="#fff" strokeWidth={3} paintOrder="stroke">{k}</text>
              </g>
            ))}
            {act === "decouverte" && !libre && s1.ok && s1.pts.slice(0, roots1).map((z, k) => (
              <g key={k}>
                <circle cx={o.X(z.re)} cy={o.Y(z.im)} r={5.5} fill={COULEURS.conjugue} stroke="#fff" strokeWidth={2} />
                <text x={o.X(1.18 * z.re)} y={o.Y(1.18 * z.im) + 4} fontSize={11} fontWeight={700} textAnchor="middle" fill="#0f172a" stroke="#fff" strokeWidth={3} paintOrder="stroke">{k}</text>
              </g>
            ))}
            {comp && s1.ok && s1.pts.map((z, k) => <circle key={`c1${k}`} cx={o.X(z.re)} cy={o.Y(z.im)} r={5.5} fill={COULEURS.z} stroke="#fff" strokeWidth={2} />)}
            {comp && s2.ok && (libre || e >= 3) && s2.pts.map((z, k) => <rect key={`c2${k}`} x={o.X(z.re) - 5.5} y={o.Y(z.im) - 5.5} width={11} height={11} fill={COULEURS.resultat} stroke="#fff" strokeWidth={2} />)}
            {comp && !libre && e >= 6 && s1.ok && s2.ok && <Arc o={o} centre={{ re: 0, im: 0 }} rayon={Math.min(R1, R2) * 0.4} a1={s1.args[0]} a2={s2.args[0]} couleur={COULEURS.imaginaire} epaisseur={2.5} />}
            {act === "zero" && szOk && szOk.racines.map((r, k) => <circle key={k} cx={o.X(r.z.re)} cy={o.Y(r.z.im)} r={5.5} fill={COULEURS.conjugue} stroke="#fff" strokeWidth={2} />)}
            {act === "zero" && !libre && e >= 6 && Array.from({ length: nZ }, (_, k) => depuisPolaire(1, (2 * Math.PI * k) / nZ)).map((z, k) => <circle key={`g${k}`} cx={o.X(z.re)} cy={o.Y(z.im)} r={4} fill="none" stroke={COULEURS.gris} strokeWidth={1.6} />)}
            {act === "decouverte" && libre && p.places.map((z, k) => {
              const bon = app ? app.bon[k] : null;
              const couleur = bon === null ? COULEURS.resultat : bon ? COULEURS.conjugue : COULEURS.alerte;
              return (
                <g key={`p${k}`}>
                  <rect x={o.X(z.re) - 6} y={o.Y(z.im) - 6} width={12} height={12} transform={`rotate(45 ${o.X(z.re)} ${o.Y(z.im)})`} fill={bon ? couleur : "#fff"} stroke={couleur} strokeWidth={2.5} />
                  {bon !== null && <text x={o.X(z.re) + 9} y={o.Y(z.im) - 8} fontSize={13} fontWeight={800} fill={couleur} stroke="#fff" strokeWidth={3} paintOrder="stroke">{bon ? "✓" : "✗"}</text>}
                </g>
              );
            })}
            {act === "decouverte" && libre && p.revele && s1.ok && s1.pts.map((z, k) => (
              <g key={`v${k}`}>
                <circle cx={o.X(z.re)} cy={o.Y(z.im)} r={5.5} fill={COULEURS.conjugue} stroke="#fff" strokeWidth={2} />
                <text x={o.X(1.18 * z.re)} y={o.Y(1.18 * z.im) + 4} fontSize={11} fontWeight={700} textAnchor="middle" fill="#0f172a" stroke="#fff" strokeWidth={3} paintOrder="stroke">{k}</text>
              </g>
            ))}
          </g>
        )}
      />
      <Legende
        items={
          comp
            ? [{ couleur: COULEURS.z, texte: "solutions de la 1re équation (ronds)" }, { couleur: COULEURS.resultat, texte: "solutions de la 2e équation (carrés)" }]
            : act === "zero"
              ? [{ couleur: COULEURS.alerte, texte: "0 : l'unique solution de zⁿ = 0" }, { couleur: COULEURS.conjugue, texte: "les n solutions de zⁿ = a (a ≠ 0)" }]
              : act === "decouverte"
                ? [{ couleur: COULEURS.resultat, texte: "tes points (◇)" }, { couleur: COULEURS.conjugue, texte: "vraies solutions (après comparaison)" }]
                : [{ couleur: COULEURS.conjugue, texte: "solutions z_k" }, { couleur: COULEURS.resultat, texte: "grandeur mesurée" }]
        }
      />
      {libre && act === "decouverte" && !p.revele && <p className="m-0 text-xs text-fh-ardoise/70">Touche le plan pour poser un point (retouche un point pour l&apos;enlever) : {p.places.length} / {p.e1.n} placé(s).</p>}
    </div>
  );
}

function EqControles({ eq, setEq, nom, rhoMin = 0.5 }: { eq: Eq; setEq: (e: Eq) => void; nom: string; rhoMin?: number }) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="flex flex-col gap-1">
        <span className="text-xs font-semibold text-fh-ardoise/80">Exposant n{nom}</span>
        <Stepper etiquette={`Exposant n${nom}`} valeur={eq.n} min={1} max={8} onChange={(n) => setEq({ ...eq, n })} />
      </div>
      <Curseur etiquette={`Module de a${nom}`} valeur={eq.rho} min={rhoMin} max={64} pas={0.5} onChange={(rho) => setEq({ ...eq, rho })} />
      <Curseur etiquette={`Argument de a${nom}`} valeur={eq.phi} min={-180} max={180} pas={15} decimales={0} unite="degrés" onChange={(phi) => setEq({ ...eq, phi })} />
    </div>
  );
}

const champ = "min-h-11 rounded-lg border border-fh-sable bg-white px-3 text-base text-fh-bleu outline-none focus:border-fh-bleu-vif focus:ring-2 focus:ring-fh-bleu-vif/20";

function ControlesDecouverte({ p, setP }: { p: P; setP: (p: P) => void }) {
  const [re, setRe] = useState("");
  const [im, setIm] = useState("");
  const [msg, setMsg] = useState("");
  const s = solutions(p.e1);
  const n = p.e1.n;
  const maj = (eq: Eq) => setP({ ...p, e1: eq, pred: PRED0, verdict: null, places: [], revele: false });
  const verifier = () => {
    if (!s.ok) return;
    const l = lireAngle(p.pred.ecart);
    const m = lireReel(p.pred.mod);
    const nbr = lireReel(p.pred.nb);
    const ecartOk = l.ok && (n === 1 ? Math.abs(l.valeur) < 5e-3 || Math.abs(l.valeur - 2 * Math.PI) < 5e-3 : Math.abs(l.valeur - (2 * Math.PI) / n) < 5e-3);
    setP({ ...p, verdict: { nb: nbr.ok && nbr.valeur === n, mod: m.ok && reponseEgale(m.valeur, s.R), ecart: ecartOk, fig: p.pred.fig === n } });
  };
  const pret = p.pred.nb.trim() !== "" && p.pred.mod.trim() !== "" && p.pred.ecart.trim() !== "" && p.pred.fig !== null;
  const ligne = (ok: boolean | undefined, titre: string, conseil: string) =>
    ok === undefined ? null : (
      <li className={`text-sm ${ok ? "text-emerald-800" : "text-rose-800"}`}>
        {ok ? "✓" : "✗"} {titre} {ok ? ": juste." : `: pas encore. ${conseil}`}
      </li>
    );
  const poser = () => {
    const x = lireReel(re);
    const y = lireReel(im);
    if (!x.ok || !y.ok) return setMsg("Écris deux nombres (partie réelle et partie imaginaire).");
    if (p.places.length >= n) return setMsg(`Tu as déjà placé ${n} points : retouche l'un d'eux pour l'enlever.`);
    setMsg("");
    setP({ ...p, places: [...p.places, { re: x.valeur, im: y.valeur }] });
  };
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <EqControles eq={p.e1} setEq={maj} nom="" />
      <Zone titre="Découvrir : tes prédictions">
        <div className="text-sm text-fh-ardoise"><Mixte t={`Équation : $${texEq(p.e1)}$. Avant de voir les solutions, réponds :`} /></div>
        <div className="flex flex-wrap gap-3">
          <label className="flex flex-col gap-1 text-xs font-semibold text-fh-ardoise/80">Combien de solutions distinctes ?
            <input value={p.pred.nb} onChange={(ev) => setP({ ...p, pred: { ...p.pred, nb: ev.target.value }, verdict: null })} inputMode="numeric" className={`${champ} w-36`} />
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold text-fh-ardoise/80">Quel module commun ?
            <input value={p.pred.mod} onChange={(ev) => setP({ ...p, pred: { ...p.pred, mod: ev.target.value }, verdict: null })} className={`${champ} w-36`} />
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold text-fh-ardoise/80">Écart angulaire (radians) ?
            <input value={p.pred.ecart} onChange={(ev) => setP({ ...p, pred: { ...p.pred, ecart: ev.target.value }, verdict: null })} placeholder="ex. 2π/3" className={`${champ} w-40`} />
          </label>
        </div>
        <div role="radiogroup" aria-label="Figure obtenue" className="flex flex-wrap gap-2">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((k) => (
            <button key={k} type="button" role="radio" aria-checked={p.pred.fig === k} onClick={() => setP({ ...p, pred: { ...p.pred, fig: k }, verdict: null })} className={chip(p.pred.fig === k)}>
              {k === 7 ? "heptagone régulier" : nomFigure(k).replace(/^(un|une) /, "")}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Bouton variante="plein" onClick={verifier} disabled={!pret}>Vérifier mes prédictions</Bouton>
        </div>
        {p.verdict && (
          <ul className="m-0 flex list-none flex-col gap-1 p-0" aria-label="Résultat de tes prédictions">
            {ligne(p.verdict.nb, "Nombre de solutions", "Regarde l'exposant n.")}
            {ligne(p.verdict.mod, "Module", "Le module de z élevé à la puissance n doit valoir le module de a.")}
            {ligne(p.verdict.ecart, "Écart angulaire", "Partage le tour complet entre les n solutions.")}
            {ligne(p.verdict.fig, "Figure", "Compte les sommets.")}
          </ul>
        )}
      </Zone>
      <Zone titre="Placer tes points">
        <p className="m-0 text-sm text-fh-ardoise">Touche le plan, ou saisis un point. Points placés : {p.places.length} / {n}.</p>
        <div className="flex flex-wrap items-end gap-2">
          <label className="flex flex-col gap-1 text-xs font-semibold text-fh-ardoise/80">Partie réelle
            <input value={re} onChange={(ev) => setRe(ev.target.value)} className={`${champ} w-28`} />
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold text-fh-ardoise/80">Partie imaginaire
            <input value={im} onChange={(ev) => setIm(ev.target.value)} className={`${champ} w-28`} />
          </label>
          <Bouton onClick={poser} disabled={p.revele}>Placer ce point</Bouton>
          <Bouton onClick={() => setP({ ...p, places: [], revele: false })} disabled={p.places.length === 0 && !p.revele}>Effacer mes points</Bouton>
        </div>
        {msg && <p role="alert" className="m-0 text-sm text-rose-800">{msg}</p>}
        <div className="flex flex-wrap gap-2">
          <Bouton variante="plein" onClick={() => setP({ ...p, revele: true })} disabled={p.verdict === null || p.revele}>Comparer avec les vraies solutions</Bouton>
          {p.verdict === null && <span className="self-center text-xs text-fh-ardoise/70">Vérifie d&apos;abord tes prédictions.</span>}
          {p.revele && <Bouton onClick={() => setP({ ...p, revele: false })}>Cacher les solutions</Bouton>}
        </div>
      </Zone>
    </div>
  );
}

function Controles({ p, setP }: { p: P; setP: (p: P) => void }) {
  if (p.act === "decouverte") return <ControlesDecouverte p={p} setP={setP} />;
  if (p.act === "geometrie") {
    return (
      <div className="flex min-w-0 flex-col gap-3">
        <EqControles eq={p.e1} setEq={(e1) => setP({ ...p, e1 })} nom="" />
        <div role="group" aria-label="Outils de mesure" className="flex flex-wrap gap-2">
          {OUTILS.map((o) => {
            const on = p.mesures.includes(o.id);
            return (
              <button key={o.id} type="button" aria-pressed={on} onClick={() => setP({ ...p, mesures: on ? p.mesures.filter((m) => m !== o.id) : [...p.mesures, o.id] })} className={chip(on)}>
                {on ? "Masquer : " : "Mesurer : "}
                {o.l.toLowerCase()}
              </button>
            );
          })}
        </div>
        <p className="m-0 text-xs text-fh-ardoise/70">Les valeurs n&apos;apparaissent qu&apos;après avoir choisi un outil de mesure.</p>
      </div>
    );
  }
  if (p.act === "comparaison") {
    return (
      <div className="flex min-w-0 flex-col gap-3">
        <div role="group" aria-label="Paires d'équations" className="flex flex-wrap gap-2">
          {PAIRES.map((q) => (
            <button key={q.l} type="button" onClick={() => setP({ ...p, e1: q.e1, e2: q.e2 })} className={chip(p.e1.n === q.e1.n && p.e1.phi === q.e1.phi && p.e2.phi === q.e2.phi && p.e1.rho === q.e1.rho && p.e2.rho === q.e2.rho)}>
              {q.l}
            </button>
          ))}
        </div>
        <EqControles eq={p.e1} setEq={(e1) => setP({ ...p, e1 })} nom=" (1re équation)" />
        <EqControles eq={p.e2} setEq={(e2) => setP({ ...p, e2 })} nom=" (2e équation)" />
      </div>
    );
  }
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-fh-ardoise/80">Exposant n</span>
          <Stepper etiquette="Exposant n" valeur={p.e1.n} min={1} max={8} onChange={(n) => setP({ ...p, e1: { ...p.e1, n } })} />
        </div>
        <Curseur etiquette="Module de a (fais-le tendre vers 0)" valeur={p.rhoZ} min={0} max={2} pas={0.01} onChange={(rhoZ) => setP({ ...p, rhoZ })} />
      </div>
      <div className="flex flex-wrap gap-2">
        <Bouton onClick={() => setP({ ...p, rhoZ: 0 })} disabled={p.rhoZ === 0}>Mettre a = 0</Bouton>
        <Bouton onClick={() => setP({ ...p, rhoZ: 1 })}>Mettre a = 1</Bouton>
      </div>
    </div>
  );
}

function Lecture({ p }: { p: P }) {
  if (p.act === "zero") {
    const n = p.e1.n;
    if (p.rhoZ === 0) {
      return (
        <div className="flex min-w-0 flex-col gap-2">
          <Alerte>
            z<sup>{n}</sup> = 0 : <b>une seule</b> solution distincte, z = 0, à l&apos;origine. Le complexe nul n&apos;a pas d&apos;argument : la formule des racines ne s&apos;applique pas, et il n&apos;y a aucun polygone. On dit que 0 est solution « de multiplicité {n} », mais cela reste un seul point.
          </Alerte>
          <Resultats items={[{ e: "Équation", tex: `z^{${n}}=0\\iff |z|^{${n}}=0\\iff z=0` }, { e: "Solutions distinctes", tex: `1\\ \\text{(et non }${n}\\text{)}` }]} />
        </div>
      );
    }
    const R = Math.pow(p.rhoZ, 1 / n);
    return (
      <div className="flex min-w-0 flex-col gap-2">
        <Resultats items={[{ e: "Équation", tex: `z^{${n}}=${texNombre(p.rhoZ, 2)}` }, { e: "Solutions distinctes", tex: `${n}` }, { e: "Rayon", tex: `R=${texNombre(p.rhoZ, 2)}^{1/${n}}\\approx${texNombre(R, 3)}` }]} />
        <p className="m-0 text-sm text-fh-ardoise">Même très proche de 0, tant que a ≠ 0 il y a {n} solutions distinctes. Elles se rapprochent de l&apos;origine quand |a| diminue, mais ne se confondent qu&apos;à a = 0 exactement.</p>
      </div>
    );
  }
  const s1 = solutions(p.e1);
  if (!s1.ok) return <Alerte>Choisis un module non nul.</Alerte>;
  const n = p.e1.n;
  if (p.act === "decouverte") {
    if (!p.revele) return <p className="m-0 rounded-lg border border-dashed border-fh-sable bg-white px-3 py-2 text-sm text-fh-ardoise">Les solutions restent cachées : fais tes prédictions, place tes points, puis compare.</p>;
    const app = apparier(p.places, s1.pts, 0.15 * s1.R);
    const al = algebrique(s1.pts[0]);
    return (
      <Resultats
        items={[
          { e: "Bilan de tes points", tex: `${app.bien}\\ \\text{sur}\\ ${n}\\ \\text{bien placé(s)}` },
          { e: "Nombre, module, écart", tex: `${n}\\text{ racines},\\ R=${texReel(s1.R)},\\ \\dfrac{2\\pi}{${n}}` },
          { e: "Figure", noeud: <span>{nomFigure(n)}</span> },
          { e: "Première racine", tex: `z_0\\ ${al.signe}\\ ${al.tex}` },
        ]}
      />
    );
  }
  if (p.act === "geometrie") {
    const m = p.mesures;
    if (m.length === 0) return <p className="m-0 rounded-lg border border-dashed border-fh-sable bg-white px-3 py-2 text-sm text-fh-ardoise">Choisis un outil de mesure pour faire apparaître les résultats.</p>;
    const dmax = Math.max(...s1.pts.map((z) => Math.abs(Math.hypot(z.re, z.im) - s1.R)));
    const cotes = n >= 2 ? s1.pts.map((z, i) => distance(z, s1.pts[(i + 1) % n])) : [];
    const cf = coteRegulier(n, s1.R);
    const items: Array<{ e: string; tex: string }> = [];
    if (m.includes("dist")) items.push({ e: "Distances à l'origine", tex: `|z_k|=${texReel(s1.R)}\\ \\text{pour les }${n}\\text{ racines}\\ (\\text{écart max }${texNombre(net(dmax, 1e-9), 3)})` });
    if (m.includes("cotes")) items.push({ e: "Côtés", tex: n >= 3 ? `|z_{k+1}-z_k|=${texNombre(cotes[0])}\\ (\\text{tous égaux}),\\ 2R\\sin\\tfrac{\\pi}{n}=${texNombre(cf)}` : n === 2 ? `\\text{deux points : distance }${texNombre(cotes[0])}=2R\\ \\text{(diamètre)}` : "\\text{un seul point : pas de côté}" });
    if (m.includes("angles")) items.push({ e: "Angles au centre", tex: n >= 2 ? `\\widehat{z_kOz_{k+1}}=\\dfrac{2\\pi}{${n}}=${texNombre(360 / n, 2)}^\\circ\\ (\\text{somme }360^\\circ)` : "\\text{un seul point : pas d'angle}" });
    if (m.includes("peri")) items.push({ e: "Périmètre", tex: n >= 3 ? `P=${texNombre(perimetre(s1.pts))}\\ (=n\\times c=${texNombre(n * cf)})` : "\\text{polygone : au moins 3 sommets}" });
    if (m.includes("aire")) items.push({ e: "Aire", tex: n >= 3 ? `\\mathcal A=${texNombre(aire(s1.pts))}\\ (\\tfrac n2R^2\\sin\\tfrac{2\\pi}{n}=${texNombre(aireRegulier(n, s1.R))})` : "\\text{polygone : au moins 3 sommets}" });
    return <Resultats items={items} titre="Mesures" />;
  }
  const s2 = solutions(p.e2);
  if (!s2.ok) return <Alerte>Choisis un module non nul pour la 2e équation.</Alerte>;
  const communs = s1.pts.filter((z) => s2.pts.some((w) => distance(z, w) < 1e-6 * Math.max(1, s1.R))).length;
  const rot = ((s2.phi / p.e2.n - s1.phi / p.e1.n) * 180) / Math.PI;
  return (
    <Resultats
      items={[
        { e: "1re équation", tex: `${texEq(p.e1)}:\\ R_1=${texReel(s1.R)}` },
        { e: "2e équation", tex: `${texEq(p.e2)}:\\ R_2=${texReel(s2.R)}` },
        { e: "Rayons", tex: Math.abs(s1.R - s2.R) < 1e-9 ? "R_1=R_2" : "R_1\\neq R_2" },
        { e: "Orientation (premier argument)", tex: `\\tfrac{\\varphi_1}{n_1}=${texAngle(s1.phi / p.e1.n)},\\ \\tfrac{\\varphi_2}{n_2}=${texAngle(s2.phi / p.e2.n)}\\ (\\text{écart }${texNombre(net(rot), 2)}^\\circ)` },
        { e: "Solutions communes", tex: `${communs}` },
      ]}
    />
  );
}

const maj1 = (t: string) => `${t[0].toUpperCase()}${t.slice(1)}`;

function etapes(p: P): Etape[] {
  if (p.act === "zero") {
    const n = p.e1.n;
    return [
      { que: `On écrit l'équation $z^{${n}}=0$.`, pourquoi: "On cherche tous les $z$ dont la puissance $n$-ième est le complexe nul.", obtient: "Le second membre est $0$, et non un complexe non nul.", tex: [`z^{${n}}=0`] },
      { que: "On passe aux modules.", pourquoi: "Le module d'un produit est le produit des modules : $|z^n|=|z|^n$.", obtient: `$|z|^{${n}}=0$.`, tex: [`|z|^{${n}}=|0|=0`] },
      { que: "On en déduit $|z|$.", pourquoi: "Un réel positif dont une puissance est nulle est nul.", obtient: "$|z|=0$.", tex: ["|z|=0"] },
      { que: "On place la solution.", pourquoi: "Un complexe de module $0$ est l'origine.", obtient: "$z=0$ : un seul point, à l'origine.", tex: ["z=0"] },
      { que: "On cherche l'argument de la solution.", pourquoi: "La formule $z_k=R\\,e^{i(\\varphi+2k\\pi)/n}$ a besoin de l'argument de $a$.", obtient: "$0$ n'a pas d'argument : la formule ne s'applique pas ici.", tex: [] },
      { que: "On compare avec $z^n=1$.", pourquoi: "Pour un complexe non nul, il y a $n$ solutions distinctes réparties sur un cercle.", obtient: `Les ${n} points gris de $z^{${n}}=1$ contrastent avec l'unique point $0$.`, tex: [`z^{${n}}=1\\ :\\ ${n}\\text{ solutions}\\qquad z^{${n}}=0\\ :\\ 1\\text{ solution}`] },
      { que: "On conclut.", pourquoi: "Plusieurs « racines » confondues ne font pas plusieurs solutions distinctes.", obtient: "$S=\\{0\\}$ : une seule solution distincte, aucun polygone.", tex: ["S=\\{0\\}"] },
    ];
  }
  const s1 = solutions(p.e1);
  if (!s1.ok) return [];
  if (p.act === "comparaison") {
    const s2 = solutions(p.e2);
    if (!s2.ok) return [];
    const rot = ((s2.phi / p.e2.n - s1.phi / p.e1.n) * 180) / Math.PI;
    const memeR = Math.abs(s1.R - s2.R) < 1e-9;
    return [
      { que: `On résout la 1re équation $${texEq(p.e1)}$.`, pourquoi: "On commence par une équation pour fixer le rayon et l'orientation.", obtient: `Rayon $R_1=${texReel(s1.R)}$, premier argument $${texAngle(s1.phi / p.e1.n)}$.`, tex: [`${texEq(p.e1)}:\\ R_1=${texReel(s1.R)}`] },
      { que: "On trace ses solutions.", pourquoi: "On les visualise avant de comparer.", obtient: `${maj1(nomFigure(p.e1.n))} (ronds bleus).`, tex: [] },
      { que: `On résout la 2e équation $${texEq(p.e2)}$.`, pourquoi: "Même méthode : module puis argument.", obtient: `Rayon $R_2=${texReel(s2.R)}$, premier argument $${texAngle(s2.phi / p.e2.n)}$.`, tex: [`${texEq(p.e2)}:\\ R_2=${texReel(s2.R)}`] },
      { que: "On trace ses solutions.", pourquoi: "On les met dans le même plan pour les comparer.", obtient: `${maj1(nomFigure(p.e2.n))} (carrés orange).`, tex: [] },
      { que: "On compare les rayons.", pourquoi: "Le rayon ne dépend que du module de $a$.", obtient: memeR ? "Les deux figures sont sur le même cercle." : "Les deux cercles ont des rayons différents.", tex: [`R_1${memeR ? "=" : "\\neq"}R_2`] },
      { que: "On compare les orientations.", pourquoi: "L'orientation dépend de l'argument de $a$ : le premier argument est $\\varphi/n$.", obtient: `Les figures sont décalées de $${texNombre(net(rot), 2)}^\\circ$ (arc violet).`, tex: [`\\dfrac{\\varphi_2}{n_2}-\\dfrac{\\varphi_1}{n_1}=${texNombre(net(rot), 2)}^\\circ`] },
      { que: "On conclut.", pourquoi: "Changer l'argument de $a$ fait tourner la figure ; changer son module change le rayon.", obtient: "Rayon = module, orientation = argument.", tex: ["R=\\sqrt[n]{|a|},\\quad \\theta_0=\\dfrac{\\varphi}{n}"] },
    ];
  }
  const n = p.e1.n;
  const aA = algebrique(depuisPolaireDeg(p.e1.rho, p.e1.phi));
  const c = coteRegulier(n, s1.R);
  const A = aireRegulier(n, s1.R);
  const arg0 = texArgRacine(s1.phi, n, 0);
  return [
    { que: "On lit l'équation et le complexe $a$.", pourquoi: "On doit savoir si $a$ est nul ou non.", obtient: `$a=${aA.tex}\\neq0$.`, tex: [`${texEq(p.e1)}=${texPolaire(p.e1.rho, p.e1.phi)}`] },
    { que: "On compte les solutions.", pourquoi: "Pour $a\\neq0$, l'équation $z^n=a$ a exactement $n$ solutions distinctes.", obtient: `$${n}$ solutions.`, tex: [`\\#S=${n}`] },
    { que: "On calcule le rayon commun.", pourquoi: "Les modules vérifient $|z|^n=|a|$.", obtient: `$R=${texReel(s1.R)}$ : cercle en pointillés.`, tex: [`R=\\sqrt[${n}]{${texNombre(p.e1.rho)}}=${texReel(s1.R)}`] },
    { que: "On place la première racine et on calcule l'écart angulaire.", pourquoi: "Le premier argument est $\\varphi/n$ ; on tourne ensuite de $2\\pi/n$.", obtient: `$\\theta_0=${arg0.tex}$ ; écart $\\dfrac{2\\pi}{${n}}=${texNombre(360 / n, 2)}^\\circ$ (arc orange).`, tex: [`\\theta_k=\\dfrac{\\varphi+2k\\pi}{${n}},\\quad \\text{écart}=\\dfrac{2\\pi}{${n}}`] },
    { que: "On construit toutes les solutions.", pourquoi: "On fait varier $k$ de $0$ à $n-1$.", obtient: `${n} points régulièrement espacés.`, tex: [`z_k=R\\,e^{i\\theta_k},\\ k=0,\\dots,${n - 1}`] },
    { que: "On identifie la figure.", pourquoi: "Même distance au centre et même écart angulaire : le polygone est régulier.", obtient: `Figure : ${nomFigure(n)}.`, tex: [] },
    { que: "On mesure côté et périmètre.", pourquoi: "Dans un polygone régulier inscrit, $c=2R\\sin\\frac{\\pi}{n}$.", obtient: n >= 3 ? `$c\\approx${texNombre(c)}$, $P\\approx${texNombre(n * c)}$ (contour orange).` : "Avec moins de 3 points, il n'y a pas de polygone.", tex: n >= 3 ? [`c=2R\\sin\\dfrac{\\pi}{n}\\approx${texNombre(c)},\\quad P=nc\\approx${texNombre(n * c)}`] : [] },
    { que: "On mesure l'aire.", pourquoi: "Le polygone se découpe en $n$ triangles isocèles de sommet $O$.", obtient: n >= 3 ? `$\\mathcal A\\approx${texNombre(A)}$ (zone orange).` : "Pas d'aire pour moins de 3 points.", tex: n >= 3 ? [`\\mathcal A=\\dfrac n2R^2\\sin\\dfrac{2\\pi}{n}\\approx${texNombre(A)}`] : [] },
  ];
}

const dec = (x: number) => nb(x, 3).replace(",", "{,}");

const SPEC: ExperienceSpec<P> = {
  id: "racines-equation",
  objectif: "Synthèse : résous $z^n=a$, prédis la figure des solutions, mesure-la, compare deux équations et découvre pourquoi $z^n=0$ n'a qu'une seule solution distincte.",
  defaut: DEF,
  exemples: [
    { libelle: "z³ = 8 (découverte)", p: DEF },
    { libelle: "z⁶ = −64 (géométrie)", p: mk("geometrie", { n: 6, rho: 64, phi: 180 }, undefined, { mesures: ["dist", "cotes", "peri"] }) },
    { libelle: "z⁴ = 16 et z⁴ = −16", p: mk("comparaison", PAIRES[1].e1, PAIRES[1].e2) },
    { libelle: "z⁵ = 0", p: mk("zero", { n: 5, rho: 1, phi: 0 }, undefined, { rhoZ: 0 }) },
  ],
  Vue,
  Controles,
  Lecture,
  etapes,
  guidees: [
    {
      titre: "Prédire z⁴ = 16",
      objectif: "Prévoir le nombre, le module et la figure des solutions avant de les voir.",
      consigne: "L'équation est $z^4=16$. Remplis tes prédictions, vérifie-les, place tes points puis compare.",
      preset: mk("decouverte", { n: 4, rho: 16, phi: 0 }),
      manipulation: "Réponds aux prédictions, clique sur « Vérifier mes prédictions », place 4 points sur le plan, puis « Comparer avec les vraies solutions ».",
      observation: "Tes points sont-ils au bon endroit ? Qu'as-tu mal prévu, le cas échéant ?",
      question: { enonce: "Quel est le module commun des solutions de $z^4=16$ ?", saisie: { type: "texte", placeholder: "un nombre" }, verifier: verifReel(2, "$|z|^4=16$ donc $|z|=\\sqrt[4]{16}$."), solution: "2", fausse: "4" },
      explication: "$|z|^4=|16|=16$ donne $|z|=2$. Avec un écart de $\\pi/2$, les quatre solutions $2,\\ 2i,\\ -2,\\ -2i$ forment un carré.",
      propriete: "z^n=a\\ (a\\neq0)\\iff z=\\sqrt[n]{|a|}\\,e^{i(\\varphi+2k\\pi)/n}",
    },
    {
      titre: "Mesurer l'hexagone de z⁶ = −64",
      objectif: "Mesurer le côté, le périmètre et l'aire d'un polygone de racines.",
      consigne: "L'équation est $z^6=-64$ : le rayon vaut 2.",
      preset: mk("geometrie", { n: 6, rho: 64, phi: 180 }),
      manipulation: "Active « Mesurer : aire » puis « côtés » et lis les valeurs sous la figure.",
      observation: "Compare le côté de l'hexagone et son rayon. Que remarques-tu ?",
      question: { enonce: "Quelle est l'aire de l'hexagone (valeur exacte ou décimale) ?", saisie: { type: "texte", placeholder: "ex. 10,39" }, verifier: verifReel(6 * Math.sqrt(3), "Six triangles équilatéraux de côté 2, d'aire $\\sqrt3$ chacun."), solution: String(6 * Math.sqrt(3)), fausse: "6" },
      explication: "Le côté vaut $2R\\sin\\frac{\\pi}{6}=2$. L'hexagone se découpe en 6 triangles équilatéraux d'aire $\\sqrt3$ : $\\mathcal A=6\\sqrt3\\approx10{,}39$.",
      propriete: "\\mathcal A=\\dfrac n2R^2\\sin\\dfrac{2\\pi}{n}",
    },
    {
      titre: "Comparer z³ = 8 et z³ = 8i",
      objectif: "Voir comment l'argument de $a$ fait tourner la figure sans changer le rayon.",
      consigne: "Les deux équations ont le même module 8 ; leurs arguments valent $0$ et $90^\\circ$.",
      preset: mk("comparaison", PAIRES[0].e1, PAIRES[0].e2),
      manipulation: "Fais varier l'argument de la 2e équation et observe la rotation des carrés orange.",
      observation: "Les deux triangles ont-ils le même rayon ? De combien l'un est-il tourné par rapport à l'autre ?",
      question: { enonce: "De quel angle, en degrés, faut-il tourner la figure de $z^3=8$ pour obtenir celle de $z^3=8i$ ?", saisie: { type: "texte", placeholder: "en degrés" }, verifier: verifReel(30, "Compare les premiers arguments $\\varphi/n$."), solution: "30", fausse: "90" },
      explication: "Les premiers arguments sont $0$ et $90^\\circ/3=30^\\circ$ : la figure a tourné de $30^\\circ$ (et le rayon est resté 2).",
      propriete: "\\theta_0=\\dfrac{\\varphi}{n}\\quad R=\\sqrt[n]{|a|}",
    },
    {
      titre: "Le cas z⁵ = 0",
      objectif: "Comprendre pourquoi $z^n=0$ n'a qu'une seule solution distincte.",
      consigne: "Tu pars de $a=0$ ; fais grandir lentement le module de $a$ puis reviens à 0.",
      preset: mk("zero", { n: 5, rho: 1, phi: 0 }, undefined, { rhoZ: 0 }),
      manipulation: "Déplace le curseur du module de 0 à 0,5, puis reviens avec « Mettre a = 0 ».",
      observation: "Combien de points vois-tu pour $a\\neq0$ ? Et pour $a=0$ ?",
      question: { enonce: "Combien de solutions distinctes a l'équation $z^5=0$ ?", saisie: { type: "texte", placeholder: "un entier" }, verifier: verifEntier(1, "$|z|^5=0$ force $|z|=0$."), solution: "1", fausse: "5" },
      explication: "$|z|^5=0$ entraîne $|z|=0$, donc $z=0$. Pour $a\\neq0$ il y aurait 5 solutions ; en $a=0$ elles se réduisent à un seul point.",
      propriete: "z^n=0\\iff z=0",
    },
  ],
  defis: ((): DefiGen[] => {
    const d1: DefiGen = (g) => {
      const rng = generateur(g * 73 + 1);
      const n = entierEntre(rng, 3, 9);
      const rho = choisir(rng, [8, 16, 27, 5]);
      return { niveau: 1, enonce: `Combien de solutions distinctes a l'équation $z^{${n}}=${rho}i$ ?`, saisie: { type: "texte", placeholder: "un entier" }, verifier: verifEntier(n, "Le second membre est non nul : regarde l'exposant."), indices: ["Pour $a\\neq0$, il y a autant de solutions que l'exposant."], correction: `Le second membre $${rho}i$ est non nul : l'équation a exactement $${n}$ solutions distinctes.`, solution: String(n), fausse: String(n + 1) };
    };
    const d2: DefiGen = (g) => {
      const rng = generateur(g * 79 + 2);
      const n = entierEntre(rng, 2, 9);
      return { niveau: 2, enonce: `Combien de solutions distinctes a l'équation $z^{${n}}=0$ ?`, saisie: { type: "texte", placeholder: "un entier" }, verifier: verifEntier(1, "Passe aux modules : $|z|^n=0$."), indices: ["$|z|^n=0$ donne $|z|$."], correction: `$|z|^{${n}}=0$ donne $|z|=0$ donc $z=0$ : une seule solution distincte (et non $${n}$).`, solution: "1", fausse: String(n) };
    };
    const d3: DefiGen = (g) => {
      const rng = generateur(g * 83 + 3);
      const [rho, n, R] = choisir(rng, [[81, 4, 3], [32, 5, 2], [64, 3, 4], [64, 6, 2], [125, 3, 5], [256, 4, 4]] as const);
      return { niveau: 3, enonce: `Les solutions de $z^{${n}}=${rho}$ sont sur un cercle de centre $O$. Quel est son rayon ?`, saisie: { type: "texte", placeholder: "un nombre" }, verifier: verifReel(R, `$R=\\sqrt[${n}]{${rho}}$.`), indices: [`Cherche un nombre dont la puissance ${n} vaut ${rho}.`], correction: `$|z|^{${n}}=${rho}$ donne $|z|=\\sqrt[${n}]{${rho}}=${R}$ car $${R}^{${n}}=${rho}$.`, solution: String(R), fausse: String(R + 1) };
    };
    const d4: DefiGen = (g) => {
      const rng = generateur(g * 89 + 4);
      const n = choisir(rng, [3, 4, 6]);
      const R = choisir(rng, [2, 3]);
      const c = coteRegulier(n, R);
      return { niveau: 4, enonce: `Les solutions de $z^{${n}}=a$ (avec $a\\neq0$) sont les sommets d'un polygone régulier inscrit dans le cercle de rayon $${R}$. Quelle est la longueur d'un côté (valeur exacte ou décimale à $10^{-2}$ près) ?`, saisie: { type: "texte", placeholder: "ex. 2,83" }, verifier: verifReel(c, `Côté $=2R\\sin\\frac{\\pi}{${n}}$.`), indices: ["Le triangle formé par le centre et deux sommets consécutifs est isocèle d'angle au sommet $2\\pi/n$."], correction: `$c=2R\\sin\\dfrac{\\pi}{${n}}=2\\times${R}\\times\\sin\\dfrac{\\pi}{${n}}\\approx${dec(c)}$.`, solution: String(c), fausse: "0" };
    };
    const d5: DefiGen = (g) => {
      const rng = generateur(g * 97 + 5);
      const n = choisir(rng, [3, 4, 6]);
      const R = choisir(rng, [2, 3]);
      const A = aireRegulier(n, R);
      return { niveau: 5, enonce: `Les solutions de $z^{${n}}=a$ forment un polygone régulier inscrit dans le cercle de rayon $${R}$. Quelle est son aire (valeur exacte ou décimale à $10^{-2}$ près) ?`, saisie: { type: "texte", placeholder: "ex. 10,39" }, verifier: verifReel(A, "Aire $=\\frac n2R^2\\sin\\frac{2\\pi}{n}$."), indices: [`Découpe le polygone en ${n} triangles isocèles.`], correction: `$\\mathcal A=\\dfrac{${n}}{2}\\times${R}^2\\times\\sin\\dfrac{2\\pi}{${n}}\\approx${dec(A)}$.`, solution: String(A), fausse: "0" };
    };
    const d6: DefiGen = (g) => {
      const rng = generateur(g * 101 + 6);
      const [n, f1, f2] = choisir(rng, [[3, 0, 90], [4, 0, 180], [4, 180, 90], [6, 0, 180], [3, 90, 180]] as const);
      const brut = (f2 - f1) / n;
      const pas = 360 / n;
      const att = ((brut % pas) + pas) % pas;
      return { niveau: 5, enonce: `Les solutions de $z^{${n}}=r\\,e^{i\\,${f1}^\\circ}$ et celles de $z^{${n}}=r\\,e^{i\\,${f2}^\\circ}$ forment deux polygones identiques. De quel plus petit angle positif, en degrés, faut-il tourner le premier pour obtenir le second ?`, saisie: { type: "texte", placeholder: "en degrés" }, verifier: verifReel(att, "Compare les premiers arguments $\\varphi/n$, puis retire des multiples de l'écart $360^\\circ/n$."), indices: ["Le premier argument est $\\varphi/n$ dans chaque cas.", `Une rotation de $${pas}^\\circ$ ramène le polygone sur lui-même.`], correction: `Premiers arguments : $\\dfrac{${f1}}{${n}}$ et $\\dfrac{${f2}}{${n}}$ degrés ; écart $${dec(brut)}^\\circ$. Comme une rotation de $${pas}^\\circ$ laisse le polygone inchangé, le plus petit angle positif est $${dec(att)}^\\circ$.`, solution: String(att), fausse: "1" };
    };
    return [d1, d2, d3, d4, d5, d6];
  })(),
};

export default function E12(props: PropsExperience) {
  return <Cadre spec={SPEC} {...props} />;
}
export { SPEC };
