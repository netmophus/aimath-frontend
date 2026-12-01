"use client";

import { useMemo, useState } from "react";
import { IconScale } from "@tabler/icons-react";

import {
  ATWOOD_APP_DEFAUT,
  CHARIOT_DEFAUT,
  RECUL_TABLE,
  accelerationChariotGlissement,
  chariotDemarre,
  courseAvantChariot,
  masseMinimaleSuspendue,
  trajetAtwoodApp,
  trajetChariot,
  type ParamsAtwoodApp,
  type ParamsChariot,
} from "@/lib/dynamiqueApplications";
import type { ConfigurationPoulies } from "@/lib/laboDynamique";
import { activitesAtwood, activitesChariot } from "@/lib/dynamiqueApplicationsActivites";
import { Curseur, Graphique, Interrupteur, Legende, Pastille, Tex, Valeur, Vecteur, elargir, fmt, useHorloge } from "./ui";
import { CS } from "./couleurs";
import { ActivitesGuidees, CadreExperience, CommandesLecture, Echelles, GrilleGraphiques, GrilleResultats, MAX_RELEVES, ReleveMesures, ZoneScene, type ColonneReleve, type LigneReleve } from "./experience";

const COLONNES: ColonneReleve[] = [
  { id: "m1", etiquette: "m₁", unite: "kg", decimales: 2 },
  { id: "m2", etiquette: "m₂", unite: "kg", decimales: 2 },
  { id: "a", etiquette: "a", unite: "m/s²", decimales: 3 },
  { id: "T", etiquette: "T", unite: "N", decimales: 3 },
];

const masseVersTaille = (m: number) => Math.round(Math.min(54, Math.max(28, 24 + 22 * Math.cbrt(m))));

// ===========================================================================================================================
// Machine d'Atwood
// ===========================================================================================================================

const SCEN_ATWOOD: Array<{ id: string; libelle: string; params: Partial<ParamsAtwoodApp> }> = [
  { id: "egales", libelle: "Masses égales", params: { m1: 0.6, m2: 0.6 } },
  { id: "m2", libelle: "m₂ > m₁", params: { m1: 0.5, m2: 0.8 } },
  { id: "m1", libelle: "m₁ > m₂", params: { m1: 0.8, m2: 0.5 } },
  { id: "ecart", libelle: "Grand écart", params: { m1: 0.2, m2: 1 } },
];
const ETIQ_ATWOOD: Record<string, string> = { m1: "m₁ = {v} kg", m2: "m₂ = {v} kg", g: "g = {v} m/s²" };
const H_ATWOOD = 300;

