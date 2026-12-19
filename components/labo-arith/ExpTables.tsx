"use client";

import { useMemo, useState } from "react";

import {
  EXEMPLES_TABLES,
  N_MAX_TABLES,
  N_MIN_TABLES,
  bilanLigne,
  diviseursDeZero,
  elementNeutre,
  expliquerCase,
  genererDefiTables,
  inversibles,
  observation,
  opposes,
  presetTables,
  symbole,
  symboleTxt,
  tableComplete,
  verifierDefiTables,
  type OpTable,
  type PresetTables,
} from "@/lib/laboArith/tables";
import {
  BarreOutils,
  Curseur,
  Defis,
  ExemplesPredefinis,
  ExperiencesGuidees,
  LegendePalette,
  PanneauExperience,
  Palette,
  Resultats,
  Tex,
  useLecture,
  useMouvementReduit,
  type DefiGenere,
  type GuideDef,
  type Vitesse,
} from "./commun";

function defiTables(graine: number): DefiGenere {
  const d = genererDefiTables(graine);
  return { enonce: d.enonce, type: d.type, choix: d.choix, indice: d.indice, verifier: (rep) => verifierDefiTables(d, rep) };
}

/** Flèches « j ↦ x op j » : chaque flèche part de j (à gauche) vers son image (à droite). */
function VuePermutation({ op, n, x, images, visibles, reduit }: { op: OpTable; n: number; x: number; images: number[]; visibles: number; reduit: boolean }) {
  const pas = n > 9 ? 25 : 30;
  const haut = 30 + n * pas;
  const Y = (v: number) => 24 + v * pas + pas / 2 - 6;
  const XG = 70;
  const XD = 250;
  const comptes = new Array(n).fill(0);
  for (let j = 0; j < visibles; j++) comptes[images[j]]++;
  const nom = op === "addition" ? `${x} + j` : `${x} × j`;
  return (
    <svg viewBox={`0 0 320 ${haut}`} role="img" aria-label={`Flèches de j vers ${nom} modulo ${n} : ${visibles} flèches tracées sur ${n}.`} className="mx-auto block h-auto w-full max-w-[360px]">
      <text x={XG} y={14} textAnchor="middle" fontSize={13} fontWeight={700} fill={Palette.bleu}>j</text>
      <text x={XD} y={14} textAnchor="middle" fontSize={13} fontWeight={700} fill={Palette.orange}>{nom} mod {n}</text>
      {images.map((img, j) => {
        if (j >= visibles) return null;
        const collision = comptes[img] > 1;
        const couleur = collision ? Palette.rose : Palette.vert;
        const y1 = Y(j);
        const y2 = Y(img);
        const ang = (Math.atan2(y2 - y1, XD - 14 - (XG + 14)) * 180) / Math.PI;
        return (
          <g key={j} style={reduit ? undefined : { transition: "opacity .4s" }}>
            <line x1={XG + 14} y1={y1} x2={XD - 22} y2={y2} stroke={couleur} strokeWidth={2.2} strokeDasharray={collision ? "6 3" : undefined} opacity={0.85} />
            <polygon points="0,0 -9,-4.5 -9,4.5" fill={couleur} transform={`translate(${XD - 16} ${y2}) rotate(${ang})`} />
          </g>
        );
      })}
      {Array.from({ length: n }, (_, v) => (
        <g key={v}>
          <circle cx={XG} cy={Y(v)} r={11} fill="#fff" stroke={Palette.bleu} strokeWidth={2.5} />
          <text x={XG} y={Y(v) + 4.5} textAnchor="middle" fontSize={12} fontWeight={800} fill={Palette.bleu}>{v}</text>
          {comptes[v] === 0 ? (
            <rect x={XD - 11} y={Y(v) - 11} width={22} height={22} rx={4} fill="#fff" stroke="#94a3b8" strokeWidth={2} strokeDasharray="3 3" />
          ) : (
            <rect x={XD - 11} y={Y(v) - 11} width={22} height={22} rx={4} fill={comptes[v] > 1 ? "#ffe4e6" : "#d1fae5"} stroke={comptes[v] > 1 ? Palette.rose : Palette.vert} strokeWidth={2.5} />
          )}
          <text x={XD} y={Y(v) + 4.5} textAnchor="middle" fontSize={12} fontWeight={800} fill="#334155">{v}</text>
          {comptes[v] > 1 && (
            <text x={XD + 20} y={Y(v) + 4.5} fontSize={12} fontWeight={800} fill={Palette.rose}>×{comptes[v]}</text>
          )}
        </g>
      ))}
    </svg>
  );
}

