"use client";

/**
 * Scène et commandes communes des expériences 8 (pH de HCl) et 9 (pH de NaOH) : bécher, barres logarithmiques des ions,
 * échelle du pH, graphique pH = f(log C) et étapes du calcul. Le soluté est un paramètre ; le contenu pédagogique reste
 * propre à chaque expérience.
 */
import { useState } from "react";

import { SOLUTES_INFO, compositionReference, phProgramme, type Soluté } from "@/lib/hclNaoh/moteur";
import { lireNombre } from "@/lib/solutionsChimie/saisie";
import { Btn, ChampNombre, CurseurNombre, ResultatsTable, Riche } from "@/components/labo-solutions-chimie/commun";
import { Becher, EchellePH, Graphe, graduations } from "@/components/labo-hcl-naoh/commun";
import type { ModeLabo } from "@/lib/solutionsChimie/types";
import { calculSolute, type ESolute } from "./calcul";
import { LOG_MAX, LOG_MIN, fm, normaliserPuissance, sciC, texC, texteSaisie, tn } from "./format";

const POINTS_LOG = [-6, -5, -4, -3, -2, -1];

/** Position (0 à 1) d'une concentration sur l'axe logarithmique 10⁻¹⁴ … 1. */
const posBarre = (c: number) => (Number.isFinite(c) && c > 0 ? Math.min(1, Math.max(0, (Math.log10(c) + 14) / 14)) : 0);

