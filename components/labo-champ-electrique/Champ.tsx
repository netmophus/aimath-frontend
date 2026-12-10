"use client";

import { useState } from "react";

import { champY } from "@/lib/champElectrique";
import { Bouton, Case, Choix, Curseur, FlechePx, GraphiqueXY, MiseEnPage, Objectif, Panneau, Repliable, Tex, Valeur } from "../labo-pesanteur/ui";
import { Alerte, COL, fmt, fmtTex, num, str, type Preset } from "./commun";

const W = 420;
const H = 300;

/** Module 1 — le champ entre deux plaques : E_y = U_d / d, U_d = V_bas − V_haut. */
export default function Champ({ init }: { init?: Preset }) {
  const [mode, setMode] = useState<"simple" | "avance">(str(init, "mode", "simple"));
  const [Ud, setUd] = useState(num(init, "Ud", 100));
  const [dcm, setDcm] = useState(num(init, "d", 5));
  const [Vh, setVh] = useState(num(init, "Vh", 0));
  const [Vb, setVb] = useState(num(init, "Vb", 100));
  const [abs, setAbs] = useState(false);

  const U = mode === "simple" ? Ud : Vb - Vh;
  const d = dcm / 100;
  const E = champY(U, d);
  const reinit = () => {
    setMode("simple");
    setUd(100);
    setDcm(5);
    setVh(0);
    setVb(100);
    setAbs(false);
  };

  // Dessin : plaque haute en yH, plaque basse en yB ; écart proportionnel à d (borné pour rester lisible).
  const gap = 30 + (dcm - 1) * (150 / 9);
  const yMid = 150;
  const yH = yMid - gap / 2;
  const yB = yMid + gap / 2;
  const x0 = 110;
  const x1 = 360;
  const lignes = [185, 215, 245, 275, 305, 335].filter((x) => x < x1);
  const sens = E > 0 ? -1 : 1; // E > 0 : vers le haut de l'écran (y décroît en pixels)
  const lg = Math.max(14, gap - 16);

  const simulation = (
    <Panneau titre="Deux plaques parallèles">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Plaques séparées de ${fmt(dcm)} cm, U_d = ${fmt(U)} V, champ E_y = ${fmt(E)} V/m`} className="mx-auto block h-auto w-full max-w-[520px] select-none rounded-xl border border-[#dbe7ff] bg-white">
        <line x1={x0} y1={yH} x2={x1} y2={yH} stroke={COL.gris} strokeWidth={6} />
        <line x1={x0} y1={yB} x2={x1} y2={yB} stroke={COL.gris} strokeWidth={6} />
        <text x={x1 - 4} y={yH - 10} textAnchor="end" fontSize={13} fontWeight={700} fill={COL.gris}>
          plaque haute · V_haut = {fmt(mode === "simple" ? 0 : Vh)} V
        </text>
        <text x={x1 - 4} y={yB + 22} textAnchor="end" fontSize={13} fontWeight={700} fill={COL.gris}>
          plaque basse · V_bas = {fmt(mode === "simple" ? Ud : Vb)} V
        </text>
        {/* repère : O au milieu de l'entrée */}
        <line x1={x0 - 50} y1={yMid} x2={x0 - 6} y2={yMid} stroke={COL.gris} strokeWidth={1.4} strokeDasharray="4 3" />
        <circle cx={x0} cy={yMid} r={3.5} fill={COL.profond} />
        <text x={x0 - 8} y={yMid + 18} textAnchor="end" fontSize={13} fontWeight={700} fill={COL.profond}>O</text>
        <FlechePx x1={20} y1={yMid + 60} x2={20} y2={yMid + 12} couleur={COL.gris} epaisseur={2} />
        <text x={26} y={yMid + 24} fontSize={13} fill={COL.gris}>y</text>
        <FlechePx x1={20} y1={yMid + 60} x2={68} y2={yMid + 60} couleur={COL.gris} epaisseur={2} />
        <text x={72} y={yMid + 64} fontSize={13} fill={COL.gris}>x</text>
        {/* cote d */}
        <line x1={x0 + 8} y1={yH} x2={x0 + 8} y2={yB} stroke={COL.profond} strokeWidth={1.2} />
        <text x={x0 + 14} y={yMid + 4} fontSize={13} fontWeight={700} fill={COL.profond}>d = {fmt(dcm)} cm</text>
        {Number.isFinite(E) && E !== 0
          ? lignes.map((x) => <FlechePx key={x} x1={x} y1={yMid - sens * lg / 2} x2={x} y2={yMid + sens * lg / 2} couleur={COL.champ} epaisseur={2.6} />)
          : null}
        {E === 0 && (
          <text x={(x0 + x1) / 2} y={yMid + 5} textAnchor="middle" fontSize={15} fontWeight={700} fill={COL.champ}>
            E = 0 : pas de champ
          </text>
        )}
        <text x={x1 - 4} y={H - 12} textAnchor="end" fontSize={13} fontWeight={700} fill={COL.champ}>
          {E > 0 ? "E dirigé vers le haut (+y)" : E < 0 ? "E dirigé vers le bas (−y)" : ""}
        </text>
      </svg>
      <p className="text-xs text-fh-ardoise/70">
        Le champ est <span style={{ color: COL.champ }}>bleu</span> ; il va du potentiel élevé vers le potentiel bas. Les plaques sont grises.
      </p>
    </Panneau>
  );

  const ptsU: Array<[number, number]> = Array.from({ length: 41 }, (_, i) => {
    const u = -200 + 10 * i;
    const e = champY(u, d);
    return [u, abs ? Math.abs(e) : e];
  });
  const ptsD: Array<[number, number]> = Array.from({ length: 46 }, (_, i) => {
    const dd = 1 + 0.2 * i;
    const e = champY(U, dd / 100);
    return [dd, abs ? Math.abs(e) : e];
  });

  const parametres = (
    <Repliable titre="Paramètres">
      <div role="group" aria-label="Mode de saisie" className="flex flex-wrap gap-2">
        <Choix actif={mode === "simple"} onClick={() => setMode("simple")}>Mode simple (U_d et d)</Choix>
        <Choix actif={mode === "avance"} onClick={() => setMode("avance")}>Mode avancé (deux potentiels)</Choix>
      </div>
      {mode === "simple" ? (
        <Curseur etiquette="Tension U_d = V_bas − V_haut" valeur={Ud} min={-200} max={200} pas={1} decimales={0} unite="V" onChange={setUd} />
      ) : (
        <>
          <Curseur etiquette="Potentiel plaque haute V_haut" valeur={Vh} min={-200} max={200} pas={1} decimales={0} unite="V" onChange={setVh} />
          <Curseur etiquette="Potentiel plaque basse V_bas" valeur={Vb} min={-200} max={200} pas={1} decimales={0} unite="V" onChange={setVb} />
          <p className="m-0 text-xs text-fh-ardoise/70">Seule la différence de potentiel compte : U_d = V_bas − V_haut = {fmt(Vb - Vh)} V.</p>
        </>
      )}
      <Curseur etiquette="Distance entre plaques d" valeur={dcm} min={1} max={10} pas={0.1} decimales={1} unite="cm" onChange={setDcm} />
      <Case etiquette="Afficher |E| (valeur absolue) sur les graphiques" coche={abs} onChange={setAbs} />
      <Bouton onClick={reinit}>Réinitialiser (100 V, 5 cm)</Bouton>
    </Repliable>
  );

  const resultats = (
    <Panneau titre="Résultats" ton="resultat">
      {!Number.isFinite(E) ? <Alerte ton="erreur">d doit être strictement positif et U_d fini.</Alerte> : null}
      <div className="grid grid-cols-2 gap-2">
        <Valeur etiquette="U_d">{fmt(U)} V</Valeur>
        <Valeur etiquette="Champ E_y (algébrique)">{fmt(E)} V/m</Valeur>
        <Valeur etiquette="Norme |E|">{fmt(Math.abs(E))} V/m</Valeur>
        <Valeur etiquette="Sens">{E > 0 ? "vers +y (haut)" : E < 0 ? "vers −y (bas)" : "aucun champ"}</Valeur>
      </div>
      <Tex bloc expr={`E_y=\\dfrac{U_d}{d}=\\dfrac{${fmtTex(U)}}{${fmtTex(d)}}=${fmtTex(E)}\\ \\text{V·m}^{-1}`} />
    </Panneau>
  );

  const graphiques = (
    <Panneau titre="Graphiques">
      <div className="grid min-w-0 gap-3 md:grid-cols-2">
        <GraphiqueXY titre={abs ? "|E| en fonction de U_d (forme en V)" : "E_y en fonction de U_d (droite)"} xLabel="U_d (V)" yLabel={abs ? "|E| (V/m)" : "E_y (V/m)"} series={[{ pts: ptsU, couleur: COL.champ, libelle: `d = ${fmt(dcm)} cm` }]} marqueurs={Number.isFinite(E) ? [{ x: U, y: abs ? Math.abs(E) : E, couleur: COL.force }] : []} xmin={-200} xmax={200} />
        <GraphiqueXY titre="E en fonction de d (U_d fixée)" xLabel="d (cm)" yLabel={abs ? "|E| (V/m)" : "E_y (V/m)"} series={[{ pts: ptsD, couleur: COL.champ, libelle: `U_d = ${fmt(U)} V` }]} marqueurs={Number.isFinite(E) ? [{ x: dcm, y: abs ? Math.abs(E) : E, couleur: COL.force }] : []} xmin={1} xmax={10} />
      </div>
    </Panneau>
  );

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <Objectif>Relier le champ entre deux plaques à la tension et à la distance : E_y = U_d / d, avec U_d = V_bas − V_haut. L&apos;axe Oy est dirigé vers le haut.</Objectif>
      <MiseEnPage simulation={simulation} parametres={parametres} resultats={resultats} graphiques={graphiques} />
    </div>
  );
}
