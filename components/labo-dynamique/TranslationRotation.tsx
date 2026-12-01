"use client";

import { useMemo, useState } from "react";
import { IconRotate360 } from "@tabler/icons-react";


import {
  FORMES,
  SOLIDE_DEFAUT,
  dureeSolide,
  energieCinetiqueDirecte,
  etatSolide,
  masseSolide,
  momentInertieG,
  normeVitesse,
  periodeRotation,
  quantiteMouvementDirecte,
  type ParamsSolide,
  type FormeSolide,
} from "@/lib/dynamiqueSolide";
import { activitesSolide } from "@/lib/dynamiqueSolideActivites";
import { Curseur, Graphique, Interrupteur, Legende, Pastille, Tex, Valeur, Vecteur, fmt, ticksNets, useHorloge } from "./ui";
import { CS } from "./couleurs";
import { ActivitesGuidees, CadreExperience, CommandesLecture, Echelles, GrilleGraphiques, GrilleResultats, MAX_RELEVES, ReleveMesures, ZoneScene, type ColonneReleve, type LigneReleve } from "./experience";
import RegleLancee from "./RegleLancee";
import { COULEUR_P } from "./QuantiteMouvement";

const SCENARIOS: Array<{ id: string; libelle: string; params: Partial<ParamsSolide> }> = [
  { id: "translation", libelle: "Translation pure", params: { vGx: 3, vGy: 0, aGx: 0, aGy: 0, omega: 0 } },
  { id: "rotation", libelle: "Rotation pure", params: { vGx: 0, vGy: 0, aGx: 0, aGy: 0, omega: 3 } },
  { id: "composition", libelle: "Les deux", params: { vGx: 3, vGy: 0, aGx: 0, aGy: 0, omega: 2 } },
  { id: "chute", libelle: "Lancé en rotation", params: { vGx: 2, vGy: 4, aGx: 0, aGy: -10, omega: 2 } },
];

const COLONNES: ColonneReleve[] = [
  { id: "omega", etiquette: "ω", unite: "rad/s", decimales: 1 },
  { id: "vG", etiquette: "‖v_G‖", unite: "m/s", decimales: 2 },
  { id: "v1", etiquette: "‖v₁‖", unite: "m/s", decimales: 2 },
  { id: "v2", etiquette: "‖v₂‖", unite: "m/s", decimales: 2 },
  { id: "v3", etiquette: "‖v₃‖", unite: "m/s", decimales: 2 },
  { id: "p", etiquette: "‖Σ mᵢvᵢ‖", unite: "kg·m/s", decimales: 2 },
];

const H_MAX = 300;
const H_MIN = 200;
const ETIQUETTES_REGLAGES: Record<string, string> = { vGx: "v_Gx = {v} m/s", vGy: "v_Gy = {v} m/s", omega: "ω = {v} rad/s", aGx: "a_Gx = {v} m/s²", aGy: "a_Gy = {v} m/s²" };

interface Opts {
  vitesses: boolean;
  accelerations: boolean;
  decomposition: boolean;
  quantite: boolean;
}

/** distances maximales des points matériels à G (m) : taille caractéristique du solide */
function e0Rayons(p: ParamsSolide): number[] {
  return etatSolide(p, 0).points.map((q) => Math.hypot(q.rx, q.ry));
}

interface Etendue {
  xmin: number;
  xmax: number;
  ymin: number;
  ymax: number;
  kV: number;
  kA: number;
  kP: number;
}

