"use client";

import { useMemo, useState } from "react";
import { IconBolt } from "@tabler/icons-react";

import { ENERGIE_DEFAUT, VERTICAL_DEFAUT } from "@/lib/laboOscillateurs";
import {
  A_MAX_HORIZONTAL,
  EPS,
  acceleration,
  accelerationMaximale,
  allongementStatique,
  amplitude,
  bornerAmplitude,
  bornerVertical,
  dureeLibre,
  elongation,
  energies,
  energiesVertical,
  energieMecanique,
  forceRappel,
  instantsEcEgalEp,
  libreDeVertical,
  periodePropre,
  positionsEcEgalEp,
  vitesse,
  vitesseMaximale,
  type Libre,
} from "@/lib/oscillateurs";
import { questionsEnergie } from "@/lib/oscillateursQuestions";
import { Curseur, Graphique, Pastille, Tex, Valeur, fmt, useHorloge } from "@/components/labo-dynamique/ui";
import { CommandesLecture, GrilleGraphiques, GrilleResultats, MAX_RELEVES, ReleveMesures, ZoneScene, type ColonneReleve, type LigneReleve } from "@/components/labo-dynamique/experience";
import { Alerte, CO, CadreOsc, Ressort, Support, nb } from "./commun";
import { OPTIONS_BANC, SceneBanc, echellesBanc } from "./BancHorizontal";

const COLONNES: ColonneReleve[] = [
  { id: "t", etiquette: "t", unite: "s", decimales: 3 },
  { id: "x", etiquette: "x", unite: "m", decimales: 3 },
  { id: "ec", etiquette: "E_c", unite: "J", decimales: 4 },
  { id: "ep", etiquette: "E_p", unite: "J", decimales: 4 },
  { id: "em", etiquette: "E_m", unite: "J", decimales: 4 },
];

interface Barre {
  libelle: string;
  valeur: number;
  couleur: string;
}

/** Histogramme animé : une barre par énergie, ligne de base à zéro (les valeurs négatives descendent sous la base). Dessiné à l'échelle 1:1 (textes de 12 px réels). */
function Histogramme({ barres, max }: { barres: Barre[]; max: number }) {
  return (
    <figure className="m-0 flex min-w-0 flex-col gap-1">
      <figcaption className="text-xs font-bold text-[#102A66]">Histogramme des énergies (J)</figcaption>
      <ZoneScene>{(W) => <SvgHistogramme W={W} barres={barres} max={max} />}</ZoneScene>
    </figure>
  );
}