function SceneAtwood({ W, p, t, tr, o, ks }: { W: number; p: ParamsAtwoodApp; t: number; tr: ReturnType<typeof trajetAtwoodApp>; o: { forces: boolean; vitesse: boolean; acceleration: boolean }; ks: { kF: number; kV: number; kA: number } }) {
  const H = H_ATWOOD;
  const cxP = W / 2;
  const yP = 40;
  const R = 26;
  const k = 74 / p.course;
  const xm = tr.x(t); // descente de m2 (m)
  const v2 = tr.v(t);
  const a2 = tr.a;
  const h1 = masseVersTaille(p.m1);
  const h2 = masseVersTaille(p.m2);
  const ecart = R;
  const x1 = cxP - ecart;
  const x2 = cxP + ecart;
  const top0 = yP + R + 8 + p.course * k;
  const y1 = top0 - xm * k; // haut de m1
  const y2 = top0 + xm * k; // haut de m2
  const sol = H - 22;
  const P1 = p.m1 * p.g;
  const P2 = p.m2 * p.g;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`Machine d'Atwood : m1 = ${fmt(p.m1, 2)} kg et m2 = ${fmt(p.m2, 2)} kg ; à t = ${fmt(t)} s, m2 est descendue de ${fmt(xm, 2)} m, vitesse ${fmt(v2, 2)} m/s, accélération ${fmt(a2, 2)} m/s², tension ${fmt(tr.T, 2)} N`} className="block h-auto w-full max-w-full select-none rounded-xl border border-[#dbe7ff] bg-gradient-to-b from-[#f4f8ff] to-white">
      <text x={12} y={20} fontSize={14} fontWeight={700} fill={CS.profond}>
        t = {fmt(t)} s
      </text>
      <line x1={14} y1={sol} x2={W - 14} y2={sol} stroke="#334155" strokeWidth={2.4} />
      <rect x={cxP - 6} y={6} width={12} height={yP - 6} fill="#94a3b8" />
      <circle cx={cxP} cy={yP} r={R} fill="#e2e8f0" stroke="#334155" strokeWidth={2.4} />
      <circle cx={cxP} cy={yP} r={3} fill="#334155" />
      <line x1={x1} y1={yP} x2={x1} y2={y1} stroke="#475569" strokeWidth={2} />
      <line x1={x2} y1={yP} x2={x2} y2={y2} stroke="#475569" strokeWidth={2} />
      <rect x={x1 - h1 / 2} y={y1} width={h1} height={h1} rx={5} fill="#3b82f6" stroke="#fff" strokeWidth={2} />
      <text x={x1} y={y1 + h1 / 2 + 5} fontSize={13} fontWeight={700} fill="#fff" textAnchor="middle">
        m₁
      </text>
      <rect x={x2 - h2 / 2} y={y2} width={h2} height={h2} rx={5} fill="#f59e0b" stroke="#fff" strokeWidth={2} />
      <text x={x2} y={y2 + h2 / 2 + 5} fontSize={13} fontWeight={700} fill="#fff" textAnchor="middle">
        m₂
      </text>
      {o.forces && (
        <g>
          <Vecteur x={x1} y={y1 + h1 / 2} dx={0} dy={P1 * ks.kF} couleur={CS.poids} symbole="P₁" />
          <Vecteur x={x1} y={y1} dx={0} dy={-tr.T * ks.kF} couleur={CS.tension} symbole="T" />
          <Vecteur x={x2} y={y2 + h2 / 2} dx={0} dy={P2 * ks.kF} couleur={CS.poids} symbole="P₂" />
          <Vecteur x={x2} y={y2} dx={0} dy={-tr.T * ks.kF} couleur={CS.tension} symbole="T" />
        </g>
      )}
      {o.vitesse && (
        <g>
          <Vecteur x={x1 - h1 / 2 - 18} y={y1 + h1 / 2} dx={0} dy={-v2 * ks.kV} couleur={CS.vitesse} symbole="v₁" />
          <Vecteur x={x2 + h2 / 2 + 18} y={y2 + h2 / 2} dx={0} dy={v2 * ks.kV} couleur={CS.vitesse} symbole="v₂" />
        </g>
      )}
      {o.acceleration && (
        <g>
          <Vecteur x={x1 - h1 / 2 - 44} y={y1 + h1 / 2} dx={0} dy={-a2 * ks.kA} couleur={CS.acceleration} symbole="a₁" />
          <Vecteur x={x2 + h2 / 2 + 44} y={y2 + h2 / 2} dx={0} dy={a2 * ks.kA} couleur={CS.acceleration} symbole="a₂" />
        </g>
      )}
    </svg>
  );
}

