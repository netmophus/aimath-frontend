"use client";

import { useState, type ReactNode } from "react";

import {
  CONTRE_EXEMPLES_CLASSIQUES,
  EXEMPLES_GAUSS,
  analyseGauss,
  chasseContreExemples,
  etapesGauss,
  genererDefiGauss,
  lireGauss,
  partageFacteurs,
  presetGauss,
  verifierDefiGauss,
} from "@/lib/laboArith/gauss";
import { versLectureEntier } from "@/lib/laboArith/bezout";
import {
  BarreOutils,
  Bouton,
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
  ZoneEtapes,
  useLecture,
  type DefiGenere,
  type GuideDef,
  type Vitesse,
} from "./commun";

function defiGauss(graine: number): DefiGenere {
  const d = genererDefiGauss(graine);
  return { enonce: d.enonce, type: d.type, choix: d.choix, indice: d.indice, verifier: (rep) => verifierDefiGauss(d, rep) };
}

type Statut = "vrai" | "faux" | "neutre" | "attente";

const STYLES: Record<Statut, { bord: string; fond: string; couleur: string; symbole: string }> = {
  vrai: { bord: "border-emerald-400", fond: "bg-emerald-50", couleur: Palette.vert, symbole: "✓" },
  faux: { bord: "border-rose-300", fond: "bg-rose-50", couleur: Palette.rose, symbole: "✗" },
  neutre: { bord: "border-amber-300", fond: "bg-amber-50", couleur: Palette.ambre, symbole: "?" },
  attente: { bord: "border-slate-200", fond: "bg-slate-50", couleur: Palette.gris, symbole: "…" },
};

function CarteVerdict({ titre, question, statut, detail }: { titre: string; question: ReactNode; statut: Statut; detail: ReactNode }) {
  const st = STYLES[statut];
  return (
    <div role="group" aria-label={titre} className={`flex min-w-0 flex-col gap-1 rounded-xl border-2 px-3 py-2 ${st.bord} ${st.fond}`}>
      <p className="m-0 text-xs font-bold uppercase tracking-wide" style={{ color: st.couleur }}>
        {titre}
      </p>
      <p className="m-0 text-sm font-semibold text-fh-ardoise">{question}</p>
      <p className="m-0 flex items-start gap-2 text-sm leading-snug" style={{ color: st.couleur }}>
        <span aria-hidden="true" className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-white" style={{ background: st.couleur }}>
          {st.symbole}
        </span>
        <span className="font-semibold">{detail}</span>
      </p>
    </div>
  );
}

/** Pastilles d'un exposant : carré (a), rond (b), losange (c). */
function Pastilles({ n, couleur, forme }: { n: number | null; couleur: string; forme: "carre" | "rond" | "losange" }) {
  if (n === null) return <span style={{ color: couleur }} className="font-bold" aria-label="infini : 0 est divisible par toute puissance">∞</span>;
  if (n === 0) return <span className="text-slate-400" aria-label="exposant 0">0</span>;
  return (
    <span className="inline-flex flex-wrap items-center justify-center gap-0.5" aria-label={`exposant ${n}`}>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} aria-hidden="true" className={`inline-block h-3 w-3 ${forme === "rond" ? "rounded-full" : forme === "losange" ? "rotate-45 rounded-[2px] scale-90" : "rounded-[2px]"}`} style={{ background: couleur }} />
      ))}
      <span className="ml-1 text-xs font-bold" style={{ color: couleur }}>{n}</span>
    </span>
  );
}

