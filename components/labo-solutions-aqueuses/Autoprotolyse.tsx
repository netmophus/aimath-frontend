"use client";

import { useState } from "react";
import { IconArrowRight, IconArrowLeft, IconPlayerPause, IconPlayerPlay, IconRefresh } from "@tabler/icons-react";

import { CONCENTRATION_EAU, Ke, ionsPourMilliard, pH, rapportIonsSurEau, concentrationEauPure, texNombre } from "@/lib/solutionsAqueuses";
import { Eau, douceur } from "@/components/labo-chimie-eau/Particules";
import { Bouton, CadreExperience, CC, Defi, Equation, NoteEchelle, Tex, Valeur, clamp, useCycle, useHorloge } from "./ui";

const PERIODE = 8;
/** Avancement u ∈ [0,1] du transfert de proton au cours d'un cycle : 2 H₂O → H₃O⁺ + OH⁻ → 2 H₂O. */
export function avancementCycle(t: number): number {
  if (t < 1) return 0;
  if (t < 2.5) return douceur((t - 1) / 1.5);
  if (t < 4.5) return 1;
  if (t < 6) return 1 - douceur((t - 4.5) / 1.5);
  return 0;
}

const AMBIANTES: Array<[number, number, number]> = [
  [40, 40, 20], [110, 30, 160], [260, 34, 80], [340, 48, 250], [30, 110, 300], [330, 118, 40], [44, 190, 120], [120, 214, 200], [270, 210, 330], [350, 200, 90], [70, 150, 10], [300, 160, 210],
];

function PaireEau({ u, t }: { u: number; t: number }) {
  const D = { x: 190, y: 98 };
  const A = { x: 190, y: 150 };
  const depart = { x: D.x, y: D.y + 12.5 };
  const arrivee = { x: A.x, y: A.y - 12 };
  const H = { x: depart.x + (arrivee.x - depart.x) * u, y: depart.y + (arrivee.y - depart.y) * u };
  const hD = { x: D.x + 12.5 * Math.cos((194.5 * Math.PI) / 180), y: D.y + 12.5 * Math.sin((194.5 * Math.PI) / 180) };
  const hs = [30, 150].map((a) => ({ x: A.x + 12 * Math.cos((a * Math.PI) / 180), y: A.y + 12 * Math.sin((a * Math.PI) / 180) }));
  const ions = clamp((u - 0.5) * 2, 0, 1);
  const enVol = u > 0.03 && u < 0.97;
  return (
    <g aria-hidden="true">
      <rect x={D.x - 52} y={D.y - 34} width={104} height={(A.y - D.y) + 70} rx={14} fill="none" stroke="#2563EB" strokeDasharray="5 4" opacity={0.5} />
      {u < 0.05 && <line x1={H.x} y1={H.y} x2={arrivee.x} y2={arrivee.y} stroke="#38BDF8" strokeWidth={1.8} strokeDasharray="3 3" opacity={0.6 + 0.4 * Math.sin(t * 4) ** 2} />}
      <line x1={D.x} y1={D.y} x2={hD.x} y2={hD.y} stroke="#94A3B8" strokeWidth={2.2} />
      <circle cx={hD.x} cy={hD.y} r={4.6} fill={CC.hydrogene} stroke={CC.hydrogeneBord} strokeWidth={1.2} />
      {u < 0.5 && <line x1={D.x} y1={D.y} x2={H.x} y2={H.y} stroke="#94A3B8" strokeWidth={2.2} opacity={1 - 2 * u} />}
      <circle cx={D.x} cy={D.y} r={8.2} fill={CC.oxygene} stroke="#7F1D1D" strokeWidth={1} />
      {hs.map((h, k) => (
        <g key={k}>
          <line x1={A.x} y1={A.y} x2={h.x} y2={h.y} stroke="#94A3B8" strokeWidth={2.2} />
          <circle cx={h.x} cy={h.y} r={4.6} fill={CC.hydrogene} stroke={CC.hydrogeneBord} strokeWidth={1.2} />
        </g>
      ))}
      {u >= 0.5 && <line x1={A.x} y1={A.y} x2={H.x} y2={H.y} stroke="#94A3B8" strokeWidth={2.2} opacity={ions} />}
      <circle cx={A.x} cy={A.y} r={8.2} fill={CC.oxygene} stroke="#7F1D1D" strokeWidth={1} />
      <circle cx={H.x} cy={H.y} r={4.8} fill={CC.hydrogene} stroke={enVol ? CC.plus : CC.hydrogeneBord} strokeWidth={enVol ? 2 : 1.2} />
      <g opacity={ions} fontSize={11} fontWeight={800}>
        <circle cx={D.x - 14} cy={D.y - 12} r={6.5} fill="#fff" stroke={CC.moins} strokeWidth={1.4} />
        <text x={D.x - 14} y={D.y - 8} textAnchor="middle" fill={CC.moins}>−</text>
        <text x={D.x - 26} y={D.y + 4} textAnchor="end" fill={CC.moins}>OH⁻</text>
        <circle cx={A.x + 14} cy={A.y + 14} r={6.5} fill="#fff" stroke={CC.plus} strokeWidth={1.4} />
        <text x={A.x + 14} y={A.y + 18} textAnchor="middle" fill={CC.plus}>+</text>
        <text x={A.x + 26} y={A.y + 30} fill={CC.plus}>H₃O⁺</text>
      </g>
      {u < 0.05 && <text x={D.x + 26} y={D.y + 4} fontSize={10} fontWeight={700} fill="#475569">2 H₂O</text>}
    </g>
  );
}