function Atwood({ initial = ATWOOD_APP_DEFAUT }: { initial?: ParamsAtwoodApp }) {
  const [p, setP] = useState<ParamsAtwoodApp>(initial);
  const [scen, setScen] = useState<string | null>(null);
  const [o, setO] = useState({ forces: true, vitesse: true, acceleration: true });
  const [lignes, setLignes] = useState<LigneReleve[]>([]);
  const tr = useMemo(() => trajetAtwoodApp(p), [p]);
  const duree = Math.max(tr.tFin, 0.05);
  const h = useHorloge(duree);
  const t = h.t;
  const a = tr.a;
  const T = tr.T;
  const ks = useMemo(() => ({ kF: 56 / Math.max(p.m1 * p.g, p.m2 * p.g, 0.1), kV: 54 / Math.max(Math.abs(tr.v(duree)), 1), kA: 54 / Math.max(Math.abs(a), 1) }), [p, tr, duree, a]);
  const maj = (m: Partial<ParamsAtwoodApp>) => {
    setP((q) => ({ ...q, ...m }));
    setScen(null);
    h.arreter();
  };
  const choisir = (id: string) => {
    const s = SCEN_ATWOOD.find((x) => x.id === id);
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
  const releve = () => setLignes((l) => (l.length >= MAX_RELEVES ? l : [...l, { m1: p.m1, m2: p.m2, a, T }]));
  const bm1 = elargir(p.m1, 0.1, 2);
  const bm2 = elargir(p.m2, 0.1, 2);
  const sens = Math.abs(a) < 1e-9 ? "équilibre" : a > 0 ? "m₂ descend, m₁ monte" : "m₁ descend, m₂ monte";
  const etapes = [
    { titre: "Système et hypothèses", contenu: <p>Deux solides m₁ et m₂ reliés par un fil inextensible de masse négligeable, poulie idéale (sans frottement ni inertie), fil tendu. Les deux solides ont donc la même accélération en valeur absolue, et la même tension T s&apos;exerce des deux côtés.</p> },
    { titre: "Axe et forces", contenu: <p>Axe vertical orienté vers le bas pour m₂ (et vers le haut pour m₁) : a est positive quand m₂ descend. Forces sur chaque solide : son poids et la tension du fil.</p> },
    { titre: "Théorème du centre d'inertie", contenu: <Tex bloc expr={String.raw`m_2 g - T = m_2 a \qquad T - m_1 g = m_1 a`} /> },
    { titre: "Résolution", contenu: <Tex bloc expr={String.raw`a = \dfrac{(m_2 - m_1)\,g}{m_1 + m_2}\qquad T = \dfrac{2\,m_1 m_2\,g}{m_1 + m_2}`} /> },
    { titre: "Application numérique", contenu: <Tex bloc expr={String.raw`a = \dfrac{(${fmt(p.m2, 2)} - ${fmt(p.m1, 2)})\times ${fmt(p.g, 2)}}{${fmt(p.m1 + p.m2, 2)}} = ${fmt(a, 3)}\ \text{m/s}^2 \qquad T = ${fmt(T, 3)}\ \text{N}`} /> },
  ];
  return (
    <CadreExperience
      titre="Machine d'Atwood"
      icone={<IconScale size={20} aria-hidden="true" className="text-violet-600" />}
      principe={
        <>
          Deux masses reliées par un fil sur une poulie : <b>a = (m₂ − m₁) g / (m₁ + m₂)</b>. La tension T n&apos;est égale ni à m₁ g ni à m₂ g, sauf si les masses sont égales.
        </>
      }
      scene={
        <>
          <ZoneScene>{(W) => <SceneAtwood W={W} p={p} t={t} tr={tr} o={o} ks={ks} />}</ZoneScene>
          <Legende
            elements={[
              ...(o.forces ? [{ symbole: "P", libelle: "poids", couleur: CS.poids }, { symbole: "T", libelle: "tension du fil", couleur: CS.tension }] : []),
              ...(o.vitesse ? [{ symbole: "v", libelle: "vitesse", couleur: CS.vitesse }] : []),
              ...(o.acceleration ? [{ symbole: "a", libelle: "accélération", couleur: CS.acceleration }] : []),
            ]}
          />
          <Echelles
            items={[
              ...(o.forces ? [{ k: ks.kF, unite: "N", couleur: CS.poids, libelle: "Forces" }] : []),
              ...(o.vitesse ? [{ k: ks.kV, unite: "m/s", couleur: CS.vitesse, libelle: "Vitesse" }] : []),
              ...(o.acceleration ? [{ k: ks.kA, unite: "m/s²", couleur: CS.acceleration, libelle: "Accélération" }] : []),
            ]}
          />
        </>
      }
      commandes={<CommandesLecture h={h} duree={duree} onReinitialiser={reprendre} />}
      scenarios={SCEN_ATWOOD.map(({ id, libelle }) => ({ id, libelle }))}
      scenarioActif={scen}
      onScenario={choisir}
      onReprendre={reprendre}
      alerte={
        tr.butee ? (
          <p role="status" className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-sky-900">
            Une masse atteint le sol ou la poulie à t = {fmt(tr.tFin, 2)} s (course disponible {fmt(p.course, 1)} m) : l&apos;expérience s&apos;arrête, le modèle du fil tendu ne s&apos;applique plus au-delà.
          </p>
        ) : undefined
      }
      parametres={
        <>
          <Curseur etiquette="Masse m₁" valeur={p.m1} min={bm1.min} max={bm1.max} pas={0.05} onChange={(v) => maj({ m1: v })} unite="kg" />
          <Curseur etiquette="Masse m₂" valeur={p.m2} min={bm2.min} max={bm2.max} pas={0.05} onChange={(v) => maj({ m2: v })} unite="kg" />
          <Curseur etiquette="Course disponible" valeur={p.course} min={0.2} max={5} pas={0.1} onChange={(v) => maj({ course: v })} unite="m" decimales={1} />
          <Curseur etiquette="Pesanteur g" valeur={p.g} min={1} max={20} pas={0.01} onChange={(v) => maj({ g: v })} unite="m/s²" />
        </>
      }
      options={
        <>
          <Interrupteur etiquette="Poids et tensions" coche={o.forces} onChange={(c) => setO((q) => ({ ...q, forces: c }))} />
          <Interrupteur etiquette="Vitesses" coche={o.vitesse} onChange={(c) => setO((q) => ({ ...q, vitesse: c }))} />
          <Interrupteur etiquette="Accélérations" coche={o.acceleration} onChange={(c) => setO((q) => ({ ...q, acceleration: c }))} />
        </>
      }
      resultats={
        <GrilleResultats>
          <Valeur etiquette="Mouvement">{sens}</Valeur>
          <Valeur etiquette="Accélération a (axe vers le bas pour m₂)">{fmt(a, 3)} m/s²</Valeur>
          <Valeur etiquette="Tension du fil T">{fmt(T, 3)} N</Valeur>
          <Valeur etiquette="Poids m₁ g">{fmt(p.m1 * p.g, 3)} N</Valeur>
          <Valeur etiquette="Poids m₂ g">{fmt(p.m2 * p.g, 3)} N</Valeur>
          <Valeur etiquette="Déplacement de m₂ (vers le bas)">{fmt(tr.x(t), 3)} m</Valeur>
          <Valeur etiquette="Vitesse de m₂ (vers le bas)">{fmt(tr.v(t), 3)} m/s</Valeur>
        </GrilleResultats>
      }
      graphiques={
        <GrilleGraphiques>
          <Graphique compact adaptatif titre="Déplacement de m₂ x(t)" unite="m" series={[{ f: tr.x, couleur: CS.profond, libelle: "x₂ = −x₁" }]} duree={duree} t={t} onT={(u) => { h.pause(); h.setT(u); }} />
          <Graphique compact adaptatif titre="Vitesse v(t)" unite="m/s" series={[{ f: tr.v, couleur: CS.vitesse, libelle: "v₂ = −v₁" }]} duree={duree} t={t} onT={(u) => { h.pause(); h.setT(u); }} />
          <Graphique compact adaptatif titre="Accélération a(t)" unite="m/s²" series={[{ f: () => a, couleur: CS.acceleration, libelle: "a₂ = −a₁" }]} duree={duree} t={t} onT={(u) => { h.pause(); h.setT(u); }} />
          <Graphique
            compact
            adaptatif
            titre="Tension T(t) et poids"
            unite="N"
            series={[
              { f: () => T, couleur: CS.tension, libelle: "T" },
              { f: () => p.m1 * p.g, couleur: CS.poids, libelle: "m₁ g", pointille: true },
              { f: () => p.m2 * p.g, couleur: CS.forceB, libelle: "m₂ g", pointille: true },
            ]}
            duree={duree}
            t={t}
            onT={(u) => { h.pause(); h.setT(u); }}
          />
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
              Fais varier m₁ et m₂, relève <b>a</b> et <b>T</b> : compare T à m₁ g et m₂ g, et vérifie que a ne dépend que du rapport (m₂ − m₁) / (m₁ + m₂).
            </>
          }
        />
      }
      activites={<ActivitesGuidees activites={activitesAtwood()} appliquer={(r) => maj(r)} etiquettes={ETIQ_ATWOOD} />}
      etapes={etapes}
    />
  );
}

