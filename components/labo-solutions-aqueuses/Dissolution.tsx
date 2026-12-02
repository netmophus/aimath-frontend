"use client";

import { useMemo, useState } from "react";

import {
  C_DISSOLUTION, CONDUCTIVITE_QUALITATIVE, IONS_DEF, LISTE_SOLUTES, SOLUTES, dissolution, particulesSymboliques, type CleIon, type Soluté,
} from "@/lib/solutionsAqueuses";
import { Calcium, Chlorure, Eau, IonDisque, Saccharose, Sodium, Sulfate, Becher, douceur, melange } from "@/components/labo-chimie-eau/Particules";
import { CadreExperience, Conc, COULEURS_IONS, Choix, Defi, Equation, Interrupteur, Curseur, Lecteur, NoteEchelle, Riche, Tex, Valeur, clamp, rotationEau, useHorloge } from "./ui";

const DUREE = 10;
const UNITES = 4;

export function Ion({ ion, x, y, formule }: { ion: CleIon | "molecule"; x: number; y: number; formule?: string }) {
  switch (ion) {
    case "Na": return <Sodium x={x} y={y} formule={formule} />;
    case "Cl": return <Chlorure x={x} y={y} formule={formule} />;
    case "Ca": return <Calcium x={x} y={y} formule={formule} />;
    case "SO4": return <Sulfate x={x} y={y} formule={formule} />;
    case "Al": return <IonDisque x={x} y={y} r={10.5} fill={COULEURS_IONS.Al} charge="3+" formule={formule} />;
    case "NO3": return <IonDisque x={x} y={y} r={12} fill={COULEURS_IONS.NO3} charge="−" formule={formule} />;
    case "K": return <IonDisque x={x} y={y} r={9.5} fill={COULEURS_IONS.K} charge="+" formule={formule} />;
    default: return <Saccharose x={x} y={y} s={0.9} formule={formule} />;
  }
}