function Scene({ W, p, t, o, trace, etendue }: { W: number; p: ParamsSolide; t: number; o: Opts; trace: number; etendue: Etendue }) {
  const e = etatSolide(p, t);
  // Cadrage : échelle fixe pendant toute l'animation (jamais de changement d'échelle), proportions du solide conservées.
  // - si toute la trajectoire tient dans la largeur avec un solide assez grand, la vue est fixe ;
  // - sinon (trajectoire longue sur un écran étroit) l'échelle est choisie pour que le solide reste lisible et la vue SUIT G
  //   horizontalement, bornée aux extrémités de la trajectoire ; une règle graduée en mètres défile pour rendre le mouvement visible.
  const sx = Math.max(etendue.xmax - etendue.xmin + 1, 4.5);
  const sy = Math.max(etendue.ymax - etendue.ymin + 1 + 0.9, 3.2);
  const rayon = Math.max(...e0Rayons(p), 0.3);
  const kAjuste = (W - 40) / sx;
  const kLisible = (0.3 * W) / (2 * rayon);
  const kMaxH = (H_MAX - 66) / sy;
  const k = Math.max(Math.min(Math.max(kAjuste, kLisible), kMaxH), Math.min(kAjuste, kMaxH));
  const H = Math.round(Math.min(H_MAX, Math.max(H_MIN, sy * k + 66)));
  const demi = (W - 40) / (2 * k);
  const centreFixe = (etendue.xmin + etendue.xmax) / 2;
  const cx = (etendue.xmax - etendue.xmin + 1) * k <= W - 40 ? centreFixe : Math.min(Math.max(e.G.x, etendue.xmin - 0.5 + demi), Math.max(etendue.xmax + 0.5 - demi, etendue.xmin - 0.5 + demi));
  const fenetre = { cx, cy: (etendue.ymin + etendue.ymax) / 2 - 0.15, k, kV: etendue.kV, kA: etendue.kA, kP: etendue.kP };
  const X = (x: number) => W / 2 + (x - fenetre.cx) * fenetre.k;
  const Y = (y: number) => (H - 30) / 2 - (y - fenetre.cy) * fenetre.k;
  const pts = e.points;
  const chemin = (fn: (tt: number) => { x: number; y: number }, n = 80) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const q = fn((t * i) / n);
      return `${i === 0 ? "M" : "L"}${X(q.x).toFixed(1)} ${Y(q.y).toFixed(1)}`;
    }).join("");
  const cheminG = chemin((tt) => etatSolide(p, tt).G);
  const cheminA = trace >= 0 ? chemin((tt) => etatSolide(p, tt).points[trace]) : "";
  const poly = FORMES[p.forme].points.length === 3 && p.forme === "triangle" ? pts.map((q) => `${X(q.x).toFixed(1)},${Y(q.y).toFixed(1)}`).join(" ") : "";
  const ptsBarre = p.forme === "barre" ? pts : [];
  const pc = pts[trace >= 0 ? trace : 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`Solide indéformable de ${fmt(masseSolide(p.forme), 0)} kg, centre d'inertie G à (${fmt(e.G.x)} ; ${fmt(e.G.y)}) m à t = ${fmt(t)} s, vitesse de G ${fmt(normeVitesse({ vx: e.vG.x, vy: e.vG.y }))} m/s, rotation de ${fmt(p.omega, 1)} rad/s`} className="block h-auto w-full max-w-full select-none rounded-xl border border-[#dbe7ff] bg-gradient-to-b from-[#f4f8ff] to-white">
      <text x={14} y={24} fontSize={16} fontWeight={700} fill={CS.profond}>
        t = {fmt(t)} s
      </text>
      {/* règle graduée (mètres) : repère fixe dans le référentiel du laboratoire */}
      <line x1={14} y1={H - 24} x2={W - 14} y2={H - 24} stroke="#94a3b8" strokeWidth={1.4} />
      {ticksNets(fenetre.cx - demi, fenetre.cx + demi, W < 420 ? 4 : 7).map((g) => (
        <g key={g}>
          <line x1={X(g)} y1={H - 24} x2={X(g)} y2={H - 19} stroke="#94a3b8" strokeWidth={1.4} />
          <text x={X(g)} y={H - 6} fontSize={13} fill="#475569" textAnchor="middle">
            {fmt(g, 1)}
          </text>
        </g>
      ))}
      <text x={W - 14} y={24} fontSize={13} fill="#475569" textAnchor="end">
        x (m)
      </text>
      {/* trajectoires */}
      <path d={cheminG} fill="none" stroke={CS.profond} strokeWidth={2} strokeDasharray="6 5" />
      {trace >= 0 && <path d={cheminA} fill="none" stroke="#d97706" strokeWidth={2.2} />}
      {/* solide */}
      {poly && <polygon points={poly} fill="#dbeafe" stroke="#334155" strokeWidth={2.4} strokeLinejoin="round" />}
      {p.forme === "barre" && <line x1={X(ptsBarre[0].x)} y1={Y(ptsBarre[0].y)} x2={X(ptsBarre[2].x)} y2={Y(ptsBarre[2].y)} stroke="#334155" strokeWidth={6} strokeLinecap="round" />}
      {pts.map((q) => (
        <g key={q.nom}>
          <circle cx={X(q.x)} cy={Y(q.y)} r={6 + q.m * 1.5} fill="#1e293b" stroke="#fff" strokeWidth={1.6} />
          <text x={X(q.x) - (q.rx / Math.max(Math.hypot(q.rx, q.ry), 1e-9)) * -(18 + q.m * 1.5)} y={Y(q.y) + (q.ry / Math.max(Math.hypot(q.rx, q.ry), 1e-9)) * (18 + q.m * 1.5) + 5} fontSize={14} fontWeight={700} fill="#334155" textAnchor="middle">
            {q.nom}
          </text>
        </g>
      ))}
      <circle cx={X(e.G.x)} cy={Y(e.G.y)} r={6} fill={CS.vitesse} stroke="#fff" strokeWidth={2} />
      <text x={X(e.G.x) + 9} y={Y(e.G.y) - 9} fontSize={14} fontWeight={700} fill={CS.vitesse}>
        G
      </text>
      {/* vecteurs */}
      {o.vitesses && (
        <g>
          <Vecteur x={X(e.G.x)} y={Y(e.G.y)} dx={e.vG.x * fenetre.kV} dy={-e.vG.y * fenetre.kV} couleur={CS.profond} symbole="v_G" />
          {pts.map((q) => (
            <Vecteur key={q.nom} x={X(q.x)} y={Y(q.y)} dx={q.vx * fenetre.kV} dy={-q.vy * fenetre.kV} couleur={CS.vitesse} symbole={`v${q.nom.slice(1)}`} />
          ))}
        </g>
      )}
      {o.decomposition && pc && (
        <g>
          <Vecteur x={X(pc.x)} y={Y(pc.y)} dx={e.vG.x * fenetre.kV} dy={-e.vG.y * fenetre.kV} couleur={CS.profond} symbole="v_G" pointille />
          <Vecteur x={X(pc.x) + e.vG.x * fenetre.kV} y={Y(pc.y) - e.vG.y * fenetre.kV} dx={pc.vrx * fenetre.kV} dy={-pc.vry * fenetre.kV} couleur={CS.tension} symbole="ω∧GA" pointille />
        </g>
      )}
      {o.accelerations && pts.map((q) => <Vecteur key={q.nom} x={X(q.x)} y={Y(q.y)} dx={q.ax * fenetre.kA} dy={-q.ay * fenetre.kA} couleur={CS.acceleration} symbole={`a${q.nom.slice(1)}`} />)}
      {o.quantite && <Vecteur x={X(e.G.x)} y={Y(e.G.y) + 26} dx={e.p.x * fenetre.kP} dy={-e.p.y * fenetre.kP} couleur={COULEUR_P} symbole="p" />}
    </svg>
  );
}

