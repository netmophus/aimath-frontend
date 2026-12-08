"use client";

import { useMemo, useState } from "react";
import { IconArrowsExchange } from "@tabler/icons-react";

import {
  CHOC_DEFAUT,
  CHOC_DEMO6,
  LARGEUR_MOBILE,
  T_LIBERATION,
  bilanChoc,
  dureeChoc,
  etatChoc,
  type ParamsChoc,
} from "@/lib/dynamiqueSolide";
import { activitesChoc } from "@/lib/dynamiqueSolideActivites";
import { Alerte, Curseur, Graphique, Interrupteur, Legende, Pastille, Tex, Valeur, Vecteur, fmt, useHorloge } from "./ui";
import { CS } from "./couleurs";
import { ActivitesGuidees, CadreExperience, CommandesLecture, Echelles, GrilleGraphiques, GrilleResultats, MAX_RELEVES, ReleveMesures, ZoneScene, type ColonneReleve, type LigneReleve } from "./experience";

/** Couleur de la quantité de mouvement (charte des figures du cours). */
export const COULEUR_P = CS.quantite;
const COULEUR_1 = "#3b82f6";
const COULEUR_2 = "#f59e0b";

const SCENARIOS: Array<{ id: string; libelle: string; params: Partial<ParamsChoc> }> = [
  { id: "demo6", libelle: "Ressort (démo 6)", params: CHOC_DEMO6 },
  { id: "elastique", libelle: "Choc élastique", params: { mode: "collision", m1: 2, m2: 2, v1: 3, v2: 0, e: 1, ecart: 2 } },
  { id: "partiel", libelle: "Choc partiellement inélastique", params: { mode: "collision", m1: 2, m2: 4, v1: 6, v2: 0, e: 0.5, ecart: 2 } },
  { id: "mou", libelle: "Choc mou (accrochage)", params: { mode: "collision", m1: 2, m2: 4, v1: 6, v2: 0, e: 0, ecart: 2 } },
  { id: "inegal", libelle: "Masses inégales", params: { mode: "collision", m1: 1, m2: 4, v1: 3, v2: 0, e: 1, ecart: 2 } },
];

const ETIQUETTES_REGLAGES: Record<string, string> = { m1: "m gauche = {v} kg", m2: "m droite = {v} kg", v1: "v₁ = {v} m/s", v2: "v₂ = {v} m/s", e: "e = {v}", E: "E ressort = {v} J" };

const COLONNES: ColonneReleve[] = [
  { id: "m1", etiquette: "m₁", unite: "kg", decimales: 1 },
  { id: "m2", etiquette: "m₂", unite: "kg", decimales: 1 },
  { id: "pi", etiquette: "p avant", unite: "kg·m/s", decimales: 2 },
  { id: "pf", etiquette: "p après", unite: "kg·m/s", decimales: 2 },
  { id: "eci", etiquette: "Ec avant", unite: "J", decimales: 2 },
  { id: "ecf", etiquette: "Ec après", unite: "J", decimales: 2 },
];

const H = 304;
const PISTE = 150;
const HAUT = 42;

function ressort(x0: number, x1: number, y: number, n = 9, amp = 7): string {
  const pts = [`M${x0.toFixed(1)} ${y}`];
  for (let i = 1; i <= n; i++) pts.push(`L${(x0 + ((x1 - x0) * (i - 0.5)) / n).toFixed(1)} ${y + (i % 2 ? -amp : amp)}`);
  pts.push(`L${x1.toFixed(1)} ${y}`);
  return pts.join("");
}

interface Opts {
  vitesses: boolean;
  quantites: boolean;
  total: boolean;
}

