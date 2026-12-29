"use client";

import { useState } from "react";

import { fr, positionDomaine } from "@/lib/hclNaoh/moteur";
import { lireNombre } from "@/lib/solutionsChimie/saisie";
import { Avertissement, Btn, ChampNombre, CurseurNombre, ResultatsTable, Riche } from "../../../labo-solutions-chimie/commun";
import { EchellePH } from "../../commun";
import { DEFAUT10, LIB_SOLUTE, PH_MAX, PH_MIN, bornerPH, calculer10, exposantTable, phTable, texConc, texRelation, texSol, texteConc, tn, type E10 } from "./modele";

export { DEFAUT10 };
export type { E10 };

const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const puissance = (k: number) => `10${String(k).replace("-", "⁻").replace(/\d/g, (d) => SUP[Number(d)])}`;

/** Axe logarithmique de la concentration : l'abscisse est log C ; la bande indique le domaine du programme. */
function AxeLog({ s, pH, C, logC, hors }: { s: E10["s"]; pH: number; C: number; logC: number; hors: boolean }) {
  const x = (l: number) => 30 + ((Math.min(0, Math.max(-14, l)) + 14) / 14) * 540;
  const xm = x(logC);
  const ancre = xm < 150 ? "start" : xm > 450 ? "end" : "middle";
  const ticks = [-14, -12, -10, -8, -6, -4, -2, 0];
  return (
    <svg viewBox="0 0 600 190" width="100%" role="img" style={{ height: "auto", background: "#fff", borderRadius: 12, border: "1px solid #dbe7ff" }}>
      <title>Axe logarithmique de la concentration</title>
      <desc>{`${s === "HCl" ? "Acide chlorhydrique" : "Hydroxyde de sodium"} de pH ${fr(pH, 2)} : concentration ${texteConc(C)}, soit log C = ${fr(logC, 2)}. ${hors ? "Cette valeur est hors du domaine du programme (de 10⁻⁶ à 10⁻¹ mol·L⁻¹)." : "Cette valeur est dans le domaine du programme (de 10⁻⁶ à 10⁻¹ mol·L⁻¹)."}`}</desc>
      <defs>
        <pattern id="e10-hach" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="#E0F2FE" /><line x1="0" y1="0" x2="0" y2="10" stroke="#38BDF8" strokeWidth="3" /></pattern>
      </defs>
      <text x={300} y={20} textAnchor="middle" fontSize={13} fontWeight={700} fill="#102A66">Concentration C en mol·L⁻¹ (échelle logarithmique)</text>
      <rect x={x(-6)} y={50} width={x(-1) - x(-6)} height={34} fill="url(#e10-hach)" stroke="#102A66" strokeWidth={1.5} />
      <text x={(x(-6) + x(-1)) / 2} y={72} textAnchor="middle" fontSize={12} fontWeight={700} fill="#102A66" stroke="#E0F2FE" strokeWidth={4} paintOrder="stroke">domaine du programme</text>
      <line x1={30} y1={84} x2={570} y2={84} stroke="#102A66" strokeWidth={2} />
      {ticks.map((t) => (
        <g key={t}>
          <line x1={x(t)} y1={84} x2={x(t)} y2={92} stroke="#102A66" strokeWidth={2} />
          <text x={x(t)} y={108} textAnchor="middle" fontSize={12} fill="#102A66">{puissance(t)}</text>
        </g>
      ))}
      <path d={`M${xm} 86 l-9 -14 h18 z`} fill="#EA580C" stroke="#102A66" strokeWidth={1.5} />
      <line x1={xm} y1={92} x2={xm} y2={120} stroke="#EA580C" strokeWidth={2} strokeDasharray="4 3" />
      <text x={xm} y={138} textAnchor={ancre} fontSize={13} fontWeight={800} fill="#102A66">C ≈ {texteConc(C)}</text>
      <text x={xm} y={156} textAnchor={ancre} fontSize={12} fill="#102A66">log C ≈ {fr(logC, 2)}</text>
      <text x={300} y={181} textAnchor="middle" fontSize={12} fill="#102A66">{hors ? "Hors du domaine du programme : à manier avec prudence" : "Dans le domaine du programme"}</text>
    </svg>
  );
}

