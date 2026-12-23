"use client";

import { useState } from "react";

import { estPremier } from "@/lib/laboArith/entiersC";
import {
  EXEMPLES_SYS,
  P_GRILLE,
  analyser,
  construireEtapes,
  enumerer,
  genererDefiSys,
  indiceSolution,
  lireCoef,
  lireP,
  presetSys,
  reduire,
  texSysteme,
  verifierDefiSys,
  type MethodeSys,
  type Systeme,
} from "@/lib/laboArith/systemesmod";
import {
  BarreOutils,
  Bouton,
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
  ZoneEtapes,
  useLecture,
  type DefiGenere,
  type GuideDef,
  type Vitesse,
} from "./commun";
import { ChampNombre } from "./briquesEquationsC";

const NOMS = ["a", "b", "c", "d", "e", "f"] as const;

function defiSys(graine: number): DefiGenere {
  const d = genererDefiSys(graine);
  return { enonce: d.enonce, type: d.type, indice: d.indice, verifier: (rep) => verifierDefiSys(d, rep) };
}

function Grille({ s, solutions, montrerSolutions }: { s: Systeme; solutions: ReadonlyArray<readonly [number, number]>; montrerSolutions: boolean }) {
  const { p } = s;
  const T = 360;
  const M = 34;
  const u = (T - 2 * M) / p;
  const X = (x: number) => M + (x + 0.5) * u;
  const Y = (y: number) => T - M - (y + 0.5) * u;
  const en = enumerer(s);
  const sol = new Set(solutions.map(([x, y]) => `${x},${y}`));
  const r = Math.min(7, u * 0.2);
  return (
    <svg viewBox={`0 0 ${T} ${T}`} role="img" aria-label={`Grille ${p} par ${p} de ℤ/${p}ℤ : ${en.points1.length} points pour la première équation, ${en.points2.length} pour la seconde, ${solutions.length} solution${solutions.length > 1 ? "s" : ""}`} className="mx-auto block h-auto w-full max-w-[420px] rounded-xl border border-sky-100 bg-[#f8fbff]">
      <rect x={M} y={M} width={T - 2 * M} height={T - 2 * M} fill="#fff" stroke="#bfdbfe" />
      {Array.from({ length: p }, (_, i) => (
        <g key={i}>
          <line x1={M + i * u} y1={M} x2={M + i * u} y2={T - M} stroke="#e2e8f0" />
          <line x1={M} y1={M + i * u} x2={T - M} y2={M + i * u} stroke="#e2e8f0" />
          <text x={X(i)} y={T - M + 16} textAnchor="middle" fontSize={12} fill="#475569">
            {i}
          </text>
          <text x={M - 8} y={Y(i) + 4} textAnchor="end" fontSize={12} fill="#475569">
            {i}
          </text>
        </g>
      ))}
      <line x1={M + p * u} y1={M} x2={M + p * u} y2={T - M} stroke="#e2e8f0" />
      <line x1={M} y1={M + p * u} x2={T - M} y2={M + p * u} stroke="#e2e8f0" />
      <text x={T - M + 4} y={T - M + 16} fontSize={13} fontWeight={700} fill="#1e2b6a">
        x
      </text>
      <text x={M - 22} y={M - 8} fontSize={13} fontWeight={700} fill="#1e2b6a">
        y
      </text>
      {en.points1.map(([x, y]) => (
        <circle key={`a${x},${y}`} cx={X(x) - r * 0.7} cy={Y(y) - r * 0.7} r={r} fill={Palette.bleu} fillOpacity={0.85} />
      ))}
      {en.points2.map(([x, y]) => (
        <rect key={`b${x},${y}`} x={X(x) + r * 0.7 - r} y={Y(y) + r * 0.7 - r} width={2 * r} height={2 * r} fill={Palette.violet} fillOpacity={0.85} transform={`rotate(45 ${X(x) + r * 0.7} ${Y(y) + r * 0.7})`} />
      ))}
      {montrerSolutions &&
        [...sol].map((k) => {
          const [x, y] = k.split(",").map(Number);
          return <rect key={`s${k}`} x={X(x) - u * 0.42} y={Y(y) - u * 0.42} width={u * 0.84} height={u * 0.84} rx={4} fill={Palette.vert} fillOpacity={0.15} stroke={Palette.vert} strokeWidth={3} />;
        })}
    </svg>
  );
}

