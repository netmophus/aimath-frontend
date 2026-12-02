"use client";

import { useState } from "react";
import { IconPlayerSkipBack, IconPlayerSkipForward } from "@tabler/icons-react";

import { HCL_EAU } from "@/lib/solutionsAqueuses";
import { Eau, douceur, melange } from "@/components/labo-chimie-eau/Particules";
import { Bouton, CadreExperience, CC, Defi, Interrupteur, Lecteur, NoteEchelle, Tex, clamp, rotationEau, useHorloge } from "./ui";

const DUREE = 10;
const ETAPES = [
  "Étape 1 — Les deux molécules initiales : HCl et H₂O.",
  "Étape 2 — Rapprochement dans une configuration favorable au transfert de proton.",
  "Étape 3 — Le proton passe directement de HCl à l'oxygène de la molécule d'eau.",
  "Étape 4 — Produits : l'ion hydronium H₃O⁺ et l'ion chlorure Cl⁻.",
  "Étape 5 — Hydratation des deux ions par les molécules d'eau voisines.",
];
const rad = (d: number) => (d * Math.PI) / 180;

function Atome({ x, y, r, fill, lettre, sombre = false, o = 1 }: { x: number; y: number; r: number; fill: string; lettre: string; sombre?: boolean; o?: number }) {
  return (
    <g opacity={o} aria-hidden="true">
      <circle cx={x} cy={y} r={r} fill={fill} stroke={sombre ? "#7F1D1D" : "#94A3B8"} strokeWidth={1.2} />
      <text x={x} y={y + r * 0.38} textAnchor="middle" fontSize={r * 1.05} fontWeight={800} fill={sombre ? "#fff" : "#1E293B"}>{lettre}</text>
    </g>
  );
}

