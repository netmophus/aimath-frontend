"use client";

import { useMemo, useState } from "react";
import { IconWeight } from "@tabler/icons-react";

import { FORCE_MASSE_DEFAUT, accelerationForceMasse, dureeForceMasse, seuilDemarrageMasse, trajetForceMasse, type ParamsForceMasse } from "@/lib/dynamiqueSolide";
import { activitesForceMasse } from "@/lib/dynamiqueSolideActivites";
import { Curseur, Graphique, Interrupteur, Legende, Tex, Valeur, Vecteur, elargir, fmt, ticksNets, useHorloge } from "./ui";
import { CS } from "./couleurs";
import { ActivitesGuidees, CadreExperience, CommandesLecture, Echelles, GrilleGraphiques, GrilleResultats, MAX_RELEVES, ReleveMesures, ZoneScene, type ColonneReleve, type LigneReleve } from "./experience";

export const COULEUR_FORCE = CS.force;
const COULEUR_RESULTANTE = CS.forceB;

const SCENARIOS: Array<{ id: string; libelle: string; params: Partial<ParamsForceMasse> }> = [
  { id: "base", libelle: "m = 2 kg, F = 6 N", params: { m: 2, F: 6, tF: 4, mus: 0, muk: 0, v0: 0 } },
  { id: "force", libelle: "Force doublée", params: { m: 2, F: 12, tF: 4, mus: 0, muk: 0, v0: 0 } },
  { id: "masse", libelle: "Masse doublée", params: { m: 4, F: 6, tF: 4, mus: 0, muk: 0, v0: 0 } },
  { id: "frottement", libelle: "Avec frottement", params: { m: 4, F: 20, tF: 4, mus: 0.4, muk: 0.3, v0: 0 } },
  { id: "freinage", libelle: "Freinage", params: { m: 2, F: 0, tF: 4, mus: 0.4, muk: 0.3, v0: 6 } },
  { id: "retour", libelle: "Changement de sens", params: { m: 2, F: -6, tF: 8, mus: 0.2, muk: 0.1, v0: 4 } },
];

const COLONNES: ColonneReleve[] = [
  { id: "m", etiquette: "m", unite: "kg", decimales: 2 },
  { id: "F", etiquette: "F", unite: "N", decimales: 2 },
  { id: "a", etiquette: "a", unite: "m/s²", decimales: 3 },
  { id: "Fa", etiquette: "F / a", unite: "kg", decimales: 3 },
];

const ETIQUETTES_REGLAGES: Record<string, string> = { m: "m = {v} kg", F: "F = {v} N", tF: "durée = {v} s", mus: "μs = {v}", muk: "μc = {v}", v0: "v₀ = {v} m/s" };

const H = 232;
const SOL = 172;
const X0 = 40;

interface Opts {
  poids: boolean;
  resultante: boolean;
  vitesse: boolean;
  acceleration: boolean;
}

/** Échelles propres à chaque grandeur (forces en N, vitesse en m/s, accélération en m/s²), identiques pendant toute l'expérience. */
function echelles(p: ParamsForceMasse, tr: ReturnType<typeof trajetForceMasse>, duree: number, poids: boolean) {
  const P = p.m * p.g;
  const fMax = Math.max(Math.abs(p.F), p.muk * P, p.mus * P > 0 ? Math.min(Math.abs(p.F), p.mus * P) : 0, poids ? P : 0, 1);
  const kF = (poids ? 52 : 92) / fMax;
  const vMax = Math.max(Math.abs(p.v0), ...Array.from({ length: 41 }, (_, i) => Math.abs(tr.v((duree * i) / 40))), 1);
  const aMax = Math.max(...Array.from({ length: 41 }, (_, i) => Math.abs(tr.a((duree * i) / 40))), 1);
  return { kF, kV: 90 / vMax, kA: 70 / aMax };
}