export default function ExpSystemesMod({ exemple }: { exemple?: string }) {
  const init = presetSys(exemple);
  const [pT, setPT] = useState(String(init.p));
  const [vT, setVT] = useState<string[]>(init.v.map(String));
  const [methode, setMethode] = useState<MethodeSys>("cramer");
  const [etape, setEtape] = useState<number | null>(null);
  const [enumeration, setEnumeration] = useState(false);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [exempleActif, setExempleActif] = useState<string | null>(EXEMPLES_SYS.some((e) => e.id === exemple) ? (exemple as string) : null);

  const lp = lireP(pT);
  const lv = vT.map((t, i) => lireCoef(t, NOMS[i]));
  const valide = lp.ok && lv.every((l) => l.ok);
  const s: Systeme | null = valide && lp.ok ? reduire(lp.valeur, lv.map((l) => (l.ok ? l.valeur : 0)) as [number, number, number, number, number, number]) : null;
  const A = s ? analyser(s) : null;
  const etapes = s ? construireEtapes(s, methode) : [];
  const nbEt = Math.max(1, etapes.length);
  const courante = Math.min(Math.max(etape ?? nbEt - 1, 0), nbEt - 1);
  const lecture = useLecture(nbEt, courante, (i) => setEtape(i), vitesse);
  const en = s ? enumerer(s) : null;
  const unique = !!(A && A.cramer);
  const montrer = s ? courante >= indiceSolution(etapes, unique) : false;

  const appliquer = (p: number, v: readonly number[], id: string | null) => {
    lecture.arreter();
    setPT(String(p));
    setVT(v.map(String));
    setEtape(null);
    setEnumeration(false);
    setExempleActif(id);
  };
  const modifier = (f: () => void) => {
    lecture.arreter();
    f();
    setEtape(null);
    setEnumeration(false);
    setExempleActif(null);
  };
  const reinitialiser = () => {
    const pr = presetSys(exempleActif ?? exemple);
    appliquer(pr.p, pr.v, exempleActif ?? pr.id);
    setMethode("cramer");
  };
  const aller = (i: number) => {
    lecture.arreter();
    setEtape(Math.max(0, Math.min(nbEt - 1, i)));
  };

  const guides: GuideDef[] = [
    {
      id: "cramer",
      titre: "Une solution unique (Δ inversible)",
      consigne: <>Règle le système 2x + y ≡ 3, x + 2y ≡ 1 (mod 5) puis avance jusqu&apos;à la dernière étape.</>,
      essayer: () => appliquer(5, [2, 1, 3, 1, 2, 1], "s1"),
      question: <>Quel est le déterminant Δ ? Où se trouve la solution dans la grille ?</>,
      reponse: <>Δ = 2×2 − 1×1 = 3, inversible modulo 5 (d&apos;inverse 2). La solution est (0 ; 3) : le seul point où le carré vert entoure à la fois un cercle bleu (1ʳᵉ équation) et un losange violet (2ᵉ équation).</>,
    },
    {
      id: "parallele",
      titre: "Δ ≡ 0 : aucune solution ou p solutions",
      consigne: <>Compare « sans solution (Δ ≡ 0) » et « p solutions (Δ ≡ 0) » : seul le second membre de la deuxième ligne change (2 ou 1).</>,
      essayer: () => appliquer(5, [2, 1, 3, 4, 2, 2], "s4"),
      question: <>Que deviennent les points bleus et violets dans chaque cas ?</>,
      reponse: <>Dans les deux cas Δ = 0 : les deux « droites » (5 points chacune) sont parallèles. Si les seconds membres sont compatibles (2 × 3 ≡ 1), elles sont confondues : 5 solutions. Sinon elles ne se coupent jamais : aucune solution.</>,
    },
    {
      id: "composite",
      titre: "Quand p n'est pas premier",
      consigne: <>Règle le système modulo 6 puis clique sur « Vérifier par énumération ».</>,
      essayer: () => appliquer(6, [3, 2, 1, 1, 4, 5], "s6"),
      question: <>Δ est-il inversible modulo 6 ? Combien de solutions trouve-t-on ?</>,
      reponse: <>Δ = 3×4 − 2×1 = 10 ≡ 4 et PGCD(4 ; 6) = 2 ≠ 1 : Δ n&apos;est pas inversible, on ne peut pas diviser par Δ. L&apos;énumération montre alors le nombre exact de solutions, qui n&apos;est plus forcément 0, 1 ou p.</>,
    },
    {
      id: "reel",
      titre: "Comparaison avec ℝ²",
      consigne: <>Règle le système modulo 7 et regarde la grille.</>,
      essayer: () => appliquer(7, [3, 2, 1, 1, 5, 4], "s2"),
      question: <>Chaque « droite » est-elle continue ? Combien de points a-t-elle ?</>,
      reponse: <>Non : chaque équation ax + by ≡ c ne donne que p = 7 points isolés, pas une droite continue. Mais le résultat ressemble à ℝ² : si Δ ≢ 0, les deux « droites » se coupent en exactement un point.</>,
    },
  ];

  const premier = s ? estPremier(s.p) : false;

  return (
    <PanneauExperience
      titre="Systèmes dans ℤ/pℤ"
      observe="Un système de deux congruences à deux inconnues se résout comme dans ℝ² : le déterminant Δ = ae − bd décide. S'il est inversible modulo p, il y a une seule solution ; sinon il peut y en avoir aucune ou plusieurs."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_SYS} actif={exempleActif} onChoisir={(id) => { const pr = presetSys(id); appliquer(pr.p, pr.v, id); }} />}
      outils={
        <BarreOutils
          onReinitialiser={reinitialiser}
          pas={s ? { etape: courante, nbEtapes: nbEt, onPrecedent: () => aller(courante - 1), onSuivant: () => aller(courante + 1) } : undefined}
          lecture={s ? lecture : undefined}
          vitesse={vitesse}
          onVitesse={setVitesse}
        />
      }
      resultats={
        s && A && en ? (
          <>
            <Resultats>
              <Tex bloc expr={texSysteme(s)} />
              <p className="m-0 leading-relaxed">
                <strong>Δ = ae − bd ≡ </strong>
                <span className="font-bold" style={{ color: Palette.orange }}>{A.delta}</span> (mod {s.p}) · <strong>p = {s.p} est </strong>
                <span className="font-bold" style={{ color: premier ? Palette.vert : Palette.ambre }}>{premier ? "premier" : "non premier"}</span> · <strong>Δ inversible ? </strong>
                <span className="font-bold" style={{ color: A.deltaInv !== null ? Palette.vert : Palette.rose }}>
                  {A.deltaInv !== null ? `✓ oui (inverse ${A.deltaInv})` : `✗ non (PGCD(${A.delta} ; ${s.p}) = ${A.pgcdDelta})`}
                </span>
              </p>
              {!premier && <Message>p = {s.p} n&apos;est pas premier : Δ est inversible exactement quand PGCD(Δ ; {s.p}) = 1, et les résultats « 0, 1 ou p solutions » ne sont plus garantis.</Message>}
              {A.cramer ? (
                <p className="m-0 leading-relaxed">
                  <strong>Solution unique : </strong>
                  <span className="font-bold" style={{ color: Palette.vert }}>(x ; y) = ({A.cramer.x} ; {A.cramer.y})</span>
                </p>
              ) : (
                <p className="m-0 leading-relaxed" style={{ color: en.solutions.length === 0 ? Palette.rose : Palette.ambre }}>
                  <strong>Δ non inversible : </strong>
                  {en.solutions.length === 0 ? "aucune solution." : `${en.solutions.length} solution${en.solutions.length > 1 ? "s" : ""} (${premier && en.solutions.length === s.p ? "les p points d'une droite de ℤ/pℤ" : "à lister par énumération"}).`}
                </p>
              )}
              <div>
                <Bouton onClick={() => setEnumeration((v) => !v)} variante={enumeration ? "plein" : "contour"}>
                  {enumeration ? "Masquer l'énumération" : "Vérifier par énumération"}
                </Bouton>
              </div>
              {enumeration && (
                <div className="flex min-w-0 flex-col gap-1 rounded-lg bg-white/70 p-2 leading-relaxed" role="status">
                  <p className="m-0">
                    <strong>{s.p * s.p} couples testés</strong> : {en.points1.length} vérifient la 1ʳᵉ équation, {en.points2.length} la 2ᵉ, <strong style={{ color: Palette.vert }}>{en.solutions.length} les deux</strong>.
                  </p>
                  <p className="m-0">
                    {en.solutions.length === 0 ? "Aucune solution." : `Solutions : ${en.solutions.slice(0, 30).map(([x, y]) => `(${x} ; ${y})`).join(", ")}${en.solutions.length > 30 ? " …" : ""}`}
                  </p>
                  <p className="m-0 text-sm">
                    {A.cramer ? (en.solutions.length === 1 && en.solutions[0][0] === A.cramer.x && en.solutions[0][1] === A.cramer.y ? "✓ L'énumération confirme la solution unique trouvée par le calcul." : "Désaccord avec le calcul (ne devrait pas arriver).") : "L'énumération donne la réponse complète quand Δ n'est pas inversible."}
                  </p>
                </div>
              )}
            </Resultats>
            <ZoneEtapes etapes={etapes.map((x) => ({ tex: x.tex, texte: x.explication }))} courante={courante} onChoisir={aller} titre={A.cramer ? (methode === "cramer" ? "Résolution par les formules avec Δ" : "Résolution par élimination") : "Étude du cas Δ non inversible"} />
            <Zone titre="Dans ℝ² et dans ℤ/pℤ" ton="explication">
              <p className="m-0 text-sm leading-relaxed text-fh-ardoise">
                Dans ℝ², deux droites sont sécantes (un point), parallèles (aucun point) ou confondues (une infinité de points). Ici, chaque équation ne dessine que {s.p} points isolés de la grille, et les trois cas deviennent :{" "}
                {A.cramer ? "Δ est inversible, comme pour des droites sécantes : exactement un point commun." : en.solutions.length === 0 ? "Δ n'est pas inversible et les seconds membres sont incompatibles, comme pour des droites parallèles : aucun point commun." : en.solutions.length === s.p * s.p ? "tous les coefficients sont nuls : toute la grille est solution." : "Δ n'est pas inversible et les équations sont compatibles : les points communs forment une « droite » entière, comme pour des droites confondues."}{" "}
                {!premier && "Comme p n'est pas premier, la situation peut être plus subtile que dans ℝ²."}
              </p>
            </Zone>
          </>
        ) : undefined
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiSys} />}
    >
      <div className="flex flex-wrap items-start gap-3">
        <ChampNombre etiquette="p (module, de 2 à 100)" valeur={pT} onChange={(t) => modifier(() => setPT(t))} lecture={lp} />
      </div>
      <div className="flex flex-wrap items-start gap-3">
        {NOMS.map((nom, i) => (
          <ChampNombre key={nom} etiquette={`${nom} (${i < 3 ? "1ʳᵉ" : "2ᵉ"} ligne)`} valeur={vT[i]} onChange={(t) => modifier(() => setVT((v) => v.map((x, j) => (j === i ? t : x))))} lecture={lv[i]} />
        ))}
      </div>
      <p className="m-0 text-xs text-fh-ardoise/70">Système : ax + by ≡ c et dx + ey ≡ f (mod p). Les coefficients relatifs sont ramenés dans [0 ; p − 1].</p>
      <div role="radiogroup" aria-label="Méthode de résolution" className="flex flex-wrap gap-2">
        {(["cramer", "elimination"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={methode === m}
            onClick={() => {
              lecture.arreter();
              setMethode(m);
              setEtape(null);
            }}
            className={`min-h-11 rounded-xl border px-3 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${methode === m ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-sky-200 bg-sky-50 text-fh-bleu-vif hover:bg-sky-100"}`}
          >
            {m === "cramer" ? "Formules avec Δ" : "Élimination"}
          </button>
        ))}
      </div>
      {s && s.p <= P_GRILLE ? (
        <>
          <Grille s={s} solutions={en?.solutions ?? []} montrerSolutions={montrer} />
          <LegendePalette
            items={[
              { couleur: Palette.bleu, libelle: "points de la 1ʳᵉ équation (cercles)", forme: "rond" },
              { couleur: Palette.violet, libelle: "points de la 2ᵉ équation (losanges)", forme: "losange" },
              { couleur: Palette.vert, libelle: "solution : intersection (carré vert)", forme: "carre" },
            ]}
          />
        </>
      ) : s ? (
        <Message>La grille {s.p} × {s.p} n&apos;est dessinée que pour p ≤ {P_GRILLE}. Le calcul et l&apos;énumération restent disponibles.</Message>
      ) : (
        <p className="m-0 text-sm text-fh-ardoise/80">Corrige les champs signalés pour lancer l&apos;expérience.</p>
      )}
    </PanneauExperience>
  );
}