function SceneIonisation({ t, delta, fleches }: { t: number; delta: boolean; fleches: boolean }) {
  const y0 = 120;
  const xCl = 100;
  const approche = douceur(clamp((t - 2) / 2, 0, 1));
  const ecart = douceur(clamp((t - 6) / 2, 0, 1));
  const d = melange(melange(170, 92, approche), 128, ecart);
  const xO = xCl + d;
  const u = douceur(clamp((t - 4) / 2, 0, 1));
  const xH = melange(xCl + 21, xO - 14, u);
  const angleH = melange(52, 60, u);
  const hEau = [angleH, -angleH].map((a) => ({ x: xO + 12.5 * Math.cos(rad(a)), y: y0 + 12.5 * Math.sin(rad(a)) }));
  const ions = clamp((t - 6) / 1, 0, 1);
  const hydrate = clamp((t - 8) / 1.5, 0, 1);
  const fl = fleches && t >= 3.5 && t < 6.5;
  return (
    <svg viewBox="0 40 400 175" role="img" aria-label="Transfert d'un proton d'une molécule de chlorure d'hydrogène vers une molécule d'eau" className="h-auto w-full max-w-xl self-center rounded-xl bg-white">
      <defs>
        <marker id="fl-elec" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={7} markerHeight={7} orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#B45309" /></marker>
      </defs>
      {/* eaux d'hydratation */}
      {hydrate > 0 &&
        [[-34, -34], [-38, 32], [-4, -48]].map(([dx, dy], k) => {
          const x = xCl + dx + Math.sin(t * 2 + k) * 1.5;
          const y = y0 + dy + 8;
          return <Eau key={`c${k}`} x={x} y={y} rot={rotationEau((Math.atan2(y0 - y, xCl - x) * 180) / Math.PI)} s={0.85} o={hydrate * 0.95} />;
        })}
      {hydrate > 0 &&
        [[44, -32], [46, 36], [8, 46]].map(([dx, dy], k) => {
          const x = xO + dx + Math.sin(t * 2 + k) * 1.5;
          const y = y0 + dy;
          return <Eau key={`h${k}`} x={x} y={y} rot={rotationEau((Math.atan2(y - y0, x - xO) * 180) / Math.PI)} s={0.85} o={hydrate * 0.95} />;
        })}
      {/* liaison Cl–H et O–H */}
      <line x1={xCl} y1={y0} x2={xH} y2={y0} stroke="#94A3B8" strokeWidth={2.6} opacity={u < 0.5 ? 1 - 2 * u : 0} />
      <line x1={xO} y1={y0} x2={xH} y2={y0} stroke="#94A3B8" strokeWidth={2.6} opacity={u > 0.5 ? 2 * u - 1 : 0} />
      {hEau.map((h, i) => (
        <g key={i}>
          <line x1={xO} y1={y0} x2={h.x} y2={h.y} stroke="#94A3B8" strokeWidth={2.4} />
          <Atome x={h.x} y={h.y} r={5.4} fill={CC.hydrogene} lettre="H" />
        </g>
      ))}
      <Atome x={xCl} y={y0} r={15} fill={CC.chlorure} lettre="Cl" sombre />
      <Atome x={xO} y={y0} r={9.5} fill={CC.oxygene} lettre="O" sombre />
      <circle cx={xH} cy={y0} r={5.8} fill={CC.hydrogene} stroke={u > 0.03 && u < 0.97 ? CC.plus : CC.hydrogeneBord} strokeWidth={u > 0.03 && u < 0.97 ? 2.2 : 1.2} aria-hidden="true" />
      <text x={xH} y={y0 + 3.5} textAnchor="middle" fontSize={7.5} fontWeight={800} fill="#1E293B" aria-hidden="true">H</text>
      {delta && t < 6 && (
        <g fontSize={10} fontWeight={800} aria-hidden="true">
          <text x={xCl - 4} y={y0 - 20} textAnchor="middle" fill="#15803D">δ−</text>
          <text x={xCl + 21} y={y0 - 12} textAnchor="middle" fill="#B91C1C">δ+</text>
          <text x={xO} y={y0 - 16} textAnchor="middle" fill="#15803D">δ−</text>
          {hEau.map((h, i) => <text key={i} x={h.x + 6} y={h.y + (i ? 14 : -8)} textAnchor="middle" fill="#B91C1C">δ+</text>)}
        </g>
      )}
      {fl && (
        <g fill="none" stroke="#B45309" strokeWidth={2} aria-hidden="true">
          <path d={`M${xO - 4} ${y0 - 11} Q${(xO + xH) / 2} ${y0 - 54} ${xH + 3} ${y0 - 9}`} markerEnd="url(#fl-elec)" />
          <path d={`M${(xCl + xH) / 2} ${y0 + 6} Q${(xCl + xH) / 2 - 4} ${y0 + 46} ${xCl + 3} ${y0 + 20}`} markerEnd="url(#fl-elec)" />
          <text x={(xO + xH) / 2 - 4} y={y0 - 60} fontSize={9} fontWeight={700} fill="#B45309" stroke="none" textAnchor="middle">doublet non liant de O</text>
          <text x={xCl + 10} y={y0 + 62} fontSize={9} fontWeight={700} fill="#B45309" stroke="none" textAnchor="middle">les électrons de H–Cl restent sur Cl</text>
        </g>
      )}
      {ions > 0 && (
        <g aria-hidden="true" opacity={ions}>
          <circle cx={xCl - 21} cy={y0 - 21} r={7} fill="#fff" stroke={CC.moins} strokeWidth={1.6} />
          <text x={xCl - 21} y={y0 - 17} textAnchor="middle" fontSize={11} fontWeight={800} fill={CC.moins}>−</text>
          <text x={xCl} y={y0 + 34} textAnchor="middle" fontSize={11} fontWeight={800} fill={CC.encre}>Cl⁻</text>
          <circle cx={xO + 22} cy={y0 - 22} r={7} fill="#fff" stroke={CC.plus} strokeWidth={1.6} />
          <text x={xO + 22} y={y0 - 18} textAnchor="middle" fontSize={11} fontWeight={800} fill={CC.plus}>+</text>
          <text x={xO + 4} y={y0 + 30} textAnchor="middle" fontSize={11} fontWeight={800} fill={CC.encre}>H₃O⁺</text>
        </g>
      )}
      {ions === 0 && (
        <g fontSize={11} fontWeight={800} fill={CC.encre} aria-hidden="true">
          <text x={xCl + 4} y={y0 + 34} textAnchor="middle">HCl</text>
          <text x={xO + 4} y={y0 + 30} textAnchor="middle">H₂O</text>
        </g>
      )}
    </svg>
  );
}

function Comparaison() {
  const carte = (titre: string, avant: string, apres: string, ton: string) => (
    <div className={`flex min-w-0 flex-col gap-1 rounded-lg border p-3 text-sm text-[#102A66] ${ton}`}>
      <p className="font-bold">{titre}</p>
      <p><strong>Avant :</strong> {avant}</p>
      <p><strong>Après :</strong> {apres}</p>
    </div>
  );
  return (
    <div className="grid min-w-0 grid-cols-1 gap-2 min-[560px]:grid-cols-2" aria-label="Comparaison NaCl et HCl">
      {carte("NaCl (composé ionique)", "des ions Na⁺ et Cl⁻ sont déjà présents dans le cristal.", "l'eau sépare ces ions et les hydrate : pas de nouvelle espèce formée.", "border-violet-200 bg-violet-50")}
      {carte("HCl (composé moléculaire)", "des molécules neutres HCl.", "les ions H₃O⁺ et Cl⁻ sont formés par réaction avec l'eau (transfert de proton).", "border-emerald-200 bg-emerald-50")}
    </div>
  );
}