export function SceneSolute({ s, e, mode }: { s: Soluté; e: ESolute; mode?: ModeLabo }) {
  // En mode défi, le pH visé se calcule : la scène ne le montre pas.
  const masque = mode === "defis";
  const c = calculSolute(s, e.logC);
  const info = SOLUTES_INFO[s];
  const idMotif = `sc-${s}`;
  // Deux ions majoritaires (le cation et l'anion du soluté) et l'ion minoritaire de l'eau.
  const lignes = s === "HCl"
    ? [
        { nom: "H₃O⁺", rel: "≈ C", val: c.h3o, mino: false },
        { nom: "Cl⁻", rel: "= C", val: c.C, mino: false },
        { nom: "OH⁻", rel: "≈ Ke/C", val: c.oh, mino: true },
      ]
    : [
        { nom: "Na⁺", rel: "= C", val: c.C, mino: false },
        { nom: "OH⁻", rel: "≈ C", val: c.oh, mino: false },
        { nom: "H₃O⁺", rel: "≈ Ke/C", val: c.h3o, mino: true },
      ];
  const BX = 200, BW = 380;
  const pointsProg = POINTS_LOG.map((x) => ({ x, y: phProgramme(s, 10 ** x, 25) }));
  const ligneProg = [LOG_MIN, LOG_MAX].map((x) => ({ x, y: phProgramme(s, 10 ** x, 25) }));
  const ligneRef = graduations(LOG_MIN, LOG_MAX, 0.25).map((x) => ({ x, y: compositionReference(s, 10 ** x, 25).pH }));
  const yMin = s === "HCl" ? -1 : 6, yMax = s === "HCl" ? 8 : 15;
  const yTicks = graduations(s === "HCl" ? 0 : 6, s === "HCl" ? 8 : 14, 1);
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <svg viewBox="0 0 600 205" width="100%" role="img" style={{ height: "auto", background: "#EFF6FF", borderRadius: 12 }}>
        <title>{`Solution de ${info.texte} de concentration ${sciC(c.C)} mol·L⁻¹`}</title>
        <desc>{`Bécher de solution de ${info.nom}. C = ${sciC(c.C)} mol·L⁻¹${masque ? "" : `, pH ≈ ${fm(c.pH, 2)}`}. Concentrations ioniques : ${lignes.map((l) => `${l.nom} ${sciC(l.val)} mol·L⁻¹`).join(" ; ")}. L'ion minoritaire n'est jamais absent.`}</desc>
        <defs>
          <pattern id={`${idMotif}-hach`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#FEF3C7" /><line x1="0" y1="0" x2="0" y2="8" stroke="#B45309" strokeWidth="3" /></pattern>
        </defs>
        <Becher x={30} y={30} largeur={120} hauteur={120} niveau={0.75} etiquette={`${info.texte}(aq)`} />
        <text x={90} y={186} textAnchor="middle" fontSize={13} fontWeight={700} fill="#102A66">{`C = ${sciC(c.C)} mol·L⁻¹`}</text>
        {lignes.map((l, k) => {
          const y = 22 + k * 48;
          const w = Math.max(3, BW * posBarre(l.val));
          return (
            <g key={l.nom}>
              <text x={BX} y={y} fontSize={13} fontWeight={700} fill="#102A66">{`[${l.nom}] ${l.rel} = ${sciC(l.val)} mol·L⁻¹`}</text>
              <rect x={BX} y={y + 6} width={BW} height={16} fill="#fff" stroke="#9fb4e6" />
              <rect x={BX} y={y + 6} width={w} height={16} fill={l.mino ? `url(#${idMotif}-hach)` : "#2563EB"} stroke={l.mino ? "#B45309" : "#102A66"} />
              {l.mino && <text x={Math.min(BX + w + 6, BX + BW - 90)} y={y + 19} fontSize={11} fill="#102A66">minoritaire</text>}
            </g>
          );
        })}
        {[-14, -7, 0].map((x) => (
          <g key={x}>
            <line x1={BX + BW * ((x + 14) / 14)} y1={168} x2={BX + BW * ((x + 14) / 14)} y2={176} stroke="#102A66" strokeWidth={1.5} />
            <text x={BX + BW * ((x + 14) / 14)} y={192} fontSize={12} textAnchor={x === 0 ? "end" : x === -14 ? "start" : "middle"} fill="#102A66">{x === 0 ? "1" : sciC(10 ** x)}</text>
          </g>
        ))}
        <line x1={BX} y1={168} x2={BX + BW} y2={168} stroke="#102A66" strokeWidth={1.5} />
        <text x={BX + BW} y={203} fontSize={11} textAnchor="end" fill="#102A66">échelle logarithmique (mol·L⁻¹)</text>
      </svg>
      {masque && <p className="m-0 rounded-lg border border-[#dbe7ff] bg-white p-2 text-sm text-fh-ardoise">Défi : le pH et la courbe sont masqués, calcule la concentration puis règle-la.</p>}
      {!masque && <EchellePH pH={c.pH} neutre={7} etiquette="pH" />}
      {!masque && <Graphe
        titre={`pH de ${info.texte} en fonction de log C`}
        description={`Droite ${s === "HCl" ? "pH = −log C" : "pH = 14 + log C"} pour log C de ${LOG_MIN} à ${LOG_MAX}, courbe du bilan de référence en tirets, point sélectionné : log C = ${fm(c.logC, 2)}, pH = ${fm(c.pH, 2)}.`}
        xMin={LOG_MIN} xMax={LOG_MAX} yMin={yMin} yMax={yMax}
        xTicks={graduations(LOG_MIN, LOG_MAX, 1)} yTicks={yTicks}
        formatX={(x) => String(x).replace("-", "−")} formatY={(y) => String(y)}
        xEtiquette="log C (C en mol·L⁻¹)" yEtiquette="pH"
        bandes={[{ x1: -6, x2: -1, etiquette: "domaine du programme", couleur: "#dcfce7" }]}
        series={[
          { id: "prog", nom: s === "HCl" ? "pH ≈ −log C (programme)" : "pH ≈ 14 + log C (programme)", points: ligneProg, couleur: "#2563EB", trait: "plein", marqueur: "aucun" },
          { id: "pts", nom: "Points de 10⁻⁶ à 10⁻¹ mol·L⁻¹", points: pointsProg, couleur: "#1E3A8A", relie: false, marqueur: "carre" },
          { id: "ref", nom: "Bilan de référence (modèle idéal)", points: ligneRef, couleur: "#B45309", trait: "tirets", marqueur: "aucun" },
        ]}
        marques={[{ x: c.logC, y: c.pH, etiquette: `pH = ${fm(c.pH, 2)}` }]}
      />}
    </div>
  );
}

