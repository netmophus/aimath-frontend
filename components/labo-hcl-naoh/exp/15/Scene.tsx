"use client";

import { fPH, positionDomaine, sci, texSci, SOLUTES_INFO } from "@/lib/hclNaoh/moteur";
import { Avertissement, Btn, ChampNombre, Riche } from "@/components/labo-solutions-chimie/commun";
import { Graphe, graduations } from "../../commun";
import { DEFAUT, FIOLES15, MAX_ETAPES, PIPETTES15, calcul15, corrigerEtape, type E15, type Etape15 } from "./calcul";

export { DEFAUT };
export type { E15 };

const ENCRE = "#102A66";
const fr1 = (x: number): string => (Number.isFinite(x) ? String(Number(x.toFixed(3))).replace(".", ",") : "—");
const fm = (x: number): string => fr1(x).replace(",", "{,}");

/** Chaîne de fioles : solution initiale puis une fiole par dilution ; la hauteur de la barre suit log C (échelle logarithmique). */
export function Scene({ e }: { e: E15 }) {
  const c = calcul15(e);
  const nom = SOLUTES_INFO[e.sol].texte;
  if (c.erreur) {
    return (
      <svg viewBox="0 0 600 120" width="100%" role="img" style={{ height: "auto", background: "#EFF6FF", borderRadius: 12 }}>
        <title>Chaîne de dilutions successives</title>
        <desc>{`Données à corriger : ${c.erreur}`}</desc>
        <text x={300} y={65} textAnchor="middle" fontSize={14} fill={ENCRE}>Corrige les données pour voir la chaîne de dilutions.</text>
      </svg>
    );
  }
  const n = c.lignes.length;
  const pas = 600 / (n + 1);
  const concs = [c.C0, ...c.lignes.map((l) => l.Cfin)];
  const pHs = [c.pH0, ...c.lignes.map((l) => l.pH)];
  const hBarre = (C: number) => Math.max(4, Math.min(70, ((Math.log10(C) + 9) / 8) * 70));
  const desc = `Chaîne de ${n} dilution${n > 1 ? "s" : ""} de ${nom} : ` + concs.map((C, i) => `solution ${i} ${sci(C, 2)} mol·L⁻¹, pH ${fPH(pHs[i])}`).join(" ; ") + `. Facteur total ${fr1(c.Ftotal)}.`;
  return (
    <div className="flex flex-col gap-2">
      <svg viewBox="0 0 600 270" width="100%" role="img" style={{ height: "auto", background: "#EFF6FF", borderRadius: 12 }}>
        <title>Chaîne de dilutions successives</title>
        <desc>{desc}</desc>
        <defs>
          <pattern id="e15-hach" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#E0F2FE" /><line x1="0" y1="0" x2="0" y2="8" stroke="#0369A1" strokeWidth="2" /></pattern>
          <marker id="e15-fl" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill={ENCRE} /></marker>
        </defs>
        {concs.map((C, i) => {
          const cx = pas * (i + 1) - pas / 2 + 0;
          const l = i > 0 ? c.lignes[i - 1] : null;
          const w = Math.min(54, pas - 14);
          return (
            <g key={i}>
              {l && i > 0 && (
                <g>
                  <line x1={cx - pas + w / 2 + 4} x2={cx - w / 2 - 4} y1={90} y2={90} stroke={ENCRE} strokeWidth={2} markerEnd="url(#e15-fl)" />
                  <text x={cx - pas / 2} y={42} textAnchor="middle" fontSize={11} fontWeight={700} fill={ENCRE}>{`F = ${fr1(l.F)}`}</text>
                  <text x={cx - pas / 2} y={56} textAnchor="middle" fontSize={11} fill={ENCRE}>{`${fr1(l.V1)} → ${fr1(l.V2)} mL`}</text>
                </g>
              )}
              <path d={`M${cx - w / 2} 70 V150 H${cx + w / 2} V70`} fill="none" stroke={ENCRE} strokeWidth={2.5} />
              <rect x={cx - w / 2 + 1} y={100} width={w - 2} height={49} fill="url(#e15-hach)" />
              <text x={cx} y={127} textAnchor="middle" fontSize={11} fontWeight={700} fill={ENCRE} stroke="#fff" strokeWidth={3} paintOrder="stroke">{i === 0 ? "départ" : `n° ${i}`}</text>
              <text x={cx} y={168} textAnchor="middle" fontSize={11} fontWeight={700} fill={ENCRE}>{sci(C, 2)}</text>
              <text x={cx} y={182} textAnchor="middle" fontSize={11} fill={ENCRE}>mol·L⁻¹</text>
              <text x={cx} y={198} textAnchor="middle" fontSize={11} fontWeight={700} fill={ENCRE}>{`pH ${fPH(pHs[i])}`}</text>
              <rect x={cx - 8} y={262 - hBarre(C)} width={16} height={hBarre(C)} fill={positionDomaine(C) === "dans" ? "#2563EB" : "#B45309"} stroke={ENCRE} strokeDasharray={positionDomaine(C) === "dans" ? undefined : "3 2"} />
              {positionDomaine(C) !== "dans" && <text x={cx} y={214} textAnchor="middle" fontSize={11} fontWeight={700} fill="#B45309">hors domaine</text>}
            </g>
          );
        })}
        <text x={8} y={16} fontSize={12} fontWeight={700} fill={ENCRE}>{`${nom} : F total = ${fr1(c.Ftotal)}`}</text>
        <text x={592} y={262} textAnchor="end" fontSize={11} fill={ENCRE}>barres : log C (échelle logarithmique)</text>
      </svg>
      <Graphe
        titre="pH de chaque solution de la chaîne"
        description={`pH en fonction du rang de la solution : ${pHs.map((p, i) => `rang ${i} : ${fPH(p)}`).join(" ; ")}.`}
        xMin={0} xMax={Math.max(1, n)} yMin={0} yMax={14}
        xTicks={graduations(0, Math.max(1, n), 1)} yTicks={graduations(0, 14, 2)}
        formatX={(x) => String(x)} formatY={(y) => String(y)}
        xEtiquette="rang de la solution" yEtiquette="pH"
        series={[{ id: "ph", nom: `pH de ${nom} (relation du programme)`, points: pHs.map((p, i) => ({ x: i, y: p })), couleur: "#2563EB", marqueur: "carre" }]}
      />
    </div>
  );
}

