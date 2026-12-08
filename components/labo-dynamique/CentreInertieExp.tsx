"use client";

import { useRef, useState } from "react";
import { IconTargetArrow } from "@tabler/icons-react";

import { PRESETS_CENTRE, centreGeometrique, centreInertie, masseTotale, sommeBarycentrique, type PointMateriel } from "@/lib/dynamiqueMci";
import { activitesCentreInertie, type ParamsCentre } from "@/lib/dynamiqueMciActivites";
import { Bouton } from "@/components/labo-genetique/ui";
import { Interrupteur, Legende, Tex, Valeur, fmt } from "./ui";
import { CS } from "./couleurs";
import { ActivitesGuidees, CadreExperience, CourbeParametrique, GrilleResultats, ZoneScene } from "./experience";

const BORNE = 10;
const MASSE_MIN = 1;
const MASSE_MAX = 20;
const COULEURS = ["#2563EB", "#C2410C", "#7C3AED", "#0E7490", "#BE185D"];
const PAR_DEFAUT = PRESETS_CENTRE.find((x) => x.id === "trois-non-alignees")!.points;
const H = 440;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const arrondi = (v: number) => Math.round(v * 10) / 10;

function Scene({ W, pts, g, geo, vecPos, vecGA, onDeplacer }: { W: number; pts: PointMateriel[]; g: { x: number; y: number } | null; geo: { x: number; y: number } | null; vecPos: boolean; vecGA: boolean; onDeplacer: (i: number, x: number, y: number) => void }) {
  const ref = useRef<SVGSVGElement>(null);
  const [saisi, setSaisi] = useState<number | null>(null);
  const k = Math.min((W - 40) / (2 * BORNE), (H - 40) / (2 * BORNE));
  const ox = W / 2;
  const oy = H / 2;
  const X = (x: number) => ox + x * k;
  const Y = (y: number) => oy - y * k;
  const versMonde = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    const ech = W / r.width;
    return { x: clamp(arrondi(((e.clientX - r.left) * ech - ox) / k), -BORNE, BORNE), y: clamp(arrondi((oy - (e.clientY - r.top) * ech) / k), -BORNE, BORNE) };
  };
  const rayon = (m: number) => 8 + 3.2 * Math.sqrt(m);
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`Repère orthonormé avec ${pts.length} points matériels${g ? ` et centre d'inertie G (${fmt(g.x, 2)} ; ${fmt(g.y, 2)})` : ""}`} className="block h-auto w-full max-w-full select-none rounded-xl border border-[#dbe7ff] bg-gradient-to-b from-[#f4f8ff] to-white" style={{ touchAction: "pan-y" }}
      onPointerMove={(e) => { if (saisi !== null) { const w = versMonde(e); onDeplacer(saisi, w.x, w.y); } }} onPointerUp={() => setSaisi(null)} onPointerCancel={() => setSaisi(null)}>
      {Array.from({ length: 2 * BORNE + 1 }, (_, i) => i - BORNE).map((v) => (
        <g key={v}>
          <line x1={X(v)} y1={Y(-BORNE)} x2={X(v)} y2={Y(BORNE)} stroke={v === 0 ? "#334155" : "#e2e8f0"} strokeWidth={v === 0 ? 1.8 : 1} />
          <line x1={X(-BORNE)} y1={Y(v)} x2={X(BORNE)} y2={Y(v)} stroke={v === 0 ? "#334155" : "#e2e8f0"} strokeWidth={v === 0 ? 1.8 : 1} />
          {v % 5 === 0 && v !== 0 && (<><text x={X(v)} y={Y(0) + 15} fontSize={12} fill="#475569" textAnchor="middle">{v}</text><text x={X(0) - 6} y={Y(v) + 4} fontSize={12} fill="#475569" textAnchor="end">{v}</text></>)}
        </g>
      ))}
      <text x={X(BORNE) - 4} y={Y(0) - 6} fontSize={14} fontWeight={700} fill="#334155" textAnchor="end">x (m)</text>
      <text x={X(0) + 6} y={Y(BORNE) + 12} fontSize={14} fontWeight={700} fill="#334155">y (m)</text>
      <text x={X(0) - 6} y={Y(0) + 15} fontSize={13} fontWeight={700} fill="#334155" textAnchor="end">O</text>
      {vecPos && pts.map((q, i) => <line key={`op${i}`} x1={X(0)} y1={Y(0)} x2={X(q.x)} y2={Y(q.y)} stroke={COULEURS[i]} strokeWidth={1.8} strokeDasharray="5 4" />)}
      {vecPos && g && <line x1={X(0)} y1={Y(0)} x2={X(g.x)} y2={Y(g.y)} stroke={CS.vitesse} strokeWidth={2.6} />}
      {vecGA && g && pts.map((q, i) => <line key={`ga${i}`} x1={X(g.x)} y1={Y(g.y)} x2={X(q.x)} y2={Y(q.y)} stroke={COULEURS[i]} strokeWidth={2} />)}
      {geo && <g><path d={`M${X(geo.x) - 7} ${Y(geo.y) - 7} l14 14 M${X(geo.x) + 7} ${Y(geo.y) - 7} l-14 14`} stroke="#475569" strokeWidth={2.2} /><text x={X(geo.x) + 10} y={Y(geo.y) + 18} fontSize={12} fill="#475569">centre géométrique</text></g>}
      {pts.map((q, i) => (
        <g key={i}>
          <circle cx={X(q.x)} cy={Y(q.y)} r={rayon(q.m)} fill={COULEURS[i]} fillOpacity={0.85} stroke="#fff" strokeWidth={2} role="button" tabIndex={0} aria-label={`Point A${i + 1}, masse ${fmt(q.m, 1)} kg, abscisse ${fmt(q.x, 1)}, ordonnée ${fmt(q.y, 1)}. Flèches du clavier pour le déplacer.`} style={{ cursor: "grab", touchAction: "none" }}
            onPointerDown={(e) => { (e.target as Element).setPointerCapture?.(e.pointerId); setSaisi(i); }}
            onKeyDown={(e) => { const d = { ArrowLeft: [-0.5, 0], ArrowRight: [0.5, 0], ArrowUp: [0, 0.5], ArrowDown: [0, -0.5] }[e.key]; if (d) { e.preventDefault(); onDeplacer(i, clamp(arrondi(q.x + d[0]), -BORNE, BORNE), clamp(arrondi(q.y + d[1]), -BORNE, BORNE)); } }} />
          <text x={X(q.x)} y={Y(q.y) - rayon(q.m) - 5} fontSize={13} fontWeight={700} fill={COULEURS[i]} textAnchor="middle">A{i + 1} ({fmt(q.m, 0)} kg)</text>
        </g>
      ))}
      {g && <g><circle cx={X(g.x)} cy={Y(g.y)} r={8} fill={CS.vitesse} stroke="#fff" strokeWidth={2.4} /><text x={X(g.x) + 12} y={Y(g.y) - 10} fontSize={15} fontWeight={800} fill={CS.vitesse}>G ({fmt(g.x, 2)} ; {fmt(g.y, 2)})</text></g>}
    </svg>
  );
}

