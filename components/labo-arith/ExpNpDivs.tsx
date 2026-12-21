"use client";

import { useState, type ReactNode } from "react";

import { versLectureEntier } from "@/lib/laboArith/bezout";
import { lireReponseEntier } from "@/lib/laboArith/multiples";
import {
  BORNE_DIVS,
  EXEMPLES_DIVS,
  analyserCas,
  comparerOrdres,
  diviser,
  essayerDivision,
  etatInitial,
  genererDefiDivs,
  lireNombreDivs,
  ordrePremiers,
  presetDivs,
  regrouper,
  saisieEstDecomposition,
  sequenceDivisions,
  termine,
  texEgalite,
  verifierDefiDivs,
  type EssaiDivision,
  type EtatManuel,
  type PasDivision,
} from "@/lib/laboArith/npdivs";
import { estPremier, facteursPremiers } from "@/lib/premiers";
import {
  BarreOutils,
  Bouton,
  ChampEntier,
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

type Mode = "auto" | "manuel" | "comparer";

function defiDivs(graine: number): DefiGenere {
  const d = genererDefiDivs(graine);
  return { enonce: d.enonce, type: d.type, choix: d.choix, indice: d.indice, verifier: (rep) => verifierDefiDivs(d, rep) };
}

const fr = (n: number) => n.toLocaleString("fr-FR").replace(/ | /g, " ");

function TableDivisions({ titre, pas, jusqua, depart, couleur, forme }: { titre: string; pas: readonly PasDivision[]; jusqua: number; depart: number; couleur: string; forme: "rond" | "carre" }) {
  const lignes = pas.slice(0, jusqua + 1);
  const dernier = lignes.length ? lignes[lignes.length - 1].quotient : depart;
  return (
    <div className="min-w-0 rounded-xl border border-sky-100 bg-[#f8fbff] p-2">
      <p className="m-0 mb-1 flex items-center gap-1.5 text-xs font-bold" style={{ color: couleur }}>
        <span aria-hidden="true" className={`inline-block h-3 w-3 ${forme === "rond" ? "rounded-full" : "rounded-[2px]"}`} style={{ background: couleur }} />
        {titre}
      </p>
      <div className="w-0 min-w-full overflow-x-auto">
        <table className="mx-auto border-collapse text-center text-base font-bold" aria-label={`${titre} : divisions successives`}>
          <thead>
            <tr className="text-xs font-semibold text-fh-ardoise/70">
              <th scope="col" className="px-3 pb-1 !bg-transparent !text-fh-ardoise/70">dividende</th>
              <th scope="col" className="px-3 pb-1 !bg-transparent !text-fh-ardoise/70">diviseur</th>
            </tr>
          </thead>
          <tbody>
            {lignes.map((l, i) => (
              <tr key={i} className={i === lignes.length - 1 ? "bg-orange-50" : ""}>
                <td className="border-r-2 border-slate-400 px-3 py-1 text-fh-bleu">{fr(l.dividende)}</td>
                <td className="px-3 py-1" style={{ color: couleur }}>{l.p}</td>
              </tr>
            ))}
            <tr>
              <td className="border-r-2 border-slate-400 px-3 py-1 text-fh-bleu">{fr(dernier)}</td>
              <td className="px-3 py-1 text-xs font-semibold text-fh-ardoise/60">{dernier === 1 ? "fin" : "à continuer"}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Fiche({ dividende, diviseur, quotient, reste, etiquette }: { dividende: number; diviseur: number; quotient: number; reste: number; etiquette: ReactNode }) {
  return (
    <dl className="m-0 grid min-w-0 grid-cols-2 gap-x-3 gap-y-1 rounded-xl border border-orange-200 bg-orange-50 px-3 py-2 text-sm sm:grid-cols-4" aria-label="Division en cours">
      <div className="col-span-2 text-xs font-bold uppercase tracking-wide text-fh-orange sm:col-span-4">{etiquette}</div>
      <div><dt className="text-xs text-fh-ardoise/70">Dividende</dt><dd className="m-0 font-extrabold" style={{ color: Palette.bleu }}>{fr(dividende)}</dd></div>
      <div><dt className="text-xs text-fh-ardoise/70">Diviseur choisi</dt><dd className="m-0 font-extrabold" style={{ color: Palette.violet }}>{diviseur}</dd></div>
      <div><dt className="text-xs text-fh-ardoise/70">Quotient</dt><dd className="m-0 font-extrabold" style={{ color: Palette.vert }}>{fr(quotient)}</dd></div>
      <div><dt className="text-xs text-fh-ardoise/70">Reste</dt><dd className="m-0 font-extrabold" style={{ color: reste === 0 ? Palette.vert : Palette.rose }}>{reste} {reste === 0 ? "✓" : "✗"}</dd></div>
    </dl>
  );
}

export default function ExpNpDivs({ exemple }: { exemple?: string }) {
  const initial = presetDivs(exemple);
  const [tN, setTN] = useState(String(initial.n));
  const [n, setN] = useState(initial.n);
  const [mode, setMode] = useState<Mode>("auto");
  const [ordre, setOrdre] = useState<"croissant" | "decroissant">("croissant");
  const [etape, setEtape] = useState<number | null>(null);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [manuel, setManuel] = useState<EtatManuel>(() => {
    const c = analyserCas(initial.n);
    return etatInitial(c.type === "ok" ? c.abs : 1);
  });
  const [essai, setEssai] = useState<EssaiDivision | null>(null);
  const [tDiv, setTDiv] = useState("");
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_DIVS.some((e) => e.id === exemple) ? exemple : null);

  const lecN = lireNombreDivs(tN);
  const cas = analyserCas(n);
  const abs = cas.type === "ok" ? cas.abs : 1;
  const signe = cas.type === "ok" ? cas.signe : 1;

  const seqA = cas.type === "ok" ? sequenceDivisions(abs, ordrePremiers(abs, ordre)) : [];
  const cmp = cas.type === "ok" ? comparerOrdres(abs) : null;
  const nbEt = mode === "comparer" ? Math.max(cmp?.croissant.length ?? 0, cmp?.decroissant.length ?? 0) : seqA.length;
  const courante = Math.min(Math.max(etape ?? nbEt - 1, 0), Math.max(nbEt - 1, 0));
  const lecture = useLecture(nbEt, courante, (k) => setEtape(k), vitesse);

  const charger = (nn: number, m: Mode, opts: { ordre?: "croissant" | "decroissant"; essaiDiv?: number; etape?: number | null; id?: string | null } = {}) => {
    lecture.arreter();
    setTN(String(nn));
    setN(nn);
    setMode(m);
    setOrdre(opts.ordre ?? "croissant");
    setEtape(opts.etape ?? null);
    const c = analyserCas(nn);
    let e = etatInitial(c.type === "ok" ? c.abs : 1);
    let es: EssaiDivision | null = null;
    if (opts.essaiDiv !== undefined && c.type === "ok") {
      const r = diviser(e, opts.essaiDiv);
      e = r.etat;
      es = r.essai;
    }
    setManuel(e);
    setEssai(es);
    setTDiv("");
    setExempleActif(opts.id ?? null);
  };
  const saisirN = (v: string) => {
    setTN(v);
    const l = lireNombreDivs(v);
    if (l.ok) {
      charger(l.valeur, mode);
      setTN(v);
    }
  };
  const reinitialiser = () => {
    const p = exempleActif ? presetDivs(exempleActif) : initial;
    charger(p.n, mode, { id: exempleActif });
  };
  const aller = (k: number) => {
    lecture.arreter();
    setEtape(Math.max(0, Math.min(nbEt - 1, k)));
  };
  const changerMode = (m: Mode) => {
    lecture.arreter();
    setMode(m);
    setEtape(null);
  };
  const diviserPar = (p: number) => {
    const r = diviser(manuel, p);
    setManuel(r.etat);
    setEssai(r.essai);
    setTDiv("");
  };
  const diviserSaisie = () => {
    const l = lireNombreDivs(tDiv);
    if (!l.ok) {
      setEssai({ genre: "invalide", dividende: manuel.courant, diviseur: 0, quotient: 0, reste: 0, message: l.erreur });
      return;
    }
    diviserPar(l.valeur);
  };
  const annulerManuel = () => {
    if (manuel.pas.length === 0) return;
    const pas = manuel.pas.slice(0, -1);
    setManuel({ courant: manuel.pas[manuel.pas.length - 1].dividende, pas });
    setEssai(null);
  };

  const verifNombre = (attendu: number, ok: string) => (saisie: string) => {
    const l = lireReponseEntier(saisie);
    if (!l.ok) return { ok: false, message: l.erreur, saisieInvalide: true };
    return l.valeur === attendu ? { ok: true, message: ok } : { ok: false, message: "Ce n'est pas la valeur attendue : relis le tableau des divisions." };
  };
  const nbDiv = (m: number) => sequenceDivisions(m, ordrePremiers(m, "croissant")).length;

  const guides: GuideDef[] = [
    {
      id: "g360",
      titre: "360 pas à pas",
      consigne: <>Mode automatique, ordre croissant : on divise 360 par le plus petit premier possible, jusqu&apos;au quotient 1. Avance avec « Étape suivante ».</>,
      essayer: () => charger(360, "auto", { etape: 0, id: "d360" }),
      question: <>Combien de divisions successives faut-il pour obtenir le quotient 1 ?</>,
      reponse: <>{nbDiv(360)} divisions : 360 ÷ 2 = 180, 180 ÷ 2 = 90, 90 ÷ 2 = 45, 45 ÷ 3 = 15, 15 ÷ 3 = 5, 5 ÷ 5 = 1. Donc 360 = 2³ × 3² × 5.</>,
      verifier: verifNombre(nbDiv(360), "Exact : 6 divisions."),
    },
    {
      id: "negatif",
      titre: "Un entier négatif : on sépare le signe",
      consigne: <>Règle n = −84. Observe l&apos;écriture −84 = −1 × 84, puis la décomposition de la valeur absolue 84.</>,
      essayer: () => charger(-84, "auto", { id: "dm84" }),
      question: <>Écris la décomposition de −84 (avec le facteur −1 devant).</>,
      reponse: <>−84 = −1 × 2² × 3 × 7 : le signe est séparé (−1) et seul 84 = 2² × 3 × 7 est décomposé en premiers.</>,
      verifier: (s) => {
        const r = saisieEstDecomposition(s, -84);
        if (r.erreur) return { ok: false, message: r.erreur, saisieInvalide: true };
        return r.ok ? { ok: true, message: "Exact : −84 = −1 × 2^2 × 3 × 7." } : { ok: false, message: "Il manque le signe (−1) ou un facteur : le produit doit valoir −84." };
      },
    },
    {
      id: "reste",
      titre: "Un diviseur qui ne convient pas",
      consigne: <>Mode manuel avec n = 360 : on tente de diviser par 7. Lis le message.</>,
      essayer: () => charger(360, "manuel", { essaiDiv: 7 }),
      question: <>Quel est le reste de la division de 360 par 7 ?</>,
      reponse: <>360 = 7 × 51 + 3 : le reste vaut {essayerDivision(360, 7).reste}, différent de 0, donc 7 ne divise pas 360. Le quotient entier le plus proche est 51 (7 × 51 = 357).</>,
      verifier: verifNombre(essayerDivision(360, 7).reste, "Exact : 360 = 7 × 51 + 3."),
    },
    {
      id: "ordres",
      titre: "Deux ordres, même résultat",
      consigne: <>Mode « Comparer » avec 2 310 : à gauche on commence par le plus petit premier, à droite par le plus grand.</>,
      essayer: () => charger(2310, "comparer", { id: "d2310" }),
      question: <>Combien de divisions dans chaque ordre ? Les quotients intermédiaires sont-ils les mêmes ?</>,
      reponse: <>Chaque ordre demande {nbDiv(2310)} divisions. Les quotients intermédiaires diffèrent ({comparerOrdres(2310).quotientsA.join(", ")} contre {comparerOrdres(2310).quotientsB.join(", ")}) mais la décomposition 2 × 3 × 5 × 7 × 11 est la même.</>,
      verifier: verifNombre(nbDiv(2310), "Exact : 5 divisions dans chaque ordre."),
    },
    {
      id: "premier",
      titre: "97 est-il premier ?",
      consigne: <>Mode manuel avec n = 97 : on essaie 7. Puis essaie 2, 3, 5 et 97.</>,
      essayer: () => charger(97, "manuel", { essaiDiv: 7, id: "d97" }),
      question: <>Quel est le reste de 97 par 7 ? Que se passe-t-il avec 2, 3, 5 ?</>,
      reponse: <>97 = 7 × 13 + 6 : reste {essayerDivision(97, 7).reste}. Ni 2, 3, 5 ni 7 ne divisent 97, et 11² = 121 {">"} 97 : 97 est premier, sa décomposition est 97 lui-même (97 ÷ 97 = 1).</>,
      verifier: verifNombre(essayerDivision(97, 7).reste, "Exact : 97 = 7 × 13 + 6."),
    },
    {
      id: "cas",
      titre: "0, 1 et −1",
      consigne: <>Règle n = 0, puis n = 1 et n = −1 : lis le message.</>,
      essayer: () => charger(0, "auto", { id: "d0" }),
      question: <>Le nombre 0 possède-t-il une décomposition en facteurs premiers ? (oui ou non)</>,
      reponse: <>Non. 0, 1 et −1 ne sont ni premiers ni composés et n&apos;ont pas de décomposition en facteurs premiers.</>,
      verifier: (s) => {
        const t = s.trim().toLowerCase();
        if (t === "") return { ok: false, message: "Réponds par oui ou par non.", saisieInvalide: true };
        if (t.startsWith("non")) return { ok: true, message: "Exact : 0 n'a pas de décomposition en facteurs premiers." };
        if (t.startsWith("oui")) return { ok: false, message: "Non : aucun produit de nombres premiers ne vaut 0." };
        return { ok: false, message: "Réponds par oui ou par non.", saisieInvalide: true };
      },
    },
  ];

  const fait = mode === "manuel" ? manuel.pas.map((p) => p.p) : mode === "auto" ? seqA.slice(0, courante + 1).map((p) => p.p) : [];
  const fini = mode === "manuel" ? termine(manuel) : mode === "auto" ? courante >= seqA.length - 1 : false;
  const groupes = regrouper(fait);
  const pasCourant = mode === "auto" ? seqA[courante] : null;
  const estCourantPremier = mode === "manuel" && manuel.courant > 1 && estPremier(manuel.courant);

  return (
    <PanneauExperience
      titre="Divisions successives"
      observe={`Tu décomposes un entier (|n| ≤ ${fr(BORNE_DIVS)}) en divisant par des nombres premiers choisis jusqu'au quotient 1. Un diviseur qui ne convient pas laisse un reste non nul, et deux ordres différents donnent la même décomposition.`}
      exemples={<ExemplesPredefinis exemples={EXEMPLES_DIVS} actif={exempleActif} onChoisir={(id) => charger(presetDivs(id).n, mode, { id })} />}
      outils={
        <BarreOutils
          onReinitialiser={reinitialiser}
          pas={cas.type === "ok" && mode !== "manuel" ? { etape: courante, nbEtapes: nbEt, onPrecedent: () => aller(courante - 1), onSuivant: () => aller(courante + 1) } : undefined}
          lecture={cas.type === "ok" && mode !== "manuel" ? lecture : undefined}
          vitesse={vitesse}
          onVitesse={setVitesse}
        >
          {mode === "manuel" && <Bouton onClick={annulerManuel} disabled={manuel.pas.length === 0}>Annuler la dernière division</Bouton>}
        </BarreOutils>
      }
      resultats={
        cas.type === "ok" ? (
          <Resultats>
            {signe < 0 && (
              <p className="m-0 leading-relaxed">
                n = {n} est négatif : on écrit <strong>{n} = −1 × {fr(abs)}</strong> et on décompose |n| = {fr(abs)}.
              </p>
            )}
            <p className="m-0 leading-relaxed">
              Facteurs déjà obtenus : {fait.length ? fait.join(" × ") : "aucun"}
              {mode !== "comparer" && fait.length > 0 && !fini ? ` ; il reste à décomposer ${fr(mode === "manuel" ? manuel.courant : seqA[courante].quotient)}.` : "."}
            </p>
            {fini && mode !== "comparer" && (
              <div className="flex min-w-0 flex-col gap-1">
                <span className="font-bold" style={{ color: Palette.vert }}>Décomposition finale :</span>
                <Tex expr={texEgalite(n, mode === "manuel" ? groupes : facteursPremiers(abs))} bloc />
              </div>
            )}
            {mode === "comparer" && cmp && (
              <>
                <p className="m-0 leading-relaxed">
                  Quotients successifs (plus petit d&apos;abord) : {cmp.quotientsA.map(fr).join(" → ")}. Quotients successifs (plus grand d&apos;abord) : {cmp.quotientsB.map(fr).join(" → ")}.
                </p>
                <p className="m-0 leading-relaxed" role="status">
                  <strong style={{ color: cmp.memeFacteurs ? Palette.vert : Palette.rose }}>{cmp.memeFacteurs ? "✓ Même décomposition dans les deux ordres : " : "✗ Décompositions différentes : "}</strong>
                  <Tex expr={texEgalite(n, facteursPremiers(abs))} />
                </p>
              </>
            )}
            <p className="m-0 text-xs leading-relaxed text-fh-ardoise/80">
              Ces exemples illustrent la décomposition en facteurs premiers et son indépendance de l&apos;ordre choisi ; ils ne remplacent pas la démonstration (existence et unicité).
            </p>
          </Resultats>
        ) : undefined
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiDivs} />}
    >
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-[9rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.bleu }}>
          <ChampEntier etiquette={`Entier n (|n| ≤ ${fr(BORNE_DIVS)}, négatif permis)`} valeur={tN} onChange={saisirN} lecture={versLectureEntier(lecN)} />
        </div>
        <div role="group" aria-label="Mode" className="flex flex-wrap gap-2 pt-5">
          {([["auto", "Automatique"], ["manuel", "Manuel"], ["comparer", "Comparer"]] as const).map(([m, lib]) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              onClick={() => changerMode(m)}
              className={`min-h-11 rounded-xl border px-3 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${mode === m ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-sky-200 bg-sky-50 text-fh-bleu-vif hover:bg-sky-100"}`}
            >
              {lib}
            </button>
          ))}
        </div>
      </div>
      {!lecN.ok && <Message type="erreur">{lecN.erreur} L&apos;affichage garde la dernière valeur valide : {n}.</Message>}

      {cas.type === "special" ? (
        <Message type="info">{cas.message}</Message>
      ) : (
        <>
          {signe < 0 && (
            <p className="m-0 rounded-lg bg-violet-50 px-3 py-2 text-sm font-semibold" style={{ color: Palette.violet }}>
              Signe séparé : {n} = −1 × {fr(abs)}. On décompose {fr(abs)}.
            </p>
          )}
          {abs !== 1 && estPremier(abs) && mode !== "manuel" && (
            <p className="m-0 rounded-lg bg-sky-50 px-3 py-2 text-sm">{fr(abs)} est premier : sa décomposition se réduit à lui-même (une seule division, par {fr(abs)}).</p>
          )}

          {mode === "auto" && (
            <>
              <div role="group" aria-label="Ordre des diviseurs" className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wide text-fh-ardoise/60">Ordre</span>
                {([["croissant", "Du plus petit premier"], ["decroissant", "Du plus grand premier"]] as const).map(([o, lib]) => (
                  <button
                    key={o}
                    type="button"
                    aria-pressed={ordre === o}
                    onClick={() => {
                      lecture.arreter();
                      setOrdre(o);
                      setEtape(null);
                    }}
                    className={`min-h-11 rounded-xl border px-3 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${ordre === o ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-sky-200 bg-sky-50 text-fh-bleu-vif hover:bg-sky-100"}`}
                  >
                    {lib}
                  </button>
                ))}
              </div>
              <TableDivisions titre={ordre === "croissant" ? "Plus petit premier d'abord" : "Plus grand premier d'abord"} pas={seqA} jusqua={courante} depart={abs} couleur={Palette.bleu} forme="rond" />
              {pasCourant && <Fiche dividende={pasCourant.dividende} diviseur={pasCourant.p} quotient={pasCourant.quotient} reste={0} etiquette={`Étape ${courante + 1} sur ${nbEt}`} />}
              {pasCourant && (
                <p className="m-0 text-sm leading-relaxed" role="status">
                  {fr(pasCourant.dividende)} = {pasCourant.p} × {fr(pasCourant.quotient)} + 0 : {pasCourant.p} divise {fr(pasCourant.dividende)}, il reste {fr(pasCourant.quotient)} à décomposer.
                </p>
              )}
            </>
          )}

          {mode === "comparer" && cmp && (
            <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
              <TableDivisions titre="A : plus petit premier d'abord" pas={cmp.croissant} jusqua={Math.min(courante, cmp.croissant.length - 1)} depart={abs} couleur={Palette.bleu} forme="rond" />
              <TableDivisions titre="B : plus grand premier d'abord" pas={cmp.decroissant} jusqua={Math.min(courante, cmp.decroissant.length - 1)} depart={abs} couleur={Palette.violet} forme="carre" />
            </div>
          )}

          {mode === "manuel" && (
            <>
              <TableDivisions titre="Tes divisions" pas={manuel.pas} jusqua={manuel.pas.length - 1} depart={abs} couleur={Palette.bleu} forme="rond" />
              {termine(manuel) ? (
                <Message type="ok">Quotient 1 : la décomposition est terminée. Tu peux changer d&apos;ordre en réinitialisant.</Message>
              ) : (
                <Zone titre={`Par quel nombre premier divises-tu ${fr(manuel.courant)} ?`} ton="neutre">
                  <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Nombres premiers proposés">
                    {[2, 3, 5, 7, 11, 13].map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => diviserPar(p)}
                        aria-label={`Diviser ${manuel.courant} par ${p}`}
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border-2 px-3 text-base font-extrabold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif"
                        style={{ borderColor: Palette.bleu, color: Palette.bleu, background: "#eef2ff" }}
                      >
                        {p}
                      </button>
                    ))}
                    {estCourantPremier && manuel.courant > 13 && (
                      <button
                        type="button"
                        onClick={() => diviserPar(manuel.courant)}
                        className="inline-flex min-h-11 items-center justify-center rounded-full border-2 px-3 text-base font-extrabold"
                        style={{ borderColor: Palette.vert, color: Palette.vert, background: "#ecfdf5" }}
                      >
                        {fr(manuel.courant)} (lui-même)
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap items-end gap-2">
                    <ChampEntier etiquette="Autre diviseur" valeur={tDiv} onChange={setTDiv} lecture={{ ok: true, valeur: BigInt(0) }} />
                    <Bouton onClick={diviserSaisie} disabled={tDiv.trim() === ""}>Diviser</Bouton>
                  </div>
                  {estCourantPremier && <p className="m-0 text-sm">{fr(manuel.courant)} est premier : divise-le par lui-même pour obtenir le quotient 1.</p>}
                </Zone>
              )}
              {essai && (
                <>
                  {(essai.genre === "ok" || essai.genre === "reste") && <Fiche dividende={essai.dividende} diviseur={essai.diviseur} quotient={essai.quotient} reste={essai.reste} etiquette="Dernier essai" />}
                  <Message type={essai.genre === "ok" ? "ok" : "erreur"}>{essai.message}</Message>
                </>
              )}
            </>
          )}

          <LegendePalette
            items={[
              { couleur: Palette.bleu, libelle: "● diviseurs premiers (ordre croissant)", forme: "rond" },
              { couleur: Palette.violet, libelle: "■ diviseurs (ordre décroissant)", forme: "carre" },
              { couleur: Palette.vert, libelle: "✓ reste 0 : la division convient", forme: "rond" },
              { couleur: Palette.rose, libelle: "✗ reste non nul : le diviseur ne convient pas", forme: "losange" },
            ]}
          />
        </>
      )}
    </PanneauExperience>
  );
}