function SolideTroisPoints({ initial = SOLIDE_DEFAUT }: { initial?: ParamsSolide }) {
  const [p, setP] = useState<ParamsSolide>(initial);
  const [scen, setScen] = useState<string | null>(null);
  const [o, setO] = useState<Opts>({ vitesses: true, accelerations: false, decomposition: false, quantite: true });
  const [trace, setTrace] = useState(1);
  const [lignes, setLignes] = useState<LigneReleve[]>([]);
  const duree = dureeSolide();
  const h = useHorloge(duree);
  const t = h.t;
  const M = masseSolide(p.forme);
  const J = momentInertieG(p.forme);
  const maj = (m: Partial<ParamsSolide>) => {
    setP((q) => ({ ...q, ...m }));
    setScen(null);
    h.arreter();
  };
  const choisir = (id: string) => {
    const s = SCENARIOS.find((x) => x.id === id);
    if (!s) return;
    setP((q) => ({ ...q, ...s.params }));
    setScen(id);
    h.arreter();
  };
  const reprendre = () => {
    setP(initial);
    setScen(null);
    h.arreter();
  };
  const etendue = useMemo<Etendue>(() => {
    let xmin = Infinity;
    let xmax = -Infinity;
    let ymin = Infinity;
    let ymax = -Infinity;
    let vm = 1;
    let am = 1;
    let pm = 1;
    for (let i = 0; i <= 60; i++) {
      const e = etatSolide(p, (duree * i) / 60);
      for (const q of e.points) {
        xmin = Math.min(xmin, q.x);
        xmax = Math.max(xmax, q.x);
        ymin = Math.min(ymin, q.y);
        ymax = Math.max(ymax, q.y);
        vm = Math.max(vm, normeVitesse(q));
        am = Math.max(am, Math.hypot(q.ax, q.ay));
      }
      pm = Math.max(pm, Math.hypot(e.p.x, e.p.y));
    }
    return { xmin, xmax, ymin, ymax, kV: 44 / vm, kA: 44 / am, kP: 44 / pm };
  }, [p, duree]);

  const e = etatSolide(p, t);
  const qd = quantiteMouvementDirecte(e);
  const Ecd = energieCinetiqueDirecte(e);
  const T = periodeRotation(p.omega);
  const releve = () =>
    setLignes((l) => (l.length >= MAX_RELEVES ? l : [...l, { omega: p.omega, vG: normeVitesse({ vx: e.vG.x, vy: e.vG.y }), v1: normeVitesse(e.points[0]), v2: normeVitesse(e.points[1]), v3: normeVitesse(e.points[2]), p: Math.hypot(qd.x, qd.y) }]));
  const serieV = (i: number) => (u: number) => normeVitesse(etatSolide(p, u).points[i]);

  const etapes = [
    { titre: "Solide indéformable", contenu: <p>Les distances entre les points A1, A2, A3 restent constantes : le solide ne se déforme pas, son mouvement se décompose en une translation (celle de G) et une rotation autour de G.</p> },
    { titre: "Vitesse d'un point", contenu: <Tex bloc expr={String.raw`\vec v_i = \vec v_G + \vec\omega \wedge \overrightarrow{GA_i} \quad\Rightarrow\quad v_{ix} = v_{Gx} - \omega\,y_i,\;\; v_{iy} = v_{Gy} + \omega\,x_i`} /> },
    {
      titre: "Quantité de mouvement",
      contenu: (
        <>
          <Tex bloc expr={String.raw`\vec p = \sum m_i \vec v_i = M\vec v_G + \vec\omega\wedge\sum m_i\overrightarrow{GA_i} = M\vec v_G`} />
          <p>Σ mᵢ GAᵢ = 0 car G est le centre d&apos;inertie : la rotation autour de G ne contribue pas à p.</p>
        </>
      ),
    },
    { titre: "Accélération d'un point", contenu: <Tex bloc expr={String.raw`\vec a_i = \vec a_G - \omega^2\,\overrightarrow{GA_i} \quad(\omega = \text{cte})`} /> },
    {
      titre: "Application numérique",
      contenu: (
        <>
          <Tex bloc expr={String.raw`\vec p = ${fmt(M, 0)} \times (${fmt(e.vG.x, 2)}\,;\,${fmt(e.vG.y, 2)}) = (${fmt(e.p.x, 2)}\,;\,${fmt(e.p.y, 2)})\ \text{kg·m/s}`} />
          <Tex bloc expr={String.raw`E_c = \tfrac12 M v_G^2 + \tfrac12 J\omega^2 = ${fmt(e.EcTrans, 2)} + ${fmt(e.EcRot, 2)} = ${fmt(e.Ec, 2)}\ \text{J}`} />
        </>
      ),
    },
  ];

  return (
    <CadreExperience
      titre="Translation et rotation d'un solide"
      icone={<IconRotate360 size={20} aria-hidden="true" className="text-[#2563EB]" />}
      principe={
        <>
          Le centre d&apos;inertie G suit le mouvement d&apos;un point de masse M : <b>p = M v_G</b>. Chaque point a en plus la vitesse due à la rotation : <b>v = v_G + ω ∧ GA</b>.
        </>
      }
      scene={
        <>
          <ZoneScene>{(W) => <Scene W={W} p={p} t={t} o={o} trace={trace} etendue={etendue} />}</ZoneScene>
          <Legende
            elements={[
              { symbole: "v_G", libelle: "vitesse de G", couleur: CS.profond },
              { symbole: "v", libelle: "vitesse d'un point", couleur: CS.vitesse },
              ...(o.accelerations ? [{ symbole: "a", libelle: "accélération", couleur: CS.acceleration }] : []),
              { symbole: "p", libelle: "quantité de mouvement", couleur: COULEUR_P },
            ]}
          />
          <Echelles
            items={[
              ...(o.vitesses || o.decomposition ? [{ k: etendue.kV, unite: "m/s", couleur: CS.vitesse, libelle: "Vitesse" }] : []),
              ...(o.accelerations ? [{ k: etendue.kA, unite: "m/s²", couleur: CS.acceleration, libelle: "Accélération" }] : []),
              ...(o.quantite ? [{ k: etendue.kP, unite: "kg·m/s", couleur: COULEUR_P, libelle: "p" }] : []),
            ]}
          />
        </>
      }
      commandes={<CommandesLecture h={h} duree={duree} onReinitialiser={reprendre} />}
      scenarios={SCENARIOS.map(({ id, libelle }) => ({ id, libelle }))}
      scenarioActif={scen}
      onScenario={choisir}
      onReprendre={reprendre}
      parametres={
        <>
          <div className="flex min-w-0 flex-col gap-1.5">
            <span className="text-xs font-semibold text-fh-ardoise/80">Solide</span>
            <div role="group" aria-label="Forme du solide" className="flex flex-wrap gap-2">
              {(Object.keys(FORMES) as FormeSolide[]).map((f) => (
                <Pastille key={f} actif={p.forme === f} onClick={() => maj({ forme: f })}>
                  {f === "triangle" ? "Triangle (3 × 1 kg)" : "Barre (1, 2, 1 kg)"}
                </Pastille>
              ))}
            </div>
          </div>
          <Curseur etiquette="Vitesse de G : composante x" valeur={p.vGx} min={-5} max={5} pas={0.5} onChange={(v) => maj({ vGx: v })} unite="m/s" decimales={1} />
          <Curseur etiquette="Vitesse de G : composante y" valeur={p.vGy} min={-5} max={5} pas={0.5} onChange={(v) => maj({ vGy: v })} unite="m/s" decimales={1} />
          <Curseur etiquette="Vitesse angulaire ω" valeur={p.omega} min={-6} max={6} pas={0.5} onChange={(v) => maj({ omega: v })} unite="rad/s" decimales={1} />
          <Curseur etiquette="Accélération de G : x (ΣF/M)" valeur={p.aGx} min={-4} max={4} pas={0.5} onChange={(v) => maj({ aGx: v })} unite="m/s²" decimales={1} />
          <Curseur etiquette="Accélération de G : y (ΣF/M)" valeur={p.aGy} min={-10} max={4} pas={0.5} onChange={(v) => maj({ aGy: v })} unite="m/s²" decimales={1} />
          <div className="flex min-w-0 flex-col gap-1.5">
            <span className="text-xs font-semibold text-fh-ardoise/80">Trace du point</span>
            <div role="group" aria-label="Trace d'un point" className="flex flex-wrap gap-2">
              {["Aucune", "A1", "A2", "A3"].map((nom, i) => (
                <Pastille key={nom} actif={trace === i - 1} onClick={() => setTrace(i - 1)}>
                  {nom}
                </Pastille>
              ))}
            </div>
          </div>
        </>
      }
      options={
        <>
          <Interrupteur etiquette="Vitesses" coche={o.vitesses} onChange={(c) => setO((q) => ({ ...q, vitesses: c }))} />
          <Interrupteur etiquette="Accélérations" coche={o.accelerations} onChange={(c) => setO((q) => ({ ...q, accelerations: c }))} />
          <Interrupteur etiquette="Décomposer v = v_G + ω∧GA" coche={o.decomposition} onChange={(c) => setO((q) => ({ ...q, decomposition: c }))} />
          <Interrupteur etiquette="Quantité de mouvement" coche={o.quantite} onChange={(c) => setO((q) => ({ ...q, quantite: c }))} />
        </>
      }
      resultats={
        <>
          <GrilleResultats>
            <Valeur etiquette="Masse M">{fmt(M, 0)} kg</Valeur>
            <Valeur etiquette="Vitesse de G">
              ({fmt(e.vG.x, 2)} ; {fmt(e.vG.y, 2)}) m/s
            </Valeur>
            <Valeur etiquette="p = M v_G">
              ({fmt(e.p.x, 2)} ; {fmt(e.p.y, 2)}) kg·m/s
            </Valeur>
            <Valeur etiquette="Σ mᵢ vᵢ (somme directe)">
              ({fmt(qd.x, 2)} ; {fmt(qd.y, 2)}) kg·m/s
            </Valeur>
            <Valeur etiquette="Vitesses ‖v₁‖ ; ‖v₂‖ ; ‖v₃‖">
              {fmt(normeVitesse(e.points[0]), 2)} ; {fmt(normeVitesse(e.points[1]), 2)} ; {fmt(normeVitesse(e.points[2]), 2)} m/s
            </Valeur>
            <Valeur etiquette="Moment d'inertie J (axe par G)">{fmt(J, 3)} kg·m²</Valeur>
            <Valeur etiquette="Ec translation ½Mv_G²">{fmt(e.EcTrans, 2)} J</Valeur>
            <Valeur etiquette="Ec rotation ½Jω²">{fmt(e.EcRot, 2)} J</Valeur>
            <Valeur etiquette="Ec totale (somme directe)">
              {fmt(e.Ec, 2)} J ({fmt(Ecd, 2)} J)
            </Valeur>
          </GrilleResultats>
          <p className="text-xs text-fh-ardoise">{T === null ? "Pas de rotation (ω = 0)." : `Période de rotation T = 2π / |ω| = ${fmt(T, 2)} s.`}</p>
        </>
      }
      graphiques={
        <GrilleGraphiques>
          <Graphique compact adaptatif titre="Normes des vitesses" unite="m/s" series={[{ f: (u) => normeVitesse({ vx: etatSolide(p, u).vG.x, vy: etatSolide(p, u).vG.y }), couleur: CS.profond, libelle: "v_G", pointille: true }, { f: serieV(0), couleur: "#2563EB", libelle: "v₁" }, { f: serieV(1), couleur: "#d97706", libelle: "v₂" }, { f: serieV(2), couleur: "#be185d", libelle: "v₃" }]} duree={duree} t={t} onT={(u) => { h.pause(); h.setT(u); }} />
          <Graphique compact adaptatif titre="Énergie cinétique" unite="J" series={[{ f: (u) => etatSolide(p, u).EcTrans, couleur: CS.vitesse, libelle: "translation" }, { f: (u) => etatSolide(p, u).EcRot, couleur: "#d97706", libelle: "rotation" }, { f: (u) => etatSolide(p, u).Ec, couleur: CS.profond, libelle: "totale", pointille: true }]} duree={duree} t={t} onT={(u) => { h.pause(); h.setT(u); }} />
          <Graphique compact adaptatif titre="Quantité de mouvement" unite="kg·m/s" series={[{ f: (u) => etatSolide(p, u).p.x, couleur: COULEUR_P, libelle: "pₓ" }, { f: (u) => etatSolide(p, u).p.y, couleur: COULEUR_P, pointille: true, libelle: "p_y" }]} duree={duree} t={t} onT={(u) => { h.pause(); h.setT(u); }} />
        </GrilleGraphiques>
      }
      releve={
        <ReleveMesures
          colonnes={COLONNES}
          lignes={lignes}
          onReleve={releve}
          onEffacer={() => setLignes([])}
          onSupprimer={(i) => setLignes((l) => l.filter((_, j) => j !== i))}
          aide={
            <>
              Fais varier ω en gardant v_G : les vitesses des points changent, pas la colonne <b>‖Σ mᵢvᵢ‖</b>. Compare-la à M × ‖v_G‖.
            </>
          }
        />
      }
      activites={<ActivitesGuidees activites={activitesSolide()} appliquer={(r) => maj(r)} etiquettes={ETIQUETTES_REGLAGES} />}
      etapes={etapes}
    />
  );
}

/**
 * Expérience « Translation et rotation d'un solide » : deux modèles, le solide de trois points matériels (vitesses et
 * quantité de mouvement) et le lancer d'une règle (l'exemple du cours : G en chute libre, rotation autour de G).
 */
export default function TranslationRotation({ initial, initialRegle, modeInitial }: { initial?: ParamsSolide; initialRegle?: import("@/lib/dynamiqueSolide").ParamsRegle; modeInitial?: "points" | "regle" }) {
  const [mode, setMode] = useState<"points" | "regle">(modeInitial ?? "points");
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div role="group" aria-label="Modèle du solide" className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-fh-ardoise/80">Modèle :</span>
        <Pastille actif={mode === "points"} onClick={() => setMode("points")}>
          Solide à trois points
        </Pastille>
        <Pastille actif={mode === "regle"} onClick={() => setMode("regle")}>
          Lancer d&apos;une règle
        </Pastille>
      </div>
      {mode === "regle" ? <RegleLancee initial={initialRegle} /> : <SolideTroisPoints initial={initial} />}
    </div>
  );
}
