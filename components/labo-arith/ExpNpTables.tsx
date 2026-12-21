"use client";

import { useState, type ReactNode } from "react";

import {
  EXEMPLES_NPTABLES,
  LIBELLES_SURB,
  MODULES_COMPARES,
  NT_MAX,
  NT_MIN,
  TYPES_PAR_OP,
  commentaireCase,
  etiquettesCase,
  etiquettesEntete,
  expliquerInversibilite,
  genererDefiNpTables,
  lireModule,
  phraseCase,
  presetNpTables,
  synthese,
  valeurCase,
  verifierDefiNpTables,
  type OpTable,
  type TypeSurbrillance,
} from "@/lib/laboArith/nptables";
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
  Zone,
  lireEntierTolerant,
  useLecture,
  type DefiGenere,
  type GuideDef,
  type Vitesse,
} from "./commun";

function defiNpTables(graine: number): DefiGenere {
  const d = genererDefiNpTables(graine);
  return { enonce: d.enonce, type: d.type, choix: d.choix, indice: d.indice, verifier: (rep) => verifierDefiNpTables(d, rep) };
}

function verifNombre(attendu: number, ok: ReactNode, ko: ReactNode) {
  return (s: string) => {
    const l = lireEntierTolerant(s);
    if (!l.ok) return { ok: false, message: l.erreur, saisieInvalide: true };
    return l.valeur === BigInt(attendu) ? { ok: true, message: ok } : { ok: false, message: ko };
  };
}

const GLYPHE: Record<TypeSurbrillance, string> = { neutre: "■", oppose: "◆", inverse: "●", nul: "✕", diviseur: "▲" };
const FOND: Record<TypeSurbrillance, string> = {
  neutre: "bg-sky-100 text-sky-900",
  oppose: "bg-amber-100 text-amber-900",
  inverse: "bg-emerald-100 text-emerald-900",
  nul: "bg-rose-100 text-rose-900",
  diviseur: "bg-violet-100 text-violet-900",
};
const COULEUR_SURB: Record<TypeSurbrillance, string> = { neutre: Palette.bleu, oppose: Palette.ambre, inverse: Palette.vert, nul: Palette.rose, diviseur: Palette.violet };
const FORME_SURB: Record<TypeSurbrillance, "carre" | "losange" | "rond"> = { neutre: "carre", oppose: "losange", inverse: "rond", nul: "carre", diviseur: "losange" };
const PRIORITE: TypeSurbrillance[] = ["nul", "inverse", "oppose", "neutre", "diviseur"];

const actifsDe = (tags: TypeSurbrillance[], actifs: readonly TypeSurbrillance[]) => tags.filter((t) => actifs.includes(t));
const fondDe = (tags: TypeSurbrillance[]) => {
  const t = PRIORITE.find((p) => tags.includes(p));
  return t ? FOND[t] : "bg-white text-fh-ardoise";
};

interface PropsTable {
  n: number;
  op: OpTable;
  actifs: readonly TypeSurbrillance[];
  sel: [number, number] | null;
  ligne: number;
  onSel?: (i: number, j: number) => void;
  onLigne?: (x: number) => void;
}

