"use client";

import { useMemo, useState } from "react";
import { IconLink } from "@tabler/icons-react";

import { ASSOCIATION_DEFAUT, type ParamsAssociation } from "@/lib/laboOscillateurs";
import { A_MAX_HORIZONTAL, MONTAGES, amplitude, bornerAmplitude, dureeLibre, elongation, etatAssociation, omega0, periodePropre, phaseInitiale, raideurEquivalente, vitesse, type Montage } from "@/lib/oscillateurs";
import { questionsAssociations } from "@/lib/oscillateursQuestions";
import { Curseur, Graphique, Legende, Pastille, Tex, Valeur, Vecteur, fmt, useHorloge } from "@/components/labo-dynamique/ui";
import { CommandesLecture, Echelles, GrilleGraphiques, GrilleResultats, MAX_RELEVES, ReleveMesures, ZoneScene, type ColonneReleve, type LigneReleve } from "@/components/labo-dynamique/experience";
import { Alerte, CO, CadreOsc, Ressort, Support, nb, texEquationHoraire } from "./commun";

const NOMS: Record<Montage, string> = { serie: "En série", parallele: "En parallèle", opposes: "Opposés" };
const C1 = "#2563EB";
const C2 = "#C2410C";

const COLONNES: ColonneReleve[] = [
  { id: "x", etiquette: "x", unite: "m", decimales: 3 },
  { id: "d1", etiquette: "δ₁", unite: "m", decimales: 3 },
  { id: "d2", etiquette: "δ₂", unite: "m", decimales: 3 },
  { id: "F1", etiquette: "F₁", unite: "N", decimales: 2 },
  { id: "F2", etiquette: "F₂", unite: "N", decimales: 2 },
  { id: "R", etiquette: "ΣF", unite: "N", decimales: 2 },
];

const SPAN = 0.72; // mètres affichés : mur, ressorts de 0,30 m au repos, solide de 0,10 m, mur
const L0 = 0.3;
const DEMI = 0.05;

function Scene({ W, montage, k1, k2, x, kF }: { W: number; montage: Montage; k1: number; k2: number; x: number; kF: number }) {
  const H = 250;
  const s = (W - 28) / SPAN;
  const xm = 14;
  const yc = 112;
  const bw = Math.max(36, 2 * DEMI * s);
  const xc = xm + (L0 + DEMI + x) * s;
  const xg = xc - bw / 2;
  const xd = xc + bw / 2;
  const yBas = yc + 19;
  const e = etatAssociation(montage, k1, k2, x);
  const ep1 = 2 + k1 / 60;
  const ep2 = 2 + k2 / 60;
  const xJ = xm + (L0 / 2 + e.d1) * s; // jonction des deux ressorts en série
  const xMurD = xm + (L0 + 2 * DEMI + L0) * s;
  const xO = xm + (L0 + DEMI) * s;
  const yAxe = yBas + 42;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`Deux ressorts ${NOMS[montage].toLowerCase()} de raideurs ${fmt(k1, 0)} et ${fmt(k2, 0)} N/m reliés à un solide déplacé de x = ${fmt(x, 3)} m`} className="block h-auto w-full max-w-full select-none rounded-xl border border-[#dbe7ff] bg-gradient-to-b from-[#f4f8ff] to-white">
      <Support x={xm} y={yc - 44} longueur={88} orientation="mur-gauche" />
      {montage === "opposes" && <Support x={xMurD} y={yc - 44} longueur={88} orientation="mur-droit" />}
      <line x1={xm} y1={yBas} x2={montage === "opposes" ? xMurD : W - 8} y2={yBas} stroke="#334155" strokeWidth={2.4} />
      {montage === "serie" && (
        <g>
          <Ressort x1={xm} y1={yc} x2={xJ} y2={yc} couleur={C1} epaisseur={ep1} spires={6} />
          <Ressort x1={xJ} y1={yc} x2={xg} y2={yc} couleur={C2} epaisseur={ep2} spires={6} />
          <circle cx={xJ} cy={yc} r={4.5} fill="#334155" />
        </g>
      )}
      {montage === "parallele" && (
        <g>
          <Ressort x1={xm} y1={yc - 12} x2={xg} y2={yc - 12} couleur={C1} epaisseur={ep1} spires={9} amp={6} />
          <Ressort x1={xm} y1={yc + 12} x2={xg} y2={yc + 12} couleur={C2} epaisseur={ep2} spires={9} amp={6} />
        </g>
      )}
      {montage === "opposes" && (
        <g>
          <Ressort x1={xm} y1={yc} x2={xg} y2={yc} couleur={C1} epaisseur={ep1} spires={9} />
          <Ressort x1={xd} y1={yc} x2={xMurD} y2={yc} couleur={C2} epaisseur={ep2} spires={9} />
        </g>
      )}
      <rect x={xg} y={yc - 19} width={bw} height={38} rx={4} fill={CO.solide} stroke="#334155" strokeWidth={2.2} />
      <circle cx={xc} cy={yc} r={3.5} fill="#334155" />
      <text x={xm + 24} y={yc - 54} fontSize={13} fontWeight={700} fill={C1}>
        k₁ : δ₁ = {fmt(e.d1, 3)} m
      </text>
      <text x={xm + 24} y={yc - 70} fontSize={13} fontWeight={700} fill={C2}>
        k₂ : δ₂ = {fmt(e.d2, 3)} m
      </text>
      {/* forces exercées sur le solide ; en série, la tension du ressort 1 est dessinée à la jonction */}
      <Vecteur x={xc} y={yc - 28} dx={e.F2 * kF} dy={0} couleur={C2} symbole="F₂" />
      {montage === "serie" ? <Vecteur x={xJ} y={yc - 28} dx={e.F1 * kF} dy={0} couleur={C1} symbole="F₁" /> : <Vecteur x={xc} y={yc + 33} dx={e.F1 * kF} dy={0} couleur={C1} symbole="F₁" />}
      <Vecteur x={xc} y={yBas + 14} dx={e.resultante * kF} dy={0} couleur={CO.acceleration} symbole="ΣF" />
      <line x1={xm + 20} y1={yAxe} x2={W - 16} y2={yAxe} stroke="#334155" strokeWidth={1.8} />
      <polygon points={`${W - 10},${yAxe} ${W - 20},${yAxe - 5} ${W - 20},${yAxe + 5}`} fill="#334155" />
      <text x={W - 12} y={yAxe - 8} textAnchor="end" fontSize={13} fontWeight={700} fill="#334155">
        x
      </text>
      <line x1={xO} y1={yAxe - 7} x2={xO} y2={yAxe + 7} stroke="#334155" strokeWidth={2} />
      <text x={xO} y={yAxe + 22} textAnchor="middle" fontSize={13} fontWeight={700} fill="#334155">
        O
      </text>
      <circle cx={xc} cy={yAxe} r={4.5} fill={CO.position} stroke="#fff" strokeWidth={1.5} />
      <text x={Math.min(Math.max(xc, 60), W - 60)} y={yAxe + 38} textAnchor="middle" fontSize={13} fontWeight={700} fill={CO.position}>
        x = {fmt(x, 3)} m
      </text>
    </svg>
  );
}

