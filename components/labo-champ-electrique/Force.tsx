"use client";

import { useState } from "react";

import { accelerationY, catalogue, forceY, particule, poidsN, rapportForcePoids, type IdParticule, type Particule } from "@/lib/champElectrique";
import { Bouton, Choix, Curseur, FlechePx, MiseEnPage, Objectif, Panneau, Repliable, Tex, Valeur } from "../labo-pesanteur/ui";
import { Alerte, COL, fmt, num, str, useConstantes, type Preset } from "./commun";

const W = 420;
const H = 260;

/** Module 2 — force électrique F = qE, accélération a = qE/m, poids P = mg et rapport F/P (échelle logarithmique). */
export default function Force({ init }: { init?: Preset }) {
  const { mode, k } = useConstantes();
  const [Ey, setEy] = useState(num(init, "Ey", 1000));
  const [id1, setId1] = useState<IdParticule>(str(init, "p1", "electron"));
  const [id2, setId2] = useState<IdParticule>(str(init, "p2", "proton"));
  const liste = catalogue(mode).filter((p) => p.id !== "perso");
  const parts: Particule[] = [particule(id1, mode), particule(id2, mode)];

  const ligne = (p: Particule) => {
    const F = forceY(p.q, Ey);
    return { p, F, a: accelerationY(p.q, p.m, Ey), P: poidsN(p.m, k.g), R: rapportForcePoids(p.q, p.m, Ey, k.g) };
  };
  const L = parts.map(ligne);
  const sens = (F: number) => (F > 0 ? "vers le haut (+y)" : F < 0 ? "vers le bas (−y)" : "nulle");

  const simulation = (
    <Panneau titre="Deux particules dans le même champ">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Champ E_y = ${fmt(Ey)} V/m ; forces sur deux particules`} className="mx-auto block h-auto w-full max-w-[520px] select-none rounded-xl border border-[#dbe7ff] bg-white">
        <line x1={20} y1={30} x2={W - 20} y2={30} stroke={COL.gris} strokeWidth={6} />
        <line x1={20} y1={H - 30} x2={W - 20} y2={H - 30} stroke={COL.gris} strokeWidth={6} />
        <text x={24} y={22} fontSize={12} fill={COL.gris} fontWeight={700}>plaque haute</text>
        <text x={24} y={H - 12} fontSize={12} fill={COL.gris} fontWeight={700}>plaque basse</text>
        {Ey !== 0 && [60, 200, 340].map((x) => <FlechePx key={x} x1={x} y1={Ey > 0 ? 200 : 60} x2={x} y2={Ey > 0 ? 60 : 200} couleur={COL.champ} epaisseur={1.6} pointille />)}
        {L.map((l, i) => {
          const cx = i === 0 ? 120 : 290;
          const cy = 130;
          const sgn = Math.sign(l.F);
          return (
            <g key={i}>
              <circle cx={cx} cy={cy} r={16} fill={l.p.q > 0 ? "#FEE2E2" : l.p.q < 0 ? "#DBEAFE" : "#F1F5F9"} stroke={COL.profond} strokeWidth={2} />
              <text x={cx} y={cy + 5} textAnchor="middle" fontSize={14} fontWeight={800} fill={COL.profond}>{l.p.symbole}</text>
              {sgn !== 0 && <FlechePx x1={cx + 24} y1={cy} x2={cx + 24} y2={cy - sgn * 56} couleur={COL.force} epaisseur={3.4} />}
              <text x={cx} y={cy + 40} textAnchor="middle" fontSize={12} fontWeight={700} fill={COL.force}>
                {sgn === 0 ? "F = 0" : `F ${sgn > 0 ? "↑" : "↓"} ${fmt(Math.abs(l.F), 3)} N`}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="text-xs text-fh-ardoise/70">
        <span style={{ color: COL.champ }}>Champ (bleu, pointillé)</span> · <span style={{ color: COL.force }}>force (orange, trait plein)</span>. Les longueurs des flèches de force sont identiques pour montrer seulement le sens ; les valeurs sont dans le tableau.
      </p>
    </Panneau>
  );

  const parametres = (
    <Repliable titre="Paramètres">
      <Curseur etiquette="Champ E_y" valeur={Ey} min={-5000} max={5000} pas={10} decimales={0} unite="V/m" onChange={setEy} />
      <div role="group" aria-label="Particule 1" className="flex flex-wrap gap-2">
        <span className="self-center text-xs font-semibold">Particule 1 :</span>
        {liste.map((p) => <Choix key={p.id} actif={id1 === p.id} onClick={() => setId1(p.id)}>{p.symbole}</Choix>)}
      </div>
      <div role="group" aria-label="Particule 2" className="flex flex-wrap gap-2">
        <span className="self-center text-xs font-semibold">Particule 2 :</span>
        {liste.map((p) => <Choix key={p.id} actif={id2 === p.id} onClick={() => setId2(p.id)}>{p.symbole}</Choix>)}
      </div>
      <Bouton onClick={() => { setEy(1000); setId1("electron"); setId2("proton"); }}>Réinitialiser</Bouton>
    </Repliable>
  );

  const barre = (R: number) => {
    // échelle log10(F/P) de −30 à +30 ; F = 0 → pas de barre
    if (!(R > 0)) return null;
    const l = Math.log10(R);
    const pct = Math.min(100, Math.max(0, ((l + 30) / 60) * 100));
    return (
      <div className="relative h-3 w-full rounded bg-slate-200" role="img" aria-label={`log10(F/P) = ${fmt(l)}`}>
        <div className="absolute left-0 top-0 h-3 rounded" style={{ width: `${pct}%`, background: l >= 0 ? COL.force : COL.gris }} />
        <div className="absolute top-[-3px] h-[18px] w-[2px] bg-[#102A66]" style={{ left: "50%" }} title="F = P" />
      </div>
    );
  };

  const resultats = (
    <Panneau titre="Tableau comparatif" ton="resultat">
      <div className="grid gap-3 sm:grid-cols-2">
        {L.map((l, i) => (
          <div key={i} className="flex min-w-0 flex-col gap-1.5 rounded-lg border border-emerald-100 bg-white p-2 text-sm">
            <p className="m-0 font-bold text-[#102A66]">{l.p.nom} ({l.p.symbole}){l.p.approchee ? " · masse approchée" : ""}</p>
            <Valeur etiquette="F_y = qE">{fmt(l.F)} N — {sens(l.F)}</Valeur>
            <Valeur etiquette="a_y = qE/m">{fmt(l.a)} m/s²</Valeur>
            <Valeur etiquette="Poids P = mg">{fmt(l.P)} N</Valeur>
            <Valeur etiquette="Rapport F/P">{l.F === 0 ? "0 (particule neutre)" : fmt(l.R)}</Valeur>
            {barre(l.R)}
          </div>
        ))}
      </div>
      <p className="m-0 text-xs text-fh-ardoise/70">Barre : échelle logarithmique de F/P de 10⁻³⁰ à 10³⁰ ; le trait central marque F = P.</p>
      {L.some((l) => l.R > 1e6) && <Alerte>pour une particule élémentaire, la force électrique l&apos;emporte de très loin sur le poids : on néglige P devant F.</Alerte>}
      <Tex bloc expr={`\\vec F=q\\vec E,\\qquad \\vec a=\\dfrac{q}{m}\\vec E,\\qquad \\dfrac FP=\\dfrac{|q|E}{mg}`} />
    </Panneau>
  );

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Objectif>Comparer la force électrique F = qE au poids P = mg, et voir comment la charge et la masse déterminent l&apos;accélération.</Objectif>
      <MiseEnPage simulation={simulation} parametres={parametres} resultats={resultats} />
    </div>
  );
}