function TableMod({ n, op, actifs, sel, ligne, onSel, onLigne }: PropsTable) {
  const sym = op === "addition" ? "+" : "×";
  const xs = Array.from({ length: n }, (_, k) => k);
  return (
    <div className="w-0 min-w-full overflow-x-auto rounded-xl border border-sky-100 bg-[#f8fbff]">
      <table className="border-collapse text-center text-sm" aria-label={`Table de ${op === "addition" ? "l'addition" : "la multiplication"} dans Z/${n}Z`}>
        <thead>
          <tr>
            <th scope="col" className="!bg-sky-100 !text-fh-bleu h-11 min-w-11 px-1">{sym}</th>
            {xs.map((j) => {
              const tags = actifsDe(etiquettesEntete(op, n, j), actifs);
              return (
                <th key={j} scope="col" className="h-11 min-w-11 px-1">
                  <span className={`inline-flex min-h-8 min-w-8 items-center justify-center gap-0.5 rounded-md px-1 text-sm font-extrabold ${tags.length ? fondDe(tags) : "text-fh-bleu"}`}>
                    {j}
                    <span aria-hidden="true" className="text-[10px]">{tags.map((t) => GLYPHE[t]).join("")}</span>
                  </span>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {xs.map((i) => {
            const tagsH = actifsDe(etiquettesEntete(op, n, i), actifs);
            const estLigne = ligne === i && op === "multiplication" && i >= 1;
            return (
              <tr key={i} className={estLigne ? "outline outline-2 -outline-offset-2 outline-fh-orange" : ""}>
                <th scope="row" className="!bg-transparent h-11 min-w-11 px-1">
                  <button
                    type="button"
                    onClick={onLigne ? () => onLigne(i) : undefined}
                    disabled={!onLigne || i < 1 || op !== "multiplication"}
                    aria-label={`Ligne de ${i}`}
                    className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-0.5 rounded-md px-1 text-sm font-extrabold focus-visible:outline-3 focus-visible:outline-fh-bleu-vif ${tagsH.length ? fondDe(tagsH) : "text-fh-bleu"}`}
                  >
                    {i}
                    <span aria-hidden="true" className="text-[10px]">{tagsH.map((t) => GLYPHE[t]).join("")}</span>
                  </button>
                </th>
                {xs.map((j) => {
                  const v = valeurCase(op, n, i, j);
                  const tags = actifsDe(etiquettesCase(op, n, i, j), actifs);
                  const choisie = sel !== null && sel[0] === i && sel[1] === j;
                  return (
                    <td key={j} className="border border-sky-100 p-0">
                      <button
                        type="button"
                        disabled={!onSel}
                        onClick={onSel ? () => onSel(i, j) : undefined}
                        aria-label={`Case ligne ${i}, colonne ${j} : ${v}${tags.length ? ` (${tags.map((t) => LIBELLES_SURB[t]).join(", ")})` : ""}`}
                        aria-pressed={choisie}
                        className={`flex h-11 w-11 items-center justify-center gap-0.5 text-sm font-bold focus-visible:outline-3 focus-visible:-outline-offset-2 focus-visible:outline-fh-bleu-vif ${fondDe(tags)} ${choisie ? "ring-2 ring-inset ring-fh-orange" : ""}`}
                      >
                        {v}
                        <span aria-hidden="true" className="text-[9px]">{tags.map((t) => GLYPHE[t]).join("")}</span>
                      </button>
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function ExpNpTables({ exemple }: { exemple?: string }) {
  const initial = presetNpTables(exemple);
  const [n, setN] = useState(initial.n);
  const [m, setM] = useState(initial.n === 6 ? 7 : 6);
  const [op, setOp] = useState<OpTable>(initial.op);
  const [actifs, setActifs] = useState<TypeSurbrillance[]>(initial.surb);
  const [sel, setSel] = useState<[number, number] | null>(initial.case);
  const [ligne, setLigne] = useState(Math.max(1, Math.min(initial.n - 1, initial.case[0])));
  const [comparer, setComparer] = useState(false);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_NPTABLES.some((e) => e.id === exemple) ? exemple : null);

  const nn = lireModule(n).ok ? n : 7;
  const mm = lireModule(m).ok ? m : 6;
  const nbEt = Math.max(1, nn - 1);
  const courante = Math.max(0, Math.min(nbEt - 1, ligne - 1));
  const lecture = useLecture(nbEt, courante, (k) => setLigne(k + 1), vitesse);

  const appliquer = (p: { n: number; op: OpTable; surb: TypeSurbrillance[]; i: number; j: number; id?: string | null; comparer?: boolean; m?: number }) => {
    lecture.arreter();
    setN(p.n);
    setOp(p.op);
    setActifs(p.surb);
    setSel([Math.min(p.i, p.n - 1), Math.min(p.j, p.n - 1)]);
    setLigne(Math.max(1, Math.min(p.n - 1, p.i)));
    setComparer(p.comparer ?? false);
    if (p.m !== undefined) setM(p.m);
    setExempleActif(p.id ?? null);
  };
  const appliquerPreset = (id: string) => {
    const p = presetNpTables(id);
    appliquer({ n: p.n, op: p.op, surb: p.surb, i: p.case[0], j: p.case[1], id });
  };
  const reinitialiser = () => {
    const p = presetNpTables(exempleActif ?? exemple);
    appliquer({ n: p.n, op: p.op, surb: p.surb, i: p.case[0], j: p.case[1], id: exempleActif });
  };
  const changerN = (v: number) => {
    lecture.arreter();
    const k = Math.round(v);
    setN(k);
    setSel((s) => (s ? [Math.min(s[0], k - 1), Math.min(s[1], k - 1)] : s));
    setLigne((l) => Math.max(1, Math.min(k - 1, l)));
    setExempleActif(null);
  };
  const changerOp = (o: OpTable) => {
    lecture.arreter();
    setOp(o);
    setActifs((a) => {
      const gardes = a.filter((t) => TYPES_PAR_OP[o].includes(t));
      return gardes.length ? gardes : [...TYPES_PAR_OP[o]];
    });
    setExempleActif(null);
  };
  const basculer = (t: TypeSurbrillance) => setActifs((a) => (a.includes(t) ? a.filter((x) => x !== t) : [...a, t]));
  const aller = (k: number) => {
    lecture.arreter();
    setLigne(Math.max(1, Math.min(nn - 1, k + 1)));
  };

  const s = synthese(nn);
  const inter = op === "multiplication" ? expliquerInversibilite(nn, Math.max(1, Math.min(nn - 1, ligne))) : null;
  const comm = sel ? commentaireCase(op, nn, sel[0], sel[1]) : [];
  const typesOp = TYPES_PAR_OP[op];

  const guides: GuideDef[] = [
    {
      id: "g5",
      titre: "Un inverse dans ℤ/5ℤ",
      consigne: <>Table de multiplication de ℤ/5ℤ avec les inversibles surlignés. Clique sur la ligne de 2.</>,
      essayer: () => appliquer({ n: 5, op: "multiplication", surb: ["inverse"], i: 2, j: 3 }),
      question: <>Dans la ligne de 2, dans quelle colonne trouve-t-on 1 ? Quel est donc l&apos;inverse de 2 ?</>,
      reponse: <>2 × 3 = 6 = 1×5 + 1, donc 2 × 3 ≡ 1 (mod 5) : l&apos;inverse de 2 est 3 (et celui de 3 est 2).</>,
      verifier: verifNombre(3, <>Oui : 2 × 3 = 6 ≡ 1 (mod 5), donc 2⁻¹ = 3.</>, <>Cherche la colonne où la ligne de 2 contient 1 : 2 × y ≡ 1 (mod 5).</>),
    },
    {
      id: "g6",
      titre: "Diviseurs de zéro dans ℤ/6ℤ",
      consigne: <>Table de ℤ/6ℤ : coche « produits nuls » et « diviseurs de zéro ». Clique sur la case (2, 3).</>,
      essayer: () => appliquer({ n: 6, op: "multiplication", surb: ["inverse", "nul", "diviseur"], i: 2, j: 3 }),
      question: <>Combien d&apos;éléments non nuls ont un produit nul avec un autre élément non nul ? (2 × 3 = 0 ; 3 × 4 = 0)</>,
      reponse: <>Trois : 2, 3 et 4 sont des diviseurs de zéro (2×3 = 6 ≡ 0, 3×4 = 12 ≡ 0). Les seuls inversibles sont 1 et 5 : il y a 3 + 2 = 5 = 6 − 1 éléments non nuls, tous classés.</>,
      verifier: verifNombre(3, <>Oui : {"{2, 3, 4}"} sont les diviseurs de zéro de ℤ/6ℤ.</>, <>Repère les lignes où un 0 apparaît ailleurs que dans la colonne 0 : ce sont les diviseurs de zéro.</>),
    },
    {
      id: "g7",
      titre: "Pourquoi tout élément non nul est inversible modulo 7",
      consigne: <>Table de ℤ/7ℤ. Utilise Étape suivante pour parcourir les lignes 1, 2, …, 6 : regarde si chaque ligne contient un 1.</>,
      essayer: () => appliquer({ n: 7, op: "multiplication", surb: ["inverse"], i: 3, j: 5 }),
      question: <>Combien d&apos;éléments de ℤ/7ℤ sont inversibles ? Quel PGCD lie 3 et 7 (Bézout) ?</>,
      reponse: <>6 éléments inversibles : chaque ligne non nulle contient un 1. Pour x de 1 à 6, PGCD(x ; 7) = 1 car 7 est premier ; Bézout donne xu + 7v = 1, donc xu ≡ 1 (mod 7), et u modulo 7 est l&apos;inverse de x. (Ce lien n&apos;est pas la démonstration générale de la structure de corps.)</>,
      verifier: verifNombre(6, <>Oui : 6 inversibles et aucun diviseur de zéro modulo 7.</>, <>Compte les lignes non nulles qui contiennent un 1.</>),
    },
    {
      id: "g11",
      titre: "Inverses dans ℤ/11ℤ",
      consigne: <>Table de ℤ/11ℤ avec les inversibles surlignés. Clique sur la case (7, 8).</>,
      essayer: () => appliquer({ n: 11, op: "multiplication", surb: ["inverse"], i: 7, j: 8 }),
      question: <>Quel est l&apos;inverse de 7 modulo 11 ? (On a aussi 3⁻¹ = 4.)</>,
      reponse: <>7 × 8 = 56 = 5×11 + 1, donc 7 × 8 ≡ 1 (mod 11) : 7⁻¹ = 8. De même 3 × 4 = 12 = 1×11 + 1 : 3⁻¹ = 4.</>,
      verifier: verifNombre(8, <>Oui : 7 × 8 = 56 = 5×11 + 1.</>, <>Cherche la colonne où la ligne de 7 contient 1 : 7y ≡ 1 (mod 11).</>),
    },
    {
      id: "g8",
      titre: "Produit nul dans ℤ/8ℤ",
      consigne: <>Table de ℤ/8ℤ, clique sur la case (4, 2).</>,
      essayer: () => appliquer({ n: 8, op: "multiplication", surb: ["inverse", "nul", "diviseur"], i: 4, j: 2 }),
      question: <>Que vaut 4 × 2 modulo 8 ? Quels éléments sont inversibles ?</>,
      reponse: <>4 × 2 = 8 = 1×8 + 0 : le produit est 0 alors que 4 et 2 sont non nuls. Les inversibles sont {"{1, 3, 5, 7}"} (les impairs) : 2, 4 et 6 sont des diviseurs de zéro.</>,
      verifier: verifNombre(0, <>Oui : 4 × 2 = 8 ≡ 0 (mod 8).</>, <>Calcule 4 × 2 puis le reste de la division par 8.</>),
    },
    {
      id: "gcomp",
      titre: "Comparer 5, 6, 7, 8 et 11",
      consigne: <>Active le mode « Comparer deux modules » (modules 5 et 6) et regarde le tableau de synthèse.</>,
      essayer: () => appliquer({ n: 5, op: "multiplication", surb: ["inverse", "diviseur"], i: 2, j: 3, comparer: true, m: 6 }),
      question: <>Pour quels modules de la liste n&apos;y a-t-il aucun diviseur de zéro ? Quel lien avec les nombres premiers ?</>,
      reponse: <>Pour 5, 7 et 11 : aucun diviseur de zéro, tous les éléments non nuls inversibles. Ce sont les modules premiers. Pour 6 et 8 (non premiers), il y a des diviseurs de zéro (3 dans chaque cas) et moins d&apos;inversibles (2 et 4). Ces observations ne tiennent pas lieu de démonstration.</>,
    },
  ];

  return (
    <PanneauExperience
      titre="Tables de ℤ/nℤ : vers les corps"
      observe="Tu parcours les tables d'addition et de multiplication modulo n (2 à 13) en surlignant neutres, opposés, inversibles, produits nuls et diviseurs de zéro. Tu compares les modules premiers et composés pour voir quand tout élément non nul est inversible."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_NPTABLES} actif={exempleActif} onChoisir={appliquerPreset} />}
      outils={
        <BarreOutils
          onReinitialiser={reinitialiser}
          pas={op === "multiplication" ? { etape: courante, nbEtapes: nbEt, onPrecedent: () => aller(courante - 1), onSuivant: () => aller(courante + 1) } : undefined}
          lecture={op === "multiplication" ? lecture : undefined}
          vitesse={vitesse}
          onVitesse={setVitesse}
        />
      }
      resultats={
        <Resultats>
          <p className="m-0 leading-relaxed">
            <strong>ℤ/{nn}ℤ</strong> : {s.nbInversibles} inversible{s.nbInversibles > 1 ? "s" : ""} {"{"}{s.invs.join(", ")}{"}"}, {s.nbDiviseursZero} diviseur{s.nbDiviseursZero > 1 ? "s" : ""} de zéro{s.nbDiviseursZero ? ` {${s.diviseurs.join(", ")}}` : ""}.{" "}
            <strong style={{ color: s.corps ? Palette.vert : Palette.ambre }}>{s.corps ? "✓ Tous les éléments non nuls sont inversibles (corps)." : "✗ Pas un corps : certains éléments non nuls ne sont pas inversibles."}</strong>
          </p>
          {sel && (
            <p className="m-0 leading-relaxed">
              <strong>Case ({sel[0]}, {sel[1]}) : </strong>
              {phraseCase(op, nn, sel[0], sel[1])}.{comm.length > 0 && <> {comm.join(" ")}</>}
            </p>
          )}
          {inter && (
            <p className="m-0 leading-relaxed">
              <strong>Ligne de {Math.max(1, Math.min(nn - 1, ligne))} : </strong>
              {inter.inversible ? "elle contient un 1. " : "elle ne contient aucun 1. "}
              {inter.texte}
            </p>
          )}
          {nn > 1 && s.corps && (
            <Tex expr={`n=${nn}\\ \\text{premier}\\ :\\ \\forall x\\in\\{1,\\dots,${nn - 1}\\},\\ \\mathrm{PGCD}(x,${nn})=1`} bloc />
          )}
        </Resultats>
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiNpTables} />}
    >
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[10rem] flex-1">
            <Curseur etiquette={`Module n (de ${NT_MIN} à ${NT_MAX})`} valeur={nn} min={NT_MIN} max={NT_MAX} pas={1} decimales={0} onChange={changerN} />
          </div>
          <div role="group" aria-label="Opération" className="flex gap-2">
            {(["addition", "multiplication"] as const).map((o) => (
              <button
                key={o}
                type="button"
                aria-pressed={op === o}
                onClick={() => changerOp(o)}
                className={`min-h-11 rounded-xl border px-4 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${op === o ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-sky-200 bg-sky-50 text-fh-bleu-vif hover:bg-sky-100"}`}
              >
                {o === "addition" ? "Addition +" : "Multiplication ×"}
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-pressed={comparer}
            onClick={() => setComparer((c) => !c)}
            className={`min-h-11 rounded-xl border px-4 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${comparer ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-sky-200 bg-sky-50 text-fh-bleu-vif hover:bg-sky-100"}`}
          >
            Comparer deux modules
          </button>
        </div>
        {comparer && (
          <div className="max-w-md">
            <Curseur etiquette={`Second module m (de ${NT_MIN} à ${NT_MAX})`} valeur={mm} min={NT_MIN} max={NT_MAX} pas={1} decimales={0} onChange={(v) => setM(Math.round(v))} />
          </div>
        )}
        <fieldset className="m-0 min-w-0 rounded-xl border border-slate-200 p-2">
          <legend className="px-1 text-xs font-bold text-fh-ardoise/80">Surbrillance (par type)</legend>
          <div className="flex flex-wrap gap-2">
            {typesOp.map((t) => (
              <label key={t} className={`inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm font-semibold ${actifs.includes(t) ? `border-slate-400 ${FOND[t]}` : "border-slate-200 bg-white text-fh-ardoise"}`}>
                <input type="checkbox" className="h-4 w-4" checked={actifs.includes(t)} onChange={() => basculer(t)} />
                <span aria-hidden="true">{GLYPHE[t]}</span>
                {LIBELLES_SURB[t]}
              </label>
            ))}
          </div>
        </fieldset>
        <div className={comparer ? "grid min-w-0 grid-cols-1 gap-3 lg:grid-cols-2" : "min-w-0"}>
          <div className="flex min-w-0 flex-col gap-1">
            <p className="m-0 text-sm font-bold text-fh-bleu">ℤ/{nn}ℤ — {s.corps ? "corps (tous les non nuls inversibles)" : "pas un corps"}</p>
            <TableMod n={nn} op={op} actifs={actifs} sel={sel} ligne={ligne} onSel={(i, j) => { lecture.arreter(); setSel([i, j]); if (i >= 1) setLigne(i); setExempleActif(null); }} onLigne={(x) => { lecture.arreter(); setLigne(x); }} />
          </div>
          {comparer && (
            <div className="flex min-w-0 flex-col gap-1">
              <p className="m-0 text-sm font-bold text-fh-bleu">ℤ/{mm}ℤ — {synthese(mm).corps ? "corps (tous les non nuls inversibles)" : "pas un corps"}</p>
              <TableMod n={mm} op={op} actifs={actifs} sel={null} ligne={Math.min(ligne, mm - 1)} />
            </div>
          )}
        </div>
        <LegendePalette
          items={[
            ...typesOp.map((t) => ({ couleur: COULEUR_SURB[t], libelle: `${GLYPHE[t]} ${LIBELLES_SURB[t]}`, forme: FORME_SURB[t] })),
            { couleur: Palette.orange, libelle: "case ou ligne sélectionnée (contour)", forme: "carre" as const },
          ]}
        />
        <Zone titre="Synthèse : modules 5, 6, 7, 8 et 11" ton="neutre">
          <div className="w-0 min-w-full overflow-x-auto">
            <table className="w-full min-w-[420px] border-collapse text-center text-sm" aria-label="Synthèse des modules 5, 6, 7, 8 et 11">
              <thead>
                <tr>
                  <th scope="col" className="!bg-sky-100 !text-fh-bleu px-2 py-1.5">module n</th>
                  <th scope="col" className="!bg-sky-100 !text-fh-bleu px-2 py-1.5">premier ?</th>
                  <th scope="col" className="!bg-sky-100 !text-fh-bleu px-2 py-1.5">inversibles</th>
                  <th scope="col" className="!bg-sky-100 !text-fh-bleu px-2 py-1.5">diviseurs de zéro</th>
                  <th scope="col" className="!bg-sky-100 !text-fh-bleu px-2 py-1.5">corps ?</th>
                </tr>
              </thead>
              <tbody>
                {MODULES_COMPARES.map((k) => {
                  const y = synthese(k);
                  return (
                    <tr key={k} className="border-t border-sky-100">
                      <th scope="row" className="!bg-transparent px-2 py-1.5">
                        <button type="button" onClick={() => changerN(k)} className="min-h-11 min-w-11 rounded-md border border-sky-200 bg-sky-50 px-2 font-bold text-fh-bleu-vif hover:bg-sky-100">
                          {k}
                        </button>
                      </th>
                      <td className="px-2 py-1.5">{y.premier ? "✓ oui" : "✗ non"}</td>
                      <td className="px-2 py-1.5">{y.nbInversibles} : {"{"}{y.invs.join(", ")}{"}"}</td>
                      <td className="px-2 py-1.5">{y.nbDiviseursZero}{y.nbDiviseursZero ? ` : {${y.diviseurs.join(", ")}}` : ""}</td>
                      <td className="px-2 py-1.5 font-bold" style={{ color: y.corps ? Palette.vert : Palette.rose }}>{y.corps ? "✓ oui" : "✗ non"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Zone>
        <p className="m-0 rounded-lg bg-sky-50 px-3 py-2 text-sm leading-relaxed text-fh-ardoise">
          Ces tables illustrent le comportement de ℤ/nℤ pour n de 2 à 13 ; elles ne remplacent pas la démonstration. Ici « corps » signifie seulement : tous les éléments non nuls sont inversibles, ce que l&apos;on constate modulo un nombre premier (PGCD(x ; p) = 1, donc Bézout). La démonstration générale de la structure de corps n&apos;est pas exigible.
        </p>
      </div>
    </PanneauExperience>
  );
}