export function Scene({ e, mode }: { e: E10; set: (p: Partial<E10>) => void; mode?: string }) {
  const c = calculer10(e);
  // En mode défi, la concentration se calcule : l'axe qui la montre est masqué.
  if (mode === "defis") {
    return (
      <div className="flex min-w-0 flex-col gap-2 rounded-xl bg-[#EFF6FF] p-2">
        <EchellePH pH={c.pH} />
        <p className="m-0 text-sm text-fh-ardoise">Défi : la concentration n&apos;est pas affichée, calcule-la puis règle le soluté et le pH.</p>
      </div>
    );
  }
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded-xl bg-[#EFF6FF] p-2">
      <EchellePH pH={c.pH} />
      <AxeLog s={e.s} pH={c.pH} C={c.C} logC={c.logC} hors={c.position !== "dans"} />
    </div>
  );
}

export function Controles({ e, set, interactif, mode }: { e: E10; set: (p: Partial<E10>) => void; interactif: boolean; mode?: string }) {
  const masque = mode === "defis";
  const [brut, setBrut] = useState<string | null>(null);
  const c = calculer10(e);
  const lecture = brut === null ? null : lireNombre(brut, { min: PH_MIN, max: PH_MAX, nom: "Le pH" });
  const affiche = brut !== null && (!lecture!.ok || Math.abs(lecture!.valeur - c.pH) < 1e-9) ? brut : fr(c.pH, 2);
  const etape = Math.min(3, Math.max(0, Math.round(e.etape)));
  const autre = e.s === "HCl" ? "NaOH" : "HCl";
  const cAutre = calculer10({ s: autre, pH: c.pH });
  const lignesCalcul = [
    `Donnée : $\\mathrm{pH}=${tn(c.pH, 2)}$.`,
    `Relation inverse (${e.s === "HCl" ? "acide fort" : "base forte, 25 °C"}) : $${texRelation(e.s)}$.`,
    `Substitution : $C\\approx10^{${e.s === "HCl" ? `-${tn(c.pH, 2)}` : `${tn(c.pH, 2)}-14`}}=10^{${tn(c.exposant, 2)}}$.`,
    `Résultat : $C\\approx${texConc(c.C)}\\ \\mathrm{mol\\cdot L^{-1}}$.`,
  ];
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div role="group" aria-label="Soluté connu" className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-[#102A66]">Soluté connu :</span>
        <Btn pressed={e.s === "HCl"} plein={e.s === "HCl"} disabled={!interactif} onClick={() => { setBrut(null); set({ s: "HCl" }); }}>HCl (acide chlorhydrique)</Btn>
        <Btn pressed={e.s === "NaOH"} plein={e.s === "NaOH"} disabled={!interactif} onClick={() => { setBrut(null); set({ s: "NaOH" }); }}>NaOH (hydroxyde de sodium)</Btn>
      </div>
      <CurseurNombre etiquette="pH mesuré" valeur={c.pH} min={PH_MIN} max={PH_MAX} pas={0.1} decimales={1} disabled={!interactif} onChange={(v) => { setBrut(null); set({ pH: bornerPH(v) }); }} />
      <ChampNombre
        etiquette="Ou saisis le pH (de 0 à 14)"
        valeur={affiche}
        invite="Ex. 3,5"
        min={PH_MIN}
        max={PH_MAX}
        disabled={!interactif}
        onChange={setBrut}
        onLecture={(l) => { if (l.ok) set({ pH: bornerPH(l.valeur) }); }}
      />
      {!masque && <div className="flex flex-col gap-1 rounded-xl border border-[#dbe7ff] bg-white p-3" aria-live="polite">
        <p className="m-0 text-sm font-bold text-[#102A66]">Calcul pas à pas</p>
        {lignesCalcul.slice(0, etape + 1).map((t, k) => (
          <p key={k} className="m-0 text-sm text-fh-ardoise"><Riche texte={t} /></p>
        ))}
        <div className="mt-1 flex flex-wrap gap-2">
          <Btn disabled={!interactif} onClick={() => set({ etape: 0 })}>Recommencer le calcul</Btn>
          <Btn disabled={!interactif || etape >= 3} onClick={() => set({ etape: Math.min(3, etape + 1) })}>Étape suivante</Btn>
          <Btn disabled={!interactif || etape >= 3} onClick={() => set({ etape: 3 })}>Tout afficher</Btn>
        </div>
      </div>}
      {c.avertissement && !masque && <Avertissement texte={c.avertissement} />}
      {!masque && <ResultatsTable
        titre="Résultats"
        lignes={[
          { grandeur: "Soluté connu", valeur: `$${texSol(e.s)}$ (${LIB_SOLUTE[e.s]})` },
          { grandeur: "pH", valeur: tnVal(c.pH) },
          { grandeur: "$C$", valeur: `$${texConc(c.C)}$`, unite: "$\\mathrm{mol\\cdot L^{-1}}$" },
          { grandeur: "$\\log C$", valeur: fr(c.logC, 2) },
        ]}
      />}
      {!masque && <p className="m-0 rounded-lg bg-sky-50 px-3 py-2 text-sm text-fh-ardoise">
        <Riche texte={`Le pH seul ne dit pas quel soluté est présent. Avec ce même pH, une solution de $${texSol(autre)}$ aurait $C\\approx${texConc(cAutre.C)}\\ \\mathrm{mol\\cdot L^{-1}}$, ${cAutre.position === "dans" ? "valeur dans le domaine du programme" : "valeur hors du domaine du programme"} : le calcul n'a de sens que si tu connais le soluté.`} />
      </p>}
      {!masque && mode !== "guidee" && <div className="min-w-0">
        <p className="m-0 mb-1 text-sm font-bold text-[#102A66]">Table de correspondance (touche une ligne pour régler le pH)</p>
        <table className="w-full border-collapse overflow-hidden rounded-lg border border-[#dbe7ff] bg-white text-sm">
          <caption className="sr-only">Correspondance entre le pH et la concentration pour {e.s === "HCl" ? "HCl" : "NaOH"} à 25 °C</caption>
          <thead>
            <tr className="bg-[#EFF6FF] text-left text-[#102A66]"><th scope="col" className="px-2 py-1.5">pH</th><th scope="col" className="px-2 py-1.5">Relation</th><th scope="col" className="px-2 py-1.5 text-right">C (mol·L⁻¹)</th></tr>
          </thead>
          <tbody>
            {phTable(e.s).map((k) => {
              const actif = Math.abs(c.pH - k) < 0.05;
              return (
                <tr key={k} className={`border-t border-[#e5edff] ${actif ? "bg-[#DBEAFE]" : ""}`}>
                  <td className="p-0">
                    <button type="button" disabled={!interactif} aria-pressed={actif} aria-label={`Régler le pH sur ${k}`} onClick={() => { setBrut(null); set({ pH: k }); }} className="min-h-11 w-full px-2 text-left font-bold text-[#2563EB] focus-visible:outline-2 focus-visible:outline-[#2563EB] disabled:opacity-60">{k}</button>
                  </td>
                  <td className="px-2 py-1.5"><Riche texte={e.s === "HCl" ? `$10^{-${k}}$` : `$10^{${k}-14}$`} /></td>
                  <td className="px-2 py-1.5 text-right font-semibold text-[#102A66]"><Riche texte={`$10^{${exposantTable(e.s, k)}}$`} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="m-0 mt-1 text-xs text-fh-ardoise/80">{positionDomaine(c.C) === "dans" ? "La table couvre le domaine du programme : de 10⁻⁶ à 10⁻¹ mol·L⁻¹." : "Le pH choisi est hors table : voir l'avertissement."}</p>
      </div>}
    </div>
  );
}

const tnVal = (x: number) => fr(x, 2);