/** Saisie directe de C : accepte 2,5e-3 ; 0,0025 ; 2,5×10^-3 ; refuse hors de 10⁻⁷ … 1 mol·L⁻¹. */
function SaisieC({ e, set, disabled }: { e: ESolute; set: (p: Partial<ESolute>) => void; disabled: boolean }) {
  const [saisie, setSaisie] = useState<{ txt: string; pour: number } | null>(null);
  const txt = saisie && saisie.pour === e.logC ? saisie.txt : texteSaisie(10 ** e.logC);
  const lecture = lireNombre(txt, { nom: "La concentration", strictementPositif: true });
  const hors = lecture.ok && (lecture.valeur < 10 ** LOG_MIN * (1 - 1e-9) || lecture.valeur > 1 + 1e-9);
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <ChampNombre
        etiquette="Ou saisis la concentration C"
        valeur={txt}
        unite="mol·L⁻¹"
        disabled={disabled}
        onChange={(saisi) => {
          const brut = normaliserPuissance(saisi);
          const l = lireNombre(brut, { strictementPositif: true });
          if (l.ok && l.valeur >= 10 ** LOG_MIN * (1 - 1e-9) && l.valeur <= 1 + 1e-9) {
            const nl = Math.log10(l.valeur);
            setSaisie({ txt: brut, pour: nl });
            set({ logC: nl });
          } else setSaisie({ txt: brut, pour: e.logC });
        }}
      />
      {hors && <p role="alert" className="m-0 text-sm font-medium text-rose-700">Choisis une concentration entre 10⁻⁷ et 1 mol·L⁻¹ pour cette simulation.</p>}
    </div>
  );
}

/** Prédis puis compare : la valeur n'est révélée qu'après ta proposition. */
function Prediction({ s, pH }: { s: Soluté; pH: number }) {
  const [brut, setBrut] = useState("");
  const [revele, setRevele] = useState(false);
  const l = lireNombre(brut, { nom: "Ta prédiction" });
  const ecart = l.ok ? Math.abs(l.valeur - pH) : NaN;
  return (
    <section aria-label="Prédiction" className="flex min-w-0 flex-col gap-2 rounded-xl border border-[#dbe7ff] bg-white p-3">
      <h4 className="m-0 text-sm font-bold text-[#102A66]">Prédis avant de lire</h4>
      <ChampNombre etiquette={`Ton estimation du pH de la solution de ${SOLUTES_INFO[s].texte}`} valeur={brut} onChange={(b) => { setBrut(b); setRevele(false); }} invite="Ex. 2,6" onEntree={() => l.ok && setRevele(true)} />
      <div><Btn onClick={() => setRevele(true)} disabled={!l.ok}>Comparer à la valeur calculée</Btn></div>
      <p aria-live="polite" className="m-0 text-sm text-fh-ardoise">
        {revele && l.ok ? `Ta valeur : ${fm(l.valeur, 2)} ; valeur calculée : ${fm(pH, 2)} ; écart : ${fm(ecart, 2)} unité de pH${ecart <= 0.05 ? " : bien joué." : "."}` : "La valeur calculée apparaît après ta proposition."}
      </p>
    </section>
  );
}