export default function ExpGauss({ exemple }: { exemple?: string }) {
  const initial = presetGauss(exemple);
  const [tA, setTA] = useState(String(initial.a));
  const [tB, setTB] = useState(String(initial.b));
  const [tC, setTC] = useState(String(initial.c));
  const [etape, setEtape] = useState<number | null>(null);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [chasse, setChasse] = useState(false);
  const [borne, setBorne] = useState(30);
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_GAUSS.some((e) => e.id === exemple) ? exemple : null);

  const la = lireGauss(tA, "a");
  const lb = lireGauss(tB, "b");
  const lc = lireGauss(tC, "c");
  const valide = la.ok && lb.ok && lc.ok;
  const a = la.ok ? la.valeur : initial.a;
  const b = lb.ok ? lb.valeur : initial.b;
  const c = lc.ok ? lc.valeur : initial.c;
  const A = valide ? a : initial.a;
  const B = valide ? b : initial.b;
  const C = valide ? c : initial.c;

  const an = analyseGauss(A, B, C);
  const etapes = etapesGauss(A, B, C);
  const nbEt = etapes.length;
  const courante = Math.min(Math.max(etape ?? nbEt - 1, 0), nbEt - 1);
  const lecture = useLecture(nbEt, courante, (n) => setEtape(n), vitesse);
  const lignes = partageFacteurs(A, B, C);
  const contre = chasse ? chasseContreExemples(A, B, borne) : [];

  const appliquer = (x: number, y: number, z: number, id: string | null) => {
    lecture.arreter();
    setTA(String(x));
    setTB(String(y));
    setTC(String(z));
    setEtape(null);
    setChasse(false);
    setExempleActif(id);
  };
  const reinitialiser = () => {
    const p = exempleActif ? presetGauss(exempleActif) : initial;
    appliquer(p.a, p.b, p.c, exempleActif);
    setBorne(30);
  };
  const aller = (n: number) => {
    lecture.arreter();
    setEtape(Math.max(0, Math.min(nbEt - 1, n)));
  };
  const saisir = (setter: (v: string) => void) => (v: string) => {
    lecture.arreter();
    setter(v);
    setEtape(null);
    setChasse(false);
    setExempleActif(null);
  };

  const dn = Math.abs(A) / an.d;
  const statut1: Statut = courante >= 0 ? (an.h1 ? "vrai" : "faux") : "attente";
  const statut2: Statut = courante >= 1 ? (an.h2 ? "vrai" : "faux") : "attente";
  const statutC: Statut = courante < 2 ? "attente" : an.applicable ? "vrai" : an.conclusion ? "neutre" : an.h1 ? "faux" : "neutre";

  const guides: GuideDef[] = [
    {
      id: "action",
      titre: "Le théorème en action",
      consigne: <>Règle a = 7, b = 5, c = 21 et avance jusqu&apos;à la conclusion.</>,
      essayer: () => appliquer(7, 5, 21, "g7-5-21"),
      question: <>Que disent les deux premières cases ? Que peut-on en déduire pour la troisième ?</>,
      reponse: <>7 divise 5 × 21 = 105 (= 7 × 15) et PGCD(7 ; 5) = 1 : les deux hypothèses sont vraies, donc 7 divise 21, ce que l&apos;on vérifie (21 = 7 × 3).</>,
    },
    {
      id: "sans",
      titre: "Sans l'hypothèse PGCD = 1",
      consigne: <>Règle a = 6, b = 4, c = 3.</>,
      essayer: () => appliquer(6, 4, 3, "g6-4-3"),
      question: <>Quelles cases sont vraies, laquelle est fausse ? Que manque-t-il ?</>,
      reponse: <>6 divise 4 × 3 = 12, mais 6 ne divise pas 3 : le théorème tombe en panne car PGCD(6 ; 4) = 2 ≠ 1. Le facteur 3 de 6 est dans c, mais le facteur 2 peut venir de b : il n&apos;est pas obligé d&apos;être dans c.</>,
    },
    {
      id: "chasse",
      titre: "Chasse au contre-exemple",
      consigne: <>Règle a = 6 et b = 4, clique sur « Chercher un contre-exemple » avec N = 30.</>,
      essayer: () => {
        appliquer(6, 4, 3, null);
        setBorne(30);
        setChasse(true);
      },
      question: <>Quels c apparaissent ? Que remarques-tu sur leurs valeurs ?</>,
      reponse: <>On trouve {chasseContreExemples(6, 4, 30).join(", ")} : ce sont les multiples de 3 qui ne sont pas multiples de 6. Avec a = 7 et b = 5 (PGCD = 1), la liste est toujours vide.</>,
    },
    {
      id: "rien",
      titre: "Quand a ne divise pas bc",
      consigne: <>Règle a = 6, b = 5, c = 8.</>,
      essayer: () => appliquer(6, 5, 8, null),
      question: <>Que dit le théorème de Gauss dans ce cas ?</>,
      reponse: <>Rien : l&apos;hypothèse a | bc est fausse (6 ne divise pas 40). Le théorème est une implication : si la première hypothèse est fausse, on ne peut rien conclure sur a | c.</>,
    },
  ];

  return (
    <PanneauExperience
      titre="Théorème de Gauss : vérifier les hypothèses"
      observe="Gauss : si a divise bc et si a et b sont premiers entre eux, alors a divise c. Tu testes les deux hypothèses, tu vois la conclusion, puis tu cherches des contre-exemples quand PGCD(a ; b) ≠ 1."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_GAUSS} actif={exempleActif} onChoisir={(id) => appliquer(presetGauss(id).a, presetGauss(id).b, presetGauss(id).c, id)} />}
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
              <p className="m-0 leading-relaxed">
                {an.applicable ? (
                  <>
                    <strong style={{ color: Palette.vert }}>Le théorème s&apos;applique : </strong>
                    les deux hypothèses sont vraies, donc {a} divise {c}.
                  </>
                ) : !an.h1 ? (
                  <>
                    <strong style={{ color: Palette.ambre }}>Le théorème ne dit rien : </strong>
                    {a} ne divise pas {b}×{c < 0 ? `(${c})` : c} = {an.bc}.
                  </>
                ) : an.conclusion ? (
                  <>
                    <strong style={{ color: Palette.ambre }}>Le théorème ne s&apos;applique pas : </strong>
                    PGCD({a} ; {b}) = {an.d} ≠ 1. Ici {a} divise quand même {c}, mais par chance.
                  </>
                ) : (
                  <>
                    <strong style={{ color: Palette.rose }}>Contre-exemple : </strong>
                    {a} divise {b}×{c} = {an.bc} mais ne divise pas {c}, car PGCD({a} ; {b}) = {an.d} ≠ 1.
                  </>
                )}
              </p>
              {an.h1 && !an.h2 && an.d > 1 && (
                <p className="m-0 text-sm leading-relaxed">
                  Des contre-exemples existent : tout c multiple de {dn} qui n&apos;est pas multiple de {Math.abs(A)} convient (par exemple c = {dn} si {dn} &lt; {Math.abs(A)}).
                </p>
              )}
            </Resultats>
            <ZoneEtapes etapes={etapes.map((x) => ({ tex: x.tex, texte: x.explication }))} courante={courante} onChoisir={aller} titre="Étapes du raisonnement" />
          </>
        ) : undefined
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiGauss} />}
    >
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-[7rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.bleu }}>
          <ChampEntier etiquette="Entier a (non nul, |a| ≤ 999)" valeur={tA} onChange={saisir(setTA)} lecture={versLectureEntier(la)} />
        </div>
        <div className="min-w-[7rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.violet }}>
          <ChampEntier etiquette="Entier b (non nul, |b| ≤ 999)" valeur={tB} onChange={saisir(setTB)} lecture={versLectureEntier(lb)} />
        </div>
        <div className="min-w-[7rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.orange }}>
          <ChampEntier etiquette="Entier c (|c| ≤ 999)" valeur={tC} onChange={saisir(setTC)} lecture={versLectureEntier(lc)} />
        </div>
      </div>
      {valide && (
        <>
          <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-3" aria-label="Tableau de verdict">
            <CarteVerdict
              titre="Hypothèse 1"
              question={<>a divise-t-il bc ? {a} | {b} × {c < 0 ? `(${c})` : c}</>}
              statut={statut1}
              detail={courante >= 0 ? (an.h1 ? `Oui : bc = ${an.bc} = ${a} × ${an.bc / a}` : `Non : bc = ${an.bc}, reste non nul`) : ""}
            />
            <CarteVerdict
              titre="Hypothèse 2"
              question={<>a et b sont-ils premiers entre eux ?</>}
              statut={statut2}
              detail={courante >= 1 ? (an.h2 ? `Oui : PGCD(${a} ; ${b}) = 1` : `Non : PGCD(${a} ; ${b}) = ${an.d}`) : ""}
            />
            <CarteVerdict
              titre="Conclusion"
              question={<>a divise-t-il c ? {a} | {c}</>}
              statut={statutC}
              detail={courante >= 2 ? (an.applicable ? "Oui, et c'est garanti par le théorème" : an.conclusion ? "Oui, mais sans garantie du théorème" : an.h1 ? "Non : contre-exemple !" : "Non (le théorème ne dit rien)") : ""}
            />
          </div>
          <div className="w-0 min-w-full overflow-x-auto rounded-xl border border-sky-100 bg-[#f8fbff]">
            <table className="w-full min-w-[430px] border-collapse text-center text-sm" aria-label="Partage des facteurs premiers de a entre b et c">
              <caption className="px-2 py-1 text-left text-xs text-fh-ardoise/70">
                Pour chaque nombre premier p de a : exposants dans a (carrés), b (ronds), c (losanges) et bc. a | bc exige exposant dans a ≤ exposant dans bc.
              </caption>
              <thead>
                <tr className="[&>th]:!bg-sky-100 text-fh-bleu">
                  <th scope="col" className="!bg-sky-100 !text-fh-bleu px-2 py-1.5">p</th>
                  <th scope="col" className="!bg-sky-100 px-2 py-1.5" style={{ color: Palette.bleu }}>dans a</th>
                  <th scope="col" className="!bg-sky-100 px-2 py-1.5" style={{ color: Palette.violet }}>dans b</th>
                  <th scope="col" className="!bg-sky-100 px-2 py-1.5" style={{ color: Palette.orange }}>dans c</th>
                  <th scope="col" className="!bg-sky-100 !text-fh-bleu px-2 py-1.5">a | bc ?</th>
                  <th scope="col" className="!bg-sky-100 !text-fh-bleu px-2 py-1.5">a | c ?</th>
                </tr>
              </thead>
              <tbody>
                {lignes.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-2 py-2 text-fh-ardoise">|a| = 1 : aucun nombre premier, 1 divise tout.</td>
                  </tr>
                )}
                {lignes.map((l) => (
                  <tr key={l.p} className="border-t border-sky-100">
                    <th scope="row" className="!bg-transparent !text-fh-bleu px-2 py-1.5">{l.p}</th>
                    <td className="px-2 py-1.5"><Pastilles n={l.ea} couleur={Palette.bleu} forme="carre" /></td>
                    <td className="px-2 py-1.5"><Pastilles n={l.eb} couleur={Palette.violet} forme="rond" /></td>
                    <td className="px-2 py-1.5"><Pastilles n={l.ec} couleur={Palette.orange} forme="losange" /></td>
                    <td className="px-2 py-1.5 font-bold" style={{ color: l.couvert ? Palette.vert : Palette.rose }}>{l.couvert ? "✓" : "✗"} {l.ebc === null ? "∞" : l.ebc}</td>
                    <td className="px-2 py-1.5 font-bold" style={{ color: l.conclu ? Palette.vert : Palette.rose }}>{l.conclu ? "✓" : "✗"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="m-0 rounded-lg bg-sky-50 px-3 py-2 text-sm leading-relaxed text-fh-ardoise">
            {an.h2
              ? "a et b n'ont aucun nombre premier en commun : tous les facteurs premiers de a doivent donc venir de c (colonne « dans b » sans effet). C'est exactement le théorème de Gauss."
              : `a et b partagent le diviseur ${an.d} : un facteur premier de a peut être fourni par b au lieu de c. C'est pourquoi l'hypothèse PGCD(a ; b) = 1 est indispensable.`}
          </p>
          <Zone titre="Chasse au contre-exemple" ton="neutre">
            <div className="flex min-w-0 flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Bouton onClick={() => setChasse((x) => !x)} variante="plein">
                  {chasse ? "Masquer la chasse" : "Chercher un contre-exemple"}
                </Bouton>
                {CONTRE_EXEMPLES_CLASSIQUES.map((x) => (
                  <Bouton key={`${x.a}${x.b}${x.c}`} onClick={() => appliquer(x.a, x.b, x.c, null)}>
                    Contre-exemple {x.a}, {x.b}, {x.c}
                  </Bouton>
                ))}
              </div>
              {chasse && (
                <>
                  <Curseur etiquette="Chercher c de 1 jusqu'à N" valeur={borne} min={5} max={200} pas={1} decimales={0} onChange={(v) => setBorne(Math.round(v))} />
                  <p className="m-0 text-sm leading-relaxed" role="status">
                    c de 1 à {borne} tels que {A} | {B}c mais {A} ∤ c :{" "}
                    {contre.length === 0 ? (
                      <strong style={{ color: an.h2 ? Palette.vert : Palette.ambre }}>
                        aucun{an.h2 ? ` (PGCD(${A} ; ${B}) = 1 : le théorème de Gauss l'explique)` : ` pour l'instant : PGCD = ${an.d} ≠ 1, il en existe dès que N ≥ ${dn}`}
                      </strong>
                    ) : (
                      <strong style={{ color: Palette.rose }}>
                        {contre.length} trouvé{contre.length > 1 ? "s" : ""}
                      </strong>
                    )}
                  </p>
                  {contre.length > 0 && (
                    <ul className="m-0 flex max-h-40 list-none flex-wrap gap-1.5 overflow-y-auto p-0" aria-label="Liste des contre-exemples">
                      {contre.map((x) => (
                        <li key={x} className="rounded-lg border border-rose-300 bg-rose-50 px-2 py-0.5 text-sm font-bold" style={{ color: Palette.rose }}>
                          ✗ {x}
                        </li>
                      ))}
                    </ul>
                  )}
                  <Tex expr={an.h2 ? `\\mathrm{PGCD}(${A},${B})=1\\ \\Rightarrow\\ \\text{aucun contre-exemple}` : `\\mathrm{PGCD}(${A},${B})=${an.d}\\neq 1\\ \\Rightarrow\\ c=${dn}k\\ \\text{avec}\\ ${Math.abs(A)}\\nmid c`} />
                </>
              )}
            </div>
          </Zone>
          <LegendePalette
            items={[
              { couleur: Palette.bleu, libelle: "facteurs de a (carrés)", forme: "carre" },
              { couleur: Palette.violet, libelle: "facteurs de b (ronds)", forme: "rond" },
              { couleur: Palette.orange, libelle: "facteurs de c (losanges)", forme: "losange" },
              { couleur: Palette.vert, libelle: "✓ vrai", forme: "rond" },
              { couleur: Palette.rose, libelle: "✗ faux / contre-exemple", forme: "rond" },
            ]}
          />
        </>
      )}
    </PanneauExperience>
  );
}