function Scene({ W, p, t, o, xMax, tr, k }: { W: number; p: ParamsForceMasse; t: number; o: Opts; xMax: number; tr: ReturnType<typeof trajetForceMasse>; k: { kF: number; kV: number; kA: number } }) {
  const X1 = W - 36;
  const x = tr.x(t);
  const v = tr.v(t);
  const a = tr.a(t);
  const seg = tr.segmentA(t);
  const Fapp = t < p.tF ? p.F : 0;
  const f = seg.f;
  const P = p.m * p.g;
  const X = (u: number) => X0 + (u / xMax) * (X1 - X0);
  const cx = X(x);
  const cy = SOL - 23;
  const graduations = ticksNets(0, xMax, W < 420 ? 4 : 6).filter((g) => X(g) <= X1 - 6);
  const somme = Fapp + f;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`Solide de ${fmt(p.m, 2)} kg soumis à une force de ${fmt(p.F, 1)} newtons ; à t = ${fmt(t)} s, position ${fmt(x)} m, vitesse ${fmt(v)} m/s, accélération ${fmt(a)} m/s²`} className="block h-auto w-full max-w-full select-none rounded-xl border border-[#dbe7ff] bg-gradient-to-b from-[#f4f8ff] to-white">
      <text x={12} y={22} fontSize={16} fontWeight={700} fill={CS.profond}>
        t = {fmt(t)} s
      </text>
      <line x1={X0 - 16} y1={SOL} x2={X1 + 16} y2={SOL} stroke="#334155" strokeWidth={2.5} />
      {graduations.map((g) => (
        <g key={g}>
          <line x1={X(g)} y1={SOL} x2={X(g)} y2={SOL + 7} stroke="#334155" strokeWidth={1.6} />
          <text x={X(g)} y={SOL + 23} fontSize={13} fill="#475569" textAnchor="middle">
            {fmt(g, 1)}
          </text>
        </g>
      ))}
      <text x={X1 + 16} y={SOL + 40} fontSize={13} fill="#475569" textAnchor="end">
        x (m)
      </text>
      <rect x={cx - 32} y={SOL - 46} width={64} height={46} rx={6} fill="#3b82f6" stroke="#fff" strokeWidth={2} />
      <text x={cx} y={SOL - 30} fontSize={14} fontWeight={700} fill="#fff" textAnchor="middle">
        {fmt(p.m, 1)} kg
      </text>
      <circle cx={cx} cy={cy + 8} r={3.5} fill="#fff" stroke={CS.profond} strokeWidth={1.2} />
      {Math.abs(Fapp) > 1e-9 && <Vecteur x={Fapp > 0 ? cx + 32 : cx - 32} y={cy - 8} dx={Fapp * k.kF} dy={0} couleur={COULEUR_FORCE} symbole="F" />}
      {Math.abs(f) > 1e-9 && seg.regime !== "repos" && <Vecteur x={cx} y={SOL - 4} dx={f * k.kF} dy={0} couleur={CS.frottement} symbole="f" />}
      {o.poids && (
        <g>
          <Vecteur x={cx - 14} y={cy + 8} dx={0} dy={P * k.kF} couleur={CS.poids} symbole="P" />
          <Vecteur x={cx + 14} y={SOL - 46} dx={0} dy={-P * k.kF} couleur={CS.normale} symbole="N" />
        </g>
      )}
      {o.resultante && <Vecteur x={cx} y={SOL - 62} dx={somme * k.kF} dy={0} couleur={COULEUR_RESULTANTE} symbole="ΣF" />}
      {o.vitesse && <Vecteur x={cx} y={SOL - 86} dx={v * k.kV} dy={0} couleur={CS.vitesse} symbole="v" />}
      {o.acceleration && <Vecteur x={cx} y={SOL - 108} dx={a * k.kA} dy={0} couleur={CS.acceleration} symbole="a" />}
    </svg>
  );
}