// ===========================================================================================================================
// Chariot et masse suspendue
// ===========================================================================================================================

const SCEN_CHARIOT: Array<{ id: string; libelle: string; params: Partial<ParamsChariot> }> = [
  { id: "libre", libelle: "Sans frottement", params: { m1: 0.5, m2: 0.2, mus: 0, muk: 0, v0: 0, longueur: 2, hauteur: 1.5 } },
  { id: "repos", libelle: "Maintenu au repos", params: { m1: 0.5, m2: 0.2, mus: 0.5, muk: 0.4, v0: 0, longueur: 2, hauteur: 1.5 } },
  { id: "glisse", libelle: "Glissement", params: { m1: 0.5, m2: 0.2, mus: 0.2, muk: 0.2, v0: 0, longueur: 2, hauteur: 1.5 } },
  { id: "arriere", libelle: "Lancé vers l'arrière", params: { m1: 0.5, m2: 0.2, mus: 0.2, muk: 0.2, v0: -1.5, longueur: 2, hauteur: 1.5 } },
];
const ETIQ_CHARIOT: Record<string, string> = { m1: "m₁ = {v} kg", m2: "m₂ = {v} kg", mus: "μs = {v}", muk: "μc = {v}", g: "g = {v} m/s²", v0: "v₀ = {v} m/s" };
const COULEUR_F = CS.force;