function Nombre({ etiquette, valeur, min, max, pas, onChange }: { etiquette: string; valeur: number; min: number; max: number; pas: number; onChange: (v: number) => void }) {
  return (
    <input type="number" aria-label={etiquette} value={valeur} min={min} max={max} step={pas} inputMode="decimal"
      onChange={(e) => { const v = Number(e.target.value.replace(",", ".")); if (Number.isFinite(v)) onChange(clamp(v, min, max)); }}
      className="min-h-11 w-full min-w-0 rounded-lg border border-[#c9d8f5] bg-white px-2 text-sm font-semibold text-[#102A66]" />
  );
}

export default function CentreInertieExp({ initial = PAR_DEFAUT }: { initial?: PointMateriel[] }) {
  const [pts, setPts] = useState<PointMateriel[]>(initial);
  const [scen, setScen] = useState<string | null>("trois-non-alignees");
  const [vecPos, setVecPos] = useState(false);
  const [vecGA, setVecGA] = useState(false);
  const [geoOn, setGeoOn] = useState(false);
  const G = centreInertie(pts);
  const geo = centreGeometrique(pts);
  const somme = sommeBarycentrique(pts);
  const M = masseTotale(pts);
  const maj = (i: number, ch: Partial<PointMateriel>) => { setPts((l) => l.map((q, j) => (j === i ? { ...q, ...ch } : q))); setScen(null); };
  const choisir = (id: string) => { const s = PRESETS_CENTRE.find((x) => x.id === id); if (s) { setPts(s.points); setScen(id); } };
  const ajouter = () => { if (pts.length < 5) { setPts((l) => [...l, { m: 5, x: 0, y: -3 }]); setScen(null); } };
  const retirer = () => { if (pts.length > 2) { setPts((l) => l.slice(0, -1)); setScen(null); } };
  const m1 = pts[0]?.m ?? 1;
  const xGdeM1 = (mm: number) => centreInertie(pts.map((q, i) => (i === 0 ? { ...q, m: mm } : q)))?.x ?? 0;
  const yGdeM1 = (mm: number) => centreInertie(pts.map((q, i) => (i === 0 ? { ...q, m: mm } : q)))?.y ?? 0;

  const etapes = [
    { titre: "Système", contenu: <p>Les {pts.length} points matériels A₁ à A{pts.length}, de masse totale M = {fmt(M, 2)} kg.</p> },
    { titre: "Relation barycentrique", contenu: <Tex bloc expr={String.raw`\sum_i m_i\,\overrightarrow{GA_i} = \vec 0 \;\Longleftrightarrow\; \overrightarrow{OG} = \dfrac{\sum_i m_i\,\overrightarrow{OA_i}}{\sum_i m_i}`} /> },
    { titre: "Coordonnées de G", contenu: <Tex bloc expr={String.raw`x_G = \dfrac{\sum_i m_i x_i}{\sum_i m_i} = \dfrac{${fmt(pts.reduce((s, q) => s + q.m * q.x, 0), 2)}}{${fmt(M, 2)}} = ${G ? fmt(G.x, 3) : "—"}\ \text{m}\qquad y_G = \dfrac{${fmt(pts.reduce((s, q) => s + q.m * q.y, 0), 2)}}{${fmt(M, 2)}} = ${G ? fmt(G.y, 3) : "—"}\ \text{m}`} /> },
    { titre: "Vérification", contenu: <p>Σ mᵢ GAᵢ = ({somme ? fmt(somme.x, 6) : "—"} ; {somme ? fmt(somme.y, 6) : "—"}) : c&apos;est bien le vecteur nul. G est la moyenne des positions pondérée par les masses.</p> },
  ];

  return (
    <CadreExperience
      titre="Centre d'inertie de points matériels"
      icone={<IconTargetArrow size={20} aria-hidden="true" className="text-emerald-600" />}
      principe={<>Le centre d&apos;inertie G est la moyenne des positions pondérée par les masses : <b>OG = Σ mᵢ OAᵢ / Σ mᵢ</b>. Glisse les points dans le repère (ou utilise le clavier ou les champs numériques) et observe G.</>}
      scene={
        <>
          <ZoneScene>{(W) => <Scene W={W} pts={pts} g={G} geo={geoOn ? geo : null} vecPos={vecPos} vecGA={vecGA} onDeplacer={(i, x, y) => maj(i, { x, y })} />}</ZoneScene>
          <Legende elements={[{ symbole: "G", libelle: "centre d'inertie", couleur: CS.vitesse }, { symbole: "Aᵢ", libelle: "points matériels (disque d'autant plus grand que la masse est grande)", couleur: "#2563EB" }, ...(vecPos ? [{ symbole: "OAᵢ", libelle: "vecteurs positions (pointillés)", couleur: "#475569" }] : []), ...(vecGA ? [{ symbole: "GAᵢ", libelle: "vecteurs de G vers Aᵢ", couleur: "#475569" }] : [])]} />
        </>
      }
      commandes={<div className="flex flex-wrap gap-2"><Bouton onClick={ajouter} disabled={pts.length >= 5}>Ajouter un point</Bouton><Bouton onClick={retirer} disabled={pts.length <= 2}>Retirer le dernier point</Bouton></div>}
      scenarios={PRESETS_CENTRE.map(({ id, libelle }) => ({ id, libelle }))}
      scenarioActif={scen}
      onScenario={choisir}
      onReprendre={() => choisir("trois-non-alignees")}
      alerte={!G ? <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-900">La masse totale doit être strictement positive.</p> : undefined}
      parametres={
        <div className="flex min-w-0 flex-col gap-2">
          <div className="grid grid-cols-[2.2rem_1fr_1fr_1fr] items-center gap-1.5 text-xs font-bold text-[#102A66]"><span /><span>m (kg)</span><span>x (m)</span><span>y (m)</span></div>
          {pts.map((q, i) => (
            <div key={i} className="grid grid-cols-[2.2rem_1fr_1fr_1fr] items-center gap-1.5">
              <span className="text-sm font-bold" style={{ color: COULEURS[i] }}>A{i + 1}</span>
              <Nombre etiquette={`Masse du point A${i + 1} en kilogrammes`} valeur={q.m} min={MASSE_MIN} max={MASSE_MAX} pas={1} onChange={(v) => maj(i, { m: v })} />
              <Nombre etiquette={`Abscisse du point A${i + 1} en mètres`} valeur={q.x} min={-BORNE} max={BORNE} pas={0.5} onChange={(v) => maj(i, { x: v })} />
              <Nombre etiquette={`Ordonnée du point A${i + 1} en mètres`} valeur={q.y} min={-BORNE} max={BORNE} pas={0.5} onChange={(v) => maj(i, { y: v })} />
            </div>
          ))}
          <div className="flex gap-2"><Bouton onClick={() => { setPts((l) => l.map((q) => ({ ...q, m: Math.min(MASSE_MAX, q.m * 2) }))); setScen(null); }}>Masses × 2</Bouton><Bouton onClick={() => { setPts((l) => l.map((q) => ({ ...q, m: Math.max(MASSE_MIN, q.m / 2) }))); setScen(null); }}>Masses ÷ 2</Bouton></div>
        </div>
      }
      options={<><Interrupteur etiquette="Vecteurs positions OAᵢ et OG" coche={vecPos} onChange={setVecPos} /><Interrupteur etiquette="Vecteurs GAᵢ" coche={vecGA} onChange={setVecGA} /><Interrupteur etiquette="Centre géométrique" coche={geoOn} onChange={setGeoOn} /></>}
      resultats={
        <GrilleResultats>
          <Valeur etiquette="Masse totale M">{fmt(M, 2)} kg</Valeur>
          <Valeur etiquette="Abscisse de G">{G ? `${fmt(G.x, 3)} m` : "—"}</Valeur>
          <Valeur etiquette="Ordonnée de G">{G ? `${fmt(G.y, 3)} m` : "—"}</Valeur>
          <Valeur etiquette="Σ mᵢ GAᵢ (doit être nul)">{somme ? `(${fmt(somme.x, 6)} ; ${fmt(somme.y, 6)})` : "—"}</Valeur>
          <Valeur etiquette="Centre géométrique">{geo ? `(${fmt(geo.x, 2)} ; ${fmt(geo.y, 2)})` : "—"}</Valeur>
          <div className="min-w-0 overflow-x-auto rounded-lg bg-white p-2 text-xs">
            <table className="w-full min-w-[17rem] border-collapse text-left"><caption className="sr-only">Produits pondérés</caption>
              <thead><tr><th className="pr-2">Point</th><th className="pr-2">m</th><th className="pr-2">m·x</th><th>m·y</th></tr></thead>
              <tbody>{pts.map((q, i) => (<tr key={i}><td className="pr-2 font-bold" style={{ color: COULEURS[i] }}>A{i + 1}</td><td className="pr-2">{fmt(q.m, 1)}</td><td className="pr-2">{fmt(q.m * q.x, 2)}</td><td>{fmt(q.m * q.y, 2)}</td></tr>))}
                <tr className="border-t border-slate-300 font-bold"><td className="pr-2">Σ</td><td className="pr-2">{fmt(M, 1)}</td><td className="pr-2">{fmt(pts.reduce((s, q) => s + q.m * q.x, 0), 2)}</td><td>{fmt(pts.reduce((s, q) => s + q.m * q.y, 0), 2)}</td></tr></tbody></table>
          </div>
        </GrilleResultats>
      }
      graphiques={
        <div className="grid min-w-0 gap-3">
          <CourbeParametrique titre="Abscisse de G selon la masse de A₁" abscisse="m₁ (kg)" unite="m" min={MASSE_MIN} max={MASSE_MAX} series={[{ f: xGdeM1, couleur: CS.vitesse, libelle: "x_G(m₁)" }]} points={[{ x: m1 }]} constantes="autres masses et positions inchangées : G se rapproche de A₁ quand m₁ augmente" />
          <CourbeParametrique titre="Ordonnée de G selon la masse de A₁" abscisse="m₁ (kg)" unite="m" min={MASSE_MIN} max={MASSE_MAX} series={[{ f: yGdeM1, couleur: CS.profond, libelle: "y_G(m₁)" }]} points={[{ x: m1 }]} constantes="autres masses et positions inchangées" />
        </div>
      }
      releve={<p className="text-sm text-fh-ardoise">Le tableau des produits pondérés (colonne « Résultats ») remplace le relevé : recopie m, m·x et m·y pour vérifier Σ m·x / Σ m.</p>}
      activites={<ActivitesGuidees activites={activitesCentreInertie()} appliquer={(r: Partial<ParamsCentre>) => { if (r.points) { setPts(r.points); setScen(null); } }} />}
      etapes={etapes}
      voletInitial="activites"
    />
  );
}
