"use client";

import { useState, type ReactNode } from "react";

import { versLectureEntier } from "@/lib/laboArith/bezout";
import { mod } from "@/lib/laboArith/entiersC";
import {
  EXEMPLES_CONGR,
  N_MAX_CONGR,
  N_MAX_FIGURE,
  analyseCongr,
  bilanModule,
  etapesCongr,
  genererDefiCongr,
  lireCoefCongr,
  lireModuleCongr,
  lireNombreOuAucune,
  moduleDeComparaison,
  presetCongr,
  verifierDefiCongr,
  verifierSolutions,
} from "@/lib/laboArith/npcongr";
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

function defiCongr(graine: number): DefiGenere {
  const d = genererDefiCongr(graine);
  return { enonce: d.enonce, type: d.type, indice: d.indice, verifier: (rep) => verifierDefiCongr(d, rep) };
}

const par = (v: number) => (v < 0 ? `(${v})` : String(v));

/** Cercle des n classes (n ≤ 60) : solutions en carrés verts cochés, classe testée entourée en orange. */
function CercleSolutions({ n, solutions, teste, onTester }: { n: number; solutions: readonly number[]; teste: number | null; onTester: (x: number) => void }) {
  const cx = 160;
  const cy = 160;
  const R = 120;
  const dense = n > 30;
  const sol = new Set(solutions);
  return (
    <svg viewBox="0 0 320 320" role="group" aria-label={`Cercle des ${n} classes modulo ${n} ; ${solutions.length} solution${solutions.length > 1 ? "s" : ""} en vert`} className="mx-auto block h-auto w-full max-w-[340px]">
      <circle cx={cx} cy={cy} r={R} fill="#f8fbff" stroke="#bfdbfe" strokeWidth={2} />
      <text x={cx} y={cy - 2} textAnchor="middle" fontSize={15} fontWeight={700} fill="#1e2b6a">
        modulo {n}
      </text>
      <text x={cx} y={cy + 17} textAnchor="middle" fontSize={12} fill="#64748b">
        {solutions.length} solution{solutions.length > 1 ? "s" : ""}
      </text>
      {Array.from({ length: n }, (_, r) => {
        const ang = -Math.PI / 2 + (2 * Math.PI * r) / n;
        const x = cx + R * Math.cos(ang);
        const y = cy + R * Math.sin(ang);
        const xt = cx + (R + (dense ? 17 : 21)) * Math.cos(ang);
        const yt = cy + (R + (dense ? 17 : 21)) * Math.sin(ang);
        const s = sol.has(r);
        const demi = dense ? 6 : 9;
        return (
          <g
            key={r}
            role="button"
            tabIndex={0}
            aria-label={`Classe ${r}${s ? ", solution" : ""}`}
            style={{ cursor: "pointer" }}
            onClick={() => onTester(r)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onTester(r);
              }
            }}
          >
            <circle cx={x} cy={y} r={14} fill="transparent" />
            {s ? <rect x={x - demi} y={y - demi} width={2 * demi} height={2 * demi} rx={2} fill={Palette.vert} /> : <circle cx={x} cy={y} r={demi - 1} fill="#fff" stroke="#64748b" strokeWidth={2} />}
            {s && !dense && (
              <text x={x} y={y + 4} textAnchor="middle" fontSize={12} fontWeight={800} fill="#fff">
                ✓
              </text>
            )}
            {teste === r && <circle cx={x} cy={y} r={demi + 5} fill="none" stroke={Palette.orange} strokeWidth={3} strokeDasharray="4 3" />}
            {(!dense || r % 5 === 0 || s) && (
              <text x={xt} y={yt + 4} textAnchor="middle" fontSize={dense ? 10 : 13} fontWeight={s || teste === r ? 800 : 500} fill={s ? Palette.vert : "#334155"}>
                {r}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function Entete({ titre, children }: { titre: string; children: ReactNode }) {
  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-2.5">
      <p className="m-0 mb-1 text-xs font-bold uppercase tracking-wide text-fh-ardoise/60">{titre}</p>
      {children}
    </div>
  );
}

export default function ExpNpCongr({ exemple }: { exemple?: string }) {
  const initial = presetCongr(exemple);
  const [tA, setTA] = useState(String(initial.a));
  const [tB, setTB] = useState(String(initial.b));
  const [tN, setTN] = useState(String(initial.n));
  const [etape, setEtape] = useState<number | null>(null);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [teste, setTeste] = useState<number | null>(null);
  const [comparer, setComparer] = useState(false);
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_CONGR.some((e) => e.id === exemple) ? exemple : null);

  const la = lireCoefCongr(tA, "a");
  const lb = lireCoefCongr(tB, "b");
  const ln = lireModuleCongr(tN);
  const valide = la.ok && lb.ok && ln.ok;
  const A = valide ? (la.ok ? la.valeur : initial.a) : initial.a;
  const B = valide ? (lb.ok ? lb.valeur : initial.b) : initial.b;
  const N = valide ? (ln.ok ? ln.valeur : initial.n) : initial.n;

  const an = analyseCongr(A, B, N);
  const etapes = etapesCongr(A, B, N);
  const nbEt = etapes.length;
  const courante = Math.min(Math.max(etape ?? nbEt - 1, 0), nbEt - 1);
  const lecture = useLecture(nbEt, courante, (k) => setEtape(k), vitesse);
  const verifs = verifierSolutions(A, B, N, an.classes);
  const nbVerifAffiche = 200;

  const appliquer = (a: number, b: number, n: number, id: string | null) => {
    lecture.arreter();
    setTA(String(a));
    setTB(String(b));
    setTN(String(n));
    setEtape(null);
    setTeste(null);
    setComparer(false);
    setExempleActif(id);
  };
  const reinitialiser = () => {
    const p = exempleActif ? presetCongr(exempleActif) : initial;
    appliquer(p.a, p.b, p.n, exempleActif);
  };
  const aller = (k: number) => {
    lecture.arreter();
    setEtape(Math.max(0, Math.min(nbEt - 1, k)));
  };
  const saisir = (setter: (v: string) => void) => (v: string) => {
    lecture.arreter();
    setter(v);
    setEtape(null);
    setTeste(null);
    setExempleActif(null);
  };

  const nm = moduleDeComparaison(N);
  const bilanA = comparer ? bilanModule(B, N) : null;
  const bilanB = comparer ? bilanModule(B, nm) : null;

  const verifNombre = (attendu: number, ok: ReactNode, ko: ReactNode) => (saisie: string) => {
    const l = lireNombreOuAucune(saisie);
    if (!l.ok) return { ok: false, message: l.erreur, saisieInvalide: true };
    return l.valeur === attendu ? { ok: true, message: ok } : { ok: false, message: ko };
  };

  const r1 = analyseCongr(3, 4, 7);
  const r2 = analyseCongr(6, 9, 15);
  const r3 = analyseCongr(4, 3, 8);
  const r4 = analyseCongr(0, 0, 5);
  const guides: GuideDef[] = [
    {
      id: "inverse",
      titre: "Module premier : on multiplie par l'inverse",
      consigne: <>Règle 3x ≡ 4 (mod 7) et avance jusqu&apos;à la dernière étape.</>,
      essayer: () => appliquer(3, 4, 7, "c3-4-7"),
      question: <>PGCD(3 ; 7) vaut 1 : l&apos;inverse de 3 modulo 7 existe. Quelle est l&apos;unique solution x entre 0 et 6 ?</>,
      verifier: verifNombre(r1.classes[0], <>Oui : x ≡ {r1.classes[0]}.</>, <>Pas encore. Multiplie 4 par l&apos;inverse de 3 modulo 7 ({r1.inv}) et ramène le résultat entre 0 et 6.</>),
      reponse: <>L&apos;inverse de 3 modulo 7 est {r1.inv} (3×{r1.inv} = {3 * (r1.inv ?? 0)} ≡ 1). Donc x ≡ {r1.inv}×4 = {(r1.inv ?? 0) * 4} ≡ {r1.classes[0]}. Substitution : 3×{r1.classes[0]} = {3 * r1.classes[0]} ≡ 4 (mod 7).</>,
    },
    {
      id: "diviser",
      titre: "Module composé : PGCD > 1 et division par d",
      consigne: <>Règle 6x ≡ 9 (mod 15). Observe d = PGCD(6 ; 15) puis la division par d.</>,
      essayer: () => appliquer(6, 9, 15, "c6-9-15"),
      question: <>d divise 9 : combien de solutions distinctes modulo 15 ?</>,
      verifier: verifNombre(r2.nbSolutions, <>Oui : d = {r2.d} solutions, {r2.classes.join(", ")}.</>, <>Non. Quand d divise b, il y a exactement d solutions modulo n. Calcule d = PGCD(6 ; 15).</>),
      reponse: <>d = {r2.d} divise 9 : on obtient 2x ≡ 3 (mod 5), donc x ≡ {r2.x0} (mod 5), puis les {r2.d} classes modulo 15 : {r2.classes.join(", ")}.</>,
    },
    {
      id: "aucune",
      titre: "Quand il n'y a aucune solution",
      consigne: <>Règle 4x ≡ 3 (mod 8).</>,
      essayer: () => appliquer(4, 3, 8, "c4-3-8"),
      question: <>Combien de solutions ? (écris 0 s&apos;il n&apos;y en a aucune). Que vaut d ?</>,
      verifier: verifNombre(r3.nbSolutions, <>Oui : aucune solution.</>, <>Non. Regarde si d = PGCD(4 ; 8) divise 3.</>),
      reponse: <>d = {r3.d} ne divise pas 3. Or 4x − 8y est toujours un multiple de {r3.d} : jamais égal à 3. Aucune solution, même si on balaie tous les x de 0 à 7.</>,
    },
    {
      id: "nul",
      titre: "Le cas a ≡ 0 : 0·x ≡ b",
      consigne: <>Règle 0x ≡ 0 (mod 5), puis change b en 3 et compare.</>,
      essayer: () => appliquer(0, 0, 5, "c0-0-5"),
      question: <>Pour 0x ≡ 0 (mod 5), combien de solutions ? Et pour 0x ≡ 3 (mod 5) ?</>,
      verifier: verifNombre(r4.nbSolutions, <>Oui : les 5 classes sont solutions (et 0x ≡ 3 n&apos;en a aucune).</>, <>Non. Comme 0·x vaut 0 pour tout x, que se passe-t-il si b ≡ 0 ?</>),
      reponse: <>0·x vaut toujours 0 : si b ≡ 0, toutes les {r4.nbSolutions} classes conviennent ; si b ≢ 0, aucune. Ici d = PGCD(0 ; 5) = 5 divise 0 mais ne divise pas 3.</>,
    },
    {
      id: "inv26",
      titre: "Inverse de 7 modulo 26",
      consigne: <>Règle 7x ≡ 1 (mod 26) : la solution est l&apos;inverse de 7.</>,
      essayer: () => appliquer(7, 1, 26, "c7-1-26"),
      question: <>Par Bézout, quel est l&apos;inverse de 7 modulo 26 (entre 1 et 25) ?</>,
      verifier: verifNombre(15, <>Oui : 7×15 = 105 = 26×4 + 1.</>, <>Non. Vérifie en calculant 7×ton résultat modulo 26 : il doit valoir 1.</>),
      reponse: <>Bézout : 7×(−11) + 26×3 = 1, donc 7⁻¹ ≡ −11 ≡ 15 (mod 26). Vérification : 7×15 = 105 = 26×4 + 1.</>,
    },
  ];

  const solText = an.classes.slice(0, 40).join(" ; ") + (an.classes.length > 40 ? ` ; … (${an.classes.length} au total)` : "");

  return (
    <PanneauExperience
      titre="Inverses et équations ax ≡ b (mod n)"
      observe="Tu choisis a, b et n. Le laboratoire calcule d = PGCD(a ; n), l'inverse de a quand il existe (Bézout), transforme l'équation étape par étape, liste toutes les solutions modulo n et les vérifie par substitution."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_CONGR} actif={exempleActif} onChoisir={(id) => appliquer(presetCongr(id).a, presetCongr(id).b, presetCongr(id).n, id)} />}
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
                <Tex expr={`d=\\mathrm{PGCD}(${an.ar},${N})=${an.d}`} />{" "}
                {an.aNul ? "(a ≡ 0 : pas d'inverse)" : an.inversible ? `: a est inversible, son inverse modulo ${N} est ${an.inverseA}.` : `: a n'est pas inversible modulo ${N}.`}
              </p>
              <p className="m-0 leading-relaxed" role="status">
                {an.solvable ? (
                  <>
                    <strong style={{ color: Palette.vert }}>
                      {an.nbSolutions} solution{an.nbSolutions > 1 ? "s" : ""} distincte{an.nbSolutions > 1 ? "s" : ""} modulo {N} :
                    </strong>{" "}
                    {solText}
                  </>
                ) : (
                  <>
                    <strong style={{ color: Palette.rose }}>Aucune solution :</strong> {an.d} ne divise pas {an.br}.
                  </>
                )}
              </p>
              {an.solvable && (
                <div>
                  <p className="m-0 mb-1 text-xs font-bold uppercase tracking-wide text-fh-ardoise/60">Vérification de chaque solution (substitution)</p>
                  <ul className="m-0 flex max-h-44 list-none flex-col gap-0.5 overflow-y-auto p-0 text-sm" aria-label="Vérification des solutions">
                    {verifs.slice(0, nbVerifAffiche).map((v) => (
                      <li key={v.x} className="flex flex-wrap items-center gap-1">
                        <span aria-hidden="true" className="font-bold" style={{ color: v.ok ? Palette.vert : Palette.rose }}>
                          {v.ok ? "✓" : "✗"}
                        </span>
                        <Tex expr={`${par(A)}\\times ${v.x}=${v.produit}\\equiv ${v.reste}\\equiv ${v.cible}\\pmod{${N}}`} />
                      </li>
                    ))}
                    {verifs.length > nbVerifAffiche && <li className="text-xs text-fh-ardoise/70">… et {verifs.length - nbVerifAffiche} autres, toutes vérifiées par le même calcul.</li>}
                  </ul>
                </div>
              )}
              <p className="m-0 rounded-lg bg-sky-50 px-3 py-2 text-xs leading-relaxed text-fh-ardoise">
                Ces calculs illustrent la méthode ; ils ne remplacent pas la démonstration du cours (existence de l&apos;inverse par Bézout, nombre de solutions de ax ≡ b).
              </p>
            </Resultats>
            <ZoneEtapes etapes={etapes.map((x) => ({ tex: x.tex, texte: x.explication }))} courante={courante} onChoisir={aller} titre="Transformations successives" />
          </>
        ) : undefined
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiCongr} />}
    >
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-[7rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.bleu }}>
          <ChampEntier etiquette="Entier a (|a| ≤ 9999)" valeur={tA} onChange={saisir(setTA)} lecture={versLectureEntier(la)} />
        </div>
        <div className="min-w-[7rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.violet }}>
          <ChampEntier etiquette="Entier b (|b| ≤ 9999)" valeur={tB} onChange={saisir(setTB)} lecture={versLectureEntier(lb)} />
        </div>
        <div className="min-w-[7rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.orange }}>
          <ChampEntier etiquette={`Module n (2 à ${N_MAX_CONGR})`} valeur={tN} onChange={saisir(setTN)} lecture={versLectureEntier(ln)} />
        </div>
      </div>
      {valide && (
        <>
          <p className="m-0 text-center text-base font-semibold text-fh-bleu">
            <Tex expr={`${par(A)}x\\equiv ${par(B)}\\pmod{${N}}`} />
          </p>
          {N <= N_MAX_FIGURE ? (
            <CercleSolutions n={N} solutions={an.classes} teste={teste} onTester={(x) => setTeste(x)} />
          ) : (
            <p className="m-0 rounded-lg bg-slate-50 px-3 py-2 text-sm text-fh-ardoise">La figure est limitée à n ≤ {N_MAX_FIGURE} classes ; les solutions sont données en toutes lettres plus bas.</p>
          )}
          {N <= N_MAX_FIGURE && (
            <div role="status" className="min-h-6 rounded-lg bg-slate-50 px-3 py-1.5 text-sm text-fh-ardoise">
              {teste === null ? (
                "Clique sur une classe pour tester x : on compare le reste de ax avec celui de b."
              ) : (
                <>
                  <span className="font-bold" style={{ color: mod(A * teste, N) === mod(B, N) ? Palette.vert : Palette.rose }}>
                    {mod(A * teste, N) === mod(B, N) ? "✓ solution" : "✗ pas une solution"}
                  </span>{" "}
                  <Tex expr={`${par(A)}\\times ${teste}=${A * teste}\\equiv ${mod(A * teste, N)}\\ ${mod(A * teste, N) === mod(B, N) ? "=" : "\\neq"}\\ ${mod(B, N)}\\pmod{${N}}`} />
                </>
              )}
            </div>
          )}
          <LegendePalette
            items={[
              { couleur: Palette.vert, libelle: "✓ classe solution (carré vert)", forme: "carre" },
              { couleur: "#64748b", libelle: "classe qui n'est pas solution (rond)", forme: "rond" },
              { couleur: Palette.orange, libelle: "classe testée (cercle pointillé)", forme: "rond" },
            ]}
          />
          <Zone titre="Module premier ou composé ?" ton="neutre">
            <div className="flex min-w-0 flex-col gap-3">
              <div>
                <Bouton onClick={() => setComparer((c) => !c)} variante="plein">
                  {comparer ? "Masquer la comparaison" : bilanModule(B, N).premier ? "Comparer avec un module composé" : "Comparer avec un module premier"}
                </Bouton>
              </div>
              {bilanA && bilanB && (
                <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">
                  {[bilanA, bilanB].map((bm) => (
                    <Entete key={bm.n} titre={`Module ${bm.n} (${bm.premier ? "premier" : "composé"}), b = ${B}`}>
                      <ul className="m-0 list-none p-0 text-sm leading-relaxed text-fh-ardoise">
                        <li>
                          a de 1 à {bm.n - 1} avec <strong>1 solution</strong> : {bm.unique}
                        </li>
                        <li>
                          avec <strong>aucune</strong> : {bm.aucune}
                        </li>
                        <li>
                          avec <strong>plusieurs</strong> : {bm.plusieurs}
                        </li>
                        <li className="mt-1 text-xs">
                          {bm.premier ? "Tout a non nul est inversible : une seule solution, toujours." : `Premier a non inversible : ${bm.premierNonInversible} (PGCD > 1) : 0 ou plusieurs solutions.`}
                        </li>
                      </ul>
                    </Entete>
                  ))}
                </div>
              )}
              {comparer && (
                <p className="m-0 text-sm leading-relaxed text-fh-ardoise">
                  Modulo un nombre premier p, tout a non congru à 0 est inversible : ax ≡ b a exactement une solution. Modulo un nombre composé, les a non premiers avec n n&apos;ont pas d&apos;inverse : l&apos;équation peut avoir plusieurs solutions ou aucune.
                </p>
              )}
              {comparer && (
                <p className="m-0 text-xs text-fh-ardoise/70">
                  Comparaison avec n = {nm} (module voisin {bilanB?.premier ? "premier" : "composé"}), b = {B}.
                </p>
              )}
            </div>
          </Zone>
        </>
      )}
    </PanneauExperience>
  );
}
