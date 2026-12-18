"use client";

import { useState } from "react";
import { IconArrowsVertical } from "@tabler/icons-react";

import { VERTICAL_DEFAUT } from "@/lib/laboOscillateurs";
import { allongementStatique, amplitude, amplitudeMaxVertical, bilanVertical, bornerVertical, dureeLibre, elongation, libreDeVertical, longueurEquilibre, periodePropre, phaseInitiale, omega0, vitesse, type Vertical as ParamsVertical } from "@/lib/oscillateurs";
import { questionsVertical } from "@/lib/oscillateursQuestions";
import { Curseur, Graphique, Interrupteur, Legende, Pastille, Tex, Valeur, Vecteur, fmt, useHorloge } from "@/components/labo-dynamique/ui";
import { CommandesLecture, Echelles, GrilleGraphiques, GrilleResultats, MAX_RELEVES, ReleveMesures, ZoneScene, type ColonneReleve, type LigneReleve } from "@/components/labo-dynamique/experience";
import { Alerte, CO, CadreOsc, Ressort, Support, nb, texEquationHoraire } from "./commun";

const COLONNES: ColonneReleve[] = [
  { id: "t", etiquette: "t", unite: "s", decimales: 3 },
  { id: "x", etiquette: "x", unite: "m", decimales: 3 },
  { id: "l", etiquette: "ℓ", unite: "m", decimales: 3 },
  { id: "Fr", etiquette: "F_ressort", unite: "N", decimales: 2 },
  { id: "R", etiquette: "Résultante", unite: "N", decimales: 2 },
];

const ASTRES = [
  { id: "lune", libelle: "Lune", g: 1.6 },
  { id: "mars", libelle: "Mars", g: 3.7 },
  { id: "terre", libelle: "Terre", g: 9.8 },
  { id: "jupiter", libelle: "Jupiter", g: 24.8 },
];

const H = 340;

function Scene({ W, p, x, kF, sy, resultante }: { W: number; p: ParamsVertical; x: number; kF: number; sy: number; resultante: boolean }) {
  const yPlafond = 26;
  const dle = allongementStatique(p);
  const cols = [W * 0.17, W * 0.5, W * 0.83];
  const hm = 30;
  const bw = Math.min(54, W * 0.17);
  const yL = (l: number) => yPlafond + l * sy;
  const yFinTexte = H - 8;
  const b = bilanVertical(p, x);
  const niveaux = [
    { l: p.l0, couleur: CO.gris, nom: "ℓ₀" },
    { l: p.l0 + dle, couleur: CO.position, nom: "ℓₑ" },
  ];
  const colonnes = [
    { cx: cols[0], l: p.l0, titre: "Ressort à vide", sous: `ℓ₀ = ${fmt(p.l0, 3)} m`, masse: false },
    { cx: cols[1], l: p.l0 + dle, titre: "Équilibre statique", sous: `ℓₑ = ${fmt(p.l0 + dle, 3)} m`, masse: true },
    { cx: cols[2], l: b.longueur, titre: "Oscillation", sous: `ℓ = ${fmt(b.longueur, 3)} m`, masse: true },
  ];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`Ressort vertical : à vide ${fmt(p.l0, 3)} m, à l'équilibre ${fmt(p.l0 + dle, 3)} m, pendant les oscillations ${fmt(b.longueur, 3)} m (x = ${fmt(x, 3)} m vers le bas)`} className="block h-auto w-full max-w-full select-none rounded-xl border border-[#dbe7ff] bg-gradient-to-b from-[#f4f8ff] to-white">
      <Support x={8} y={yPlafond} longueur={W - 16} orientation="plafond" />
      {niveaux.map((n) => (
        <g key={n.nom}>
          <line x1={8} y1={yL(n.l)} x2={W - 8} y2={yL(n.l)} stroke={n.couleur} strokeWidth={1.2} strokeDasharray="5 4" />
          <text x={W - 10} y={yL(n.l) - 4} textAnchor="end" fontSize={13} fontWeight={700} fill={n.couleur}>
            {n.nom}
          </text>
        </g>
      ))}
      {colonnes.map((c) => {
        const yb = yL(c.l);
        const yc = yb + hm / 2;
        return (
          <g key={c.titre}>
            <Ressort x1={c.cx} y1={yPlafond} x2={c.cx} y2={yb} amp={9} spires={10} />
            {c.masse && (
              <>
                <rect x={c.cx - bw / 2} y={yb} width={bw} height={hm} rx={4} fill={CO.solide} stroke="#334155" strokeWidth={2} />
                <circle cx={c.cx} cy={yc} r={3.2} fill="#334155" />
              </>
            )}
            {!c.masse && <circle cx={c.cx} cy={yb} r={4} fill="#334155" />}
            <text x={c.cx} y={yFinTexte - 18} textAnchor="middle" fontSize={13} fontWeight={700} fill="#102A66">
              {c.titre}
            </text>
            <text x={c.cx} y={yFinTexte} textAnchor="middle" fontSize={13} fill="#475569">
              {c.sous}
            </text>
            {c.masse && c.titre !== "Ressort à vide" && (
              <>
                <Vecteur x={c.cx - bw / 4} y={yc} dx={0} dy={b.poids * kF} couleur={CO.force} symbole="P" />
                <Vecteur x={c.cx + bw / 4} y={yc} dx={0} dy={(c.titre === "Oscillation" ? b.rappel : -p.m * p.g) * kF} couleur={CO.reaction} symbole="F" />
              </>
            )}
          </g>
        );
      })}
      {/* élongation x par rapport à l'équilibre, et résultante dans la colonne des oscillations */}
      {Math.abs(x) > 1e-9 && (
        <g>
          <line x1={cols[2] + bw / 2 + 6} y1={yL(p.l0 + dle)} x2={cols[2] + bw / 2 + 6} y2={yL(b.longueur)} stroke={CO.profond} strokeWidth={2} />
          <text x={cols[2] + bw / 2 + 10} y={(yL(p.l0 + dle) + yL(b.longueur)) / 2 + 4} fontSize={13} fontWeight={700} fill={CO.profond}>
            x
          </text>
        </g>
      )}
      {resultante && <Vecteur x={cols[2] - bw / 2 - 20} y={yL(b.longueur) + hm / 2} dx={0} dy={b.resultante * kF} couleur={CO.acceleration} symbole="ΣF" />}
      <text x={W * 0.665} y={yPlafond + 18} textAnchor="middle" fontSize={13} fontWeight={700} fill="#334155">
        axe x ↓
      </text>
    </svg>
  );
}

