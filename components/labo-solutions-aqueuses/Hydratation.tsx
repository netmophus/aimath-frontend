"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { IconArrowBackUp, IconArrowForwardUp, IconRefresh, IconCompass, IconCheck } from "@tabler/icons-react";

import { ANGLE_HOH, IONS_DEF, ecartOrientation, geometrieEau, orientationCorrecte, orientationIdeale, orientationPreferentielle, type CleIon } from "@/lib/solutionsAqueuses";
import { Eau } from "@/components/labo-chimie-eau/Particules";
import { Alerte, Bouton, CadreExperience, Choix, Defi, Interrupteur, NoteEchelle, Tex, rotationEau, useCycle } from "./ui";
import { Ion } from "./Dissolution";

const IONS_CHOIX = ["Na", "K", "Ca", "Cl", "SO4"] as const;
const ANGLES = [45, 135, 225, 315];
const RAYON = 74;
const LONG = 12.5;
const norm = (a: number) => ((Math.round(a) % 360) + 360) % 360;
const initiales = (ion: CleIon, n: number) => ANGLES.slice(0, n).map((phi) => norm(phi + 90));

interface Verdict {
  ok: boolean;
  texte: string;
}
function verdictMolecule(ion: CleIon, phi: number, theta: number): Verdict {
  const ok = orientationCorrecte(ion, phi, theta);
  const cation = orientationPreferentielle(ion) === "oxygene";
  if (ok) return { ok, texte: cation ? "L'oxygène (δ−) est dirigé vers l'ion positif : c'est l'orientation préférentielle." : "Un hydrogène (région δ+) est dirigé vers l'ion négatif : c'est l'orientation préférentielle." };
  return { ok, texte: cation ? "Non : un cation attire la région négative de l'eau. Oriente l'atome d'oxygène (δ−) vers l'ion." : "Non : un anion attire la région positive de l'eau. Oriente un atome d'hydrogène (δ+) vers l'ion." };
}