const tex = (x: number): string => fPH(x).replace(",", "{,}");
const optionsV1 = (V2: number): number[] => PIPETTES15.filter((p) => p < V2);

export function Controles({ e, set, interactif }: { e: E15; set: (p: Partial<E15>) => void; interactif: boolean }) {
  const c = calcul15(e);
  const maj = (i: number, p: Partial<Etape15>) => set({ etapes: e.etapes.map((s, k) => (k === i ? corrigerEtape({ ...s, ...p }) : s)) });
  return (
    <div className="flex flex-col gap-3">
      <p className="m-0 text-sm text-fh-ardoise">Laboratoire virtuel : les manipulations réelles d&apos;acide ou de base sont réservées à l&apos;enseignant, avec les procédures de sécurité du laboratoire.</p>
      <div className="flex flex-wrap gap-2">
        <Btn pressed={e.sol === "HCl"} disabled={!interactif} onClick={() => set({ sol: "HCl" })}>HCl</Btn>
        <Btn pressed={e.sol === "NaOH"} disabled={!interactif} onClick={() => set({ sol: "NaOH" })}>NaOH</Btn>
      </div>
      <ChampNombre etiquette="Concentration de la solution initiale" valeur={e.C0txt} onChange={(b) => set({ C0txt: b })} unite="mol·L⁻¹" strictementPositif disabled={!interactif} invite="Ex. 0,1 ou 5e-2" />
      <ol aria-label="Dilutions successives" className="m-0 flex list-none flex-col gap-2 p-0">
        {e.etapes.map((s, i) => {
          const l = c.erreur ? null : c.lignes[i];
          return (
            <li key={i} className="flex flex-col gap-2 rounded-lg border border-[#dbe7ff] bg-white p-2 text-sm text-[#102A66]">
              <span className="font-bold">{`Dilution n° ${i + 1}`}</span>
              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1 font-semibold">
                  Volume prélevé
                  <select value={s.V1} disabled={!interactif} onChange={(ev) => maj(i, { V1: Number(ev.target.value) })} className="min-h-12 rounded-lg border border-[#c9d8f5] bg-white px-2 text-base">
                    {optionsV1(s.V2).map((v) => <option key={v} value={v}>{`${v} mL`}</option>)}
                  </select>
                </label>
                <label className="flex flex-col gap-1 font-semibold">
                  Volume final
                  <select value={s.V2} disabled={!interactif} onChange={(ev) => maj(i, { V2: Number(ev.target.value) })} className="min-h-12 rounded-lg border border-[#c9d8f5] bg-white px-2 text-base">
                    {FIOLES15.map((v) => <option key={v} value={v}>{`${v} mL`}</option>)}
                  </select>
                </label>
              </div>
              {l && (
                <p aria-live="polite" className="m-0">
                  <Riche texte={`$F_{${i + 1}}=\\dfrac{V_2}{V_1}=${fm(l.F)}$ ; $C$ : $${texSci(l.Cdebut, 2)}\\to${texSci(l.Cfin, 2)}\\ \\mathrm{mol\\cdot L^{-1}}$ ; $\\mathrm{pH}=${tex(l.pH)}$${l.horsDomaine ? " (hors domaine)" : ""}`} />
                </p>
              )}
              <Btn disabled={!interactif || e.etapes.length <= 1} label={`Supprimer la dilution ${i + 1}`} onClick={() => set({ etapes: e.etapes.filter((_, k) => k !== i) })}>Supprimer cette dilution</Btn>
            </li>
          );
        })}
      </ol>
      <Btn plein disabled={!interactif || e.etapes.length >= MAX_ETAPES} onClick={() => set({ etapes: [...e.etapes, { V1: 10, V2: 100 }] })}>
        {e.etapes.length >= MAX_ETAPES ? `Maximum : ${MAX_ETAPES} dilutions` : "Ajouter une dilution"}
      </Btn>
      {c.erreur ? (
        <p role="alert" className="m-0 text-sm font-medium text-rose-700">{c.erreur}</p>
      ) : (
        <div aria-live="polite" className="flex flex-col gap-2 text-sm text-[#102A66]">
          <p className="m-0">
            <Riche texte={`$F_{\\mathrm{total}}=${c.lignes.map((l) => fm(l.F)).join("\\times ")}=${fm(c.Ftotal)}$ ; concentration finale $${texSci(c.Cfinale, 2)}\\ \\mathrm{mol\\cdot L^{-1}}$ ; $\\mathrm{pH}\\approx${tex(c.pHfinal)}$.`} />
          </p>
          <p className="m-0">
            <Riche texte={`Comparaison : une seule dilution de même facteur demanderait $${fm(c.directe.V1)}\\ \\mathrm{mL}$ de solution initiale dans une fiole de $1\\,000\\ \\mathrm{mL}$. ${c.directe.tropPetit ? "Ce volume est inférieur à $1\\ \\mathrm{mL}$ : peu précis avec la verrerie usuelle, d'où l'intérêt des dilutions successives." : c.directe.pipetteExiste ? "Une pipette jaugée de ce volume existe : la dilution directe est possible." : "Aucune pipette jaugée du laboratoire n'a ce volume."} À facteur total égal, la concentration finale est la même.`} />
          </p>
          {c.sansDilution.length > 0 && <Avertissement texte={`La dilution n° ${c.sansDilution.join(", ")} a un facteur égal à 1 : elle ne dilue pas.`} />}
          {c.horsDomaine && <Avertissement texte="Une des concentrations sort du domaine du programme ($10^{-6}$ à $10^{-1}\ \mathrm{mol\cdot L^{-1}}$) : la relation du pH n'est plus fiable et le pH affiché n'est qu'indicatif. Une solution acide diluée dans l'eau ne devient jamais basique, ni l'inverse." />}
        </div>
      )}
      <p className="m-0 text-xs text-fh-ardoise">Schéma non à l&apos;échelle ; volumes additifs ; modèle idéal.</p>
    </div>
  );
}