export default function Associations({ initial = ASSOCIATION_DEFAUT }: { initial?: ParamsAssociation }) {
  const [brut, setBrut] = useState<ParamsAssociation>(initial);
  const [lignes, setLignes] = useState<LigneReleve[]>([]);
  const { montage, k1, k2, m } = brut;
  const keq = raideurEquivalente(montage, k1, k2);
  const { p, borne } = useMemo(() => bornerAmplitude({ m, k: keq, x0: brut.x0, v0: brut.v0 }, A_MAX_HORIZONTAL), [m, keq, brut.x0, brut.v0]);
  const w = omega0(m, keq);
  const T = periodePropre(m, keq);
  const A = amplitude(p);
  const phi = phaseInitiale(p);
  const duree = dureeLibre(m, keq, 3);
  const h = useHorloge(duree);
  const t = h.t;
  const x = elongation(p, t);
  const e = etatAssociation(montage, k1, k2, x);
  const kF = 48 / Math.max(keq * Math.max(A, 0.02), (Math.max(k1, k2) * Math.max(A, 0.02)), 1);
  const comparatif = MONTAGES.map((mt) => {
    const kk = raideurEquivalente(mt, k1, k2);
    return { mt, kk, T: periodePropre(m, kk), p: bornerAmplitude({ m, k: kk, x0: brut.x0, v0: brut.v0 }, A_MAX_HORIZONTAL).p };
  });
  const maj = (v: Partial<ParamsAssociation>) => {
    h.arreter();
    setBrut((q) => ({ ...q, ...v }));
  };
  const reprendre = () => {
    h.arreter();
    setBrut(initial);
  };
  const aller = (u: number) => {
    h.pause();
    h.setT(u);
  };
  const regle = montage === "serie" ? String.raw`\dfrac1{k_{eq}}=\dfrac1{k_1}+\dfrac1{k_2}\;\Rightarrow\;k_{eq}=\dfrac{k_1k_2}{k_1+k_2}` : String.raw`k_{eq}=k_1+k_2`;
  const etapes = [
    {
      titre: "Hypothèses et description du montage",
      contenu:
        montage === "serie" ? (
          <p>Les deux ressorts sont mis bout à bout : le ressort 1 est fixé au mur, le ressort 2 au solide. Ils transmettent la même force (même tension) et leurs allongements s&apos;ajoutent : x = δ₁ + δ₂.</p>
        ) : montage === "parallele" ? (
          <p>Les deux ressorts relient tous deux le mur au solide, côte à côte. Ils subissent la même déformation δ₁ = δ₂ = x et leurs forces s&apos;ajoutent.</p>
        ) : (
          <p>Un ressort de chaque côté du solide, fixés à deux murs. À l&apos;équilibre les deux ressorts sont à leur longueur à vide. Si le solide avance de x, l&apos;un s&apos;allonge de x (δ = x) et l&apos;autre se comprime de x (δ = −x) : leurs forces agissent dans le même sens et s&apos;ajoutent.</p>
        ),
    },
    { titre: "Raideur équivalente", contenu: <><Tex bloc expr={regle} /><Tex bloc expr={String.raw`k_{eq}=${nb(keq, 2)}\ \text{N/m}`} /></> },
    {
      titre: "Déformations et forces",
      contenu:
        montage === "serie" ? (
          <Tex bloc expr={String.raw`k_1\delta_1=k_2\delta_2,\ \ \delta_1+\delta_2=x\;\Rightarrow\;\delta_1=${nb(e.d1, 3)}\ \text{m},\ \delta_2=${nb(e.d2, 3)}\ \text{m},\ F=-k_{eq}\,x=${nb(e.resultante, 2)}\ \text{N}`} />
        ) : (
          <Tex bloc expr={String.raw`F_1=-k_1\,x=${nb(e.F1, 2)}\ \text{N},\quad F_2=-k_2\,x=${nb(e.F2, 2)}\ \text{N},\quad \Sigma F=${nb(e.resultante, 2)}\ \text{N}`} />
        ),
    },
    { titre: "Équation du mouvement", contenu: <Tex bloc expr={String.raw`m\,x''=-k_{eq}\,x\;\Rightarrow\; x''+\dfrac{k_{eq}}{m}x=0,\qquad T_0=2\pi\sqrt{\dfrac{m}{k_{eq}}}=${nb(T, 3)}\ \text{s}`} /> },
    { titre: "Énergie potentielle", contenu: <Tex bloc expr={String.raw`E_p=\tfrac12k_1\delta_1^2+\tfrac12k_2\delta_2^2=${nb(e.ep1, 4)}+${nb(e.ep2, 4)}=${nb(e.epTotale, 4)}\ \text{J}=\tfrac12k_{eq}x^2`} /> },
    { titre: "Équation horaire", contenu: <Tex bloc expr={texEquationHoraire(A, w, phi)} /> },
  ];
  return (
    <CadreOsc
      titre="Associations de ressorts"
      icone={<IconLink size={20} aria-hidden="true" className="text-[#2563EB]" />}
      principe={
        <>
          Un système de ressorts se comporte comme <b>un seul ressort de raideur k_eq</b> : en série k_eq est plus petite, en parallèle ou opposés elle est égale à k₁ + k₂.
        </>
      }
      scene={
        <>
          <div role="group" aria-label="Montage" className="flex flex-wrap items-center gap-2">
            {MONTAGES.map((mt) => (
              <Pastille key={mt} actif={montage === mt} onClick={() => maj({ montage: mt })}>
                {NOMS[mt]}
              </Pastille>
            ))}
          </div>
          <ZoneScene>{(W) => <Scene W={W} montage={montage} k1={k1} k2={k2} x={x} kF={kF} />}</ZoneScene>
          <Legende
            elements={[
              { symbole: "k₁", libelle: "ressort 1", couleur: C1 },
              { symbole: "k₂", libelle: "ressort 2", couleur: C2 },
              { symbole: "ΣF", libelle: "force résultante sur le solide", couleur: CO.acceleration },
            ]}
          />
          <Echelles items={[{ k: kF, unite: "N", couleur: CO.force, libelle: "Forces" }]} />
        </>
      }
      commandes={<CommandesLecture h={h} duree={duree} onReinitialiser={reprendre} pas={T / 20} />}
      alerte={borne ? <Alerte>Amplitude limitée à {fmt(A_MAX_HORIZONTAL, 2)} m : conditions initiales ajustées.</Alerte> : undefined}
      onReprendre={reprendre}
      parametres={
        <>
          <Curseur etiquette="Raideur k₁" valeur={k1} min={5} max={200} pas={1} onChange={(v) => maj({ k1: v })} unite="N/m" decimales={0} />
          <Curseur etiquette="Raideur k₂" valeur={k2} min={5} max={200} pas={1} onChange={(v) => maj({ k2: v })} unite="N/m" decimales={0} />
          <Curseur etiquette="Masse m" valeur={m} min={0.05} max={2} pas={0.05} onChange={(v) => maj({ m: v })} unite="kg" decimales={2} />
          <Curseur etiquette="Position initiale x₀" valeur={p.x0} min={-A_MAX_HORIZONTAL} max={A_MAX_HORIZONTAL} pas={0.005} onChange={(v) => maj({ x0: v })} unite="m" decimales={3} />
          <Curseur etiquette="Vitesse initiale v₀" valeur={p.v0} min={-3} max={3} pas={0.05} onChange={(v) => maj({ v0: v })} unite="m/s" decimales={2} />
        </>
      }
      resultats={
        <>
          <GrilleResultats>
            <Valeur etiquette="Raideur équivalente k_eq">{fmt(keq, 2)} N/m</Valeur>
            <Valeur etiquette="Période propre T₀">{fmt(T, 3)} s</Valeur>
            <Valeur etiquette="Déformation du ressort 1 (δ₁)">{fmt(e.d1, 3)} m</Valeur>
            <Valeur etiquette="Déformation du ressort 2 (δ₂)">{fmt(e.d2, 3)} m</Valeur>
            <Valeur etiquette="Force du ressort 1 sur le solide">{fmt(e.F1, 2)} N</Valeur>
            <Valeur etiquette="Force du ressort 2 sur le solide">{fmt(e.F2, 2)} N</Valeur>
            <Valeur etiquette="Résultante ΣF = −k_eq x">{fmt(e.resultante, 2)} N</Valeur>
            <Valeur etiquette="Énergie potentielle ressort 1 / ressort 2">
              {fmt(e.ep1, 4)} J / {fmt(e.ep2, 4)} J
            </Valeur>
            <Valeur etiquette="Énergie potentielle totale">{fmt(e.epTotale, 4)} J</Valeur>
          </GrilleResultats>
          <div className="min-w-0 overflow-x-auto rounded-lg border border-emerald-200 bg-white">
            <table className="w-full min-w-max border-collapse text-xs">
              <caption className="px-2 py-1 text-left font-bold text-[#102A66]">Comparateur des trois montages (mêmes k₁, k₂ et m)</caption>
              <thead>
                <tr className="bg-[#eef4ff] text-left text-[#102A66]">
                  <th scope="col" className="px-2 py-1">Montage</th>
                  <th scope="col" className="px-2 py-1">k_eq (N/m)</th>
                  <th scope="col" className="px-2 py-1">T₀ (s)</th>
                </tr>
              </thead>
              <tbody>
                {comparatif.map((c) => (
                  <tr key={c.mt} className={`border-t border-[#e7eefc] ${c.mt === montage ? "bg-sky-50 font-semibold" : ""}`}>
                    <th scope="row" className="px-2 py-1 text-left">{NOMS[c.mt]}</th>
                    <td className="px-2 py-1 tabular-nums">{fmt(c.kk, 2)}</td>
                    <td className="px-2 py-1 tabular-nums">{fmt(c.T, 3)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      }
      graphiques={
        <GrilleGraphiques>
          <Graphique compact adaptatif titre="Élongation du montage choisi" unite="x (m)" series={[{ f: (u) => elongation(p, u), couleur: CO.position, libelle: NOMS[montage] }]} duree={duree} t={t} onT={aller} reperes={[{ t: T, libelle: "T₀" }]} />
          <Graphique
            compact
            adaptatif
            titre="Comparaison des trois montages"
            unite="x (m)"
            series={comparatif.map((c, i) => ({ f: (u: number) => elongation(c.p, u), couleur: [C1, C2, CO.vitesse][i], libelle: `${NOMS[c.mt]} (T₀ = ${fmt(c.T, 2)} s)`, pointille: i === 2 }))}
            duree={duree}
            t={t}
            onT={aller}
          />
          <Graphique compact adaptatif titre="Vitesse du montage choisi" unite="v (m/s)" series={[{ f: (u) => vitesse(p, u), couleur: CO.vitesse, libelle: "v(t)" }]} duree={duree} t={t} onT={aller} />
        </GrilleGraphiques>
      }
      releve={
        <ReleveMesures
          colonnes={COLONNES}
          lignes={lignes}
          onReleve={() => setLignes((l) => (l.length >= MAX_RELEVES ? l : [...l, { x, d1: e.d1, d2: e.d2, F1: e.F1, F2: e.F2, R: e.resultante }]))}
          onEffacer={() => setLignes([])}
          onSupprimer={(i) => setLignes((l) => l.filter((_, j) => j !== i))}
          aide={<>Change de montage et relève δ₁, δ₂, F₁, F₂ : en série les forces sont égales, en parallèle ce sont les déformations.</>}
        />
      }
      etapes={etapes}
      questions={questionsAssociations({ ...brut, x0: p.x0, v0: p.v0 })}
    />
  );
}