function SceneChariot({ W, p, t, tr, o, ks }: { W: number; p: ParamsChariot; t: number; tr: ReturnType<typeof trajetChariot>; o: { forces: boolean; vitesse: boolean; acceleration: boolean }; ks: { kF: number; kV: number; kA: number } }) {
  const etroit = W < 420;
  const Xp = W - (etroit ? 46 : 56); // axe de la poulie
  const X0 = 16;
  const wC = etroit ? 64 : 84;
  const hC = etroit ? 40 : 48;
  const k = Math.min((Xp - X0 - wC - 14) / (p.longueur + RECUL_TABLE), 150 / Math.max(p.hauteur, 0.5));
  const xTable = Xp - 14 - (p.longueur + RECUL_TABLE) * k - wC - 4;
  const x = tr.x(t);
  const v = tr.v(t);
  const a = tr.a(t);
  const T = tr.T(t);
  const f = tr.f(t);
  const regime = tr.regime(t);
  const yTable = 112;
  const rightC = Xp - 14 - (p.longueur - x) * k; // face avant du chariot
  const leftC = rightC - wC;
  const cxC = (leftC + rightC) / 2;
  const hB = masseVersTaille(p.m2);
  const yB = yTable + 38 + x * k; // haut de B
  const sol = yTable + 38 + Math.max(p.hauteur, 0.5) * k + hB + 8;
  const H = Math.round(sol + 26);
  const P1 = p.m1 * p.g;
  const P2 = p.m2 * p.g;
  const yCtop = yTable - hC;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`Chariot de ${fmt(p.m1, 2)} kg sur une table, relié par un fil passant sur une poulie à un solide suspendu de ${fmt(p.m2, 2)} kg ; à t = ${fmt(t)} s, déplacement ${fmt(x, 2)} m, vitesse ${fmt(v, 2)} m/s, accélération ${fmt(a, 2)} m/s², tension ${fmt(T, 2)} N`} className="block h-auto w-full max-w-full select-none rounded-xl border border-[#dbe7ff] bg-gradient-to-b from-[#f4f8ff] to-white">
      <text x={12} y={20} fontSize={14} fontWeight={700} fill={CS.profond}>
        t = {fmt(t)} s
      </text>
      {/* table, poulie, sol */}
      <rect x={xTable} y={yTable} width={Xp - xTable - 4} height={14} fill="#cbd5e1" stroke="#475569" strokeWidth={1.8} />
      <circle cx={Xp} cy={yTable + 2} r={16} fill="#e2e8f0" stroke="#334155" strokeWidth={2.2} />
      <circle cx={Xp} cy={yTable + 2} r={3} fill="#334155" />
      <line x1={14} y1={sol} x2={W - 14} y2={sol} stroke="#334155" strokeWidth={2.4} />
      {/* fil : horizontal puis vertical, longueur constante */}
      <line x1={rightC} y1={yTable - 14} x2={Xp} y2={yTable - 14} stroke="#475569" strokeWidth={1.8} />
      <path d={`M${Xp} ${yTable - 14} A 16 16 0 0 1 ${Xp + 16} ${yTable + 2}`} fill="none" stroke="#475569" strokeWidth={1.8} />
      <line x1={Xp + 16} y1={yTable + 2} x2={Xp + 16} y2={yB} stroke="#475569" strokeWidth={1.8} />
      {/* chariot A */}
      <rect x={leftC} y={yCtop} width={wC} height={hC} rx={5} fill="#3b82f6" stroke="#fff" strokeWidth={2} />
      <text x={cxC} y={yCtop + hC / 2 + 5} fontSize={14} fontWeight={700} fill="#fff" textAnchor="middle">
        A
      </text>
      <circle cx={leftC + 12} cy={yTable + 5} r={4} fill="#334155" />
      <circle cx={rightC - 12} cy={yTable + 5} r={4} fill="#334155" />
      {/* solide B */}
      <rect x={Xp + 16 - hB / 2} y={yB} width={hB} height={hB} rx={5} fill="#f59e0b" stroke="#fff" strokeWidth={2} />
      <text x={Xp + 16} y={yB + hB / 2 + 5} fontSize={14} fontWeight={700} fill="#fff" textAnchor="middle">
        B
      </text>
      {o.forces && (
        <g>
          <Vecteur x={cxC + 8} y={yCtop + hC / 2} dx={0} dy={P1 * ks.kF} couleur={CS.poids} symbole="P₁" />
          <Vecteur x={cxC - 8} y={yTable} dx={0} dy={-P1 * ks.kF} couleur={CS.normale} symbole="N" />
          <Vecteur x={rightC} y={yTable - 14} dx={T * ks.kF} dy={0} couleur={CS.tension} symbole="T" />
          {Math.abs(f) > 1e-9 && <Vecteur x={cxC} y={yTable - 2} dx={f * ks.kF} dy={0} couleur={COULEUR_F} symbole="f" />}
          <Vecteur x={Xp + 16 + 12} y={yB + hB / 2} dx={0} dy={P2 * ks.kF} couleur={CS.poids} symbole="P₂" />
          <Vecteur x={Xp + 16 - 12} y={yB} dx={0} dy={-T * ks.kF} couleur={CS.tension} symbole="T" />
        </g>
      )}
      {o.vitesse && <Vecteur x={cxC} y={yCtop - 14} dx={v * ks.kV} dy={0} couleur={CS.vitesse} symbole="v" />}
      {o.acceleration && <Vecteur x={cxC} y={yCtop - 34} dx={a * ks.kA} dy={0} couleur={CS.acceleration} symbole="a" />}
      <text x={14} y={H - 8} fontSize={13} fill="#475569">
        {regime === "bloque" ? "maintenu au repos" : regime === "glissement" ? "glissement" : ""}
      </text>
    </svg>
  );
}

