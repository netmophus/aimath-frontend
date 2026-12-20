"use client";

import { useId, useMemo, useState, type KeyboardEvent } from "react";

import {
  EXEMPLES_COPRIMES,
  LIBELLES_TEINTES,
  N0_MAX,
  TAILLE_MAX,
  TAILLE_MIN,
  analyseCouple,
  borneTaille,
  categorieCase,
  compterLigne,
  comptage,
  construireGrille,
  contreExemples,
  genererDefiCoprimes,
  lireEntierGuide,
  lireN0,
  pgcd,
  presetCoprimes,
  teinteDuPgcd,
  verifierDefiCoprimes,
} from "@/lib/laboArith/coprimes";
import { versLectureEntier } from "@/lib/laboArith/bezout";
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
  Zone,
  useMouvementReduit,
  type DefiGenere,
  type GuideDef,
} from "./commun";

const TEINTES = [Palette.vert, Palette.cyan, Palette.ambre, Palette.rose, Palette.violet] as const;

function defiCoprimes(graine: number): DefiGenere {
  const d = genererDefiCoprimes(graine);
  return { enonce: d.enonce, type: d.type, choix: d.choix, indice: d.indice, verifier: (rep) => verifierDefiCoprimes(d, rep) };
}

const liste = (xs: number[]) => xs.join(" ; ");

/** Vérificateur numérique d'un guide : la bonne réponse est CALCULÉE par la logique pure. */
function verifierNombre(attendu: number, explication: string) {
  return (saisie: string) => {
    const x = lireEntierGuide(saisie);
    if (x === null) return { ok: false, message: "Saisis un entier (par exemple 4).", saisieInvalide: true };
    return x === attendu ? { ok: true, message: `Exact : ${attendu}. ${explication}` } : { ok: false, message: `Ce n'est pas ${x}. ${explication}` };
  };
}

