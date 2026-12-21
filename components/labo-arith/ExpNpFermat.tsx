"use client";

import { useState, type ReactNode } from "react";

import { versLectureEntier } from "@/lib/laboArith/bezout";
import {
  A_MAX_FERMAT,
  EXEMPLES_FERMAT,
  K_MAX_FERMAT,
  M_MAX_FERMAT,
  REFERENCES_RECIPROQUE,
  analyseFermat,
  bilanBases,
  cycleDe,
  etapesFermat,
  genererDefiFermat,
  lireBaseFermat,
  lireExposantFermat,
  lireModuleFermat,
  ordreMod,
  presetFermat,
  puissanceMod,
  puissancesSuccessives,
  traceExponentiation,
  verifierDefiFermat,
} from "@/lib/laboArith/npfermat";
import {
  BarreOutils,
  Bouton,
  ChampEntier,
  Defis,
  ExemplesPredefinis,
  ExperiencesGuidees,
  LegendePalette,
  PanneauExperience,
  Palette,
  Resultats,
  Tex,
  Zone,
  ZoneEtapes,
  useLecture,
  type DefiGenere,
  type GuideDef,
  type Vitesse,
} from "./commun";

function defiFermat(graine: number): DefiGenere {
  const d = genererDefiFermat(graine);
  return { enonce: d.enonce, type: d.type, choix: d.choix, indice: d.indice, verifier: (rep) => verifierDefiFermat(d, rep) };
}

type Statut = "vrai" | "faux" | "neutre" | "attente";
const STYLES: Record<Statut, { bord: string; fond: string; couleur: string; symbole: string }> = {
  vrai: { bord: "border-emerald-400", fond: "bg-emerald-50", couleur: Palette.vert, symbole: "✓" },
  faux: { bord: "border-rose-300", fond: "bg-rose-50", couleur: Palette.rose, symbole: "✗" },
  neutre: { bord: "border-amber-300", fond: "bg-amber-50", couleur: Palette.ambre, symbole: "?" },
  attente: { bord: "border-slate-200", fond: "bg-slate-50", couleur: Palette.gris, symbole: "…" },
};

function Carte({ titre, condition, statut, detail }: { titre: string; condition: ReactNode; statut: Statut; detail: ReactNode }) {
  const st = STYLES[statut];
  return (
    <div role="group" aria-label={titre} className={`flex min-w-0 flex-col gap-1 rounded-xl border-2 px-3 py-2 ${st.bord} ${st.fond}`}>
      <p className="m-0 text-xs font-bold uppercase tracking-wide" style={{ color: st.couleur }}>
        {titre}
      </p>
      <p className="m-0 text-sm font-semibold text-fh-ardoise">{condition}</p>
      <p className="m-0 flex items-start gap-2 text-sm leading-snug" style={{ color: st.couleur }}>
        <span aria-hidden="true" className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-white" style={{ background: st.couleur }}>
          {st.symbole}
        </span>
        <span className="font-semibold">{detail}</span>
      </p>
    </div>
  );
}