function Scene({ W, p, t, o, fenetre, noms }: { W: number; p: ParamsChoc; t: number; o: Opts; fenetre: { min: number; max: number; kV: number; kP: number }; noms: Noms }) {
  const e = etatChoc(p, t);
  const b = bilanChoc(p);
  const pad = 28;
  const k = (W - 2 * pad) / (fenetre.max - fenetre.min);
  const X = (u: number) => pad + (u - fenetre.min) * k;
  const wpx = LARGEUR_MOBILE * k;
  const x1 = X(e.c1);
  const x2 = X(e.c2);
  const G = (p.m1 * e.c1 + p.m2 * e.c2) / (p.m1 + p.m2);
  const separation = p.mode === "separation";
  const libere = separation && t >= T_LIBERATION;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`Deux mobiles de ${fmt(p.m1, 1)} kg et ${fmt(p.m2, 1)} kg sur un banc à coussin d'air ; à t = ${fmt(t)} s, vitesses ${fmt(e.v1)} et ${fmt(e.v2)} mètres par seconde, quantité de mouvement totale ${fmt(e.p)} kilogramme mètre par seconde`} className="block h-auto w-full max-w-full select-none rounded-xl border border-[#dbe7ff] bg-gradient-to-b from-[#f4f8ff] to-white">
      <text x={12} y={24} fontSize={16} fontWeight={700} fill={CS.profond}>
        t = {fmt(t)} s
      </text>
      <line x1={10} y1={PISTE} x2={W - 10} y2={PISTE} stroke="#334155" strokeWidth={2.5} />
      {/* ressort */}
      {separation && !libere && <path d={ressort(x1 + wpx / 2, x2 - wpx / 2, PISTE - HAUT / 2, 7, 6)} fill="none" stroke="#334155" strokeWidth={2.4} strokeLinejoin="round" />}
      {separation && libere && <path d={ressort(x2 - wpx / 2 - 22, x2 - wpx / 2, PISTE - HAUT / 2, 4, 5)} fill="none" stroke="#334155" strokeWidth={2.4} strokeLinejoin="round" />}
      {/* mobiles */}
      <rect x={x1 - wpx / 2} y={PISTE - HAUT} width={wpx} height={HAUT} rx={5} fill={COULEUR_1} stroke="#fff" strokeWidth={2} />
      <rect x={x2 - wpx / 2} y={PISTE - HAUT} width={wpx} height={HAUT} rx={5} fill={COULEUR_2} stroke="#fff" strokeWidth={2} />
      <text x={x1} y={PISTE - HAUT / 2 + 5} fontSize={14} fontWeight={700} fill="#fff" textAnchor="middle">
        {fmt(p.m1, 1)}{wpx >= 50 ? " kg" : ""}
      </text>
      <text x={x2} y={PISTE - HAUT / 2 + 5} fontSize={14} fontWeight={700} fill="#1e293b" textAnchor="middle">
        {fmt(p.m2, 1)}{wpx >= 50 ? " kg" : ""}
      </text>
      {[x1 - wpx / 3, x1 + wpx / 3, x2 - wpx / 3, x2 + wpx / 3].map((cx, i) => (
        <circle key={i} cx={cx} cy={PISTE + 6} r={5} fill="#334155" />
      ))}
      <text x={x1} y={PISTE - HAUT - 6} fontSize={13} fontWeight={700} fill={COULEUR_1} textAnchor="middle" />
      {/* centre d'inertie du système */}
      <g>
        <circle cx={X(G)} cy={PISTE + 20} r={5} fill="#fff" stroke={CS.profond} strokeWidth={2} />
        <text x={X(G)} y={PISTE + 42} fontSize={13} fontWeight={700} fill={CS.profond} textAnchor="middle">
          G
        </text>
      </g>
      {o.vitesses && (
        <g>
          <Vecteur x={x1} y={PISTE - HAUT - 30} dx={e.v1 * fenetre.kV} dy={0} couleur={CS.vitesse} symbole={noms.s("v", 0)} />
          <Vecteur x={x2} y={PISTE - HAUT - 56} dx={e.v2 * fenetre.kV} dy={0} couleur={CS.vitesse} symbole={noms.s("v", 1)} />
        </g>
      )}
      {o.quantites && (
        <g>
          <Vecteur x={x1} y={PISTE + 62} dx={e.p1 * fenetre.kP} dy={0} couleur={COULEUR_P} symbole={noms.s("p", 0)} />
          <Vecteur x={x2} y={PISTE + 86} dx={e.p2 * fenetre.kP} dy={0} couleur={COULEUR_P} symbole={noms.s("p", 1)} />
        </g>
      )}
      {o.total && <Vecteur x={X(G)} y={PISTE + 112} dx={e.p * fenetre.kP} dy={0} couleur={CS.profond} symbole="p" />}
      {e.enContact && (
        <text x={(x1 + x2) / 2} y={PISTE - HAUT - 8} fontSize={13} fontWeight={700} fill="#475569" textAnchor="middle">
          ensemble
        </text>
      )}
      {b.existe ? null : (
        <text x={W - 14} y={24} fontSize={13} fill="#be123c" textAnchor="end">
          pas de choc
        </text>
      )}
    </svg>
  );
}