export function ControlesSolute({ s, e, set, interactif, mode }: { s: Soluté; e: ESolute; set: (p: Partial<ESolute>) => void; interactif: boolean; mode?: ModeLabo }) {
  const masque = mode === "defis";
  const c = calculSolute(s, e.logC);
  const info = SOLUTES_INFO[s];
  const log = tn(c.logC, 2);
  const relation = s === "HCl" ? "\\mathrm{pH}\\approx-\\log C" : "\\mathrm{pH}\\approx14+\\log C";
  const calcul3 = s === "HCl"
    ? `$\\mathrm{pH}\\approx-\\log C=-(${log})=${tn(c.pH)}$`
    : `$\\mathrm{pH}\\approx14+\\log C=14+(${log})=${tn(c.pH)}$`;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <CurseurNombre
        etiquette={`Concentration C de ${info.texte} (échelle logarithmique)`}
        valeur={c.logC} onChange={(v) => set({ logC: Math.round(v * 100) / 100 })}
        min={LOG_MIN} max={LOG_MAX} pas={0.05} unite="mol·L⁻¹" format={(v) => sciC(10 ** v)} disabled={!interactif}
      />
      <SaisieC e={e} set={set} disabled={!interactif} />
      <div role="group" aria-label="Points de la courbe" className="flex min-w-0 flex-col gap-1">
        <span className="text-sm font-semibold text-[#102A66]">Sélectionner un point de la courbe</span>
        <div className="flex flex-wrap gap-2">
          {POINTS_LOG.map((x) => (
            <Btn key={x} disabled={!interactif} pressed={Math.abs(c.logC - x) < 1e-9} onClick={() => set({ logC: x })} label={`Concentration ${sciC(10 ** x)} mol par litre`}>{sciC(10 ** x)}</Btn>
          ))}
        </div>
      </div>
      {c.avertissement && !masque && (
        <p role="alert" className="m-0 rounded-lg border border-amber-300 bg-amber-50 p-2 text-sm text-amber-900"><Riche texte={`${c.avertissement} Le bilan de référence (tirets) donne $\\mathrm{pH}\\approx ${tn(c.pHref)}$.`} /></p>
      )}
      <section aria-label="Étapes du calcul" aria-live="polite" className="flex min-w-0 flex-col gap-1 rounded-xl border border-[#dbe7ff] bg-white p-3 text-sm text-fh-ardoise">
        <h4 className="m-0 text-sm font-bold text-[#102A66]">Étapes du calcul</h4>
        <p className="m-0">1. Concentration : <Riche texte={`$C=${texC(c.C)}\\ \\mathrm{mol\\cdot L^{-1}}$`} /></p>
        <p className="m-0">2. Logarithme décimal : <Riche texte={`$\\log C=${log}$`} /></p>
        {!masque && <p className="m-0">3. Relation du programme : <Riche texte={calcul3} /></p>}
      </section>
      <ResultatsTable
        titre="Résultats (25 °C)"
        lignes={[
          { grandeur: "$C$", valeur: `$${texC(c.C)}$`, unite: "mol·L⁻¹" },
          { grandeur: "$\\mathrm{p}K_e$", valeur: `$${tn(c.pKe, 0)}$` },
          { grandeur: s === "HCl" ? "$[\\mathrm{H_3O^+}]\\approx C$" : "$[\\mathrm{H_3O^+}]\\approx K_e/C$", valeur: `$${texC(c.h3o)}$`, unite: "mol·L⁻¹" },
          { grandeur: s === "HCl" ? "$[\\mathrm{OH^-}]\\approx K_e/C$" : "$[\\mathrm{OH^-}]\\approx C$", valeur: `$${texC(c.oh)}$`, unite: "mol·L⁻¹" },
          ...(masque ? [] : [
            { grandeur: `$${relation}$`, valeur: `$${tn(c.pH)}$` },
            { grandeur: "pH du bilan de référence", valeur: `$${tn(c.pHref)}$` },
            { grandeur: "Nature (pH comparé à 7)", valeur: c.pH < 7 - 1e-9 ? "acide" : c.pH > 7 + 1e-9 ? "basique" : "neutre" },
          ]),
        ]}
      />
      {mode !== "defis" && mode !== "guidee" && <Prediction key={c.logC} s={s} pH={c.pH} />}
      <p className="m-0 text-sm text-fh-ardoise">
        <Riche texte={s === "HCl"
          ? "Domaine du programme : $10^{-6}\\leqslant C\\leqslant10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$ à $25\\ ^\\circ\\mathrm{C}$. Cette relation est un modèle idéal : $\\mathrm{HCl}$ réagit totalement avec l'eau dans ce domaine (admis)."
          : "Domaine du programme : $10^{-6}\\leqslant C\\leqslant10^{-1}\\ \\mathrm{mol\\cdot L^{-1}}$ à $25\\ ^\\circ\\mathrm{C}$, où $\\mathrm{p}K_e=14$. À une autre température, $\\mathrm{p}K_e$ change et le $14$ aussi."} />
      </p>
    </div>
  );
}