export default function Vertical({ initial = VERTICAL_DEFAUT }: { initial?: ParamsVertical }) {
  const [brut, setBrut] = useState<ParamsVertical>(initial);
  const [traction, setTraction] = useState(false);
  const [resultante, setResultante] = useState(true);
  const [lignes, setLignes] = useState<LigneReleve[]>([]);
  const lim = bornerVertical(brut, traction);
  const p = lim.p;
  const libre = libreDeVertical(p);
  const dle = allongementStatique(p);
  const A = amplitude(libre);
  const Amax = amplitudeMaxVertical(p, traction).max;
  const w = omega0(p.m, p.k);
  const T = periodePropre(p.m, p.k);
  const phi = phaseInitiale(libre);
  const duree = dureeLibre(p.m, p.k, 3);
  const h = useHorloge(duree);
  const t = h.t;
  const x = elongation(libre, t);
  const b = bilanVertical(p, x);
  const lmax = longueurEquilibre(p) + Math.max(A, 0.01);
  const sy = (H - 26 - 90 - 40) / lmax;
  const kF = 52 / Math.max(p.m * p.g, p.k * (dle + Math.max(A, 0.01)), 1);
  const maj = (m: Partial<ParamsVertical>) => {
    h.arreter();
    setBrut((q) => ({ ...q, ...m }));
  };
  const reprendre = () => {
    h.arreter();
    setBrut(initial);
    setTraction(false);
  };
  const etapes = [
    { titre: "Hypothèses", contenu: <p>Solide de masse m = {fmt(p.m, 2)} kg suspendu à un ressort idéal de raideur k = {fmt(p.k, 1)} N/m et de longueur à vide ℓ₀ = {fmt(p.l0, 3)} m, dans un champ de pesanteur g = {fmt(p.g, 1)} N/kg. Axe x vertical orienté vers le bas ; x = 0 à l&apos;équilibre statique.</p> },
    { titre: "Équilibre statique", contenu: <><Tex bloc expr={String.raw`m\,g - k\,\Delta\ell_e = 0 \;\Rightarrow\; \Delta\ell_e = \dfrac{m\,g}{k} = \dfrac{${nb(p.m, 2)}\times${nb(p.g, 1)}}{${nb(p.k, 1)}} = ${nb(dle, 3)}\ \text{m}`} /><p>Longueur à l&apos;équilibre : ℓₑ = ℓ₀ + Δℓₑ = {fmt(p.l0 + dle, 3)} m.</p></> },
    { titre: "Bilan des forces pendant le mouvement", contenu: <p>Le poids <b>P</b> = m g (vers le bas) et la force <b>F</b> du ressort, dirigée vers le haut : son intensité est k (Δℓₑ + x), car l&apos;allongement vaut ℓ − ℓ₀ = Δℓₑ + x.</p> },
    { titre: "Théorème du centre d'inertie projeté", contenu: <Tex bloc expr={String.raw`m\,g - k(\Delta\ell_e + x) = m\,x''`} /> },
    { titre: "Simplification grâce à l'équilibre", contenu: <><Tex bloc expr={String.raw`m\,g - k\,\Delta\ell_e - k\,x = m\,x'' \;\Rightarrow\; -k\,x = m\,x'' \;\Rightarrow\; x'' + \omega_0^2\,x = 0`} /><p>Le terme m g − k Δℓₑ est nul : la pesanteur n&apos;intervient plus. Elle fixe la position d&apos;équilibre, mais ni la pulsation ni la période.</p></> },
    { titre: "Application numérique", contenu: <><Tex bloc expr={String.raw`\omega_0 = \sqrt{\dfrac{k}{m}} = ${nb(w, 2)}\ \text{rad/s},\qquad T_0 = ${nb(T, 3)}\ \text{s}`} /><Tex bloc expr={texEquationHoraire(A, w, phi)} /></> },
  ];
  return (
    <CadreOsc
      titre="Solide suspendu à un ressort vertical"
      icone={<IconArrowsVertical size={20} aria-hidden="true" className="text-[#2563EB]" />}
      principe={
        <>
          La pesanteur décale l&apos;équilibre (<b>Δℓₑ = m g / k</b>) mais ne change pas la période : <b>T₀ = 2π√(m/k)</b>.
        </>
      }
      scene={
        <>
          <ZoneScene>{(W) => <Scene W={W} p={p} x={x} kF={kF} sy={sy} resultante={resultante} />}</ZoneScene>
          <Legende
            elements={[
              { symbole: "P", libelle: "poids", couleur: CO.force },
              { symbole: "F", libelle: "force exercée par le ressort", couleur: CO.reaction },
              ...(resultante ? [{ symbole: "ΣF", libelle: "résultante des forces (= −k x)", couleur: CO.acceleration }] : []),
            ]}
          />
          <Echelles items={[{ k: kF, unite: "N", couleur: CO.force, libelle: "Forces" }]} />
        </>
      }
      commandes={<CommandesLecture h={h} duree={duree} onReinitialiser={reprendre} pas={T / 20} />}
      alerte={
        lim.borne ? (
          <Alerte>
            {lim.cause === "traction"
              ? `Ce ressort ne travaille qu'en traction : l'amplitude est limitée à l'allongement statique (${fmt(Amax, 3)} m) ; sinon le solide quitterait le ressort détendu. Les conditions initiales ont été ajustées.`
              : `Amplitude limitée à ${fmt(Amax, 3)} m : au-delà, le ressort serait comprimé jusqu'aux spires jointives (longueur négative impossible). Les conditions initiales ont été ajustées.`}
          </Alerte>
        ) : undefined
      }
      onReprendre={reprendre}
      parametres={
        <>
          <Curseur etiquette="Masse m" valeur={brut.m} min={0.05} max={1} pas={0.05} onChange={(v) => maj({ m: v })} unite="kg" decimales={2} />
          <Curseur etiquette="Raideur k" valeur={brut.k} min={10} max={200} pas={1} onChange={(v) => maj({ k: v })} unite="N/m" decimales={0} />
          <Curseur etiquette="Longueur à vide ℓ₀" valeur={brut.l0} min={0.1} max={0.6} pas={0.01} onChange={(v) => maj({ l0: v })} unite="m" decimales={2} />
          <Curseur etiquette="Pesanteur g" valeur={brut.g} min={1} max={25} pas={0.1} onChange={(v) => maj({ g: v })} unite="N/kg" decimales={1} />
          <div role="group" aria-label="Astre" className="flex flex-wrap items-center gap-2">
            {ASTRES.map((a) => (
              <Pastille key={a.id} actif={Math.abs(brut.g - a.g) < 1e-9} onClick={() => maj({ g: a.g })}>
                {a.libelle}
              </Pastille>
            ))}
          </div>
          <Curseur etiquette="Écart initial x₀ (vers le bas)" valeur={p.x0} min={-0.3} max={0.3} pas={0.005} onChange={(v) => maj({ x0: v })} unite="m" decimales={3} />
          <Curseur etiquette="Vitesse initiale v₀ (vers le bas)" valeur={p.v0} min={-3} max={3} pas={0.05} onChange={(v) => maj({ v0: v })} unite="m/s" decimales={2} />
        </>
      }
      options={
        <>
          <Interrupteur etiquette="Résultante ΣF" coche={resultante} onChange={setResultante} />
          <Interrupteur etiquette="Ressort travaillant seulement en traction" coche={traction} onChange={(c) => { h.arreter(); setTraction(c); }} />
        </>
      }
      resultats={
        <>
          <GrilleResultats>
            <Valeur etiquette="Longueur à vide ℓ₀">{fmt(p.l0, 3)} m</Valeur>
            <Valeur etiquette="Allongement statique Δℓₑ = m g / k">{fmt(dle, 3)} m</Valeur>
            <Valeur etiquette="Longueur instantanée ℓ">{fmt(b.longueur, 3)} m</Valeur>
            <Valeur etiquette="Élongation x (depuis l'équilibre)">{fmt(x, 3)} m</Valeur>
            <Valeur etiquette="Poids m g">{fmt(b.poids, 2)} N</Valeur>
            <Valeur etiquette="Force du ressort k (ℓ − ℓ₀)">{fmt(-b.rappel, 2)} N</Valeur>
            <Valeur etiquette="Résultante (vers le bas)">{fmt(b.resultante, 2)} N</Valeur>
            <Valeur etiquette="Période propre T₀">{fmt(T, 3)} s</Valeur>
          </GrilleResultats>
          <div className="min-w-0 overflow-x-auto rounded-lg border border-emerald-200 bg-white">
            <table className="w-full min-w-max border-collapse text-xs">
              <caption className="px-2 py-1 text-left font-bold text-[#102A66]">Même ressort, autre astre : l&apos;équilibre change, la période non</caption>
              <thead>
                <tr className="bg-[#eef4ff] text-left text-[#102A66]">
                  <th scope="col" className="px-2 py-1">Astre</th>
                  <th scope="col" className="px-2 py-1">g (N/kg)</th>
                  <th scope="col" className="px-2 py-1">Δℓₑ (m)</th>
                  <th scope="col" className="px-2 py-1">T₀ (s)</th>
                </tr>
              </thead>
              <tbody>
                {ASTRES.map((a) => (
                  <tr key={a.id} className="border-t border-[#e7eefc]">
                    <th scope="row" className="px-2 py-1 text-left font-semibold">{a.libelle}</th>
                    <td className="px-2 py-1 tabular-nums">{fmt(a.g, 1)}</td>
                    <td className="px-2 py-1 tabular-nums">{fmt(allongementStatique({ m: p.m, k: p.k, g: a.g }), 3)}</td>
                    <td className="px-2 py-1 tabular-nums">{fmt(T, 3)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      }
      graphiques={
        <GrilleGraphiques>
          <Graphique compact adaptatif titre="Élongation x(t)" unite="x (m)" series={[{ f: (u) => elongation(libre, u), couleur: CO.position, libelle: "x(t)" }]} duree={duree} t={t} onT={(u) => { h.pause(); h.setT(u); }} reperes={[{ t: T, libelle: "T₀" }]} />
          <Graphique
            compact
            adaptatif
            titre="Forces F_ressort, P et ΣF"
            unite="force (N)"
            series={[
              { f: (u) => -bilanVertical(p, elongation(libre, u)).rappel, couleur: CO.reaction, libelle: "F ressort" },
              { f: () => p.m * p.g, couleur: CO.force, libelle: "P = m g", pointille: true },
              { f: (u) => bilanVertical(p, elongation(libre, u)).resultante, couleur: CO.acceleration, libelle: "ΣF" },
            ]}
            duree={duree}
            t={t}
            onT={(u) => { h.pause(); h.setT(u); }}
          />
          <Graphique compact adaptatif titre="Vitesse v(t)" unite="v (m/s)" series={[{ f: (u) => vitesse(libre, u), couleur: CO.vitesse, libelle: "v(t)" }]} duree={duree} t={t} onT={(u) => { h.pause(); h.setT(u); }} />
        </GrilleGraphiques>
      }
      releve={
        <ReleveMesures
          colonnes={COLONNES}
          lignes={lignes}
          onReleve={() => setLignes((l) => (l.length >= MAX_RELEVES ? l : [...l, { t, x, l: b.longueur, Fr: -b.rappel, R: b.resultante }]))}
          onEffacer={() => setLignes([])}
          onSupprimer={(i) => setLignes((l) => l.filter((_, j) => j !== i))}
          aide={<>Relève plusieurs dates : la résultante vaut toujours <b>−k x</b>, quelle que soit la valeur de g.</>}
        />
      }
      etapes={etapes}
      questions={questionsVertical(p)}
    />
  );
}