function SvgHistogramme({ W, barres, max }: { W: number; barres: Barre[]; max: number }) {
  const hautMax = 110;
  const mn = Math.min(0, ...barres.map((b) => b.valeur));
  const mx = Math.max(max, ...barres.map((b) => b.valeur), EPS);
  const echelle = hautMax / (mx - mn || 1);
  const base = 24 + mx * echelle;
  const H = base + -mn * echelle + 30;
  const slot = (W - 20) / barres.length;
  const bw = Math.min(54, slot - 8);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`Énergies : ${barres.map((b) => `${b.libelle} ${fmt(b.valeur, 4)} J`).join(", ")}`} className="block h-auto w-full max-w-full rounded-xl border border-[#dbe7ff] bg-white">
      <line x1={10} y1={base} x2={W - 10} y2={base} stroke="#334155" strokeWidth={1.4} />
      {barres.map((b, i) => {
        const cx = 10 + (i + 0.5) * slot;
        const hh = Math.abs(b.valeur) * echelle;
        const y = b.valeur >= 0 ? base - hh : base;
        return (
          <g key={b.libelle}>
            <rect x={cx - bw / 2} y={y} width={bw} height={Math.max(hh, 1)} rx={3} fill={b.couleur} />
            <text x={cx} y={b.valeur >= 0 ? y - 5 : y + hh + 14} textAnchor="middle" fontSize={12} fontWeight={700} fill={b.couleur}>
              {fmt(b.valeur, 3)}
            </text>
            <text x={cx} y={H - 8} textAnchor="middle" fontSize={12} fontWeight={700} fill="#334155">
              {b.libelle}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function SceneVerticale({ W, k, m, l0, dle, x, A }: { W: number; k: number; m: number; l0: number; dle: number; x: number; A: number }) {
  const H = 260;
  const yP = 24;
  const lmax = l0 + dle + Math.max(A, 0.02) + 0.04;
  const sy = (H - yP - 40) / lmax;
  const cx = W * 0.4;
  const yEq = yP + (l0 + dle) * sy;
  const yBout = yP + (l0 + dle + x) * sy;
  const bw = 52;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`Solide suspendu à un ressort vertical, position x = ${fmt(x, 3)} m par rapport à l'équilibre`} className="block h-auto w-full max-w-full select-none rounded-xl border border-[#dbe7ff] bg-gradient-to-b from-[#f4f8ff] to-white">
      <Support x={cx - 50} y={yP} longueur={100} orientation="plafond" />
      <line x1={8} y1={yP + l0 * sy} x2={W - 8} y2={yP + l0 * sy} stroke={CO.gris} strokeWidth={1.2} strokeDasharray="5 4" />
      <text x={W - 10} y={yP + l0 * sy - 4} textAnchor="end" fontSize={13} fontWeight={700} fill={CO.gris}>
        ℓ₀ : ressort à vide
      </text>
      <line x1={8} y1={yEq} x2={W - 8} y2={yEq} stroke={CO.position} strokeWidth={1.2} strokeDasharray="5 4" />
      <text x={W - 10} y={yEq - 4} textAnchor="end" fontSize={13} fontWeight={700} fill={CO.position}>
        x = 0 : équilibre
      </text>
      <Ressort x1={cx} y1={yP} x2={cx} y2={yBout} />
      <rect x={cx - bw / 2} y={yBout} width={bw} height={30} rx={4} fill={CO.solide} stroke="#334155" strokeWidth={2} />
      <text x={cx} y={yBout + 20} textAnchor="middle" fontSize={13} fontWeight={700} fill="#334155">
        {fmt(m, 2)} kg
      </text>
      <text x={10} y={H - 10} fontSize={13} fill="#475569">
        k = {fmt(k, 0)} N/m ; axe x vers le bas
      </text>
    </svg>
  );
}

export default function Energie({ initial = ENERGIE_DEFAUT }: { initial?: Libre }) {
  const [brut, setBrut] = useState<Libre>(initial);
  const [vertical, setVertical] = useState(false);
  const [lignes, setLignes] = useState<LigneReleve[]>([]);
  const lv = { ...VERTICAL_DEFAUT, ...brut };
  const resH = useMemo(() => bornerAmplitude(brut, A_MAX_HORIZONTAL), [brut]);
  const resV = useMemo(() => bornerVertical(lv, false), [lv.m, lv.k, lv.x0, lv.v0]); // eslint-disable-line react-hooks/exhaustive-deps
  const p: Libre = vertical ? libreDeVertical(resV.p) : resH.p;
  const borne = vertical ? resV.borne : resH.borne;
  const pv = resV.p;
  const dle = allongementStatique(pv);
  const T = periodePropre(p.m, p.k);
  const A = amplitude(p);
  const duree = dureeLibre(p.m, p.k, 3);
  const h = useHorloge(duree);
  const t = h.t;
  const x = elongation(p, t);
  const v = vitesse(p, t);
  const a = acceleration(p, t);
  const eH = energies(p, t);
  const eV = energiesVertical(pv, t);
  const Em = energieMecanique(p);
  const ks = useMemo(() => echellesBanc(p.m, p.k, A, vitesseMaximale(p), accelerationMaximale(p)), [p, A]);
  const egal = useMemo(() => instantsEcEgalEp(p, duree), [p, duree]);
  const reperes = egal.slice(0, 6).map((u) => ({ t: u, libelle: "Ec=Ep" }));
  const maj = (m: Partial<Libre>) => {
    h.arreter();
    setBrut((q) => ({ ...q, ...m }));
  };
  const reprendre = () => {
    h.arreter();
    setBrut(initial);
    setVertical(false);
  };
  const aller = (u: number) => {
    h.pause();
    h.setT(u);
  };
  const ec = vertical ? eV.ec : eH.ec;
  const epAff = vertical ? eV.epTotale : eH.ep;
  const barres: Barre[] = vertical
    ? [
        { libelle: "Ec", valeur: eV.ec, couleur: CO.ec },
        { libelle: "Ep él", valeur: eV.epElastique, couleur: CO.gris },
        { libelle: "Ep pes", valeur: eV.epPesanteur, couleur: CO.reaction },
        { libelle: "Ep tot", valeur: eV.epTotale, couleur: CO.ep },
        { libelle: "Em", valeur: eV.em, couleur: CO.em },
      ]
    : [
        { libelle: "Ec", valeur: eH.ec, couleur: CO.ec },
        { libelle: "Ep", valeur: eH.ep, couleur: CO.ep },
        { libelle: "Em", valeur: eH.em, couleur: CO.em },
      ];
  const maxHisto = vertical ? Math.max(Em, 0.5 * pv.k * (dle + A) ** 2) : Em;
  const etapes = vertical
    ? [
        { titre: "Hypothèses", contenu: <p>Ressort idéal, pas de frottement. Axe x vers le bas, x = 0 à l&apos;équilibre statique ; Δℓₑ = m g / k = {fmt(dle, 3)} m.</p> },
        { titre: "Énergies en jeu", contenu: <><Tex bloc expr={String.raw`E_c=\tfrac12 m v^2,\quad E_{p,\text{él}}=\tfrac12 k(\Delta\ell_e+x)^2,\quad E_{p,\text{pes}}=-m g\,x`} /><p>L&apos;énergie potentielle de pesanteur est prise nulle à l&apos;équilibre ; l&apos;énergie élastique est nulle quand le ressort est à vide.</p></> },
        { titre: "Énergie potentielle totale relative à l'équilibre", contenu: <Tex bloc expr={String.raw`E_{p,\text{tot}}=E_{p,\text{él}}+E_{p,\text{pes}}-\tfrac12 k\Delta\ell_e^2=\tfrac12 k x^2\quad(\text{car } k\Delta\ell_e=m g)`} /> },
        { titre: "Conservation", contenu: <p>Seul le poids et la force du ressort travaillent : E_m = E_c + ½ k x² est constante. Ni E_c + E_p,él ni E_p,él seule ne se conservent : c&apos;est la somme avec l&apos;énergie de pesanteur qui compte.</p> },
        { titre: "Application numérique", contenu: <Tex bloc expr={String.raw`E_m=\tfrac12 k A^2=\tfrac12\times${nb(p.k, 1)}\times(${nb(A, 3)})^2=${nb(Em, 4)}\ \text{J}`} /> },
      ]
    : [
        { titre: "Hypothèses", contenu: <p>Solide sur un plan horizontal sans frottement, ressort idéal. Seule la force de rappel travaille (le poids et la réaction sont perpendiculaires au déplacement) : le système est conservatif.</p> },
        { titre: "Expressions des énergies", contenu: <Tex bloc expr={String.raw`E_c=\tfrac12 m v^2,\qquad E_p=\tfrac12 k x^2\ (\text{référence : } x=0),\qquad E_m=E_c+E_p`} /> },
        { titre: "Conservation de l'énergie mécanique", contenu: <Tex bloc expr={String.raw`E_m=\tfrac12 k x^2+\tfrac12 m x'^2=\text{constante}\;\Rightarrow\; \dfrac{dE_m}{dt}=x'\,(k x+m x'')=0`} /> },
        { titre: "Valeur de l'énergie mécanique", contenu: <Tex bloc expr={String.raw`E_m=\tfrac12 k A^2=\tfrac12 m v_{max}^2=${nb(Em, 4)}\ \text{J}`} /> },
        { titre: "Positions où E_c = E_p", contenu: <Tex bloc expr={String.raw`\tfrac12 k x^2=\tfrac12 E_m\;\Rightarrow\; |x|=\dfrac{A}{\sqrt2}=${nb(positionsEcEgalEp(p), 3)}\ \text{m}`} /> },
        { titre: "Transformations d'énergie", contenu: <p>Aux extrémités (x = ±A), v = 0 : toute l&apos;énergie est potentielle. Au passage par l&apos;équilibre (x = 0), E_p = 0 : toute l&apos;énergie est cinétique. Entre les deux, l&apos;énergie passe sans cesse d&apos;une forme à l&apos;autre.</p> },
      ];
  return (
    <CadreOsc
      titre="Conservation de l'énergie mécanique"
      icone={<IconBolt size={20} aria-hidden="true" className="text-[#C2410C]" />}
      principe={
        <>
          Sans frottement, <b>E_m = E_c + E_p = ½ k A²</b> reste constante : l&apos;énergie passe de la forme cinétique à la forme potentielle, et inversement.
        </>
      }
      scene={
        <>
          <div role="group" aria-label="Montage" className="flex flex-wrap items-center gap-2">
            <Pastille actif={!vertical} onClick={() => { h.arreter(); setVertical(false); }}>Horizontal</Pastille>
            <Pastille actif={vertical} onClick={() => { h.arreter(); setVertical(true); }}>Vertical</Pastille>
          </div>
          <ZoneScene>
            {(W) =>
              vertical ? (
                <SceneVerticale W={W} k={pv.k} m={pv.m} l0={pv.l0} dle={dle} x={x} A={A} />
              ) : (
                <SceneBanc W={W} x={x} P={p.m * 9.8} F={forceRappel(p.k, x)} v={v} a={a} o={{ ...OPTIONS_BANC, poids: false, reaction: false, rappel: false, acceleration: false }} ks={ks} titreAria={`Solide sur ressort horizontal : à t = ${fmt(t)} s, x = ${fmt(x, 3)} m, Ec = ${fmt(eH.ec, 4)} J, Ep = ${fmt(eH.ep, 4)} J`} />
              )
            }
          </ZoneScene>
          <Histogramme barres={barres} max={maxHisto} />
        </>
      }
      commandes={<CommandesLecture h={h} duree={duree} onReinitialiser={reprendre} pas={T / 20} />}
      alerte={borne ? <Alerte>Amplitude limitée par le ressort ({vertical ? "spires jointives" : `${fmt(A_MAX_HORIZONTAL, 2)} m`}) : conditions initiales ajustées.</Alerte> : undefined}
      onReprendre={reprendre}
      parametres={
        <>
          <Curseur etiquette="Masse m" valeur={brut.m} min={0.05} max={vertical ? 1 : 2} pas={0.05} onChange={(v2) => maj({ m: v2 })} unite="kg" decimales={2} />
          <Curseur etiquette="Raideur k" valeur={brut.k} min={vertical ? 10 : 5} max={200} pas={1} onChange={(v2) => maj({ k: v2 })} unite="N/m" decimales={0} />
          <Curseur etiquette="Position initiale x₀" valeur={p.x0} min={-A_MAX_HORIZONTAL} max={A_MAX_HORIZONTAL} pas={0.005} onChange={(v2) => maj({ x0: v2 })} unite="m" decimales={3} />
          <Curseur etiquette="Vitesse initiale v₀" valeur={p.v0} min={-3} max={3} pas={0.05} onChange={(v2) => maj({ v0: v2 })} unite="m/s" decimales={2} />
        </>
      }
      resultats={
        <GrilleResultats>
          <Valeur etiquette="Énergie cinétique E_c = ½ m v²">{fmt(ec, 4)} J</Valeur>
          <Valeur etiquette={vertical ? "E_p totale (relative à l'équilibre) = ½ k x²" : "Énergie potentielle E_p = ½ k x²"}>{fmt(epAff, 4)} J</Valeur>
          {vertical && <Valeur etiquette="dont élastique du ressort ½ k (Δℓₑ + x)²">{fmt(eV.epElastique, 4)} J</Valeur>}
          {vertical && <Valeur etiquette="dont pesanteur −m g x">{fmt(eV.epPesanteur, 4)} J</Valeur>}
          <Valeur etiquette="Énergie mécanique E_m = E_c + E_p">{fmt(vertical ? eV.em : eH.em, 4)} J</Valeur>
          <Valeur etiquette="Positions où E_c = E_p">{A < EPS ? "aucune (A = 0)" : `x = ± ${fmt(positionsEcEgalEp(p), 3)} m`}</Valeur>
          <Valeur etiquette="Transformation en cours">{A < EPS ? "aucune" : Math.abs(x) < A * 0.02 ? "tout cinétique (équilibre)" : Math.abs(x) > A * 0.98 ? "tout potentiel (extrémité)" : ec > epAff ? "plutôt cinétique" : ec < epAff ? "plutôt potentiel" : "E_c = E_p"}</Valeur>
        </GrilleResultats>
      }
      graphiques={
        <GrilleGraphiques>
          <Graphique
            compact
            adaptatif
            titre="Énergies en fonction du temps"
            unite="énergie (J)"
            series={[
              { f: (u) => (vertical ? energiesVertical(pv, u).ec : energies(p, u).ec), couleur: CO.ec, libelle: "E_c" },
              { f: (u) => (vertical ? energiesVertical(pv, u).epTotale : energies(p, u).ep), couleur: CO.ep, libelle: vertical ? "E_p totale" : "E_p" },
              { f: (u) => (vertical ? energiesVertical(pv, u).em : energies(p, u).em), couleur: CO.em, libelle: "E_m", pointille: true },
            ]}
            duree={duree}
            t={t}
            onT={aller}
            reperes={reperes}
          />
          <Graphique compact adaptatif titre="Élongation x(t)" unite="x (m)" series={[{ f: (u) => elongation(p, u), couleur: CO.position, libelle: "x(t)" }]} duree={duree} t={t} onT={aller} reperes={[{ t: T, libelle: "T₀" }]} />
        </GrilleGraphiques>
      }
      releve={
        <ReleveMesures
          colonnes={COLONNES}
          lignes={lignes}
          onReleve={() => setLignes((l) => (l.length >= MAX_RELEVES ? l : [...l, { t, x, ec, ep: epAff, em: vertical ? eV.em : eH.em }]))}
          onEffacer={() => setLignes([])}
          onSupprimer={(i) => setLignes((l) => l.filter((_, j) => j !== i))}
          aide={<>Relève plusieurs instants : la colonne E_m reste constante alors que E_c et E_p varient en sens inverse.</>}
        />
      }
      etapes={etapes}
      questions={questionsEnergie(p, vertical ? { g: pv.g, l0: pv.l0 } : null)}
    />
  );
}