function Chariot({ initial = CHARIOT_DEFAUT }: { initial?: ParamsChariot }) {
  const [p, setP] = useState<ParamsChariot>(initial);
  const [scen, setScen] = useState<string | null>(null);
  const [o, setO] = useState({ forces: true, vitesse: true, acceleration: true });
  const [lignes, setLignes] = useState<LigneReleve[]>([]);
  const tr = useMemo(() => trajetChariot(p), [p]);
  const duree = Math.max(tr.tFin, 0.05);
  const h = useHorloge(duree);
  const t = h.t;
  const a = tr.a(t);
  const T = tr.T(t);
  const f = tr.f(t);
  const regime = tr.regime(t);
  const ks = useMemo(() => {
    let vm = 1;
    let am = 1;
    let Tm = 0.1;
    for (let i = 0; i <= 40; i++) {
      const u = (duree * i) / 40;
      vm = Math.max(vm, Math.abs(tr.v(u)));
      am = Math.max(am, Math.abs(tr.a(u)));
      Tm = Math.max(Tm, tr.T(u));
    }
    return { kF: 40 / Math.max(p.m1 * p.g, p.m2 * p.g, Tm), kV: 50 / vm, kA: 50 / am };
  }, [p, tr, duree]);
  const maj = (m: Partial<ParamsChariot>) => {
    setP((q) => {
      const n = { ...q, ...m };
      n.muk = Math.min(n.muk, n.mus);
      return n;
    });
    setScen(null);
    h.arreter();
  };
  const choisir = (id: string) => {
    const s = SCEN_CHARIOT.find((x) => x.id === id);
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
  const releve = () => setLignes((l) => (l.length >= MAX_RELEVES ? l : [...l, { m1: p.m1, m2: p.m2, a, T }]));
  const frott = p.mus > 0 || p.muk > 0;
  const seuil = masseMinimaleSuspendue(p);
  const demarre = chariotDemarre(p);
  const etat = regime === "glissement" ? "Glissement" : regime === "bloque" ? "Maintenu au repos" : "Au repos";
  const bm1 = elargir(p.m1, 0.1, 2);
  const bm2 = elargir(p.m2, 0.05, 1);
  const course = courseAvantChariot(p);
  const etapes = [
    { titre: "Système et hypothèses", contenu: <p>Chariot A (masse m₁) sur une table horizontale, solide B (masse m₂) suspendu par un fil inextensible de masse négligeable passant sur une poulie idéale. Le fil reste tendu : A et B ont la même vitesse (en module) et la même accélération.</p> },
    { titre: "Axes", contenu: <p>Axe horizontal orienté vers la poulie pour A, axe vertical orienté vers le bas pour B : la même valeur algébrique a convient pour les deux solides.</p> },
    {
      titre: "Théorème du centre d'inertie",
      contenu: frott ? (
        <>
          <Tex bloc expr={String.raw`\text{chariot : } T + f = m_1 a \qquad \text{solide B : } m_2 g - T = m_2 a`} />
          <p>Au repos : f est le frottement statique, |f| ≤ μs m₁ g. En glissement vers la poulie : f = −μc m₁ g.</p>
        </>
      ) : (
        <Tex bloc expr={String.raw`T = m_1 a \qquad m_2 g - T = m_2 a`} />
      ),
    },
    {
      titre: "Résolution",
      contenu: frott ? (
        <>
          <Tex bloc expr={String.raw`\text{maintien au repos si } m_2 g \le \mu_s m_1 g \;\Rightarrow\; a = 0,\; T = m_2 g`} />
          <Tex bloc expr={String.raw`\text{glissement : } a = \dfrac{m_2 g - \mu_c m_1 g}{m_1 + m_2},\qquad T = m_1 a + \mu_c m_1 g`} />
        </>
      ) : (
        <Tex bloc expr={String.raw`a = \dfrac{m_2\,g}{m_1 + m_2}\qquad T = \dfrac{m_1 m_2\,g}{m_1 + m_2}`} />
      ),
    },
    {
      titre: "Application numérique",
      contenu: frott && !demarre ? (
        <Tex bloc expr={String.raw`m_2 = ${fmt(p.m2, 2)}\ \text{kg} \le \mu_s m_1 = ${fmt(seuil, 3)}\ \text{kg} \;\Rightarrow\; a = 0,\ T = m_2 g = ${fmt(p.m2 * p.g, 2)}\ \text{N}`} />
      ) : (
        <Tex bloc expr={String.raw`a = ${fmt(frott ? accelerationChariotGlissement(p) : (p.m2 * p.g) / (p.m1 + p.m2), 3)}\ \text{m/s}^2`} />
      ),
    },
  ];
  return (
    <CadreExperience
      titre="Chariot et masse suspendue"
      icone={<IconScale size={20} aria-hidden="true" className="text-violet-600" />}
      principe={
        <>
          Le poids de B met en mouvement le chariot A : <b>a = m₂ g / (m₁ + m₂)</b> sans frottement. Avec frottement, le chariot reste immobile tant que <b>m₂ ≤ μs m₁</b>.
        </>
      }
      scene={
        <>
          <ZoneScene>{(W) => <SceneChariot W={W} p={p} t={t} tr={tr} o={o} ks={ks} />}</ZoneScene>
          <Legende
            elements={[
              ...(o.forces
                ? [
                    { symbole: "P", libelle: "poids", couleur: CS.poids },
                    { symbole: "N", libelle: "réaction normale de la table", couleur: CS.normale },
                    { symbole: "T", libelle: "tension du fil", couleur: CS.tension },
                    ...(frott ? [{ symbole: "f", libelle: "frottement", couleur: COULEUR_F }] : []),
                  ]
                : []),
              ...(o.vitesse ? [{ symbole: "v", libelle: "vitesse", couleur: CS.vitesse }] : []),
              ...(o.acceleration ? [{ symbole: "a", libelle: "accélération", couleur: CS.acceleration }] : []),
            ]}
          />
          <Echelles
            items={[
              ...(o.forces ? [{ k: ks.kF, unite: "N", couleur: CS.poids, libelle: "Forces" }] : []),
              ...(o.vitesse ? [{ k: ks.kV, unite: "m/s", couleur: CS.vitesse, libelle: "Vitesse" }] : []),
              ...(o.acceleration ? [{ k: ks.kA, unite: "m/s²", couleur: CS.acceleration, libelle: "Accélération" }] : []),
            ]}
          />
        </>
      }
      commandes={<CommandesLecture h={h} duree={duree} onReinitialiser={reprendre} />}
      scenarios={SCEN_CHARIOT.map(({ id, libelle }) => ({ id, libelle }))}
      scenarioActif={scen}
      onScenario={choisir}
      onReprendre={reprendre}
      alerte={
        tr.fin !== "duree" ? (
          <p role="status" className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-sky-900">
            {tr.fin === "butee-max"
              ? `Le chariot atteint la poulie ou B atteint le sol à t = ${fmt(tr.tFin, 2)} s (course ${fmt(course, 2)} m) : l'expérience s'arrête.`
              : `Le chariot atteint le bord arrière de la table (recul de ${fmt(RECUL_TABLE, 1)} m) à t = ${fmt(tr.tFin, 2)} s : l'expérience s'arrête.`}
          </p>
        ) : frott && !demarre && Math.abs(p.v0) < 1e-9 ? (
          <p role="status" className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-sky-900">
            m₂ = {fmt(p.m2, 2)} kg ne dépasse pas μs m₁ = {fmt(seuil, 3)} kg : le frottement statique équilibre la tension, le chariot reste immobile (a = 0, T = m₂ g).
          </p>
        ) : undefined
      }
      parametres={
        <>
          <Curseur etiquette="Masse du chariot m₁" valeur={p.m1} min={bm1.min} max={bm1.max} pas={0.05} onChange={(v) => maj({ m1: v })} unite="kg" />
          <Curseur etiquette="Masse suspendue m₂" valeur={p.m2} min={bm2.min} max={bm2.max} pas={0.05} onChange={(v) => maj({ m2: v })} unite="kg" />
          <Curseur etiquette="Frottement statique μs" valeur={p.mus} min={0} max={1} pas={0.05} onChange={(v) => maj({ mus: v })} decimales={2} />
          <Curseur etiquette="Frottement cinétique μc (≤ μs)" valeur={p.muk} min={0} max={Math.max(p.mus, 0.05)} pas={0.05} onChange={(v) => maj({ muk: v })} decimales={2} />
          <Curseur etiquette="Vitesse initiale (+ vers la poulie)" valeur={p.v0} min={-3} max={3} pas={0.25} onChange={(v) => maj({ v0: v })} unite="m/s" decimales={2} />
          <Curseur etiquette="Distance chariot – poulie" valeur={p.longueur} min={0.5} max={6} pas={0.1} onChange={(v) => maj({ longueur: v })} unite="m" decimales={1} />
          <Curseur etiquette="Hauteur de chute de B" valeur={p.hauteur} min={0.5} max={4} pas={0.1} onChange={(v) => maj({ hauteur: v })} unite="m" decimales={1} />
          <Curseur etiquette="Pesanteur g" valeur={p.g} min={1} max={20} pas={0.01} onChange={(v) => maj({ g: v })} unite="m/s²" />
        </>
      }
      options={
        <>
          <Interrupteur etiquette="Forces" coche={o.forces} onChange={(c) => setO((q) => ({ ...q, forces: c }))} />
          <Interrupteur etiquette="Vitesse" coche={o.vitesse} onChange={(c) => setO((q) => ({ ...q, vitesse: c }))} />
          <Interrupteur etiquette="Accélération" coche={o.acceleration} onChange={(c) => setO((q) => ({ ...q, acceleration: c }))} />
        </>
      }
      resultats={
        <GrilleResultats>
          <Valeur etiquette="État">{etat}</Valeur>
          <Valeur etiquette="Accélération a">{fmt(a, 3)} m/s²</Valeur>
          <Valeur etiquette="Tension du fil T">{fmt(T, 3)} N</Valeur>
          <Valeur etiquette="Frottement f (sur le chariot)">{fmt(f, 3)} N</Valeur>
          <Valeur etiquette="Poids de B m₂ g">{fmt(p.m2 * p.g, 3)} N</Valeur>
          <Valeur etiquette="Seuil de démarrage μs m₁ g">{fmt(p.mus * p.m1 * p.g, 3)} N</Valeur>
          <Valeur etiquette="Déplacement x (vers la poulie)">{fmt(tr.x(t), 3)} m</Valeur>
          <Valeur etiquette="Vitesse v">{fmt(tr.v(t), 3)} m/s</Valeur>
        </GrilleResultats>
      }
      graphiques={
        <GrilleGraphiques>
          <Graphique compact adaptatif titre="Position x(t)" unite="m" series={[{ f: tr.x, couleur: CS.profond, libelle: "x (chariot) = descente de B" }]} duree={duree} t={t} onT={(u) => { h.pause(); h.setT(u); }} />
          <Graphique compact adaptatif titre="Vitesse v(t)" unite="m/s" series={[{ f: tr.v, couleur: CS.vitesse, libelle: "v" }]} duree={duree} t={t} onT={(u) => { h.pause(); h.setT(u); }} />
          <Graphique compact adaptatif titre="Accélération a(t)" unite="m/s²" series={[{ f: tr.a, couleur: CS.acceleration, libelle: "a" }]} duree={duree} t={t} onT={(u) => { h.pause(); h.setT(u); }} />
          <Graphique compact adaptatif titre="Tension T(t)" unite="N" series={[{ f: tr.T, couleur: CS.tension, libelle: "T" }, { f: () => p.m2 * p.g, couleur: CS.poids, libelle: "m₂ g", pointille: true }]} duree={duree} t={t} onT={(u) => { h.pause(); h.setT(u); }} />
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
              Sans frottement, relève <b>a</b> et <b>T</b> pour plusieurs couples (m₁, m₂) : T reste inférieure à m₂ g. Avec frottement, cherche la valeur de m₂ à partir de laquelle le chariot démarre (m₂ &gt; μs m₁).
            </>
          }
        />
      }
      activites={<ActivitesGuidees activites={activitesChariot()} appliquer={(r) => maj(r)} etiquettes={ETIQ_CHARIOT} />}
      etapes={etapes}
    />
  );
}

// ===========================================================================================================================
// Tuile « Poulies » : sélecteur de configuration
// ===========================================================================================================================

/** Tuile « Poulies » : une seule expérience est montée à la fois ; un sélecteur compact change de configuration. */
export default function PouliesExp({ configuration = "atwood", initialAtwood, initialChariot }: { configuration?: ConfigurationPoulies; initialAtwood?: ParamsAtwoodApp; initialChariot?: ParamsChariot }) {
  const [conf, setConf] = useState<ConfigurationPoulies>(configuration);
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div role="group" aria-label="Configuration des poulies" className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-fh-ardoise/80">Configuration :</span>
        <Pastille actif={conf === "atwood"} onClick={() => setConf("atwood")}>
          Machine d&apos;Atwood
        </Pastille>
        <Pastille actif={conf === "chariot"} onClick={() => setConf("chariot")}>
          Chariot et masse suspendue
        </Pastille>
      </div>
      {conf === "atwood" ? <Atwood initial={initialAtwood} /> : <Chariot initial={initialChariot} />}
    </div>
  );
}
