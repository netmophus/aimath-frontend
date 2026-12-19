"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { LectureEntier } from "@/lib/arithmetique";

import {
  EXEMPLES_CYCLES,
  K_MAX,
  N_MAX,
  N_MIN,
  analyserCycle,
  estInversible,
  etapesCycles,
  genererDefiCycles,
  lireBase,
  lireGrandExposant,
  lireModuloCycles,
  presetCycles,
  reduireExposant,
  txt,
  valeurPuissance,
  verifierDefiCycles,
  type LectureNombre,
  type PresetCycles,
} from "@/lib/laboArith/cycles";
import {
  BarreOutils,
  CercleClasses,
  ChampEntier,
  Curseur,
  Defis,
  ExemplesPredefinis,
  ExperiencesGuidees,
  LegendePalette,
  Message,
  PanneauExperience,
  Palette,
  Resultats,
  Tex,
  Zone,
  useLecture,
  type DefiGenere,
  type GuideDef,
  type Vitesse,
} from "./commun";

function defiCycles(graine: number): DefiGenere {
  const d = genererDefiCycles(graine);
  return { enonce: d.enonce, type: d.type, indice: d.indice, verifier: (rep) => verifierDefiCycles(d, rep) };
}

const versEntier = (l: LectureNombre): LectureEntier => (l.ok ? { ok: true, valeur: BigInt(l.valeur) } : l);

/** Flèches de trace posées sur le cercle des classes (même repère 320×320 que CercleClasses). */
function TraceFleches({ restes, n, courante, debut, detecte }: { restes: number[]; n: number; courante: number; debut: number; detecte: boolean }) {
  const cx = 160;
  const cy = 160;
  const R = 118;
  const pos = (r: number, rayon = R) => {
    const ang = -Math.PI / 2 + (2 * Math.PI * r) / n;
    return { x: cx + rayon * Math.cos(ang), y: cy + rayon * Math.sin(ang), ang };
  };
  const arcs = [];
  for (let j = 1; j <= courante; j++) {
    const de = restes[j - 1];
    const vers = restes[j];
    const dernier = j === courante;
    const couleur = !detecte ? Palette.cyan : j <= debut ? Palette.ambre : Palette.vert;
    const opacite = dernier ? 1 : 0.45;
    if (de === vers) {
      const p = pos(vers, R + 22);
      arcs.push(
        <g key={j} opacity={opacite}>
          <circle cx={p.x} cy={p.y} r={11} fill="none" stroke={couleur} strokeWidth={dernier ? 3 : 2} strokeDasharray="4 3" />
        </g>,
      );
      continue;
    }
    const A = pos(de);
    const B = pos(vers);
    const C = { x: cx + (A.x + B.x - 2 * cx) * 0.3, y: cy + (A.y + B.y - 2 * cy) * 0.3 };
    const dx = B.x - C.x;
    const dy = B.y - C.y;
    const L = Math.hypot(dx, dy) || 1;
    const tip = { x: B.x - (dx / L) * 17, y: B.y - (dy / L) * 17 };
    const dxa = C.x - A.x;
    const dya = C.y - A.y;
    const La = Math.hypot(dxa, dya) || 1;
    const dep = { x: A.x + (dxa / La) * 16, y: A.y + (dya / La) * 16 };
    const sens = (Math.atan2(tip.y - C.y, tip.x - C.x) * 180) / Math.PI;
    arcs.push(
      <g key={j} opacity={opacite}>
        <path d={`M ${dep.x} ${dep.y} Q ${C.x} ${C.y} ${tip.x} ${tip.y}`} fill="none" stroke={couleur} strokeWidth={dernier ? 3.2 : 2} strokeLinecap="round" />
        <polygon points="0,0 -10,-5 -10,5" fill={couleur} transform={`translate(${tip.x} ${tip.y}) rotate(${sens})`} />
      </g>,
    );
  }
  return (
    <svg viewBox="0 0 320 320" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
      {arcs}
    </svg>
  );
}