/** Une scène : un ion au centre et ses molécules d'eau, manipulables (glisser, flèches du clavier, boutons). */
function Scene({ ion, thetas, sel, onSel, onTheta, eau, delta, t, nom }: { ion: CleIon; thetas: number[]; sel: number; onSel: (k: number) => void; onTheta: (k: number, v: number) => void; eau: boolean; delta: boolean; t: number; nom: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const glisse = useRef<number | null>(null);
  const def = IONS_DEF[ion];
  const pos = (k: number) => {
    const phi = ANGLES[k] + Math.sin(t * 1.3 + k * 2) * 5;
    const r = RAYON + Math.sin(t * 2.1 + k) * 4;
    return { phi, x: 130 + r * Math.cos((phi * Math.PI) / 180), y: 120 + r * Math.sin((phi * Math.PI) / 180) };
  };
  const angleDepuisPointeur = (e: PointerEvent, k: number) => {
    const el = svg.current;
    if (!el) return null;
    const m = el.getScreenCTM();
    if (!m) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    const c = pos(k);
    return norm((Math.atan2(p.y - c.y, p.x - c.x) * 180) / Math.PI);
  };
  const touche = (e: KeyboardEvent, k: number) => {
    const pas = e.shiftKey ? 15 : 5;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") onTheta(k, norm(thetas[k] + pas));
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") onTheta(k, norm(thetas[k] - pas));
    else return;
    e.preventDefault();
  };
  return (
    <svg ref={svg} viewBox="0 0 260 240" role="group" aria-label={`Environnement d'hydratation de l'ion ${def.texte} : molécules d'eau orientables`} className="h-auto w-full max-w-[19rem] touch-none select-none self-center rounded-xl bg-white">
      <circle cx={130} cy={120} r={RAYON + 22} fill="#F0F9FF" />
      <circle cx={130} cy={120} r={RAYON + 22} fill="none" stroke="#BAE6FD" strokeDasharray="4 5" />
      <Ion ion={ion} x={130} y={120} />
      <text x={130} y={156} textAnchor="middle" fontSize={11} fontWeight={800} fill="#102A66">{def.texte}</text>
      {eau &&
        thetas.map((theta, k) => {
          const c = pos(k);
          const g = geometrieEau(theta, ANGLE_HOH, LONG);
          const choisi = k === sel;
          return (
            <g key={k}>
              <g
                transform={`translate(${c.x.toFixed(1)} ${c.y.toFixed(1)})`}
                tabIndex={0}
                role="slider"
                aria-label={`Molécule d'eau ${k + 1} autour de ${def.texte}`}
                aria-valuemin={0}
                aria-valuemax={359}
                aria-valuenow={theta}
                aria-valuetext={`orientation ${theta} degrés`}
                onFocus={() => onSel(k)}
                onKeyDown={(e) => touche(e, k)}
                onPointerDown={(e) => { onSel(k); glisse.current = k; try { (e.currentTarget as Element).setPointerCapture(e.pointerId); } catch { /* pointeur sans capture possible : le glissement reste suivi par l'élément */ } const a = angleDepuisPointeur(e, k); if (a !== null) onTheta(k, a); }}
                onPointerMove={(e) => { if (glisse.current === k) { const a = angleDepuisPointeur(e, k); if (a !== null) onTheta(k, a); } }}
                onPointerUp={() => { glisse.current = null; }}
                onPointerCancel={() => { glisse.current = null; }}
                className="cursor-grab outline-none focus-visible:[&>circle]:stroke-[#2563EB]"
              >
                <circle r={26} fill={choisi ? "#DBEAFE" : "transparent"} stroke={choisi ? "#2563EB" : "transparent"} strokeWidth={2} />
                <g transform="scale(1)"><Eau x={0} y={0} rot={rotationEau(theta + 180)} /></g>
                {/* Marque de la direction O (flèche discrète) */}
                <line x1={0} y1={0} x2={Math.cos((theta * Math.PI) / 180) * 21} y2={Math.sin((theta * Math.PI) / 180) * 21} stroke="#DC2626" strokeWidth={1.2} strokeDasharray="2 2" />
                {delta && (
                  <g fontSize={9} fontWeight={800} aria-hidden="true">
                    <text x={g.O.x + Math.cos((theta * Math.PI) / 180) * 17} y={g.O.y + Math.sin((theta * Math.PI) / 180) * 17 + 3} textAnchor="middle" fill="#B91C1C">δ−</text>
                    {[g.H1, g.H2].map((hh, i) => (
                      <text key={i} x={hh.x * 1.8} y={hh.y * 1.8 + 3} textAnchor="middle" fill="#475569">δ+</text>
                    ))}
                  </g>
                )}
              </g>
            </g>
          );
        })}
      {!eau && <text x={130} y={215} textAnchor="middle" fontSize={11} fill="#475569">Molécules d&apos;eau masquées</text>}
      <text x={6} y={14} fontSize={10} fontWeight={700} fill="#475569">{nom}</text>
    </svg>
  );
}

export default function Hydratation() {
  const [ion, setIon] = useState<CleIon>("Na");
  const [thetas, setThetas] = useState<number[]>(() => initiales("Na", 4));
  const [sel, setSel] = useState(0);
  const [eau, setEau] = useState(true);
  const [delta, setDelta] = useState(false);
  const [anime, setAnime] = useState(false);
  const [verdicts, setVerdicts] = useState<Verdict[] | null>(null);
  const [defiMode, setDefiMode] = useState(false);
  const [dNa, setDNa] = useState([norm(ANGLES[0] + 90)]);
  const [dCl, setDCl] = useState([norm(ANGLES[0] + 90)]);
  const [dSel, setDSel] = useState({ na: 0, cl: 0 });
  const [dVerdict, setDVerdict] = useState<Verdict[] | null>(null);
  const cyc = useCycle(60, anime);

  const choisirIon = (i: CleIon) => { setIon(i); setThetas(initiales(i, 4)); setSel(0); setVerdicts(null); };
  const changer = (k: number, v: number) => { setThetas((a) => a.map((x, i) => (i === k ? v : x))); setVerdicts(null); };
  const pivoter = (d: number) => changer(sel, norm(thetas[sel] + d));
  const valider = () => setVerdicts(thetas.map((th, k) => verdictMolecule(ion, ANGLES[k], th)));
  const reinit = () => { choisirIon("Na"); setEau(true); setDelta(false); setAnime(false); setDefiMode(false); setDNa([norm(ANGLES[0] + 90)]); setDCl([norm(ANGLES[0] + 90)]); setDVerdict(null); };
  const ideales = () => { setThetas(ANGLES.map((phi) => orientationIdeale(ion, phi))); setVerdicts(null); };
  const nOk = verdicts?.filter((v) => v.ok).length ?? 0;

  const scene = defiMode ? (
    <div className="grid min-w-0 grid-cols-1 gap-2 min-[560px]:grid-cols-2">
      <Scene ion="Na" nom="Autour de Na⁺" thetas={dNa} sel={dSel.na} onSel={(k) => setDSel((s) => ({ ...s, na: k }))} onTheta={(_, v) => { setDNa([v]); setDVerdict(null); }} eau delta={delta} t={cyc.t} />
      <Scene ion="Cl" nom="Autour de Cl⁻" thetas={dCl} sel={dSel.cl} onSel={(k) => setDSel((s) => ({ ...s, cl: k }))} onTheta={(_, v) => { setDCl([v]); setDVerdict(null); }} eau delta={delta} t={cyc.t} />
    </div>
  ) : (
    <Scene ion={ion} nom={`Ion ${IONS_DEF[ion].texte}`} thetas={thetas} sel={sel} onSel={setSel} onTheta={changer} eau={eau} delta={delta} t={cyc.t} />
  );

  return (
    <CadreExperience
      titre="Expérience 2 — Hydratation des ions"
      objectif="comprendre pourquoi les molécules d'eau s'orientent différemment autour d'un cation et d'un anion."
      alerte={
        <>
          <NoteEchelle>Modèle simplifié : la validation porte sur une orientation <strong>préférentielle</strong> (tolérance de 45°), pas sur une configuration microscopique unique. Les molécules d&apos;eau ne sont pas fixées à l&apos;ion : l&apos;environnement est dynamique.</NoteEchelle>
          {ion === "SO4" && !defiMode && <Alerte ton="info">Pour l&apos;ion sulfate, polyatomique, il s&apos;agit d&apos;un modèle simplifié de son environnement.</Alerte>}
        </>
      }
      scene={
        <>
          {scene}
          <p className="text-xs text-fh-ardoise/80">
            Glisse une molécule pour la faire pivoter autour d&apos;elle-même, ou utilise les flèches du clavier (Maj : pas de 15°) / les boutons de rotation. Le trait pointillé rouge indique la direction de l&apos;atome d&apos;oxygène. Angle H–O–H : {ANGLE_HOH}°.
          </p>
          {verdicts && !defiMode && (
            <div role="status" className="flex min-w-0 flex-col gap-1 rounded-lg border border-sky-200 bg-white p-2 text-sm text-[#102A66]">
              <p className="font-bold">{nOk} molécule{nOk > 1 ? "s" : ""} sur {verdicts.length} orientée{nOk > 1 ? "s" : ""} de façon préférentielle.</p>
              <p>{verdicts[sel]?.texte}</p>
            </div>
          )}
          {dVerdict && defiMode && (
            <div role="status" className="flex min-w-0 flex-col gap-1 rounded-lg border border-sky-200 bg-white p-2 text-sm text-[#102A66]">
              <p><strong>Na⁺ :</strong> {dVerdict[0].texte}</p>
              <p><strong>Cl⁻ :</strong> {dVerdict[1].texte}</p>
            </div>
          )}
        </>
      }
      commandes={
        <div role="group" aria-label="Commandes de rotation" className="flex flex-wrap items-center gap-2">
          {!defiMode && (
            <>
              <Bouton onClick={() => pivoter(-15)}><IconArrowBackUp size={18} aria-hidden="true" />Tourner −15°</Bouton>
              <Bouton onClick={() => pivoter(15)}><IconArrowForwardUp size={18} aria-hidden="true" />Tourner +15°</Bouton>
              <Bouton onClick={ideales}><IconCompass size={18} aria-hidden="true" />Orienter les molécules</Bouton>
            </>
          )}
          <Bouton variante="plein" onClick={() => (defiMode ? setDVerdict([verdictMolecule("Na", ANGLES[0], dNa[0]), verdictMolecule("Cl", ANGLES[0], dCl[0])]) : valider())}><IconCheck size={18} aria-hidden="true" />Valider l&apos;orientation</Bouton>
          <Bouton onClick={reinit}><IconRefresh size={18} aria-hidden="true" />Réinitialiser</Bouton>
        </div>
      }
      parametres={
        <>
          {!defiMode && <Choix etiquette="Ion" valeurs={IONS_CHOIX} valeur={ion} onChange={choisirIon} rendu={(i) => IONS_DEF[i].texte} />}
          {!defiMode && <p className="text-xs text-fh-ardoise/80">Molécule sélectionnée : {sel + 1} (orientation {thetas[sel]}°).</p>}
          <Interrupteur etiquette="Afficher les charges partielles" coche={delta} onChange={setDelta} />
          {!defiMode && <Interrupteur etiquette="Afficher les molécules d'eau" coche={eau} onChange={setEau} />}
          <Interrupteur etiquette="Animer l'environnement (agitation)" coche={anime} onChange={setAnime} />
          <Interrupteur etiquette="Mode défi (Na⁺ et Cl⁻)" coche={defiMode} onChange={(v) => { setDefiMode(v); setDVerdict(null); }} />
        </>
      }
      resultats={
        defiMode ? (
          <p className="text-sm">Écart à l&apos;orientation préférentielle : Na⁺ {Math.round(ecartOrientation("Na", ANGLES[0], dNa[0]))}° ; Cl⁻ {Math.round(ecartOrientation("Cl", ANGLES[0], dCl[0]))}° (correcte si ≤ 45°).</p>
        ) : (
          <>
            <p className="text-sm"><strong>Orientation préférentielle :</strong> {orientationPreferentielle(ion) === "oxygene" ? "l'oxygène (δ−) vers l'ion" : "un hydrogène (δ+) vers l'ion"}.</p>
            <p className="text-sm">Écart de la molécule {sel + 1} : <strong>{Math.round(ecartOrientation(ion, ANGLES[sel], thetas[sel]))}°</strong> (correcte si ≤ 45°).</p>
            <p className="text-sm">Molécules correctement orientées : <strong>{thetas.filter((th, k) => orientationCorrecte(ion, ANGLES[k], th)).length} / {thetas.length}</strong></p>
          </>
        )
      }
      observation={<p className="text-sm">Les charges électriques de signes opposés s&apos;attirent. L&apos;hydratation résulte notamment des interactions entre les ions et les molécules polaires d&apos;eau.</p>}
      explication={
        <p className="text-sm">
          Dans la molécule d&apos;eau, l&apos;oxygène porte une charge partielle négative <Tex expr="\delta^-" /> et chaque hydrogène une charge partielle positive <Tex expr="\delta^+" />. Un cation attire donc l&apos;oxygène ; un anion attire les hydrogènes.
        </p>
      }
      defis={
        <Defi
          enonce={<p>Orienter correctement deux molécules d&apos;eau : une autour de Na⁺ et une autour de Cl⁻. (Active le « mode défi » dans les paramètres, puis valide.)</p>}
          corrige={
            <div className="flex flex-col gap-1">
              <p>Autour de Na⁺, orienter l&apos;oxygène vers l&apos;ion.</p>
              <p>Autour de Cl⁻, orienter un hydrogène vers l&apos;ion.</p>
              <p>Ce phénomène est appelé <strong>hydratation</strong>.</p>
            </div>
          }
        />
      }
    />
  );
}