export default function ExpTables({ exemple }: { exemple?: string }) {
  const initial = presetTables(exemple);
  const [n, setN] = useState(initial.n);
  const [op, setOp] = useState<OpTable>(initial.op);
  const [montrerInv, setMontrerInv] = useState(initial.inv);
  const [montrerZero, setMontrerZero] = useState(initial.zero);
  const [montrerNeutre, setMontrerNeutre] = useState(initial.neutre);
  const [cell, setCell] = useState({ i: initial.i, j: initial.j });
  const [etape, setEtape] = useState<number | null>(null);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_TABLES.some((e) => e.id === exemple) ? exemple : null);
  const reduit = useMouvementReduit();

  const mult = op === "multiplication";
  const table = useMemo(() => tableComplete(op, n), [op, n]);
  const invs = useMemo(() => inversibles(n), [n]);
  const dzs = useMemo(() => diviseursDeZero(n), [n]);
  const opps = useMemo(() => opposes(n), [n]);
  const neutre = elementNeutre(op);
  const { i, j } = cell;
  const x = i;
  const bilan = useMemo(() => bilanLigne(op, n, x), [op, n, x]);
  const nbEt = n + 1;
  const courante = Math.min(Math.max(etape ?? nbEt - 1, 0), nbEt - 1);
  const lecture = useLecture(nbEt, courante, (v) => setEtape(v), vitesse);
  const expl = expliquerCase(op, n, i, j);
  const invDe = (v: number) => invs.find((p) => p.x === v)?.inv;

  const appliquer = (p: PresetTables, id: string | null) => {
    lecture.arreter();
    setN(p.n);
    setOp(p.op);
    setMontrerInv(p.inv);
    setMontrerZero(p.zero);
    setMontrerNeutre(p.neutre);
    setCell({ i: p.i, j: p.j });
    setEtape(null);
    setExempleActif(id);
  };
  const reinitialiser = () => appliquer(exempleActif ? presetTables(exempleActif) : initial, exempleActif);
  const choisirLigne = (v: number) => {
    lecture.arreter();
    setCell((c) => ({ ...c, i: v }));
    setEtape(null);
  };
  const changerN = (v: number) => {
    const m = Math.max(N_MIN_TABLES, Math.min(N_MAX_TABLES, Math.round(v)));
    lecture.arreter();
    setN(m);
    setCell((c) => ({ i: Math.min(c.i, m - 1), j: Math.min(c.j, m - 1) }));
    setEtape(null);
    setExempleActif(null);
  };
  const changerOp = (o: OpTable) => {
    lecture.arreter();
    setOp(o);
    setEtape(null);
    setExempleActif(null);
  };

  const classeCase = (a: number, b: number): string => {
    const v = table[a][b];
    const enLigne = a === i;
    const enColonne = b === j;
    let fond = enLigne || enColonne ? "bg-sky-100" : "bg-white";
    let extra = "";
    if (montrerNeutre && (a === neutre || b === neutre)) fond = "bg-violet-100";
    if (montrerInv && v === (mult ? 1 : 0)) {
      fond = "bg-emerald-100";
      extra += " font-extrabold outline outline-2 -outline-offset-2 outline-emerald-600";
    }
    if (mult && montrerZero && v === 0 && a !== 0 && b !== 0) {
      fond = "bg-rose-100";
      extra += " font-extrabold text-rose-700 outline outline-2 -outline-offset-2 outline-dashed outline-rose-500";
    }
    if (a === i && b === j) extra += " ring-4 ring-inset ring-fh-orange font-extrabold";
    return `${fond}${extra}`;
  };

  const guides: GuideDef[] = [
    {
      id: "inv5",
      titre: "Où est le 1 dans chaque ligne ?",
      consigne: <>Règle n = 5 avec la multiplication, coche « inversibles », puis fais de même avec n = 6.</>,
      essayer: () => appliquer(presetTables("n5"), "n5"),
      question: <>Dans la table modulo 5, quelles lignes ont un 1 ? Et modulo 6 ?</>,
      reponse: <>Modulo 5, les lignes 1, 2, 3 et 4 contiennent chacune un 1 : tous les éléments non nuls ont un inverse. Modulo 6, seules les lignes 1 et 5 en contiennent un : 2, 3 et 4 n&apos;ont pas d&apos;inverse.</>,
    },
    {
      id: "zero6",
      titre: "Des produits nuls sans facteur nul",
      consigne: <>Règle n = 6, coche « diviseurs de zéro » et clique sur la case de la ligne 2 et de la colonne 3.</>,
      essayer: () => appliquer(presetTables("n6"), "n6"),
      question: <>Que vaut 2 × 3 modulo 6 ? Quelles autres cases roses vois-tu ?</>,
      reponse: <>2 × 3 = 6 = 6 × 1 + 0, donc 2 × 3 ≡ 0 alors que 2 et 3 ne sont pas nuls. Les cases roses sont (2,3), (3,2), (3,4), (4,3) : 2, 3 et 4 sont des diviseurs de zéro.</>,
    },
    {
      id: "perm",
      titre: "Multiplier par x : tous les nombres sont-ils atteints ?",
      consigne: <>Règle n = 6, choisis x = 2 puis lance la lecture des flèches ; recommence avec x = 5.</>,
      essayer: () => appliquer({ ...presetTables("n6"), i: 2, j: 3 }, "n6"),
      question: <>Combien de valeurs différentes obtient-on avec x = 2 ? avec x = 5 ?</>,
      reponse: <>Avec x = 2 : seulement 3 valeurs (0, 2, 4), chacune atteinte deux fois : ce n&apos;est pas une bijection. Avec x = 5 : les 6 valeurs sont atteintes une seule fois (bijection) et 5 est bien inversible.</>,
    },
    {
      id: "neutre",
      titre: "Les éléments neutres",
      consigne: <>Choisis l&apos;addition modulo 6, coche « éléments neutres » et lis la ligne et la colonne colorées.</>,
      essayer: () => appliquer(presetTables("add6"), "add6"),
      question: <>Que remarques-tu sur la ligne de 0 ? Et dans la table de multiplication, sur la ligne de 1 ?</>,
      reponse: <>La ligne de 0 recopie l&apos;en-tête : 0 + j = j, donc 0 est neutre pour l&apos;addition. Dans la multiplication, la ligne de 1 recopie aussi l&apos;en-tête : 1 × j = j, donc 1 est neutre pour la multiplication.</>,
    },
  ];

  const nbDistincts = bilan.nbImagesDistinctes;
  const legende = [
    { couleur: Palette.orange, libelle: "case choisie (contour épais)", forme: "carre" as const },
    ...(montrerInv ? [{ couleur: Palette.vert, libelle: mult ? "case égale à 1 (contour plein)" : "case égale à 0 (contour plein)", forme: "carre" as const }] : []),
    ...(mult && montrerZero ? [{ couleur: Palette.rose, libelle: "produit nul, facteurs non nuls (pointillés)", forme: "carre" as const }] : []),
    ...(montrerNeutre ? [{ couleur: Palette.violet, libelle: `ligne et colonne de l'élément neutre ${neutre}`, forme: "carre" as const }] : []),
  ];

  const caseCochee = (id: string, libelle: string, valeur: boolean, set: (v: boolean) => void, desactive = false) => (
    <label className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-3 text-sm font-semibold ${desactive ? "border-slate-200 bg-slate-50 text-slate-400" : "cursor-pointer border-sky-200 bg-sky-50 text-fh-bleu-vif"}`}>
      <input id={id} type="checkbox" checked={valeur} disabled={desactive} onChange={(e) => set(e.target.checked)} className="h-5 w-5 accent-[#1f2ca2]" />
      {libelle}
    </label>
  );

  return (
    <PanneauExperience
      titre="Tables de ℤ/nℤ"
      observe="Une table d'addition ou de multiplication modulo n, sur laquelle tu cliques : la ligne et la colonne s'allument et le calcul de la case s'explique. Tu repères les éléments inversibles, les diviseurs de zéro, les éléments neutres, et tu vois si « multiplier par x » mélange les classes (bijection) ou en perd."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_TABLES} actif={exempleActif} onChoisir={(id) => appliquer(presetTables(id), id)} />}
      outils={
        <BarreOutils
          onReinitialiser={reinitialiser}
          pas={{ etape: courante, nbEtapes: nbEt, onPrecedent: () => { lecture.arreter(); setEtape(courante - 1); }, onSuivant: () => { lecture.arreter(); setEtape(courante + 1); } }}
          lecture={lecture}
          vitesse={vitesse}
          onVitesse={setVitesse}
        />
      }
      resultats={
        <Resultats>
          <div className="min-w-0">
            <p className="m-0 mb-1 text-xs font-bold uppercase tracking-wide text-fh-ardoise/60">Calcul de la case ({i}, {j})</p>
            <Tex expr={expl.tex} bloc />
            <p className="m-0 leading-relaxed">{expl.texte}</p>
          </div>
          <div className="min-w-0 rounded-lg border border-emerald-200 bg-white p-2.5">
            <p className="m-0 mb-1 font-bold" style={{ color: Palette.bleu }}>
              Multiplier (ou ajouter) x = {x} : <Tex expr={`j\\mapsto \\overline{${x}}${symbole(op)}\\overline{j}`} />
            </p>
            <p className="m-0 leading-relaxed">
              Les n = {n} valeurs de j donnent {nbDistincts} valeur{nbDistincts > 1 ? "s" : ""} différente{nbDistincts > 1 ? "s" : ""} :{" "}
              <strong style={{ color: bilan.bijection ? Palette.vert : Palette.rose }}>
                {bilan.bijection ? "toutes les classes sont atteintes une seule fois (bijection)" : `ce n'est pas une bijection (valeur${bilan.collisions.length > 1 ? "s" : ""} atteinte${bilan.collisions.length > 1 ? "s" : ""} plusieurs fois : ${bilan.collisions.join(", ")})`}
              </strong>
              {mult && (
                <>
                  {" "}— et {x} {invDe(x) !== undefined ? `est inversible, d'inverse ${invDe(x)}` : "n'est pas inversible"}.
                </>
              )}
            </p>
          </div>
          <div className="grid min-w-0 gap-2 sm:grid-cols-2">
            {mult && (
              <div className="min-w-0 rounded-lg border bg-white p-2.5" style={{ borderColor: Palette.vert }}>
                <p className="m-0 mb-1 font-bold">Inversibles ({invs.length})</p>
                <div className="flex flex-wrap gap-1.5">
                  {invs.map((p) => (
                    <span key={p.x} className="rounded-md bg-emerald-50 px-1.5 py-0.5">
                      <Tex expr={`\\overline{${p.x}}^{-1}=\\overline{${p.inv}}`} />
                    </span>
                  ))}
                </div>
              </div>
            )}
            {mult && (
              <div className="min-w-0 rounded-lg border bg-white p-2.5" style={{ borderColor: Palette.rose }}>
                <p className="m-0 mb-1 font-bold">Diviseurs de zéro ({dzs.length})</p>
                {dzs.length === 0 ? (
                  <p className="m-0">Aucun : un produit nul a toujours un facteur nul.</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {dzs.map((d) => (
                      <span key={d.x} className="rounded-md bg-rose-50 px-1.5 py-0.5">
                        <Tex expr={`\\overline{${d.x}}\\times\\overline{${d.partenaires[0]}}=\\overline{0}`} />
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
            <div className="min-w-0 rounded-lg border bg-white p-2.5 sm:col-span-2" style={{ borderColor: Palette.ambre }}>
              <p className="m-0 mb-1 font-bold">Opposés (somme nulle)</p>
              <div className="flex flex-wrap gap-1.5">
                {opps.map((p) => (
                  <span key={p.x} className="rounded-md bg-amber-50 px-1.5 py-0.5">
                    <Tex expr={`-\\overline{${p.x}}=\\overline{${p.opp}}`} />
                  </span>
                ))}
              </div>
            </div>
          </div>
          {mult && <p className="m-0 leading-relaxed">Observation : {observation(n)}</p>}
        </Resultats>
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiTables} />}
    >
      <div className="flex flex-wrap items-end gap-3">
        <div role="radiogroup" aria-label="Opération" className="flex gap-2">
          {(["addition", "multiplication"] as const).map((o) => (
            <button
              key={o}
              type="button"
              role="radio"
              aria-checked={op === o}
              onClick={() => changerOp(o)}
              className={`min-h-11 rounded-xl border px-3 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${op === o ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-sky-200 bg-sky-50 text-fh-bleu-vif hover:bg-sky-100"}`}
            >
              {o === "addition" ? "Addition +" : "Multiplication ×"}
            </button>
          ))}
        </div>
        <Curseur etiquette="Modulo n" valeur={n} min={N_MIN_TABLES} max={N_MAX_TABLES} pas={1} decimales={0} onChange={changerN} />
      </div>
      <div className="flex flex-wrap gap-2">
        {caseCochee("cb-inv", mult ? "Montrer les éléments inversibles" : "Montrer les opposés (cases égales à 0)", montrerInv, setMontrerInv)}
        {caseCochee("cb-zero", "Montrer les diviseurs de zéro", mult && montrerZero, setMontrerZero, !mult)}
        {caseCochee("cb-neutre", "Montrer les éléments neutres", montrerNeutre, setMontrerNeutre)}
      </div>
      <div className="w-full min-w-0 max-w-full overflow-x-auto rounded-xl border border-sky-100 bg-[#f8fbff] p-1.5 [contain:inline-size]" role="region" aria-label={`Table ${op === "addition" ? "d'addition" : "de multiplication"} modulo ${n}`} tabIndex={0}>
        <table className="m-0 w-auto !border-0 border-separate border-spacing-0.5 text-center text-sm">
          <thead>
            <tr className="!bg-transparent">
              <th scope="col" className="h-9 min-w-9 !border-0 !bg-transparent px-1 text-base font-extrabold !text-fh-bleu">
                <span aria-label={op === "addition" ? "plus" : "fois"}>{symboleTxt(op)}</span>
              </th>
              {Array.from({ length: n }, (_, b) => (
                <th key={b} scope="col" className="!border-0 !bg-transparent !p-0">
                  <button
                    type="button"
                    onClick={() => setCell((c) => ({ ...c, j: b }))}
                    aria-label={`Colonne ${b}`}
                    aria-pressed={b === j}
                    className={`h-9 min-w-9 rounded-md px-1 font-extrabold focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-fh-bleu-vif ${b === j ? "bg-fh-bleu-vif text-white" : montrerNeutre && b === neutre ? "bg-violet-200 text-violet-900" : "bg-sky-100 text-fh-bleu"}`}
                  >
                    {b}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.map((ligne, a) => (
              <tr key={a} className="!bg-transparent">
                <th scope="row" className="!border-0 !bg-transparent !p-0">
                  <button
                    type="button"
                    onClick={() => choisirLigne(a)}
                    aria-label={`Ligne ${a}`}
                    aria-pressed={a === i}
                    className={`flex h-9 min-w-9 flex-col items-center justify-center rounded-md px-1 font-extrabold leading-none focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-fh-bleu-vif ${a === i ? "bg-fh-bleu-vif text-white" : montrerNeutre && a === neutre ? "bg-violet-200 text-violet-900" : mult && montrerInv && invDe(a) !== undefined ? "bg-emerald-200 text-emerald-900" : "bg-sky-100 text-fh-bleu"}`}
                  >
                    {a}
                    {mult && montrerInv && invDe(a) !== undefined && <span className="text-[10px] font-semibold">↔{invDe(a)}</span>}
                  </button>
                </th>
                {ligne.map((v, b) => (
                  <td key={b} className="!border-0 !bg-transparent !p-0">
                    <button
                      type="button"
                      onClick={() => { lecture.arreter(); setCell({ i: a, j: b }); setEtape(null); }}
                      aria-label={`${a} ${symboleTxt(op)} ${b} égale ${v} modulo ${n}`}
                      aria-pressed={a === i && b === j}
                      className={`h-9 min-w-9 rounded-md border border-slate-200 px-1 font-semibold text-slate-800 transition-colors hover:brightness-95 focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-fh-bleu-vif ${classeCase(a, b)}`}
                    >
                      {v}
                    </button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <LegendePalette items={legende} />
      <p className="m-0 text-xs text-fh-ardoise/70">Clique sur une case pour voir son calcul ; clique sur un en-tête de ligne ou de colonne pour la choisir. La ligne choisie sert à la vue « flèches » ci-dessous.</p>
      <div role="group" aria-label="Choisir la ligne x" className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-bold uppercase tracking-wide text-fh-ardoise/60">Ligne x</span>
        {Array.from({ length: n }, (_, v) => (
          <button
            key={v}
            type="button"
            onClick={() => choisirLigne(v)}
            aria-pressed={v === x}
            className={`min-h-11 min-w-11 rounded-xl border text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${v === x ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-sky-200 bg-white text-fh-bleu-vif hover:bg-sky-50"}`}
          >
            {v}
          </button>
        ))}
      </div>
      <VuePermutation op={op} n={n} x={x} images={bilan.images} visibles={courante} reduit={reduit} />
    </PanneauExperience>
  );
}
