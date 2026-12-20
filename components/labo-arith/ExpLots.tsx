"use client";

import { useState, type ReactNode } from "react";

import { versLectureEntier } from "@/lib/laboArith/bezout";
import {
  ECART_FIGURE,
  ENTETE_LOT_FIGURE,
  EXEMPLES_LOTS,
  LARGEUR_FIGURE,
  MARGE_FIGURE,
  N_MAX,
  Q_MAX,
  SCENARIOS_LOTS,
  analyseLots,
  borner,
  contenuLotMaximal,
  etatDistribution,
  genererDefiLots,
  hauteurReserve,
  lireQuantite,
  nbCategoriesExemple,
  nbEtapesDistribution,
  nombresDeLotsPossibles,
  objetsDessines,
  planDessin,
  presetLots,
  scenarioLots,
  texteEtapeDistribution,
  verifierDefiLots,
  type FormeObjet,
} from "@/lib/laboArith/lots";
import { lireReponseEntier } from "@/lib/laboArith/multiples";
import {
  BarreOutils,
  ChampEntier,
  Curseur,
  Defis,
  ExemplesPredefinis,
  ExperiencesGuidees,
  LegendePalette,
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

const COULEURS = [Palette.bleu, Palette.violet, Palette.cyan] as const;

function defiLots(graine: number): DefiGenere {
  const d = genererDefiLots(graine);
  return { enonce: d.enonce, type: d.type, choix: d.choix, indice: d.indice, verifier: (rep) => verifierDefiLots(d, rep) };
}

/** Réponse numérique d'un guide : validation calculée, message d'explication même en cas d'échec. */
function verifierNombre(attendu: number, explication: ReactNode) {
  return (saisie: string) => {
    const l = lireReponseEntier(saisie);
    if (!l.ok) return { ok: false, message: l.erreur, saisieInvalide: true };
    return l.valeur === attendu ? { ok: true, message: <>Bravo : {attendu}. {explication}</> } : { ok: false, message: <>Ce n&apos;est pas {l.valeur}. {explication}</> };
  };
}

function Forme({ forme, x, y, s, couleur, alerte }: { forme: FormeObjet; x: number; y: number; s: number; couleur: string; alerte: boolean }) {
  const c = alerte ? Palette.rose : couleur;
  const p = { fill: c, fillOpacity: alerte ? 0.85 : 0.35, stroke: c, strokeWidth: alerte ? 1.6 : 1.2, strokeDasharray: alerte ? "2 1.5" : undefined };
  if (forme === "rond") return <circle cx={x + s / 2} cy={y + s / 2} r={s / 2} {...p} />;
  if (forme === "losange") return <polygon points={`${x + s / 2},${y} ${x + s},${y + s / 2} ${x + s / 2},${y + s} ${x},${y + s / 2}`} {...p} />;
  return <rect x={x} y={y} width={s} height={s} rx={1.5} {...p} />;
}

function FigureLots({ q, n, scenarioId, etape }: { q: number[]; n: number; scenarioId: string; etape: number }) {
  const cats = scenarioLots(scenarioId).categories.slice(0, q.length);
  const a = analyseLots(q, n);
  const plan = planDessin(q, n);
  const e = etatDistribution(q, n, etape);
  const { k, pitch, nbAff, parLigne, lotW, lotCols, lotH, hautLots, stockCols } = plan;
  const s = pitch - 2;
  const dpFinal = a.parts.map((x) => objetsDessines(x, k));
  const lots: ReactNode[] = [];
  for (let i = 0; i < nbAff; i++) {
    const lx = MARGE_FIGURE + (i % parLigne) * (lotW + ECART_FIGURE);
    const ly = MARGE_FIGURE + Math.floor(i / parLigne) * (lotH + ECART_FIGURE);
    const objets: ReactNode[] = [];
    let cur = ly + ENTETE_LOT_FIGURE + 4;
    let vide = true;
    cats.forEach((c, ci) => {
      if (dpFinal[ci] <= 0) return;
      vide = false;
      const dessines = objetsDessines(e.parLot[ci], k);
      for (let j = 0; j < dessines; j++) objets.push(<Forme key={`${ci}-${j}`} forme={c.forme} x={lx + 4 + (j % lotCols) * pitch} y={cur + Math.floor(j / lotCols) * pitch} s={s} couleur={COULEURS[ci]} alerte={false} />);
      cur += Math.ceil(dpFinal[ci] / lotCols) * pitch + 2;
    });
    lots.push(
      <g key={i}>
        <rect x={lx} y={ly} width={lotW} height={lotH} rx={5} fill="#ffffff" stroke="#94a3b8" strokeWidth={1.3} />
        <text x={lx + 5} y={ly + 12} fontSize={11} fontWeight={700} fill={Palette.gris}>
          Lot {i + 1}
        </text>
        {objets}
        {vide && (
          <text x={lx + 5} y={ly + ENTETE_LOT_FIGURE + 16} fontSize={11} fill={Palette.gris}>
            vide
          </text>
        )}
      </g>,
    );
  }
  const note = n > nbAff;
  const ySt = MARGE_FIGURE + hautLots + (note ? 16 : 0) + 8;
  const hSt = hauteurReserve(e.reserve, k, pitch, stockCols);
  const reste = e.reserve.reduce((t, x) => t + x, 0);
  const alerte = e.fini && reste > 0;
  const titre = !e.fini ? "Réserve (pas encore distribué)" : reste === 0 ? "✓ Aucun reste" : "✗ Restes (non partagés)";
  const stock: ReactNode[] = [];
  let cy = ySt + 22;
  cats.forEach((c, ci) => {
    const d = objetsDessines(e.reserve[ci], k);
    if (d <= 0) return;
    for (let j = 0; j < d; j++) stock.push(<Forme key={`s${ci}-${j}`} forme={c.forme} x={MARGE_FIGURE + 4 + (j % stockCols) * pitch} y={cy + Math.floor(j / stockCols) * pitch} s={s} couleur={COULEURS[ci]} alerte={alerte} />);
    cy += Math.ceil(d / stockCols) * pitch + 2;
  });
  const H = ySt + hSt + 4;
  const decrit = `${n} lots, ${a.parts.map((p, i) => `${p} ${cats[i].pluriel}`).join(", ")} par lot, reste : ${a.restes.join(", ")}`;
  return (
    <svg viewBox={`0 0 ${LARGEUR_FIGURE} ${H}`} className="block h-auto w-full" role="img" aria-label={`Partage en lots identiques : ${decrit}`}>
      {lots}
      {note && (
        <text x={MARGE_FIGURE + 2} y={MARGE_FIGURE + hautLots + 12} fontSize={11} fill={Palette.gris}>
          … et {n - nbAff} autres lots identiques (non dessinés)
        </text>
      )}
      <rect x={MARGE_FIGURE} y={ySt} width={LARGEUR_FIGURE - 2 * MARGE_FIGURE} height={hSt} rx={6} fill={alerte ? "#fff1f2" : "#f8fafc"} stroke={alerte ? Palette.rose : e.fini ? Palette.vert : "#94a3b8"} strokeWidth={alerte ? 2 : 1.3} strokeDasharray={alerte ? "5 3" : undefined} />
      <text x={MARGE_FIGURE + 6} y={ySt + 15} fontSize={12} fontWeight={800} fill={alerte ? Palette.rose : e.fini ? Palette.vert : Palette.gris}>
        {titre}
      </text>
      {stock}
    </svg>
  );
}

function ReglePossibles({ q, n }: { q: number[]; n: number }) {
  const a = analyseLots(q, n);
  const g = a.pgcd;
  const divs = nombresDeLotsPossibles(q);
  const X0 = 14;
  const L = 312;
  const xd = (d: number) => (g <= 1 ? X0 + L / 2 : X0 + ((d - 1) / (g - 1)) * L);
  // Étiquettes : on part du maximum et on garde celles séparées d'au moins 24 unités.
  const etiquettes: number[] = [];
  let dernierX = Infinity;
  for (let i = divs.length - 1; i >= 0; i--) {
    if (dernierX - xd(divs[i]) >= 24 || etiquettes.length === 0) {
      etiquettes.push(divs[i]);
      dernierX = xd(divs[i]);
    }
  }
  etiquettes.reverse();
  const nu = n >= 1 && n <= g ? xd(n) : null;
  return (
    <svg viewBox="0 0 340 92" className="block h-auto w-full" role="img" aria-label={`Règle de 1 à ${g} : les nombres de lots sans reste sont ${divs.join(", ")} ; le maximum est ${g}`}>
      <line x1={X0} y1={46} x2={X0 + L} y2={46} stroke="#94a3b8" strokeWidth={2} />
      {g <= 60 &&
        Array.from({ length: g }, (_, i) => i + 1).map((d) => (
          <line key={d} x1={xd(d)} y1={42} x2={xd(d)} y2={50} stroke="#cbd5e1" strokeWidth={1} />
        ))}
      {divs.map((d) =>
        d === g ? (
          <polygon key={d} points={`${xd(d)},36 ${xd(d) + 9},46 ${xd(d)},56 ${xd(d) - 9},46`} fill={Palette.orange} stroke={Palette.orange} strokeWidth={2} />
        ) : (
          <circle key={d} cx={xd(d)} cy={46} r={5} fill={Palette.vert} stroke="#ffffff" strokeWidth={1.2} />
        ),
      )}
      {etiquettes.map((d, i) => (
        <text key={d} x={xd(d)} y={i % 2 === 0 ? 28 : 74} textAnchor="middle" fontSize={11} fontWeight={d === g ? 800 : 600} fill={d === g ? Palette.orange : Palette.vert}>
          {d === g ? `${d} (max)` : d}
        </text>
      ))}
      {nu !== null && <polygon points={`${nu},60 ${nu - 5},68 ${nu + 5},68`} fill={Palette.bleu} />}
      {nu !== null && !divs.includes(n) && (
        <text x={nu} y={85} textAnchor="middle" fontSize={11} fontWeight={700} fill={Palette.rose}>
          n = {n} ✗
        </text>
      )}
    </svg>
  );
}

export default function ExpLots({ exemple }: { exemple?: string }) {
  const initial = presetLots(exemple);
  const [scenario, setScenario] = useState(initial.scenario);
  const [nbCat, setNbCat] = useState<2 | 3>(nbCategoriesExemple(initial.id));
  const [qv, setQv] = useState<number[]>(initial.q);
  const [tq, setTq] = useState<string[]>(initial.q.map(String));
  const [n, setN] = useState(initial.n);
  const [etape, setEtape] = useState<number | null>(null);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [montrer, setMontrer] = useState(false);
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_LOTS.some((e) => e.id === exemple) ? exemple : null);

  const sc = scenarioLots(scenario);
  const cats = sc.categories.slice(0, nbCat);
  const qa = qv.slice(0, nbCat);
  const an = analyseLots(qa, n);
  const total = nbEtapesDistribution(qa, n);
  const courante = Math.min(Math.max(etape ?? total - 1, 0), total - 1);
  const lecture = useLecture(total, courante, (m) => setEtape(m), vitesse);
  const possibles = nombresDeLotsPossibles(qa);
  const contenuMax = contenuLotMaximal(qa);
  const fini = courante === total - 1;

  const modifier = (fn: () => void) => {
    lecture.arreter();
    fn();
    setEtape(null);
    setExempleActif(null);
  };
  const appliquer = (id: string) => {
    const p = presetLots(id);
    lecture.arreter();
    setScenario(p.scenario);
    setNbCat(nbCategoriesExemple(p.id));
    setQv(p.q);
    setTq(p.q.map(String));
    setN(p.n);
    setEtape(null);
    setExempleActif(id);
  };
  const reinitialiser = () => appliquer(exempleActif ?? initial.id);
  const aller = (m: number) => {
    lecture.arreter();
    setEtape(Math.max(0, Math.min(total - 1, m)));
  };
  const fixerQ = (i: number, v: number, texte?: string) =>
    modifier(() => {
      setQv((p) => p.map((x, j) => (j === i ? v : x)));
      setTq((p) => p.map((x, j) => (j === i ? (texte ?? String(v)) : x)));
    });
  const saisirQ = (i: number, texte: string) => {
    const l = lireQuantite(texte);
    if (l.ok) fixerQ(i, l.valeur, texte);
    else {
      lecture.arreter();
      setTq((p) => p.map((x, j) => (j === i ? texte : x)));
    }
  };
  const lancerDistribution = () => {
    setEtape(0);
    lecture.basculer();
  };

  const a1 = analyseLots([252, 180], 1);
  const a2 = analyseLots([17, 19], 1);
  const a3 = analyseLots([48, 72, 120], 1);
  const a4 = analyseLots([0, 90], 1);
  const a5 = analyseLots([36, 36], 1);
  const c3 = contenuLotMaximal([48, 72, 120]);
  const guides: GuideDef[] = [
    {
      id: "max252",
      titre: "Le plus grand nombre de lots",
      consigne: <>Choisis l&apos;exemple 252 et 180, puis clique sur « Montrer tous les nombres de lots possibles ».</>,
      essayer: () => {
        appliquer("l252-180");
        setMontrer(true);
      },
      question: <>Quel est le plus grand nombre de lots identiques sans reste ?</>,
      reponse: (
        <>
          C&apos;est {a1.pgcd}, le PGCD de 252 et 180. Chaque lot contient alors {252 / a1.pgcd} cahiers et {180 / a1.pgcd} stylos. Tous les autres nombres de lots possibles divisent {a1.pgcd}.
        </>
      ),
      verifier: verifierNombre(a1.pgcd, <>Le plus grand nombre de lots sans reste est le PGCD de 252 et 180, soit {a1.pgcd}.</>),
    },
    {
      id: "premiers",
      titre: "Un seul lot possible",
      consigne: <>Choisis l&apos;exemple 17 et 19 et essaie plusieurs valeurs de n.</>,
      essayer: () => {
        appliquer("l17-19");
        setMontrer(true);
      },
      question: <>Combien de lots identiques sans reste peux-tu former au maximum ?</>,
      reponse: (
        <>
          Un seul : le PGCD de 17 et 19 vaut {a2.pgcd}. Le lot unique contient tout (17 cahiers et 19 stylos). Dès que n ⩾ 2, il reste des objets.
        </>
      ),
      verifier: verifierNombre(a2.pgcd, <>17 et 19 n&apos;ont aucun diviseur commun autre que 1 : le PGCD vaut {a2.pgcd}.</>),
    },
    {
      id: "trois",
      titre: "Trois catégories",
      consigne: <>Choisis l&apos;exemple 48, 72 et 120, puis règle n sur le maximum.</>,
      essayer: () => {
        appliquer("l48-72-120");
        setMontrer(true);
        setN(a3.pgcd);
      },
      question: <>Combien de sacs de niébé contient chaque lot quand il y a le maximum de lots ?</>,
      reponse: (
        <>
          Le PGCD de 48, 72 et 120 est {a3.pgcd}. Chaque lot contient {c3[0]} sacs de mil, {c3[1]} sacs de niébé et {c3[2]} sacs d&apos;arachides.
        </>
      ),
      verifier: verifierNombre(c3[1], <>On calcule le PGCD {a3.pgcd} de 48, 72 et 120, puis 72 ÷ {a3.pgcd} = {c3[1]}.</>),
    },
    {
      id: "zero",
      titre: "Une quantité nulle",
      consigne: <>Choisis l&apos;exemple « Une quantité 0 » et regarde les restes pour n = 7, puis pour n = 90.</>,
      essayer: () => {
        appliquer("l0-90");
        setMontrer(true);
      },
      question: <>Quel est le PGCD de 0 et 90 ? Pourquoi la quantité 0 ne gêne-t-elle jamais le partage ?</>,
      reponse: (
        <>
          Le PGCD vaut {a4.pgcd}, l&apos;autre quantité : 0 = n × 0 pour tout n, donc 0 est divisible par tout nombre. Seule la quantité 90 impose que n la divise.
        </>
      ),
      verifier: verifierNombre(a4.pgcd, <>0 est divisible par tout nombre, donc le PGCD de 0 et 90 est 90.</>),
    },
    {
      id: "egal",
      titre: "Deux quantités égales",
      consigne: <>Choisis l&apos;exemple 36 et 36 et règle n sur le maximum.</>,
      essayer: () => {
        appliquer("l36-36");
        setN(a5.pgcd);
      },
      question: <>Combien de lots peut-on faire, et que contient chaque lot ?</>,
      reponse: (
        <>
          Le PGCD de 36 et 36 est {a5.pgcd} : on fait {a5.pgcd} lots, chacun avec {36 / a5.pgcd} objet de chaque catégorie.
        </>
      ),
    },
  ];

  const bouton = (actif: boolean) =>
    `inline-flex min-h-11 items-center rounded-xl border px-3 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${actif ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-sky-200 bg-sky-50 text-fh-bleu-vif hover:bg-sky-100"}`;
  const noms = cats.map((c) => c.pluriel);
  const lotsTxt = `${an.n} lot${an.n > 1 ? "s" : ""}`;

  return (
    <PanneauExperience
      titre="Partage en lots identiques"
      observe="On partage des objets en n lots identiques. Le partage est sans reste quand n divise chaque quantité. Le plus grand n possible est le PGCD des quantités, et il indique aussi ce que contient chaque lot."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_LOTS} actif={exempleActif} onChoisir={appliquer} />}
      outils={
        <BarreOutils
          onReinitialiser={reinitialiser}
          pas={{ etape: courante, nbEtapes: total, onPrecedent: () => aller(courante - 1), onSuivant: () => aller(courante + 1) }}
          lecture={lecture}
          vitesse={vitesse}
          onVitesse={setVitesse}
        >
          <button type="button" className={bouton(false)} onClick={lancerDistribution} disabled={total <= 1}>
            Distribuer un objet à la fois
          </button>
        </BarreOutils>
      }
      resultats={
        <>
          <Resultats>
            <div aria-live="polite" className="flex min-w-0 flex-col gap-2">
              {an.sansReste ? (
                <p className="m-0 rounded-lg border-2 border-emerald-400 bg-emerald-50 px-3 py-2 font-semibold" style={{ color: Palette.vert }}>
                  <span aria-hidden="true">✓ </span>
                  {an.toutesNulles ? `Partage sans reste : chaque lot est vide (${lotsTxt}).` : `Partage sans reste en ${lotsTxt}.`}
                </p>
              ) : (
                <p className="m-0 rounded-lg border-2 border-dashed border-rose-400 bg-rose-50 px-3 py-2 font-semibold" style={{ color: Palette.rose }}>
                  <span aria-hidden="true">✗ </span>
                  Il reste {an.restes.map((r, i) => `${r} ${r > 1 ? cats[i].pluriel : cats[i].singulier}`).join(", ")} : pas de partage sans reste en {lotsTxt}.
                </p>
              )}
              <ul className="m-0 flex list-none flex-col gap-1 p-0">
                {cats.map((c, i) => (
                  <li key={i} className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-semibold" style={{ color: COULEURS[i] }}>
                      {c.pluriel} :
                    </span>
                    <Tex expr={`${qa[i]}=${an.n}\\times ${an.parts[i]}+${an.restes[i]}`} />
                    <span className="text-xs" style={{ color: an.restes[i] === 0 ? Palette.vert : Palette.rose }}>
                      {an.restes[i] === 0 ? "✓ reste 0" : `✗ reste ${an.restes[i]}`}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="m-0 text-sm leading-relaxed" aria-live="polite">
                {texteEtapeDistribution(qa, n, courante, cats)}
              </p>
            </div>
          </Resultats>
          <Zone titre="Nombre maximal de lots et PGCD" ton="neutre">
            <div className="flex min-w-0 flex-col gap-2">
              <button type="button" className={bouton(montrer)} aria-pressed={montrer} onClick={() => setMontrer((m) => !m)}>
                Montrer tous les nombres de lots possibles
              </button>
              {an.toutesNulles ? (
                <p className="m-0 text-sm leading-relaxed">Toutes les quantités sont nulles : 0 est divisible par tout nombre, donc n&apos;importe quel n convient (lots vides) et il n&apos;y a pas de maximum.</p>
              ) : (
                <>
                  {montrer && (
                    <>
                      <ReglePossibles q={qa} n={n} />
                      <p className="m-0 text-sm leading-relaxed">
                        Sans reste (cercles verts, maximum en losange orange) : <strong>{possibles.join(" ; ")}</strong>. Ce sont exactement les diviseurs de {an.pgcd}.
                      </p>
                      <div role="group" aria-label="Choisir un nombre de lots possible" className="flex flex-wrap gap-2">
                        {possibles.map((d) => (
                          <button key={d} type="button" className={`${bouton(n === d)} min-w-11 justify-center`} aria-pressed={n === d} onClick={() => modifier(() => setN(d))}>
                            {d}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                  <Tex expr={`\\mathrm{PGCD}(${qa.join("\\,;\\,")})=${an.pgcd}`} bloc />
                  <p className="m-0 text-sm leading-relaxed">
                    Au maximum <strong>{an.pgcd}</strong> lots identiques, chacun avec {contenuMax.map((x, i) => `${x} ${x > 1 ? cats[i].pluriel : cats[i].singulier}`).join(", ")}.
                    {an.contientZero && " Une quantité nulle est divisible par tout nombre (0 = n × 0) : elle n'impose rien, donc le PGCD vaut celui des autres quantités."}
                  </p>
                  <div>
                    <button type="button" className={bouton(false)} onClick={() => modifier(() => setN(Math.min(an.pgcd, N_MAX)))}>
                      Régler n sur le maximum ({an.pgcd})
                    </button>
                  </div>
                </>
              )}
            </div>
          </Zone>
        </>
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiLots} />}
    >
      <div className="flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Scénario" className="flex flex-wrap gap-2">
          {SCENARIOS_LOTS.map((s) => (
            <button key={s.id} type="button" className={bouton(scenario === s.id)} aria-pressed={scenario === s.id} onClick={() => setScenario(s.id)}>
              {s.libelle}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Nombre de catégories" className="flex flex-wrap gap-2">
          {([2, 3] as const).map((m) => (
            <button key={m} type="button" className={bouton(nbCat === m)} aria-pressed={nbCat === m} onClick={() => modifier(() => setNbCat(m))}>
              {m} catégories
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-start gap-3">
        {cats.map((c, i) => (
          <div key={i} className="min-w-[10rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: COULEURS[i] }}>
            <ChampEntier etiquette={`Nombre de ${c.pluriel} (0 à ${Q_MAX})`} valeur={tq[i]} onChange={(v) => saisirQ(i, v)} lecture={versLectureEntier(lireQuantite(tq[i]))} />
            <Curseur etiquette={`${c.pluriel} : ${qv[i]}`} valeur={qv[i]} min={0} max={Q_MAX} pas={1} decimales={0} onChange={(v) => fixerQ(i, borner(v, 0, Q_MAX))} />
          </div>
        ))}
      </div>
      <div className="rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.orange }}>
        <Curseur etiquette={`Nombre de lots n (de 1 à ${N_MAX})`} valeur={n} min={1} max={N_MAX} pas={1} decimales={0} onChange={(v) => modifier(() => setN(borner(v, 1, N_MAX)))} />
      </div>
      <p className="m-0 text-sm leading-relaxed text-fh-ardoise">
        {planDessin(qa, n).k > 1 ? (
          <>
            <strong>Échelle : 1 objet dessiné = {planDessin(qa, n).k} objets</strong> (arrondi vers le haut). Les nombres écrits restent exacts.
          </>
        ) : (
          <>Chaque objet est dessiné (échelle 1 pour 1).</>
        )}{" "}
        Étape {courante + 1} sur {total}{fini ? " (partage terminé)" : ""}.
      </p>
      <FigureLots q={qa} n={n} scenarioId={scenario} etape={courante} />
      <LegendePalette
        items={[
          ...cats.map((c, i) => ({ couleur: COULEURS[i], libelle: c.pluriel, forme: c.forme })),
          { couleur: Palette.rose, libelle: "reste : rose, contour pointillé", forme: "carre" as const },
        ]}
      />
      <span className="sr-only">{noms.join(", ")}</span>
    </PanneauExperience>
  );
}