function Vitesse({ etiquette, niveau, actif }: { etiquette: string; niveau: number; actif: boolean }) {
  return (
    <div className="flex min-w-0 items-center gap-2 text-xs text-[#102A66]">
      <span className="w-28 shrink-0 font-semibold">{etiquette}</span>
      <span className="h-3 min-w-0 flex-1 overflow-hidden rounded bg-slate-200"><span className={`block h-full ${actif ? "bg-[#2563EB]" : "bg-sky-300"}`} style={{ width: `${niveau * 100}%` }} /></span>
    </div>
  );
}

export default function Autoprotolyse() {
  const h = useHorloge(2);
  const [auto, setAuto] = useState(false);
  const [source, setSource] = useState<"cycle" | "manuel">("cycle");
  const [sens, setSens] = useState<"direct" | "inverse">("direct");
  const cyc = useCycle(PERIODE, auto);
  const u = source === "cycle" ? avancementCycle(cyc.t) : sens === "direct" ? douceur(h.t / 2) : 1 - douceur(h.t / 2);
  const equilibre = source === "cycle";
  const c = concentrationEauPure(25);

  const lancer = (s: "direct" | "inverse") => {
    setAuto(false);
    setSource("manuel");
    setSens(s);
    h.recommencer();
  };
  const reinit = () => { setAuto(false); setSource("cycle"); cyc.remettre(); h.arreter(); };
  const pause = () => { setAuto(false); h.pause(); };
  const enMarche = auto || h.enLecture;

  return (
    <CadreExperience
      titre="Expérience 5 — Autoprotolyse de l'eau"
      objectif="comprendre pourquoi l'eau pure contient naturellement des ions hydronium et hydroxyde, et le caractère dynamique de l'équilibre chimique."
      alerte={
        <NoteEchelle>
          <strong>Agrandissement pédagogique :</strong> dans la réalité, il n&apos;y a qu&apos;environ {Math.round(ionsPourMilliard(25))} ions H₃O⁺ (et autant d&apos;ions OH⁻) pour un milliard de molécules d&apos;eau. La proportion visible ici ne correspond pas à la proportion réelle.
        </NoteEchelle>
      }
      scene={
        <>
          <svg viewBox="0 0 400 250" role="img" aria-label="Deux molécules d'eau mises en évidence échangent un proton pour former un ion hydronium et un ion hydroxyde, puis la transformation inverse" className="h-auto w-full max-w-xl self-center rounded-xl bg-white">
            <rect width={400} height={250} fill="#F0F9FF" rx={12} />
            {AMBIANTES.map(([x, y, r], i) => <Eau key={i} x={x} y={y} rot={r + Math.sin(cyc.t * 1.5 + i) * 6} s={0.9} o={0.55} />)}
            <PaireEau u={u} t={cyc.t} />
          </svg>
          <p aria-live="polite" className="rounded-lg bg-sky-50 px-3 py-2 text-sm font-medium text-[#102A66]">
            {u < 0.05 ? "État initial : deux molécules d'eau voisines." : u > 0.95 ? "Un proton a été transféré : un ion H₃O⁺ et un ion OH⁻ sont formés." : u >= 0.5 ? "Le proton se fixe sur l'oxygène de la seconde molécule." : "Le proton quitte la première molécule d'eau."}
          </p>
          <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-fh-sable bg-white p-2" aria-label="Indicateurs qualitatifs de vitesse">
            <Vitesse etiquette="Vitesse directe" niveau={equilibre ? 0.5 : sens === "direct" ? 0.85 : 0.15} actif={!equilibre && sens === "direct"} />
            <Vitesse etiquette="Vitesse inverse" niveau={equilibre ? 0.5 : sens === "inverse" ? 0.85 : 0.15} actif={!equilibre && sens === "inverse"} />
            <p className="text-xs text-fh-ardoise/80">{equilibre ? "À l'équilibre, les deux vitesses sont égales (indicateur qualitatif : aucune constante cinétique n'est modélisée)." : "Un seul sens est isolé ici pour l'illustration ; ce n'est pas l'état d'équilibre."}</p>
          </div>
          <Equation expr="\boxed{2\mathrm{H_2O}\rightleftharpoons\mathrm{H_3O^+}+\mathrm{OH^-}}" titre="Équation de l'autoprotolyse" />
        </>
      }
      commandes={
        <div role="group" aria-label="Commandes de l'animation" className="flex flex-wrap gap-2">
          <Bouton onClick={() => lancer("direct")}><IconArrowRight size={18} aria-hidden="true" />Réaction directe</Bouton>
          <Bouton onClick={() => lancer("inverse")}><IconArrowLeft size={18} aria-hidden="true" />Réaction inverse</Bouton>
          <Bouton variante="plein" onClick={() => { h.arreter(); setSource("cycle"); setAuto(true); }}><IconPlayerPlay size={18} aria-hidden="true" />Animation automatique</Bouton>
          <Bouton onClick={pause} disabled={!enMarche}><IconPlayerPause size={18} aria-hidden="true" />Pause</Bouton>
          <Bouton onClick={reinit}><IconRefresh size={18} aria-hidden="true" />Réinitialiser</Bouton>
        </div>
      }
      parametres={
        <p className="text-sm text-fh-ardoise/80">Température fixée à <strong>25 °C</strong>. Choisis le sens de la transformation ou lance l&apos;animation automatique (équilibre dynamique).</p>
      }
      resultats={
        <>
          <Valeur etiquette={<Tex expr="K_e" />}><Tex expr={`${texNombre(Ke(25), 1)}`} /></Valeur>
          <Valeur etiquette="Concentrations"><Tex expr="[\mathrm{H_3O^+}]=[\mathrm{OH^-}]=10^{-7}\,\mathrm{mol\,L^{-1}}" /></Valeur>
          <Valeur etiquette="pH de l'eau pure">{pH(c).toFixed(0)}</Valeur>
          <Valeur etiquette={<Tex expr="[\mathrm{H_2O}]" />}><Tex expr={`\\simeq ${String(CONCENTRATION_EAU).replace(".", "{,}")}\\,\\mathrm{mol\\,L^{-1}}`} /></Valeur>
          <Valeur etiquette="Rapport ions / molécules d'eau"><Tex expr={`\\dfrac{[\\mathrm{H_3O^+}]}{[\\mathrm{H_2O}]}\\simeq${texNombre(rapportIonsSurEau(25), 2)}`} /></Valeur>
          <p className="text-xs text-fh-ardoise/80">Soit environ 2 ions H₃O⁺ et 2 ions OH⁻ pour un milliard de molécules d&apos;eau.</p>
          <table className="w-full border-collapse text-left text-xs text-[#102A66]">
            <caption className="pb-1 text-left font-semibold text-fh-ardoise/70">Conservation</caption>
            <thead><tr><th className="border-b p-1">Grandeur</th><th className="border-b p-1">Avant</th><th className="border-b p-1">Après</th></tr></thead>
            <tbody>
              <tr><td className="border-b p-1">Atomes H</td><td className="border-b p-1">4</td><td className="border-b p-1">4</td></tr>
              <tr><td className="border-b p-1">Atomes O</td><td className="border-b p-1">2</td><td className="border-b p-1">2</td></tr>
              <tr><td className="p-1">Charge totale</td><td className="p-1">0</td><td className="p-1">0</td></tr>
            </tbody>
          </table>
        </>
      }
      observation={<p className="text-sm">Même sans soluté, quelques molécules d&apos;eau se transforment sans cesse en ions, et les ions redonnent des molécules. À l&apos;équilibre, les concentrations macroscopiques restent constantes malgré ces transformations microscopiques.</p>}
      explication={<p className="text-sm">L&apos;autoprotolyse est une réaction réversible limitée : à 25 °C, <Tex expr="K_e=[\mathrm{H_3O^+}][\mathrm{OH^-}]=10^{-14}" />. Dans l&apos;eau pure, les deux ions sont formés en quantités égales, donc leurs concentrations sont égales.</p>}
      defis={
        <Defi
          enonce={<p>Pourquoi l&apos;eau pure est-elle très faiblement conductrice alors qu&apos;elle ne contient aucun soluté ajouté ?</p>}
          corrige={<p>L&apos;autoprotolyse produit naturellement une très faible quantité d&apos;ions hydronium et hydroxyde mobiles. Ces ions permettent une très faible conduction électrique.</p>}
        />
      }
    />
  );
}