/** Pseudo-hasard déterministe (pas de Math.random : le rendu reste identique d'un affichage à l'autre). */
const alea = (i: number, graine: number) => {
  const v = Math.sin(i * 127.1 + graine * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

const PHASES = [
  { jusqua: 2.5, texte: "Les molécules d'eau interagissent avec les ions de la surface du cristal." },
  { jusqua: 5, texte: "Les ions se séparent progressivement du cristal." },
  { jusqua: 7.5, texte: "Les ions séparés sont hydratés : les molécules d'eau s'orientent autour d'eux." },
  { jusqua: Infinity, texte: "Les ions hydratés se dispersent dans tout le volume de la solution." },
];

export default function Dissolution() {
  const [soluté, setSoluté] = useState<Soluté>("NaCl");
  const [C, setC] = useState<number>(C_DISSOLUTION.defaut);
  const [delta, setDelta] = useState(false);
  const [legendes, setLegendes] = useState(true);
  const h = useHorloge(DUREE);
  const def = SOLUTES[soluté];
  const res = useMemo(() => dissolution(soluté, C), [soluté, C]);
  const particules = useMemo(() => {
    const liste = particulesSymboliques(soluté, soluté === "saccharose" ? 6 : UNITES).flatMap((p) => Array.from({ length: p.nombre }, () => p.ion));
    // Cations et anions alternés autant que possible (réseau ordonné de NaCl ; représentation simplifiée pour les autres sels).
    const cat = liste.filter((i) => i !== "molecule" && IONS_DEF[i].charge > 0);
    const an = liste.filter((i) => i !== "molecule" && IONS_DEF[i].charge < 0);
    if (!cat.length) return liste;
    const mix: Array<CleIon | "molecule"> = [];
    while (cat.length || an.length) {
      if (cat.length) mix.push(cat.shift()!);
      if (an.length) mix.push(an.shift()!);
    }
    return mix;
  }, [soluté]);

  const t = h.t;
  const n = particules.length;
  const phase = PHASES.find((p) => t < p.jusqua)!;
  const colonnes = soluté === "saccharose" ? 3 : 4;
  const initial = (i: number) => ({ x: 82 + (i % colonnes) * 24, y: 236 - Math.floor(i / colonnes) * 24 });
  const cible = (i: number) => ({ x: 66 + alea(i, 1) * 268, y: 140 + alea(i, 2) * 98 });
  // Les ions du haut du cristal partent en premier.
  const rang = (i: number) => n - 1 - i;
  const depart = (i: number) => 1.5 + (rang(i) / Math.max(1, n - 1)) * 4;
  const reinit = () => { h.arreter(); setSoluté("NaCl"); setC(C_DISSOLUTION.defaut); };

  const scene = (
    <svg viewBox="0 40 400 240" role="img" aria-label={`Bécher d'eau dans lequel ${def.nom.toLowerCase()} se dissout`} className="h-auto w-full max-w-xl self-center">
      <rect x={0} y={40} width={400} height={250} fill="#FFFFFF" rx={12} />
      <Becher x={40} y={60} w={320} h={210} yEau={110} etiquette="eau" />
      {/* Molécules d'eau qui s'approchent du cristal (début) */}
      {t < 5 &&
        [0, 1, 2, 3].map((k) => {
          const a = 0.35 + k * 0.3;
          const u = douceur(clamp(t / 2.5, 0, 1));
          const px = melange(190 + k * 40, 94 + k * 26, u);
          const py = melange(150 - (k % 2) * 14, 176 - (k % 2) * 12, u);
          return <Eau key={k} x={px} y={py} rot={rotationEau(90 + a * 60)} s={0.9} o={0.85 - clamp((t - 3.5) / 1.5, 0, 1) * 0.85} delta={delta && t < 3.5} />;
        })}
      {particules.map((ion, i) => {
        const u = douceur(clamp((t - depart(i)) / 3, 0, 1));
        const a = initial(i);
        const b = cible(i);
        const x = melange(a.x, b.x, u) + (u > 0.95 ? Math.sin(t * 2 + i) * 2.5 : 0);
        const y = melange(a.y, b.y, u) + (u > 0.95 ? Math.cos(t * 1.7 + i) * 2.5 : 0);
        const hydrate = ion !== "molecule" && u > 0.55;
        const sens = ion !== "molecule" && IONS_DEF[ion].charge > 0 ? 1 : -1;
        return (
          <g key={i}>
            {hydrate &&
              [0, 1].map((k) => {
                const ang = (k === 0 ? 40 : 220) + Math.sin(t + i) * 12; // direction de la molécule d'eau vue de l'ion
                const dx = Math.cos((ang * Math.PI) / 180) * 21;
                const dy = Math.sin((ang * Math.PI) / 180) * 21;
                // cation : O vers l'ion (H s'éloignent) ; anion : H vers l'ion
                const dirH = sens === 1 ? ang : ang + 180;
                return <Eau key={k} x={x + dx} y={y + dy} rot={rotationEau(dirH)} s={0.62} o={clamp((u - 0.55) / 0.35, 0, 1) * 0.95} />;
              })}
            <Ion ion={ion} x={x} y={y} />
          </g>
        );
      })}
    </svg>
  );

  const types = Array.from(new Set(particules));
  const legende = (
    <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-xs text-[#102A66]" aria-label="Légende des particules">
      {types.map((p) => (
        <li key={p}>
          <strong>{p === "molecule" ? "C₁₂H₂₂O₁₁" : IONS_DEF[p].texte}</strong> {p === "molecule" ? "(molécule neutre)" : IONS_DEF[p].charge > 0 ? "(cation)" : "(anion)"}
        </li>
      ))}
      <li><strong>H₂O</strong> (O rouge, H blancs)</li>
    </ul>
  );

  const resultats = (
    <>
      <Valeur etiquette={<span>Concentration initiale <Tex expr="C" /></span>}><Conc valeur={C} /></Valeur>
      {def.ionique ? (
        <>
          {res.ions.map((i) => (
            <Valeur key={i.ion} etiquette={<Tex expr={`[${IONS_DEF[i.ion].tex}]=${i.nu === 1 ? "" : i.nu}\\,C`} />}><Conc valeur={i.concentration} /></Valeur>
          ))}
          <Valeur etiquette="Concentration totale des ions apportés"><Conc valeur={res.totalIons} /></Valeur>
          <Valeur etiquette="Bilan des charges apportées"><Tex expr={`+${(res.chargesPositives * 1000).toFixed(0)}\\ \\text{et}\\ -${(res.chargesNegatives * 1000).toFixed(0)}\\ \\text{mmol L}^{-1}`} /> {Math.abs(res.chargesPositives - res.chargesNegatives) < 1e-12 ? "(compensées)" : ""}</Valeur>
        </>
      ) : (
        <>
          <Valeur etiquette="Molécules dissoutes"><Conc valeur={res.moleculesNeutres} /></Valeur>
          <Valeur etiquette="Ions apportés par le soluté">nulle</Valeur>
          <p className="text-xs text-fh-ardoise/80">La solution contient tout de même très peu d&apos;ions H₃O⁺ et OH⁻ : l&apos;autoprotolyse de l&apos;eau subsiste.</p>
        </>
      )}
      <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-fh-sable bg-white p-2">
        <p className="text-xs font-semibold text-fh-ardoise/70">Conductivité (comparaison qualitative)</p>
        {([["eau", "Eau pure"], ["sel", def.ionique ? `Solution de ${def.texte}` : "Solution de sel"], ["saccharose", "Solution de saccharose"]] as const).map(([m, lib]) => (
          <div key={lib} className="flex items-center gap-2 text-xs text-[#102A66]">
            <span aria-hidden="true" className="inline-block h-4 w-4 shrink-0 rounded-full border border-amber-500" style={{ background: `rgba(250,204,21,${CONDUCTIVITE_QUALITATIVE[m].niveau / 4})` }} />
            <span className="min-w-0 flex-1">{lib}</span>
            <strong>{CONDUCTIVITE_QUALITATIVE[m].libelle}</strong>
          </div>
        ))}
      </div>
    </>
  );

  return (
    <CadreExperience
      titre="Expérience 1 — Dissolution d'un composé ionique"
      objectif="comprendre comment l'eau facilite la séparation, l'hydratation et la dispersion des ions, et déterminer les concentrations des ions libérés."
      alerte={<NoteEchelle>Représentation schématique : nombre de particules, distances et vitesses ne sont pas à l&apos;échelle. Ce n&apos;est pas une simulation de dynamique moléculaire.</NoteEchelle>}
      scene={
        <>
          {scene}
          <p aria-live="polite" className="rounded-lg bg-sky-50 px-3 py-2 text-sm font-medium text-[#102A66]">{phase.texte}</p>
          <p className="text-xs text-fh-ardoise/70">Ces phénomènes sont étroitement liés : ils ne constituent pas nécessairement des étapes distinctes dans le temps.</p>
          {legende}
          <Equation expr={def.equation} titre="Équation de dissolution" />
        </>
      }
      commandes={<Lecteur h={h} duree={DUREE} onReinitialiser={reinit} />}
      parametres={
        <>
          <Choix etiquette="Soluté" valeurs={LISTE_SOLUTES} valeur={soluté} onChange={(s) => { h.arreter(); setSoluté(s); }} rendu={(s) => SOLUTES[s].texte} />
          <Curseur etiquette="Concentration initiale C" valeur={C} min={C_DISSOLUTION.min} max={C_DISSOLUTION.max} pas={C_DISSOLUTION.pas} onChange={setC} decimales={3} unite="mol/L" />
          <Interrupteur etiquette="Afficher les charges partielles δ" coche={delta} onChange={setDelta} />
          <Interrupteur etiquette="Afficher les légendes" coche={legendes} onChange={setLegendes} />
        </>
      }
      resultats={resultats}
      observation={
        <p className="text-sm">
          Les ions d&apos;un composé ionique existent <strong>avant</strong> la dissolution. L&apos;eau facilite leur séparation et les stabilise par hydratation. Les molécules de saccharose, en revanche, restent essentiellement neutres.
        </p>
      }
      explication={
        <p className="text-sm">
          <Riche texte="Pour une dissolution totale, sans autre apport de l'ion ni réaction secondaire : $[X_i]=\nu_i C$. Les charges portées par les ions positifs et négatifs se compensent, donc la solution reste électriquement neutre." />
        </p>
      }
      defis={
        <Defi
          enonce={<p>On prépare une solution de chlorure de calcium de concentration 0,025 mol/L. Détermine les concentrations des ions calcium et chlorure, puis la concentration totale des ions apportés par le sel.</p>}
          corrige={
            <div className="flex flex-col gap-1">
              <Tex bloc expr="[\mathrm{Ca^{2+}}]=0{,}025\,\mathrm{mol\,L^{-1}}" />
              <Tex bloc expr="[\mathrm{Cl^-}]=0{,}050\,\mathrm{mol\,L^{-1}}" />
              <Tex bloc expr="C_{\mathrm{ions}}=0{,}075\,\mathrm{mol\,L^{-1}}" />
            </div>
          }
        />
      }
    />
  );
}