export default function ForceMasse({ initial = FORCE_MASSE_DEFAUT }: { initial?: ParamsForceMasse }) {
  const [p, setP] = useState<ParamsForceMasse>(initial);
  const [scen, setScen] = useState<string | null>(null);
  const [o, setO] = useState<Opts>({ poids: false, resultante: true, vitesse: true, acceleration: true });
  const [lignes, setLignes] = useState<LigneReleve[]>([]);
  const duree = dureeForceMasse(p);
  const h = useHorloge(duree);
  const t = h.t;
  const tr = useMemo(() => trajetForceMasse(p), [p]);
  const xMax = useMemo(() => {
    let mx = 0;
    let mn = 0;
    for (let i = 0; i <= 60; i++) {
      const xx = tr.x((duree * i) / 60);
      mx = Math.max(mx, xx);
      mn = Math.min(mn, xx);
    }
    const ticks = ticksNets(0, Math.max(mx, 4), 6);
    return Math.max(ticks[ticks.length - 1], 4);
  }, [tr, duree]);
  const k = useMemo(() => echelles(p, tr, duree, o.poids), [p, tr, duree, o.poids]);
  const maj = (m: Partial<ParamsForceMasse>) => {
    setP((q) => {
      const n = { ...q, ...m };
      n.muk = Math.min(n.muk, n.mus);
      return n;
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

  const aTheorique = accelerationForceMasse(p);
  const a = tr.a(t);
  const v = tr.v(t);
  const x = tr.x(t);
  const seg = tr.segmentA(t);
  const Fapp = t < p.tF ? p.F : 0;
  const somme = Fapp + seg.f;
  const bloque = seg.regime === "bloque";
  const seuil = seuilDemarrageMasse(p);
  const frott = p.mus > 0 || p.muk > 0;
  const regime = seg.regime === "glissement" ? "Glissement" : bloque ? "Maintenu au repos" : "Au repos";

  const releve = () => setLignes((l) => (l.length >= MAX_RELEVES ? l : [...l, { m: p.m, F: p.F, a: aTheorique, Fa: Math.abs(aTheorique) > 1e-9 ? p.F / aTheorique : Number.NaN }]));

  const bm = elargir(p.m, 0.5, 10);
  const bF = elargir(p.F, -40, 40);
  const etapes = [
    { titre: "Système et référentiel", contenu: <p>Le solide de masse m = {fmt(p.m, 2)} kg, assimilé à son centre d&apos;inertie G. Référentiel terrestre, supposé galiléen ; axe x horizontal, orienté vers la droite : F, v et a sont des valeurs algébriques.</p> },
    {
      titre: "Bilan des forces extérieures",
      contenu: (
        <p>
          Poids P et réaction normale N (verticaux, de somme nulle puisque G ne se déplace pas verticalement), force appliquée F{frott ? ", et frottement f exercé par le support : statique tant que le solide reste immobile, cinétique pendant le glissement" : ""}.
        </p>
      ),
    },
    { titre: "Théorème du centre d'inertie", contenu: <Tex bloc expr={String.raw`\sum \vec F_{\mathrm{ext}} = m\,\vec a_G`} /> },
    {
      titre: "Projection sur l'axe x",
      contenu: frott ? (
        <>
          <Tex bloc expr={String.raw`\text{au repos : } |F|\le\mu_s m g \;\Rightarrow\; a_x = 0 \quad(f_x = -F_x)`} />
          <Tex bloc expr={String.raw`\text{en glissement : } f_x = -\mu_c m g\,\operatorname{sgn}(v_x),\qquad a_x = \dfrac{F_x + f_x}{m}`} />
        </>
      ) : (
        <Tex bloc expr={String.raw`F_x = m\,a_x \;\Rightarrow\; a_x = \dfrac{F_x}{m}`} />
      ),
    },
    {
      titre: "Application numérique",
      contenu: (
        <Tex
          bloc
          expr={
            frott
              ? Math.abs(p.v0) < 1e-9 && Math.abs(p.F) <= seuil
                ? String.raw`|F| = ${fmt(Math.abs(p.F), 1)}\ \text{N} \le \mu_s m g = ${fmt(seuil, 1)}\ \text{N} \;\Rightarrow\; a = 0\ (\text{maintenu au repos})`
                : String.raw`a = \dfrac{${fmt(p.F, 1)} + (${fmt(aTheorique * p.m - p.F, 2)})}{${fmt(p.m, 2)}} = ${fmt(aTheorique, 3)}\ \text{m/s}^2`
              : String.raw`a = \dfrac{${fmt(p.F, 1)}}{${fmt(p.m, 2)}} = ${fmt(aTheorique, 3)}\ \text{m/s}^2`
          }
        />
      ),
    },
    { titre: "Après la force", contenu: <p>Quand F cesse (t = {fmt(p.tF, 1)} s), {frott ? "le frottement cinétique ralentit le solide jusqu'à l'arrêt, puis il reste immobile (F = 0 ≤ μs m g)." : "la résultante est nulle : la vitesse reste constante (principe d'inertie)."}</p> },
  ];

  return (
    <CadreExperience
      titre="Force, masse et accélération"
      icone={<IconWeight size={20} aria-hidden="true" className="text-[#2563EB]" />}
      principe={
        <>
          Une force ΣF appliquée à un solide de masse m lui donne l&apos;accélération <b>a = ΣF / m</b>. Plus la masse est grande, plus le solide est difficile à mettre en mouvement.
        </>
      }
      scene={
        <>
          <ZoneScene>{(W) => <Scene W={W} p={p} t={t} o={o} xMax={xMax} tr={tr} k={k} />}</ZoneScene>
          <Legende
            elements={[
              { symbole: "F", libelle: "force appliquée", couleur: COULEUR_FORCE },
              ...(frott ? [{ symbole: "f", libelle: "frottement", couleur: CS.frottement }] : []),
              ...(o.poids ? [{ symbole: "P", libelle: "poids", couleur: CS.poids }, { symbole: "N", libelle: "réaction normale", couleur: CS.normale }] : []),
              ...(o.resultante ? [{ symbole: "ΣF", libelle: "résultante", couleur: COULEUR_RESULTANTE }] : []),
              { symbole: "v", libelle: "vitesse", couleur: CS.vitesse },
              { symbole: "a", libelle: "accélération", couleur: CS.acceleration },
            ]}
          />
          <Echelles
            items={[
              { k: k.kF, unite: "N", couleur: COULEUR_FORCE, libelle: "Forces" },
              ...(o.vitesse ? [{ k: k.kV, unite: "m/s", couleur: CS.vitesse, libelle: "Vitesse" }] : []),
              ...(o.acceleration ? [{ k: k.kA, unite: "m/s²", couleur: CS.acceleration, libelle: "Accélération" }] : []),
            ]}
          />
        </>
      }
      commandes={<CommandesLecture h={h} duree={duree} onReinitialiser={reprendre} />}
      scenarios={SCENARIOS.map(({ id, libelle }) => ({ id, libelle }))}
      scenarioActif={scen}
      onScenario={choisir}
      onReprendre={reprendre}
      alerte={
        bloque ? (
          <p role="status" className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-sm text-sky-900">
            |F| = {fmt(Math.abs(p.F), 1)} N ne dépasse pas μs m g = {fmt(seuil, 1)} N : le frottement statique équilibre F, le solide reste immobile (a = 0).
          </p>
        ) : undefined
      }
      parametres={
        <>
          <Curseur etiquette="Masse m" valeur={p.m} min={bm.min} max={bm.max} pas={0.5} onChange={(v_) => maj({ m: v_ })} unite="kg" />
          <Curseur etiquette="Force horizontale F (algébrique)" valeur={p.F} min={bF.min} max={bF.max} pas={0.5} onChange={(v_) => maj({ F: v_ })} unite="N" decimales={1} />
          <Curseur etiquette="Vitesse initiale v₀ (algébrique)" valeur={p.v0} min={-10} max={10} pas={0.5} onChange={(v_) => maj({ v0: v_ })} unite="m/s" decimales={1} />
          <Curseur etiquette="Durée d'application de F" valeur={p.tF} min={0.5} max={10} pas={0.5} onChange={(v_) => maj({ tF: v_ })} unite="s" decimales={1} />
          <Curseur etiquette="Frottement statique μs" valeur={p.mus} min={0} max={1} pas={0.05} onChange={(v_) => maj({ mus: v_ })} decimales={2} />
          <Curseur etiquette="Frottement cinétique μc (≤ μs)" valeur={p.muk} min={0} max={Math.max(p.mus, 0.05)} pas={0.05} onChange={(v_) => maj({ muk: v_ })} decimales={2} />
          <Curseur etiquette="Pesanteur g" valeur={p.g} min={1} max={20} pas={0.01} onChange={(v_) => maj({ g: v_ })} unite="m/s²" decimales={2} />
        </>
      }
      options={
        <>
          <Interrupteur etiquette="Résultante ΣF" coche={o.resultante} onChange={(c) => setO((q) => ({ ...q, resultante: c }))} />
          <Interrupteur etiquette="Vitesse" coche={o.vitesse} onChange={(c) => setO((q) => ({ ...q, vitesse: c }))} />
          <Interrupteur etiquette="Accélération" coche={o.acceleration} onChange={(c) => setO((q) => ({ ...q, acceleration: c }))} />
          <Interrupteur etiquette="Poids et réaction" coche={o.poids} onChange={(c) => setO((q) => ({ ...q, poids: c }))} />
        </>
      }
      resultats={
        <GrilleResultats>
          <Valeur etiquette="Force résultante ΣF">{fmt(somme, 2)} N</Valeur>
          <Valeur etiquette="Accélération a = ΣF / m">{fmt(a, 3)} m/s²</Valeur>
          <Valeur etiquette="Vitesse v">{fmt(v, 2)} m/s</Valeur>
          <Valeur etiquette="Position x">{fmt(x, 2)} m</Valeur>
          <Valeur etiquette="Frottement f">{fmt(seg.f, 2)} N</Valeur>
          <Valeur etiquette="État">{regime}</Valeur>
          <Valeur etiquette="Seuil de démarrage μs m g">{fmt(seuil, 2)} N</Valeur>
          <Valeur etiquette="Énergie cinétique">{fmt(0.5 * p.m * v * v, 2)} J</Valeur>
        </GrilleResultats>
      }
      graphiques={
        <GrilleGraphiques>
          <Graphique compact adaptatif titre="Position x(t)" unite="m" series={[{ f: tr.x, couleur: CS.profond, libelle: "x" }]} duree={duree} t={t} onT={(u) => { h.pause(); h.setT(u); }} />
          <Graphique compact adaptatif titre="Vitesse v(t)" unite="m/s" series={[{ f: tr.v, couleur: CS.vitesse, libelle: "v" }]} duree={duree} t={t} onT={(u) => { h.pause(); h.setT(u); }} reperes={p.tF < duree ? [{ t: p.tF, libelle: "fin de F" }] : []} />
          <Graphique compact adaptatif titre="Accélération a(t)" unite="m/s²" series={[{ f: tr.a, couleur: CS.acceleration, libelle: "a" }]} duree={duree} t={t} onT={(u) => { h.pause(); h.setT(u); }} reperes={p.tF < duree ? [{ t: p.tF, libelle: "fin de F" }] : []} />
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
              Fais varier F puis m, relève l&apos;accélération (valeur pendant l&apos;application de la force) et regarde la colonne <b>F / a</b> : que remarques-tu ? Sans frottement, F / a vaut m.
            </>
          }
        />
      }
      activites={<ActivitesGuidees activites={activitesForceMasse()} appliquer={(r) => maj(r)} etiquettes={ETIQUETTES_REGLAGES} />}
      etapes={etapes}
    />
  );
}