export default function ExpCycles({ exemple }: { exemple?: string }) {
  const initial = presetCycles(exemple);
  const [aTxt, setATxt] = useState(String(initial.a));
  const [nTxt, setNTxt] = useState(String(initial.n));
  const [aNum, setANum] = useState(initial.a);
  const [nNum, setNNum] = useState(initial.n);
  const [k, setK] = useState(initial.k);
  const [grandTxt, setGrandTxt] = useState(initial.N);
  const [etape, setEtape] = useState<number | null>(null);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_CYCLES.some((e) => e.id === exemple) ? exemple : null);
  const defilement = useRef<HTMLDivElement>(null);

  const etapes = useMemo(() => etapesCycles(aNum, nNum, k), [aNum, nNum, k]);
  const cyc = useMemo(() => analyserCycle(aNum, nNum), [aNum, nNum]);
  const nb = etapes.length;
  const courante = Math.min(Math.max(etape ?? nb - 1, 0), nb - 1);
  const e = etapes[courante];
  const restes = useMemo(() => etapes.map((s) => s.reste), [etapes]);
  const lecture = useLecture(nb, courante, (i) => setEtape(i), vitesse);
  const inversible = estInversible(aNum, nNum);

  const lectureA = lireBase(aTxt);
  const lectureN = lireModuloCycles(nTxt);
  const lectureGrand = lireGrandExposant(grandTxt);
  const reduction = lectureGrand.ok ? reduireExposant(aNum, nNum, lectureGrand.valeur) : null;

  useEffect(() => {
    const d = defilement.current;
    if (d) d.scrollTop = d.scrollHeight;
  }, [courante]);

  const appliquer = (p: PresetCycles, id: string | null) => {
    lecture.arreter();
    setATxt(String(p.a));
    setNTxt(String(p.n));
    setANum(p.a);
    setNNum(p.n);
    setK(p.k);
    setGrandTxt(p.N);
    setEtape(null);
    setExempleActif(id);
  };
  const reinitialiser = () => appliquer(exempleActif ? presetCycles(exempleActif) : initial, exempleActif);
  const changerA = (t: string) => {
    lecture.arreter();
    setATxt(t);
    const l = lireBase(t);
    if (l.ok) setANum(l.valeur);
    setEtape(null);
    setExempleActif(null);
  };
  const changerN = (t: string) => {
    lecture.arreter();
    setNTxt(t);
    const l = lireModuloCycles(t);
    if (l.ok) setNNum(l.valeur);
    setEtape(null);
    setExempleActif(null);
  };
  const changerK = (v: number) => {
    lecture.arreter();
    setK(Math.max(1, Math.min(K_MAX, Math.round(v))));
    setEtape(null);
  };

  const detecte = e.detecte;
  const classe = e.reste;
  const tableau = etapes.slice(0, courante + 1);

  const guides: GuideDef[] = [
    {
      id: "retour",
      titre: "Le retour à 1",
      consigne: <>Prends a = 2 et n = 7, puis avance étape par étape jusqu&apos;à ce que le marqueur revienne sur la classe 1.</>,
      essayer: () => appliquer(presetCycles("2mod7"), "2mod7"),
      question: <>Au bout de combien de pas le marqueur revient-il sur 1 ? Que se passe-t-il ensuite ?</>,
      reponse: <>Les restes sont 1, 2, 4, 1, 2, 4… : le marqueur revient sur 1 après 3 pas, donc la période est 3 (2³ = 8 ≡ 1). Ensuite il refait exactement le même tour, à l&apos;infini.</>,
    },
    {
      id: "preparatoire",
      titre: "Quand le cycle ne commence pas tout de suite",
      consigne: <>Prends a = 2 et n = 12, puis lance la lecture et regarde les lignes colorées du tableau.</>,
      essayer: () => appliquer(presetCycles("2mod12"), "2mod12"),
      question: <>Quels restes ne reviennent jamais ? Pourquoi 2 n&apos;est-il pas inversible modulo 12 ?</>,
      reponse: <>Les restes sont 1, 2, 4, 8, 4, 8… : 1 et 2 ne reviennent jamais (ce sont les lignes « avant cycle »), le cycle 4, 8 commence à k = 2. Ici pgcd(2, 12) = 2 ≠ 1 : 2 n&apos;est pas inversible, et la suite ne peut pas revenir à 1.</>,
    },
    {
      id: "dernier",
      titre: "Le dernier chiffre d'une grande puissance",
      consigne: <>Prends a = 3 et n = 10, puis regarde le calcul de N = 2025 dans la zone « Grand exposant ».</>,
      essayer: () => appliquer(presetCycles("3mod10"), "3mod10"),
      question: <>Quelle est la période ? Quel est le dernier chiffre de 3²⁰²⁵ ?</>,
      reponse: <>La période est 4 (3, 9, 7, 1, puis on recommence). 2025 = 4 × 506 + 1, donc 3²⁰²⁵ ≡ 3¹ = 3 (mod 10) : le dernier chiffre est 3.</>,
    },
    {
      id: "negatif",
      titre: "Une base négative",
      consigne: <>Prends a = −2 et n = 9, puis compare avec a = 7 et n = 9 (tape 7 dans le champ a).</>,
      essayer: () => appliquer(presetCycles("m2mod9"), "m2mod9"),
      question: <>Les deux suites de restes sont-elles identiques ? Pourquoi ?</>,
      reponse: <>Oui : −2 ≡ 7 (mod 9), donc (−2)^k ≡ 7^k (mod 9) pour tout k. Une base ne compte que par sa classe modulo n.</>,
    },
  ];

  return (
    <PanneauExperience
      titre="Cycles des puissances"
      observe="Un marqueur saute de classe en classe sur le cercle à chaque multiplication par a : tu vois la suite des restes de aᵏ modulo n se répéter, le début du cycle, sa période, et comment elle permet de calculer le reste d'une très grande puissance."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_CYCLES} actif={exempleActif} onChoisir={(id) => appliquer(presetCycles(id), id)} />}
      outils={
        <BarreOutils
          onReinitialiser={reinitialiser}
          pas={{ etape: courante, nbEtapes: nb, onPrecedent: () => { lecture.arreter(); setEtape(courante - 1); }, onSuivant: () => { lecture.arreter(); setEtape(courante + 1); } }}
          lecture={lecture}
          vitesse={vitesse}
          onVitesse={setVitesse}
        />
      }
      resultats={
        <>
          <Resultats>
            <Tex expr={e.tex} bloc />
            <p className="m-0 leading-relaxed">{e.explication}</p>
            <div className="flex flex-wrap gap-2">
              {detecte ? (
                <>
                  <span className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border-2 bg-white px-2.5 py-1 font-semibold" style={{ borderColor: Palette.vert }}>
                    <span aria-hidden="true">●</span> Période : <Tex expr={`${cyc.periode}`} />
                  </span>
                  <span className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border-2 bg-white px-2.5 py-1 font-semibold" style={{ borderColor: Palette.ambre }}>
                    <span aria-hidden="true">▲</span> Partie préparatoire : {cyc.debut === 0 ? "aucune" : `k = 0 à ${cyc.debut - 1}`}
                  </span>
                  <span className="inline-flex min-h-9 items-center rounded-lg border bg-white px-2.5 py-1" style={{ borderColor: Palette.cyan }}>
                    {cyc.debut === 0 ? "Le cycle commence dès k = 0 : a est inversible modulo n." : `Le cycle commence à k = ${cyc.debut}.`}
                  </span>
                </>
              ) : (
                <span className="inline-flex min-h-9 items-center rounded-lg border bg-white px-2.5 py-1" style={{ borderColor: Palette.cyan }}>
                  Aucun reste ne s&apos;est encore répété : continue d&apos;avancer.
                </span>
              )}
              <span className="inline-flex min-h-9 items-center rounded-lg border bg-white px-2.5 py-1" style={{ borderColor: inversible ? Palette.vert : Palette.rose }}>
                {inversible ? `pgcd(${txt(aNum)}, ${nNum}) = 1 : a est inversible modulo ${nNum}` : `pgcd(${txt(aNum)}, ${nNum}) ≠ 1 : a n'est pas inversible modulo ${nNum}`}
              </span>
            </div>
            {k < cyc.repetition && courante === nb - 1 && <Message>Avec l&apos;exposant maximal k = {k}, le cycle n&apos;est pas encore visible : augmente-le jusqu&apos;à au moins {cyc.repetition}.</Message>}
          </Resultats>
          <Zone titre="Grand exposant N" ton="explication">
            <div className="flex flex-col gap-3">
              <div className="max-w-sm">
                <ChampEntier etiquette="Exposant N (jusqu'à 18 chiffres)" valeur={grandTxt} onChange={setGrandTxt} lecture={lectureGrand.ok ? { ok: true, valeur: lectureGrand.valeur } : lectureGrand} />
              </div>
              {reduction && lectureGrand.ok && (
                <div className="flex min-w-0 flex-col gap-1.5 text-sm">
                  {reduction.tex.map((t, i) => (
                    <div key={i} className="min-w-0">
                      <Tex expr={t} bloc />
                      <p className="m-0 leading-relaxed">{reduction.explication[i]}</p>
                    </div>
                  ))}
                  <p className="m-0 rounded-lg border-2 px-3 py-2 font-bold" style={{ borderColor: Palette.orange, color: Palette.orange }}>
                    <Tex expr={`${txt(aNum)}^{${lectureGrand.valeur}}\\equiv ${reduction.resultat}\\pmod{${nNum}}`} />
                  </p>
                </div>
              )}
            </div>
          </Zone>
        </>
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiCycles} />}
    >
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[8.5rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.bleu }}>
          <ChampEntier etiquette={`Base a (de −9999 à 9999)`} valeur={aTxt} onChange={changerA} lecture={versEntier(lectureA)} />
        </div>
        <div className="min-w-[8.5rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.vert }}>
          <ChampEntier etiquette={`Modulo n (de ${N_MIN} à ${N_MAX})`} valeur={nTxt} onChange={changerN} lecture={versEntier(lectureN)} />
        </div>
        <Curseur etiquette="Exposant maximal k" valeur={k} min={1} max={K_MAX} pas={1} decimales={0} onChange={changerK} />
      </div>
      <div className="flex min-w-0 flex-wrap items-start gap-3">
        <div className="min-w-0 flex-none basis-full sm:basis-[300px] sm:max-w-[300px]">
          <div className="relative mx-auto w-full max-w-[340px]">
            <CercleClasses n={nNum} marqueurs={[{ id: "m", reste: classe, couleur: Palette.orange, etiquette: `a${[...String(courante)].map((c) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(c)]).join("")}`, forme: "losange" }]} surligne={classe} titre={`Cercle des ${nNum} classes. Le marqueur est sur la classe ${classe} : a puissance ${courante} a pour reste ${classe}.`} />
            <TraceFleches restes={restes} n={nNum} courante={courante} debut={cyc.debut} detecte={detecte} />
          </div>
          <LegendePalette
            items={[
              { couleur: Palette.orange, libelle: "reste de aᵏ (losange)", forme: "losange" },
              { couleur: Palette.ambre, libelle: "flèche avant cycle" },
              { couleur: Palette.vert, libelle: "flèche du cycle" },
            ]}
          />
        </div>
        <div ref={defilement} className="max-h-72 min-w-[16rem] flex-1 basis-[16rem] overflow-auto rounded-xl border border-slate-200 bg-white" role="region" aria-label="Tableau des restes de a puissance k" tabIndex={0}>
          <table className="w-full min-w-[17rem] border-collapse text-sm">
            <thead className="sticky top-0 bg-sky-50 text-xs">
              <tr>
                <th scope="col" className="px-2 py-2 text-left">k</th>
                <th scope="col" className="px-2 py-2 text-left">
                  <Tex expr="a^{k}" />
                </th>
                <th scope="col" className="px-2 py-2 text-left">Reste mod {nNum}</th>
                <th scope="col" className="px-2 py-2 text-left">Phase</th>
              </tr>
            </thead>
            <tbody>
              {tableau.map((s) => {
                const dansCycle = detecte && s.k >= cyc.debut;
                const avant = detecte && s.k < cyc.debut;
                const derniere = s.k === courante;
                return (
                  <tr key={s.k} className={`border-t border-slate-100 ${derniere ? "font-bold" : ""} ${dansCycle ? "bg-emerald-50" : avant ? "bg-amber-50" : "bg-white"}`} aria-current={derniere ? "step" : undefined}>
                    <td className="px-2 py-1.5">{s.k}</td>
                    <td className="max-w-[9rem] break-words px-2 py-1.5">{valeurPuissance(aNum, s.k)}</td>
                    <td className="px-2 py-1.5" style={{ color: Palette.orange }}>{s.reste}</td>
                    <td className="px-2 py-1.5 text-xs">
                      {s.ici ? "↺ répétition" : dansCycle ? "● cycle" : avant ? "▲ avant cycle" : "…"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </PanneauExperience>
  );
}