export default function ExpCoprimes({ exemple }: { exemple?: string }) {
  const initial = presetCoprimes(exemple);
  const [tN0, setTN0] = useState(String(initial.n0));
  const [taille, setTaille] = useState(initial.taille);
  const [sel, setSel] = useState<{ a: number; b: number }>({ a: initial.a, b: initial.b });
  const [curs, setCurs] = useState<{ i: number; j: number }>({ i: 0, j: 0 });
  const [colorer, setColorer] = useState(false);
  const [compter, setCompter] = useState(true);
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_COPRIMES.some((e) => e.id === exemple) ? exemple : null);
  const reduit = useMouvementReduit();
  const idOptions = useId();

  const lN0 = lireN0(tN0);
  const n0 = lN0.ok ? lN0.valeur : initial.n0;
  const grille = construireGrille(n0, taille);
  const T = grille.taille;
  const an = useMemo(() => analyseCouple(sel.a, sel.b), [sel]);
  const cpt = comptage(grille);
  const ctr = contreExemples(grille);
  const ci = Math.min(curs.i, T - 1);
  const cj = Math.min(curs.j, T - 1);

  const appliquer = (id: string) => {
    const p = presetCoprimes(id);
    setTN0(String(p.n0));
    setTaille(p.taille);
    setSel({ a: p.a, b: p.b });
    setCurs({ i: Math.max(0, p.a - p.n0), j: Math.max(0, p.b - p.n0) });
    setExempleActif(id);
  };
  const reinitialiser = () => (exempleActif ? appliquer(exempleActif) : appliquer(initial.id));
  /** Sélectionne (a ; b) en réglant la grille si ce couple n'y figure pas. */
  const voir = (a: number, b: number) => {
    let d = n0;
    let t = taille;
    if (a < d || b < d || a >= d + t || b >= d + t) {
      d = Math.max(1, Math.min(a, b));
      t = borneTaille(Math.max(a, b) - d + 1);
      if (Math.max(a, b) - d + 1 > TAILLE_MAX) d = Math.max(1, Math.max(a, b) - TAILLE_MAX + 1);
      setTN0(String(d));
      setTaille(t);
    }
    setSel({ a, b });
    setCurs({ i: a - d, j: b - d });
    setExempleActif(null);
  };
  const choisirCase = (i: number, j: number) => {
    setSel({ a: grille.n0 + i, b: grille.n0 + j });
    setCurs({ i, j });
    setExempleActif(null);
  };
  const touche = (e: KeyboardEvent<HTMLDivElement>) => {
    const d: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    if (d[e.key]) {
      e.preventDefault();
      const [di, dj] = d[e.key];
      setCurs({ i: Math.max(0, Math.min(T - 1, ci + di)), j: Math.max(0, Math.min(T - 1, cj + dj)) });
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choisirCase(ci, cj);
    }
  };

  // Géométrie : 1 unité du viewBox = 1 pixel ; la zone défile à l'intérieur si elle dépasse.
  const c = T <= 8 ? 38 : T <= 12 ? 28 : T <= 16 ? 24 : 20;
  const H = 32;
  const W = H + T * c;

  const guides: GuideDef[] = [
    {
      id: "ligne12",
      titre: "La ligne de 12",
      consigne: <>Choisis « Grille 1…12 » puis regarde la ligne a = 12.</>,
      essayer: () => voir(12, 5),
      question: <>Combien de cases de la ligne a = 12 (b de 1 à 12) sont des cercles verts ?</>,
      reponse: <>{compterLigne(12, 12)} cases : b = 1, 5, 7 et 11. Ce sont les entiers qui n&apos;ont ni 2 ni 3 comme diviseur, les seuls facteurs premiers de 12.</>,
      verifier: verifierNombre(compterLigne(12, 12), "Les b premiers avec 12 sont ceux qui ne sont multiples ni de 2 ni de 3."),
    },
    {
      id: "aucun-premier",
      titre: "Ni l'un ni l'autre n'est premier",
      consigne: <>Sélectionne le couple (8 ; 15).</>,
      essayer: () => voir(8, 15),
      question: <>Combien des nombres 8 et 15 sont premiers (nombres premiers) ? Et leur PGCD ?</>,
      reponse: <>Aucun : {analyseCouple(8, 15).diviseursA.length} diviseurs pour 8 et {analyseCouple(8, 15).diviseursB.length} pour 15. Pourtant PGCD(8 ; 15) = {pgcd(8, 15)} : être premiers entre eux ne demande pas d&apos;être premiers.</>,
      verifier: verifierNombre([8, 15].filter((x) => analyseCouple(x, 1).premierA).length, "8 = 2×4 et 15 = 3×5 sont composés ; leur seul diviseur commun est 1."),
    },
    {
      id: "premier-pgcd",
      titre: "Premier mais pas premiers entre eux",
      consigne: <>Sélectionne le couple (7 ; 21).</>,
      essayer: () => voir(7, 21),
      question: <>Quel est le PGCD de 7 et 21 ?</>,
      reponse: <>PGCD(7 ; 21) = {pgcd(7, 21)} : 7 est premier, mais il divise 21, donc ils ne sont pas premiers entre eux.</>,
      verifier: verifierNombre(pgcd(7, 21), "7 divise 7 et 7 divise 21 = 7×3."),
    },
    {
      id: "plage-100",
      titre: "Une plage plus loin",
      consigne: <>Choisis « Plage 100–111 » et active le comptage.</>,
      essayer: () => appliquer("plage-100"),
      question: <>Sur la grille 100…111, combien de cases (diagonale comprise) ont un PGCD égal à 1 ?</>,
      reponse: <>{comptage(construireGrille(100, 12)).premiersEntreEux} cases sur 144. Sur la diagonale, aucune : PGCD(a ; a) = a ⩾ 100.</>,
      verifier: verifierNombre(comptage(construireGrille(100, 12)).premiersEntreEux, "Compte les cercles verts, ou calcule PGCD(a ; b) pour chaque case."),
    },
  ];

  const pct = Math.round(cpt.proportion * 1000) / 10;
  const nomCat = (a: number, b: number) => {
    const k = categorieCase(a, b);
    return k === "diagonale" ? "diagonale a = b" : k === "premiers" ? "premiers entre eux" : "pas premiers entre eux";
  };

  return (
    <PanneauExperience
      titre="Premiers entre eux"
      observe="Deux entiers sont premiers entre eux quand leur PGCD vaut 1. Dans la grille, repère les cases vertes rondes (PGCD = 1) et les carrés roses (PGCD > 1), puis constate qu'être premier et être premiers entre eux sont deux choses différentes."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_COPRIMES} actif={exempleActif} onChoisir={appliquer} />}
      outils={<BarreOutils onReinitialiser={reinitialiser} />}
      resultats={
        <>
          <Resultats titre={`Couple (${an.a} ; ${an.b})`}>
            <p
              className={`m-0 flex flex-wrap items-center gap-2 rounded-lg border-2 px-3 py-2 font-semibold ${an.premiersEntreEux ? "border-emerald-400 bg-emerald-50" : "border-rose-300 bg-rose-50"}`}
              style={{ color: an.premiersEntreEux ? Palette.vert : Palette.rose }}
            >
              <span aria-hidden="true">{an.premiersEntreEux ? "●" : "■"}</span>
              PGCD({an.a} ; {an.b}) = {an.pgcd} : {an.premiersEntreEux ? "premiers entre eux" : "pas premiers entre eux"}
              {an.a === an.b && " (case de la diagonale)"}
            </p>
            <p className="m-0 leading-relaxed">
              <strong>Justification : </strong>
              {an.justification}
            </p>
            <p className="m-0 leading-relaxed">
              <strong>Diviseurs communs : </strong>
              {liste(an.communs)}
            </p>
            <p className="m-0 leading-relaxed">
              <strong>Diviseurs de {an.a} : </strong>
              {liste(an.diviseursA)}
            </p>
            <p className="m-0 leading-relaxed">
              <strong>Diviseurs de {an.b} : </strong>
              {liste(an.diviseursB)}
            </p>
          </Resultats>
          <Zone titre="Premier ≠ premiers entre eux" ton="explication">
            <div className="flex min-w-0 flex-col gap-2 text-sm leading-relaxed text-fh-ardoise">
              <ul className="m-0 flex list-none flex-col gap-1 p-0" aria-live="polite">
                <li>
                  <strong>{an.a}</strong> {an.premierA ? "est un nombre premier." : an.a === 1 ? "n'est pas premier (1 n'a qu'un diviseur)." : "n'est pas premier."}
                </li>
                <li>
                  <strong>{an.b}</strong> {an.premierB ? "est un nombre premier." : an.b === 1 ? "n'est pas premier (1 n'a qu'un diviseur)." : "n'est pas premier."}
                </li>
                <li>
                  Le couple {an.premiersEntreEux ? "est" : "n'est pas"} formé de nombres premiers entre eux (PGCD = {an.pgcd}).
                </li>
                <li className="font-semibold" style={{ color: Palette.bleu }}>
                  {an.remarque}
                </li>
              </ul>
              <p className="m-0 font-bold text-fh-orange">Exemples contre-intuitifs dans la plage {grille.n0} à {grille.n0 + T - 1} et au-delà</p>
              <div className="flex flex-wrap gap-2">
                {ctr.aucunPremier && (
                  <button type="button" className="min-h-11 rounded-xl border border-sky-200 bg-sky-50 px-3 text-left text-sm font-semibold text-fh-bleu-vif hover:bg-sky-100" onClick={() => voir(ctr.aucunPremier![0], ctr.aucunPremier![1])}>
                    ({ctr.aucunPremier[0]} ; {ctr.aucunPremier[1]}) : aucun premier, PGCD = 1
                  </button>
                )}
                {ctr.premierMaisPgcd && (
                  <button type="button" className="min-h-11 rounded-xl border border-sky-200 bg-sky-50 px-3 text-left text-sm font-semibold text-fh-bleu-vif hover:bg-sky-100" onClick={() => voir(ctr.premierMaisPgcd![0], ctr.premierMaisPgcd![1])}>
                    ({ctr.premierMaisPgcd[0]} ; {ctr.premierMaisPgcd[1]}) : un premier, PGCD = {pgcd(ctr.premierMaisPgcd[0], ctr.premierMaisPgcd[1])}
                  </button>
                )}
                {[
                  [8, 15],
                  [7, 21],
                ].map(([a, b]) => (
                  <button key={`${a}-${b}`} type="button" className="min-h-11 rounded-xl border border-amber-200 bg-amber-50 px-3 text-left text-sm font-semibold text-amber-900 hover:bg-amber-100" onClick={() => voir(a, b)}>
                    ({a} ; {b}) : {analyseCouple(a, b).premierA || analyseCouple(a, b).premierB ? "un premier" : "aucun premier"}, PGCD = {pgcd(a, b)}
                  </button>
                ))}
              </div>
            </div>
          </Zone>
        </>
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiCoprimes} />}
    >
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-[12rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.violet }}>
          <Curseur
            etiquette={`Taille de la grille (de ${TAILLE_MIN} à ${TAILLE_MAX})`}
            valeur={taille}
            min={TAILLE_MIN}
            max={TAILLE_MAX}
            pas={1}
            decimales={0}
            onChange={(v) => {
              setTaille(borneTaille(v));
              setExempleActif(null);
            }}
          />
        </div>
        <div className="min-w-[9rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.bleu }}>
          <ChampEntier
            etiquette={`Premier entier n0 (de 1 à ${N0_MAX})`}
            valeur={tN0}
            onChange={(v) => {
              setTN0(v);
              setExempleActif(null);
            }}
            lecture={versLectureEntier(lN0)}
          />
        </div>
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-1" id={idOptions}>
        <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold text-fh-ardoise">
          <input type="checkbox" className="h-5 w-5" checked={colorer} onChange={(e) => setColorer(e.target.checked)} />
          Colorer selon le PGCD
        </label>
        <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold text-fh-ardoise">
          <input type="checkbox" className="h-5 w-5" checked={compter} onChange={(e) => setCompter(e.target.checked)} />
          Compter les couples premiers entre eux
        </label>
      </div>
      <p className="m-0 text-sm leading-relaxed text-fh-ardoise">
        Grille de {grille.n0} à {grille.n0 + T - 1} : a en ligne, b en colonne. La grille commence à 1 (PGCD(a ; 0) = a, donc 0 est laissé de côté).
      </p>
      <div
        className="w-0 min-w-full max-h-[75vh] overflow-auto rounded-lg border border-sky-100 bg-[#f8fbff] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif"
        tabIndex={0}
        role="group"
        aria-label={`Grille des PGCD de ${grille.n0} à ${grille.n0 + T - 1}. Flèches pour déplacer le repère, Entrée pour choisir le couple. Repère : (${grille.n0 + ci} ; ${grille.n0 + cj}).`}
        onKeyDown={touche}
      >
        <svg viewBox={`0 0 ${W} ${W}`} style={{ width: W, height: W }} className="block max-w-none" role="img" aria-label={`Grille ${T} sur ${T} : ${cpt.premiersEntreEux} couples premiers entre eux sur ${cpt.total}`}>
          <text x={H / 2} y={H / 2 + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill={Palette.gris}>
            a\b
          </text>
          {Array.from({ length: T }, (_, k) => (
            <g key={k}>
              <text x={H + k * c + c / 2} y={H / 2 + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill={Palette.violet}>
                {grille.n0 + k}
              </text>
              <text x={H / 2} y={H + k * c + c / 2 + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill={Palette.bleu}>
                {grille.n0 + k}
              </text>
            </g>
          ))}
          {grille.pgcd.map((ligne, i) =>
            ligne.map((v, j) => {
              const a = grille.n0 + i;
              const b = grille.n0 + j;
              const cat = categorieCase(a, b);
              const couleur = colorer ? TEINTES[teinteDuPgcd(v)] : cat === "premiers" ? Palette.vert : cat === "non-premiers" ? Palette.rose : Palette.bleu;
              const x = H + j * c;
              const y = H + i * c;
              const m = c / 2;
              const choisie = sel.a === a && sel.b === b;
              const repere = ci === i && cj === j;
              const r = c / 2 - 2.5;
              return (
                <g key={`${i}-${j}`} onClick={() => choisirCase(i, j)} style={{ cursor: "pointer" }} role="presentation">
                  <title>{`(${a} ; ${b}) : PGCD = ${v}, ${nomCat(a, b)}`}</title>
                  <rect x={x} y={y} width={c} height={c} fill="#ffffff" stroke="#e2e8f0" strokeWidth={0.8} />
                  {cat === "premiers" ? (
                    <circle cx={x + m} cy={y + m} r={r} fill={couleur} fillOpacity={0.25} stroke={couleur} strokeWidth={1.6} />
                  ) : cat === "non-premiers" ? (
                    <rect x={x + 3} y={y + 3} width={c - 6} height={c - 6} rx={2} fill={couleur} fillOpacity={0.25} stroke={couleur} strokeWidth={1.6} />
                  ) : (
                    <rect x={x + m - r * 0.78} y={y + m - r * 0.78} width={r * 1.56} height={r * 1.56} fill={couleur} fillOpacity={0.25} stroke={couleur} strokeWidth={2.4} transform={`rotate(45 ${x + m} ${y + m})`} />
                  )}
                  <text x={x + m} y={y + m + 4} textAnchor="middle" fontSize={11} fontWeight={800} fill={couleur} style={reduit ? undefined : { transition: "fill .2s" }}>
                    {v}
                  </text>
                  {repere && <rect x={x + 1} y={y + 1} width={c - 2} height={c - 2} fill="none" stroke={Palette.bleu} strokeWidth={1.8} strokeDasharray="4 2" />}
                  {choisie && <rect x={x + 0.5} y={y + 0.5} width={c - 1} height={c - 1} fill="none" stroke={Palette.orange} strokeWidth={3} />}
                </g>
              );
            }),
          )}
        </svg>
      </div>
      {colorer ? (
        <LegendePalette
          items={[
            ...LIBELLES_TEINTES.map((l, k) => ({ couleur: TEINTES[k], libelle: l, forme: (k === 0 ? "rond" : "carre") as "rond" | "carre" })),
            { couleur: Palette.bleu, libelle: "diagonale a = b (losange)", forme: "losange" },
            { couleur: Palette.orange, libelle: "couple choisi (contour orange)", forme: "carre" },
          ]}
        />
      ) : (
        <LegendePalette
          items={[
            { couleur: Palette.vert, libelle: "premiers entre eux (rond, PGCD = 1)", forme: "rond" },
            { couleur: Palette.rose, libelle: "pas premiers entre eux (carré, PGCD > 1)", forme: "carre" },
            { couleur: Palette.bleu, libelle: "diagonale a = b (losange)", forme: "losange" },
            { couleur: Palette.orange, libelle: "couple choisi (contour orange)", forme: "carre" },
          ]}
        />
      )}
      {compter && (
        <p className="m-0 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm leading-relaxed text-emerald-900" aria-live="polite">
          <strong>
            {cpt.premiersEntreEux} couples sur {cpt.total}
          </strong>{" "}
          ont un PGCD égal à 1, soit {pct} % (diagonale comprise). Remarque prudente : pour de très grandes plages, cette proportion se rapproche d&apos;environ 61 %.
        </p>
      )}
    </PanneauExperience>
  );
}