/** Noms des mobiles : 1 et 2 pour les collisions ; B (gauche) et A (droite) pour la séparation par ressort de la démonstration 6. */
interface Noms {
  s: (base: string, cote: 0 | 1) => string;
  nom: (cote: 0 | 1) => string;
}
const nomsDe = (separation: boolean): Noms => ({
  s: (base, cote) => (separation ? `${base}${cote === 0 ? "_B" : "_A"}` : `${base}${cote === 0 ? "₁" : "₂"}`),
  nom: (cote) => (separation ? (cote === 0 ? "B" : "A") : cote === 0 ? "1" : "2"),
});

export default function QuantiteMouvement({ initial = CHOC_DEFAUT, plage = { v: 6, ecart: 5 } }: { initial?: ParamsChoc; plage?: { v: number; ecart: number } }) {
  const [p, setP] = useState<ParamsChoc>(initial);
  const [scen, setScen] = useState<string | null>(null);
  const [o, setO] = useState<Opts>({ vitesses: true, quantites: true, total: true });
  const [lignes, setLignes] = useState<LigneReleve[]>([]);
  const duree = dureeChoc(p);
  const h = useHorloge(duree);
  const t = h.t;
  const b = useMemo(() => bilanChoc(p), [p]);
  const fenetre = useMemo(() => {
    let min = Infinity;
    let max = -Infinity;
    let vm = 1;
    let pm = 1;
    for (let i = 0; i <= 80; i++) {
      const s = etatChoc(p, (duree * i) / 80);
      min = Math.min(min, s.c1 - LARGEUR_MOBILE / 2);
      max = Math.max(max, s.c2 + LARGEUR_MOBILE / 2);
      vm = Math.max(vm, Math.abs(s.v1), Math.abs(s.v2));
      pm = Math.max(pm, Math.abs(s.p1), Math.abs(s.p2), Math.abs(s.p));
    }
    const marge = 0.5;
    min -= marge;
    max += marge;
    if (max - min < 6) {
      const c = (max + min) / 2;
      min = c - 3;
      max = c + 3;
    }
    return { min, max, kV: 56 / vm, kP: 56 / pm };
  }, [p, duree]);
  const maj = (m: Partial<ParamsChoc>) => {
    setP((q) => {
      const r = { ...q, ...m };
      if (r.mode === "separation") r.v2 = r.v1; // avant la libération, les deux mobiles ont la même vitesse
      return r;
    });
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

  const e = etatChoc(p, t);
  const separation = p.mode === "separation";
  const noms = nomsDe(separation);
  const releve = () => setLignes((l) => (l.length >= MAX_RELEVES ? l : [...l, { m1: p.m1, m2: p.m2, pi: b.pAvant, pf: b.pApres, eci: b.EcAvant, ecf: b.EcApres }]));
  const NATURE: Record<typeof b.nature, string> = {
    elastique: "Choc élastique : p et Ec conservées",
    inelastique: "Choc inélastique : p conservée, Ec diminue",
    "parfaitement-inelastique": "Choc mou : les mobiles restent collés, p conservée, Ec diminue",
    separation: "Séparation : p conservée, l'énergie du ressort devient de l'énergie cinétique",
    "aucun-choc": "Pas de choc : les mobiles ne se rapprochent pas",
  };

  const etapes = [
    { titre: "Système", contenu: <p>Le système {"{"}mobile 1 + mobile 2{"}"} : les forces d&apos;interaction sont intérieures. Le banc à coussin d&apos;air supprime les frottements : le poids et la réaction se compensent, donc ΣF_ext = 0 (système pseudo-isolé).</p> },
    { titre: "Conséquence", contenu: <Tex bloc expr={String.raw`\sum \vec F_{\mathrm{ext}} = \dfrac{d\vec p}{dt} = \vec 0 \;\Rightarrow\; \vec p = \vec p_1 + \vec p_2 = \overrightarrow{\text{cte}}`} /> },
    {
      titre: "Avant et après",
      contenu: (
        <>
          <Tex bloc expr={String.raw`m_1 v_1 + m_2 v_2 = m_1 v_1' + m_2 v_2'`} />
          <Tex bloc expr={String.raw`${fmt(p.m1, 1)}\times ${fmt(b.v1avant, 2)} + ${fmt(p.m2, 1)}\times ${fmt(b.v2avant, 2)} = ${fmt(b.pAvant, 2)}\ \text{kg·m/s}`} />
          <Tex bloc expr={String.raw`${fmt(p.m1, 1)}\times ${fmt(b.v1apres, 2)} + ${fmt(p.m2, 1)}\times ${fmt(b.v2apres, 2)} = ${fmt(b.pApres, 2)}\ \text{kg·m/s}`} />
        </>
      ),
    },
    {
      titre: "Énergie cinétique",
      contenu: (
        <>
          <Tex bloc expr={String.raw`E_c = ${fmt(b.EcAvant, 2)}\ \text{J} \;\to\; ${fmt(b.EcApres, 2)}\ \text{J} \quad (\Delta E_c = ${fmt(b.deltaEc, 2)}\ \text{J})`} />
          <p>{NATURE[b.nature]}.</p>
        </>
      ),
    },
    { titre: "Centre d'inertie", contenu: <p>La vitesse du centre d&apos;inertie G, v_G = p / (m₁ + m₂) = {fmt(b.vG, 2)} m/s, ne change ni pendant ni après l&apos;interaction.</p> },
  ];

  return (
    <CadreExperience
      titre="Conservation de la quantité de mouvement"
      icone={<IconArrowsExchange size={20} aria-hidden="true" className="text-[#2563EB]" />}
      principe={
        <>
          Pour un système isolé, la quantité de mouvement totale <b>p = m₁v₁ + m₂v₂</b> reste constante, que le choc soit élastique ou non ; seule l&apos;énergie cinétique peut varier.
        </>
      }
      scene={
        <>
          <ZoneScene>{(W) => <Scene W={W} p={p} t={t} o={o} fenetre={fenetre} noms={noms} />}</ZoneScene>
          <Legende
            elements={[
              { symbole: "v", libelle: "vitesse", couleur: CS.vitesse },
              { symbole: "p", libelle: "quantité de mouvement d'un mobile", couleur: COULEUR_P },
              { symbole: "p tot.", libelle: "quantité de mouvement totale", couleur: CS.profond },
            ]}
          />
          <Echelles
            items={[
              ...(o.vitesses ? [{ k: fenetre.kV, unite: "m/s", couleur: CS.vitesse, libelle: "Vitesse" }] : []),
              ...(o.quantites || o.total ? [{ k: fenetre.kP, unite: "kg·m/s", couleur: COULEUR_P, libelle: "p" }] : []),
            ]}
          />
        </>
      }
      commandes={<CommandesLecture h={h} duree={duree} onReinitialiser={reprendre} />}
      scenarios={SCENARIOS.map(({ id, libelle }) => ({ id, libelle }))}
      scenarioActif={scen}
      onScenario={choisir}
      onReprendre={reprendre}
      alerte={!b.existe ? <Alerte ton="info">Le mobile 1 ne rattrape pas le mobile 2 (v₁ ≤ v₂) : il n&apos;y a pas de choc. Augmente v₁ ou diminue v₂.</Alerte> : undefined}
      parametres={
        <>
          <div className="flex min-w-0 flex-col gap-1.5">
            <span className="text-xs font-semibold text-fh-ardoise/80">Situation</span>
            <div role="group" aria-label="Situation" className="flex flex-wrap gap-2">
              <Pastille actif={!separation} onClick={() => maj({ mode: "collision" })}>
                Collision
              </Pastille>
              <Pastille actif={separation} onClick={() => maj({ mode: "separation" })}>
                Séparation
              </Pastille>
            </div>
          </div>
          <Curseur etiquette={`Masse ${noms.s("m", 0)} (mobile de gauche)`} valeur={p.m1} min={0.5} max={10} pas={0.5} onChange={(v) => maj({ m1: v })} unite="kg" decimales={1} />
          <Curseur etiquette={`Masse ${noms.s("m", 1)} (mobile de droite)`} valeur={p.m2} min={0.5} max={10} pas={0.5} onChange={(v) => maj({ m2: v })} unite="kg" decimales={1} />
          {separation ? (
            <>
              <Curseur etiquette="Vitesse initiale commune" valeur={p.v1} min={-4} max={4} pas={0.5} onChange={(v) => maj({ v1: v })} unite="m/s" decimales={1} />
              <Curseur etiquette="Énergie du ressort" valeur={p.E} min={0.5} max={50} pas={0.5} onChange={(v) => maj({ E: v })} unite="J" decimales={1} />
            </>
          ) : (
            <>
              <Curseur etiquette="Vitesse v₁ avant le choc" valeur={p.v1} min={-plage.v} max={plage.v} pas={0.5} onChange={(v) => maj({ v1: v })} unite="m/s" decimales={1} />
              <Curseur etiquette="Vitesse v₂ avant le choc" valeur={p.v2} min={-plage.v} max={plage.v} pas={0.5} onChange={(v) => maj({ v2: v })} unite="m/s" decimales={1} />
              <Curseur etiquette="Coefficient de restitution e" valeur={p.e} min={0} max={1} pas={0.05} onChange={(v) => maj({ e: v })} decimales={2} />
              <Curseur etiquette="Distance initiale" valeur={p.ecart} min={0.5} max={plage.ecart} pas={0.5} onChange={(v) => maj({ ecart: v })} unite="m" decimales={1} />
            </>
          )}
        </>
      }
      options={
        <>
          <Interrupteur etiquette="Vitesses" coche={o.vitesses} onChange={(c) => setO((q) => ({ ...q, vitesses: c }))} />
          <Interrupteur etiquette="p de chaque chariot" coche={o.quantites} onChange={(c) => setO((q) => ({ ...q, quantites: c }))} />
          <Interrupteur etiquette="p totale" coche={o.total} onChange={(c) => setO((q) => ({ ...q, total: c }))} />
        </>
      }
      resultats={
        <>
          <GrilleResultats>
            <Valeur etiquette="p totale à l'instant t">{fmt(e.p, 2)} kg·m/s</Valeur>
            <Valeur etiquette="Énergie cinétique à t">{fmt(e.Ec, 2)} J</Valeur>
            <Valeur etiquette="Variation ΔEc">{fmt(b.deltaEc, 2)} J</Valeur>
            <Valeur etiquette="Vitesse de G">{fmt(b.vG, 2)} m/s</Valeur>
          </GrilleResultats>
          <div className="min-w-0 overflow-x-auto rounded-lg border border-[#dbe7ff] bg-white">
            <table className="w-full border-collapse text-sm">
              <caption className="bg-[#eef4ff] px-2.5 py-1.5 text-left text-xs font-bold text-[#102A66]">Comparaison avant / après l&apos;interaction</caption>
              <thead>
                <tr className="text-left text-xs text-fh-ardoise/80">
                  <th scope="col" className="px-2.5 py-1.5 font-semibold">
                    Grandeur
                  </th>
                  <th scope="col" className="px-2.5 py-1.5 font-semibold">
                    Avant
                  </th>
                  <th scope="col" className="px-2.5 py-1.5 font-semibold">
                    Après
                  </th>
                </tr>
              </thead>
              <tbody className="tabular-nums text-[#102A66]">
                {[
                  [`${noms.s("v", 0)} (m/s)`, b.v1avant, b.v1apres],
                  [`${noms.s("v", 1)} (m/s)`, b.v2avant, b.v2apres],
                  [`${noms.s("p", 0)} (kg·m/s)`, p.m1 * b.v1avant, p.m1 * b.v1apres],
                  [`${noms.s("p", 1)} (kg·m/s)`, p.m2 * b.v2avant, p.m2 * b.v2apres],
                  ["p totale (kg·m/s)", b.pAvant, b.pApres],
                  ["Ec totale (J)", b.EcAvant, b.EcApres],
                ].map(([nom, av, ap]) => (
                  <tr key={nom as string} className="border-t border-[#e7eefc]">
                    <th scope="row" className="px-2.5 py-1.5 text-left font-semibold">
                      {nom}
                    </th>
                    <td className="px-2.5 py-1.5">{fmt(av as number, 2)}</td>
                    <td className="px-2.5 py-1.5">{fmt(ap as number, 2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-fh-ardoise">{NATURE[b.nature]}.</p>
        </>
      }
      graphiques={
        <GrilleGraphiques>
          <Graphique compact adaptatif titre="Quantité de mouvement" unite="kg·m/s" series={[{ f: (u) => etatChoc(p, u).p1, couleur: COULEUR_1, libelle: noms.s("p", 0) }, { f: (u) => etatChoc(p, u).p2, couleur: COULEUR_2, libelle: noms.s("p", 1) }, { f: (u) => etatChoc(p, u).p, couleur: CS.profond, libelle: "p totale", pointille: true }]} duree={duree} t={t} onT={(u) => { h.pause(); h.setT(u); }} reperes={Number.isFinite(b.tc) ? [{ t: b.tc, libelle: separation ? "ressort" : "choc" }] : []} />
          <Graphique compact adaptatif titre="Vitesses" unite="m/s" series={[{ f: (u) => etatChoc(p, u).v1, couleur: COULEUR_1, libelle: noms.s("v", 0) }, { f: (u) => etatChoc(p, u).v2, couleur: COULEUR_2, libelle: noms.s("v", 1) }]} duree={duree} t={t} onT={(u) => { h.pause(); h.setT(u); }} reperes={Number.isFinite(b.tc) ? [{ t: b.tc, libelle: separation ? "ressort" : "choc" }] : []} />
          <Graphique compact adaptatif titre="Énergie cinétique" unite="J" series={[{ f: (u) => etatChoc(p, u).Ec, couleur: CS.frottement, libelle: "Ec totale" }]} duree={duree} t={t} onT={(u) => { h.pause(); h.setT(u); }} reperes={Number.isFinite(b.tc) ? [{ t: b.tc, libelle: separation ? "ressort" : "choc" }] : []} />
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
              Change e (choc élastique, mou, intermédiaire) et relève p et Ec avant et après. Que remarques-tu pour <b>p</b> ? Pour <b>Ec</b> ?
            </>
          }
        />
      }
      activites={<ActivitesGuidees activites={activitesChoc()} appliquer={(r) => maj(r)} etiquettes={ETIQUETTES_REGLAGES} />}
      etapes={etapes}
    />
  );
}