/** Cycle des restes de a^k : anneau si la période est ≤ 24, sinon liste ; l'exposant courant est entouré en pointillés. */
function AnneauCycle({ a, m, k }: { a: number; m: number; k: number }) {
  const c = cycleDe(a, m);
  const L = c.periode;
  const idx = k < c.queue.length ? -1 : (k - c.queue.length) % L;
  const enQueue = k < c.queue.length ? k : -1;
  return (
    <div className="flex min-w-0 flex-col gap-2">
      {c.queue.length > 0 && (
        <p className="m-0 text-sm text-fh-ardoise">
          Départ (hors cycle) :{" "}
          {c.queue.map((r, i) => (
            <span key={i} className={`mr-1 inline-block rounded border px-1.5 text-xs font-bold ${enQueue === i ? "border-orange-500 bg-orange-50" : "border-slate-300 bg-white"}`}>
              {r}
            </span>
          ))}
        </p>
      )}
      {L <= 24 ? (
        <svg viewBox="0 0 260 260" role="group" aria-label={`Cycle des restes de ${a}^k modulo ${m}, de longueur ${L}`} className="mx-auto block h-auto w-full max-w-[280px]">
          <circle cx={130} cy={130} r={90} fill="#f8fbff" stroke="#bfdbfe" strokeWidth={2} />
          <text x={130} y={126} textAnchor="middle" fontSize={13} fontWeight={700} fill="#1e2b6a">
            période {L}
          </text>
          <text x={130} y={144} textAnchor="middle" fontSize={11} fill="#64748b">
            ↻ de reste en reste
          </text>
          {c.cycle.map((r, i) => {
            const ang = -Math.PI / 2 + (2 * Math.PI * i) / L;
            const x = 130 + 90 * Math.cos(ang);
            const y = 130 + 90 * Math.sin(ang);
            const actif = idx === i;
            return (
              <g key={i}>
                <rect x={x - 14} y={y - 12} width={28} height={24} rx={6} fill={actif ? "#fff7ed" : "#fff"} stroke={actif ? Palette.orange : Palette.bleu} strokeWidth={actif ? 3 : 1.5} strokeDasharray={actif ? "4 3" : undefined} />
                <text x={x} y={y + 5} textAnchor="middle" fontSize={13} fontWeight={800} fill={Palette.bleu}>
                  {r}
                </text>
              </g>
            );
          })}
        </svg>
      ) : (
        <ul className="m-0 flex list-none flex-wrap gap-1 p-0" aria-label={`Cycle des restes, longueur ${L}`}>
          {c.cycle.map((r, i) => (
            <li key={i} className={`rounded border px-1.5 py-0.5 text-xs font-bold ${idx === i ? "border-orange-500 bg-orange-50" : "border-slate-300 bg-white"}`}>
              {r}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function TableCarres({ a, e, n }: { a: number; e: number; n: number }) {
  const t = traceExponentiation(a, e, n);
  return (
    <div className="w-0 min-w-full overflow-x-auto rounded-xl border border-sky-100 bg-[#f8fbff]">
      <table className="w-full min-w-[360px] border-collapse text-center text-sm" aria-label={`Carrés successifs pour ${a}^${e} modulo ${n}`}>
        <caption className="px-2 py-1 text-left text-xs text-fh-ardoise/70">
          {e} = ({t.binaire})₂. À chaque ligne : carré de la ligne précédente modulo {n} ; on multiplie le résultat partiel quand le bit vaut 1.
        </caption>
        <thead>
          <tr className="text-fh-bleu">
            <th scope="col" className="!bg-sky-100 px-2 py-1">i</th>
            <th scope="col" className="!bg-sky-100 px-2 py-1">bit</th>
            <th scope="col" className="!bg-sky-100 px-2 py-1">{a}^(2^i) mod {n}</th>
            <th scope="col" className="!bg-sky-100 px-2 py-1">résultat partiel</th>
          </tr>
        </thead>
        <tbody>
          {t.lignes.map((l) => (
            <tr key={l.i} className="border-t border-sky-100">
              <td className="px-2 py-1">{l.i}</td>
              <td className="px-2 py-1 font-bold" style={{ color: l.bit ? Palette.vert : Palette.gris }}>
                {l.bit ? "1 ■" : "0 □"}
              </td>
              <td className="px-2 py-1">{l.base}</td>
              <td className="px-2 py-1 font-bold">{l.partiel}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="m-0 px-2 py-1 text-left text-sm font-semibold text-fh-bleu">
        Résultat : {a}^{e} ≡ {t.resultat} (mod {n})
      </p>
    </div>
  );
}

export default function ExpNpFermat({ exemple }: { exemple?: string }) {
  const initial = presetFermat(exemple);
  const [tA, setTA] = useState(String(initial.a));
  const [tM, setTM] = useState(String(initial.m));
  const [tK, setTK] = useState("1000000");
  const [etape, setEtape] = useState<number | null>(null);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [recip, setRecip] = useState(initial.m === 341);
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_FERMAT.some((e) => e.id === exemple) ? exemple : null);

  const la = lireBaseFermat(tA);
  const lm = lireModuleFermat(tM);
  const lk = lireExposantFermat(tK);
  const valide = la.ok && lm.ok;
  const a = la.ok ? la.valeur : initial.a;
  const m = lm.ok ? lm.valeur : initial.m;
  const A = valide ? a : initial.a;
  const M = valide ? m : initial.m;

  const an = analyseFermat(A, M);
  const etapes = etapesFermat(A, M);
  const nbEt = etapes.length;
  const courante = Math.min(Math.max(etape ?? nbEt - 1, 0), nbEt - 1);
  const lecture = useLecture(nbEt, courante, (k) => setEtape(k), vitesse);
  const cur = etapes[courante];
  const idxCycle = etapes.findIndex((x) => x.genre === "cycle");
  const idxCarres = etapes.findIndex((x) => x.genre === "carres");
  const idxF1 = etapes.findIndex((x) => x.genre === "formulation1");
  const idxF2 = etapes.findIndex((x) => x.genre === "formulation2");
  const pw = puissancesSuccessives(A, M, cur.kVisible);
  const K = lk.ok ? lk.valeur : 0;

  const appliquer = (x: number, mm: number, id: string | null) => {
    lecture.arreter();
    setTA(String(x));
    setTM(String(mm));
    setEtape(null);
    setRecip(mm === 341 || mm === 561 || mm === 645);
    setExempleActif(id);
  };
  const reinitialiser = () => {
    const p = exempleActif ? presetFermat(exempleActif) : initial;
    appliquer(p.a, p.m, exempleActif);
    setTK("1000000");
  };
  const aller = (k: number) => {
    lecture.arreter();
    setEtape(Math.max(0, Math.min(nbEt - 1, k)));
  };
  const saisir = (setter: (v: string) => void) => (v: string) => {
    lecture.arreter();
    setter(v);
    setEtape(null);
    setExempleActif(null);
  };

  const st1: Statut = courante < idxF1 ? "attente" : an.f1Applicable ? (an.f1Vrai ? "vrai" : "faux") : "neutre";
  const st2: Statut = courante < idxF2 ? "attente" : an.premier ? (an.f2Vrai ? "vrai" : "faux") : "neutre";
  const bilan = recip && !an.premier ? bilanBases(M) : null;
  const bilanPremier = recip && an.premier ? bilanBases(M) : null;

  const nb = (attendu: number, ok: ReactNode, ko: ReactNode) => (saisie: string) => {
    const t = saisie.replace(/[\s  ]/g, "").replace(/−/g, "-");
    if (!/^-?\d+$/.test(t)) return { ok: false, message: "Entre un nombre entier.", saisieInvalide: true };
    return Number(t) === attendu ? { ok: true, message: ok } : { ok: false, message: ko };
  };
  const g1 = puissanceMod(3, 6, 7);
  const g2 = ordreMod(2, 11) as number;
  const g3 = puissanceMod(14, 6, 7);
  const g4 = puissanceMod(3, 340, 341);
  const g5 = ordreMod(2, 7) as number;
  const g6 = puissanceMod(2, 1_000_000, 7);

  const guides: GuideDef[] = [
    {
      id: "g37",
      titre: "3^6 modulo 7",
      consigne: <>Règle a = 3, p = 7 et avance jusqu&apos;aux formulations (1) et (2).</>,
      essayer: () => appliquer(3, 7, "f3-7"),
      question: <>Que vaut le reste de 3⁶ = 729 dans la division par 7 ?</>,
      verifier: nb(g1, <>Oui : 729 = 7×104 + 1, donc 3⁶ ≡ 1 (mod 7).</>, <>Non. Calcule 729 = 7×q + r, ou suis les restes de 3, 3², 3³… modulo 7.</>),
      reponse: <>3⁶ = 729 = 7×104 + 1 : le reste est 1. C&apos;est la formulation (1) : 7 est premier et ne divise pas 3. Les restes des puissances successives sont 3, 2, 6, 4, 5, 1 : toutes les classes non nulles apparaissent.</>,
    },
    {
      id: "g211",
      titre: "L'ordre de 2 modulo 11",
      consigne: <>Règle a = 2, p = 11 et regarde le cycle des restes.</>,
      essayer: () => appliquer(2, 11, "f2-11"),
      question: <>Quel est l&apos;ordre de 2 modulo 11 (premier exposant k ≥ 1 avec 2^k ≡ 1) ?</>,
      verifier: nb(g2, <>Oui : 2¹⁰ = 1024 ≡ 1 et aucun exposant plus petit ne convient.</>, <>Non. Cherche le premier exposant où le reste 1 revient ; il divise 10.</>),
      reponse: <>L&apos;ordre est {g2} : 2¹⁰ = 1024 = 11×93 + 1. Il divise p − 1 = 10, comme le prévoit le théorème (le cycle a ici p − 1 = 10 éléments).</>,
    },
    {
      id: "g147",
      titre: "Quand p divise a",
      consigne: <>Règle a = 14, p = 7.</>,
      essayer: () => appliquer(14, 7, "f14-7"),
      question: <>Quel est le reste de 14⁶ modulo 7 ? La formulation (1) s&apos;applique-t-elle ?</>,
      verifier: nb(g3, <>Oui : 14 ≡ 0, donc 14⁶ ≡ 0. La formulation (1) ne s&apos;applique pas (7 divise 14), mais la (2) reste vraie : 14⁷ ≡ 0 ≡ 14.</>, <>Non. 14 ≡ 0 (mod 7) : que vaut une puissance de 0 ?</>),
      reponse: <>14 ≡ 0 (mod 7) donc 14⁶ ≡ 0, pas 1 : la condition « p ne divise pas a » est indispensable à (1). La formulation (2), a^p ≡ a, reste vraie : 0 ≡ 0.</>,
    },
    {
      id: "g341",
      titre: "La réciproque est fausse",
      consigne: <>Règle a = 2, m = 341 puis a = 3, m = 341 (ou ouvre la zone « Réciproque »).</>,
      essayer: () => appliquer(2, 341, "f2-341"),
      question: <>2³⁴⁰ ≡ 1 (mod 341) alors que 341 = 11×31. Pour la base 3, quel est le reste de 3³⁴⁰ modulo 341 ?</>,
      verifier: nb(g4, <>Oui : 3³⁴⁰ ≡ {g4} ≢ 1 (mod 341). Ce test prouve que 341 est composé, alors que la base 2 ne le détectait pas.</>, <>Non. Utilise les carrés successifs : ils sont détaillés pour a^(m−1).</>),
      reponse: <>3³⁴⁰ ≡ {g4} (mod 341), différent de 1 : donc 341 n&apos;est pas premier (contraposée du théorème). Mais avec la base 2 on obtient 1 sans que 341 soit premier : 341 est « pseudo-premier de base 2 ». Réussir le test ne prouve rien.</>,
    },
    {
      id: "g27",
      titre: "Ordre de 2 modulo 7",
      consigne: <>Règle a = 2, p = 7 : regarde l&apos;anneau.</>,
      essayer: () => appliquer(2, 7, null),
      question: <>Quel est l&apos;ordre de 2 modulo 7 ? Divise-t-il 6 ?</>,
      verifier: nb(g5, <>Oui : 2³ = 8 ≡ 1 et 3 divise 6.</>, <>Non. Teste 2, 4, 8, … modulo 7 jusqu&apos;à retrouver 1.</>),
      reponse: <>Les restes sont 2, 4, 1 : l&apos;ordre est 3. Il divise 6 = p − 1 : 2⁶ = (2³)² ≡ 1.</>,
    },
    {
      id: "gmax",
      titre: "Un grand exposant",
      consigne: <>Règle a = 2, p = 7 et regarde l&apos;exposant 1 000 000 dans le calcul rapide.</>,
      essayer: () => {
        appliquer(2, 7, null);
        setTK("1000000");
      },
      question: <>Quel est le reste de 2^1000000 modulo 7 ? (Aide : l&apos;ordre de 2 est 3, et 1 000 000 = 3×333 333 + 1.)</>,
      verifier: nb(g6, <>Oui : 2^1000000 = (2³)^333333 × 2 ≡ 2 (mod 7).</>, <>Non. Comme 2³ ≡ 1, seul le reste de l&apos;exposant dans la division par 3 compte.</>),
      reponse: <>2^1000000 = (2³)^333333 × 2¹ ≡ 1 × 2 = 2 (mod 7). Le calcul par carrés successifs donne aussi {g6} sans jamais écrire le nombre géant.</>,
    },
  ];

  return (
    <PanneauExperience
      titre="Petit théorème de Fermat (approfondissement)"
      observe="Tu choisis a et un module m. Tu suis les puissances successives de a modulo m, leur cycle, a^(m−1) et a^m par carrés successifs, puis tu vois pourquoi la réciproque est fausse (341, 561)."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_FERMAT} actif={exempleActif} onChoisir={(id) => appliquer(presetFermat(id).a, presetFermat(id).m, id)} />}
      outils={
        <BarreOutils
          onReinitialiser={reinitialiser}
          pas={valide ? { etape: courante, nbEtapes: nbEt, onPrecedent: () => aller(courante - 1), onSuivant: () => aller(courante + 1) } : undefined}
          lecture={valide ? lecture : undefined}
          vitesse={vitesse}
          onVitesse={setVitesse}
        />
      }
      resultats={
        valide ? (
          <>
            <Resultats>
              <p className="m-0 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-900">
                <strong>Approfondissement.</strong> Le petit théorème de Fermat ne figure pas explicitement au programme enregistré. Ces exemples illustrent l&apos;énoncé ; ils ne remplacent pas sa démonstration.
              </p>
              <p className="m-0 leading-relaxed" role="status">
                a^({M}−1) = {A}^{M - 1} ≡ <strong>{an.ap1}</strong> (mod {M}) ; a^{M} = {A}^{M} ≡ <strong>{an.ap}</strong> (mod {M}).{" "}
                {an.ordre !== null ? <>Ordre de {A} modulo {M} : <strong>{an.ordre}</strong>{an.premier ? <> (il divise {M - 1}).</> : "."}</> : <>PGCD({A} ; {M}) ≠ 1 : pas d&apos;ordre.</>}
              </p>
              {!an.premier && (
                <p className="m-0 text-sm leading-relaxed" style={{ color: Palette.ambre }}>
                  {M} n&apos;est pas premier : le théorème ne s&apos;applique pas. {an.ap1 === 1 ? `Pourtant ${A}^${M - 1} ≡ 1 : ${M} est un pseudo-premier de base ${A}.` : ""}
                </p>
              )}
            </Resultats>
            <ZoneEtapes etapes={etapes.map((x) => ({ tex: x.tex, texte: x.explication }))} courante={courante} onChoisir={aller} titre="Étapes du calcul" />
          </>
        ) : undefined
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiFermat} />}
    >
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-[7rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.bleu }}>
          <ChampEntier etiquette={`Entier a (0 à ${A_MAX_FERMAT})`} valeur={tA} onChange={saisir(setTA)} lecture={versLectureEntier(la)} />
        </div>
        <div className="min-w-[7rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.orange }}>
          <ChampEntier etiquette={`Module p ou m (2 à ${M_MAX_FERMAT})`} valeur={tM} onChange={saisir(setTM)} lecture={versLectureEntier(lm)} />
        </div>
      </div>
      {valide && (
        <>
          <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2" aria-label="Les deux formulations">
            <Carte
              titre="Formulation (1)"
              condition={<>p premier et p ∤ a ⇒ a^(p−1) ≡ 1 (mod p)</>}
              statut={st1}
              detail={courante < idxF1 ? "" : an.f1Applicable ? `Applicable : ${A}^${M - 1} ≡ ${an.ap1}` : an.multiple ? `Non applicable : ${M} divise ${A} (reste ${an.ap1})` : `Non applicable : ${M} n'est pas premier`}
            />
            <Carte
              titre="Formulation (2)"
              condition={<>p premier ⇒ pour tout entier a : a^p ≡ a (mod p)</>}
              statut={st2}
              detail={courante < idxF2 ? "" : an.premier ? `Vraie : ${A}^${M} ≡ ${an.ap} ≡ ${an.ar}` : `Garantie seulement si p est premier (ici ${an.ap} ${an.f2Vrai ? "= a, par hasard" : "≠ a"})`}
            />
          </div>
          <Zone titre="Puissances successives de a modulo m" ton="neutre">
            <div className="flex min-w-0 flex-col gap-2">
              <div className="w-0 min-w-full overflow-x-auto rounded-xl border border-sky-100 bg-[#f8fbff]">
                <table className="w-full min-w-[300px] border-collapse text-center text-sm" aria-label="Puissances et restes">
                  <thead>
                    <tr>
                      <th scope="col" className="!bg-sky-100 px-2 py-1 text-fh-bleu">k</th>
                      <th scope="col" className="!bg-sky-100 px-2 py-1 text-fh-bleu">{A}^k mod {M}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pw.map((x) => (
                      <tr key={x.k} className={`border-t border-sky-100 ${x.k === cur.kVisible ? "bg-orange-50" : ""}`}>
                        <th scope="row" className="!bg-transparent px-2 py-1 !text-fh-bleu">{x.k}</th>
                        <td className="px-2 py-1 font-bold" style={{ color: x.reste === 1 && x.k > 0 ? Palette.vert : undefined }}>
                          {x.reste} {x.reste === 1 && x.k > 0 ? "◆" : ""}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="m-0 text-xs text-fh-ardoise/70">◆ : le reste 1 est revenu. Les {Math.min(M, 24)} premières puissances sont détaillées une à une ; le cycle complet est dans la zone suivante.</p>
            </div>
          </Zone>
          {courante >= idxCycle && (
            <Zone titre="Cycle des restes et ordre" ton="neutre">
              <AnneauCycle a={A} m={M} k={cur.kVisible} />
            </Zone>
          )}
          {courante >= idxCarres && (
            <Zone titre={`Carrés successifs pour ${A}^${M - 1} mod ${M}`} ton="neutre">
              <TableCarres a={A} e={M - 1} n={M} />
            </Zone>
          )}
          <Zone titre="Calculer a^k modulo m (jusqu'à k = 1 000 000)" ton="neutre">
            <div className="flex min-w-0 flex-col gap-2">
              <ChampEntier etiquette={`Exposant k (0 à ${K_MAX_FERMAT.toLocaleString("fr-FR")})`} valeur={tK} onChange={setTK} lecture={versLectureEntier(lk)} />
              {lk.ok && (
                <>
                  <p className="m-0 text-sm" role="status">
                    <Tex expr={`${A}^{${K}}\\equiv ${puissanceMod(A, K, M)}\\pmod{${M}}`} />
                    {an.ordre !== null && K >= an.ordre ? <> : comme l&apos;ordre est {an.ordre}, {K} = {an.ordre}×{Math.floor(K / an.ordre)} + {K % an.ordre} et {A}^{K} ≡ {A}^{K % an.ordre}.</> : null}
                  </p>
                  <TableCarres a={A} e={K} n={M} />
                </>
              )}
            </div>
          </Zone>
          <Zone titre="Réciproque du théorème (fausse)" ton="neutre">
            <div className="flex min-w-0 flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Bouton onClick={() => setRecip((r) => !r)} variante="plein">
                  {recip ? "Masquer la réciproque" : "Montrer la réciproque"}
                </Bouton>
                {REFERENCES_RECIPROQUE.map((r) => (
                  <Bouton key={r.m} onClick={() => appliquer(A, r.m, null)}>
                    {r.libelle}
                  </Bouton>
                ))}
              </div>
              {recip && (
                <>
                  <p className="m-0 text-sm leading-relaxed text-fh-ardoise">
                    Réciproque : « si a^(m−1) ≡ 1 (mod m), alors m est premier ». Elle est <strong>fausse</strong> : 341 = 11×31 vérifie 2³⁴⁰ ≡ 1 sans être premier (pseudo-premier de base 2). Seule la contraposée est vraie : si a^(m−1) ≢ 1, alors m n&apos;est pas premier.
                  </p>
                  <p className="m-0 text-sm" role="status">
                    Pour m = {M} et a = {A} : <Tex expr={`${A}^{${M - 1}}\\equiv ${an.ap1}\\pmod{${M}}`} /> {an.ap1 === 1 ? (an.premier ? "(m est premier : sans surprise)" : "(m est composé : pseudo-premier de base " + A + ")") : an.premier ? "(m premier mais a multiple de m)" : "(donc m est composé)"}.
                  </p>
                  {(bilan ?? bilanPremier) && (
                    <p className="m-0 text-sm leading-relaxed text-fh-ardoise">
                      Sur les {(bilan ?? bilanPremier)!.premiersAvec} bases a de 1 à {M - 1} premières avec {M}, {(bilan ?? bilanPremier)!.passent} vérifient a^({M}−1) ≡ 1.{" "}
                      {bilan?.carmichael ? (
                        <strong style={{ color: Palette.rose }}>Toutes passent : {M} est un nombre de Carmichael (composé, mais le test de Fermat ne le détecte avec aucune base première avec lui).</strong>
                      ) : bilan?.premierEchec != null ? (
                        <>
                          La plus petite base qui échoue est {bilan.premierEchec} : {bilan.premierEchec}^{M - 1} ≡ {puissanceMod(bilan.premierEchec, M - 1, M)} ≢ 1, ce qui prouve que {M} est composé.
                        </>
                      ) : null}
                    </p>
                  )}
                </>
              )}
            </div>
          </Zone>
          <LegendePalette
            items={[
              { couleur: Palette.bleu, libelle: "reste du cycle (rectangle)", forme: "carre" },
              { couleur: Palette.orange, libelle: "exposant courant (pointillés)", forme: "carre" },
              { couleur: Palette.vert, libelle: "◆ ou ✓ : reste 1 / propriété vraie", forme: "rond" },
              { couleur: Palette.rose, libelle: "✗ : propriété en défaut", forme: "rond" },
            ]}
          />
        </>
      )}
    </PanneauExperience>
  );
}