export default function Ionisation() {
  const h = useHorloge(DUREE);
  const [delta, setDelta] = useState(false);
  const [fleches, setFleches] = useState(false);
  const [comparer, setComparer] = useState(false);
  const etape = clamp(Math.floor(h.t / 2), 0, 4);
  const aller = (e: number) => { h.pause(); h.setT(clamp(e, 0, 4) * 2 + (e >= 4 ? 0.5 : 0.05)); };
  const apres = h.t >= 6;
  return (
    <CadreExperience
      titre="Expérience 3 — Ionisation d'un composé moléculaire"
      objectif="comprendre la différence entre la dissociation d'un composé ionique et l'ionisation d'une molécule, et observer le transfert d'un proton de HCl vers une molécule d'eau."
      alerte={<NoteEchelle>Représentation schématique en deux dimensions : géométrie, distances et durées ne sont pas à l&apos;échelle réelle. Aucun proton libre isolé n&apos;existe durablement : il passe directement de HCl à l&apos;eau.</NoteEchelle>}
      scene={
        <>
          <SceneIonisation t={h.t} delta={delta} fleches={fleches} />
          <p aria-live="polite" className="rounded-lg bg-sky-50 px-3 py-2 text-sm font-medium text-[#102A66]">{ETAPES[etape]}</p>
          {comparer && <Comparaison />}
          <Tex bloc expr="\boxed{\mathrm{HCl}+\mathrm{H_2O}\longrightarrow\mathrm{H_3O^+}+\mathrm{Cl^-}}" />
          <p className="text-xs text-fh-ardoise/70">Dans les conditions considérées, la réaction est supposée totale.</p>
        </>
      }
      commandes={
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            <Bouton onClick={() => aller(etape - 1)} disabled={etape === 0}><IconPlayerSkipBack size={18} aria-hidden="true" />Étape précédente</Bouton>
            <Bouton onClick={() => aller(etape + 1)} disabled={etape === 4}><IconPlayerSkipForward size={18} aria-hidden="true" />Étape suivante</Bouton>
          </div>
          <Lecteur h={h} duree={DUREE} onReinitialiser={() => { h.arreter(); setDelta(false); setFleches(false); setComparer(false); }} />
        </div>
      }
      parametres={
        <>
          <Interrupteur etiquette="Afficher les charges partielles" coche={delta} onChange={setDelta} />
          <Interrupteur etiquette="Afficher les flèches de doublets" coche={fleches} onChange={setFleches} />
          <Interrupteur etiquette="Comparer NaCl et HCl" coche={comparer} onChange={setComparer} />
        </>
      }
      resultats={
        <>
          <table className="w-full min-w-0 border-collapse text-left text-xs text-[#102A66]">
            <caption className="pb-1 text-left text-xs font-semibold text-fh-ardoise/70">Conservation (espèces présentes : {apres ? "H₃O⁺ + Cl⁻" : "HCl + H₂O"})</caption>
            <thead><tr><th className="border-b p-1">Grandeur</th><th className="border-b p-1">Avant</th><th className="border-b p-1">Après</th></tr></thead>
            <tbody>
              {(["H", "O", "Cl"] as const).map((a) => (
                <tr key={a}><td className="border-b p-1">Atomes {a}</td><td className="border-b p-1">{HCL_EAU.avant.atomes[a]}</td><td className="border-b p-1">{HCL_EAU.apres.atomes[a]}</td></tr>
              ))}
              <tr><td className="p-1">Charge totale</td><td className="p-1">{HCL_EAU.avant.charge}</td><td className="p-1">{HCL_EAU.apres.charge}</td></tr>
            </tbody>
          </table>
          <p className="text-sm">Atomes et charge sont conservés : le bilan est {apres ? "vérifié sur les produits" : "établi sur les réactifs"}.</p>
        </>
      }
      observation={<p className="text-sm">Dans le cas du chlorure d&apos;hydrogène, l&apos;eau <strong>participe à une transformation chimique</strong>. Il ne s&apos;agit pas simplement de séparer des ions déjà présents dans un cristal.</p>}
      explication={<p className="text-sm">La liaison H–Cl est polarisée (<Tex expr="\delta^+" /> sur H, <Tex expr="\delta^-" /> sur Cl). L&apos;oxygène de l&apos;eau, riche en électrons, forme une nouvelle liaison avec l&apos;hydrogène, tandis que les électrons de la liaison H–Cl restent associés au chlore.</p>}
      defis={
        <Defi
          enonce={<><p>Compléter :</p><Tex bloc expr="\mathrm{HCl}+\mathrm{H_2O}\longrightarrow\;?\;+\;?" /></>}
          corrige={<Tex bloc expr="\mathrm{H_3O^+}+\mathrm{Cl^-}" />}
        />
      }
    />
  );
}
