"use client";

import { useState } from "react";

import {
  EXEMPLES_EQ,
  construireEtapesReduction,
  etapeBalayage,
  genererDefiEq,
  ligneProduits,
  lireCoefA,
  lireCoefB,
  lireModule,
  presetEq,
  resoudreCongruence,
  simplification,
  verifierDefiEq,
  type ResolutionMod,
} from "@/lib/laboArith/equationsmod";
import { texLineaire } from "@/lib/laboArith/entiersC";
import {
  BarreOutils,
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
  useMouvementReduit,
  type DefiGenere,
  type GuideDef,
  type Vitesse,
} from "./commun";
import { ChampNombre } from "./briquesEquationsC";

type Methode = "restes" | "bezout";

function defiEq(graine: number): DefiGenere {
  const d = genererDefiEq(graine);
  return { enonce: d.enonce, type: d.type, choix: d.choix, indice: d.indice, verifier: (rep) => verifierDefiEq(d, rep) };
}

/** Cercle de ℤ/nℤ : classes solutions en carrés verts pleins, x courant entouré en orange. */
function CercleSolutions({ n, solutions, courant, ligne }: { n: number; solutions: ReadonlySet<number>; courant: number | null; ligne: readonly number[] }) {
  const reduit = useMouvementReduit();
  const cx = 160;
  const cy = 160;
  const R = 120;
  const dense = n > 30;
  const rp = n > 80 ? 4 : n > 40 ? 6 : n > 24 ? 8 : 12;
  const pos = (r: number, rayon: number) => {
    const ang = -Math.PI / 2 + (2 * Math.PI * r) / n;
    return { x: cx + rayon * Math.cos(ang), y: cy + rayon * Math.sin(ang) };
  };
  return (
    <svg viewBox="0 0 320 320" role="img" aria-label={`Cercle de ℤ/${n}ℤ : les classes solutions sont ${[...solutions].sort((p, q) => p - q).join(", ") || "absentes"}`} className="mx-auto block h-auto w-full max-w-[320px]">
      <circle cx={cx} cy={cy} r={R} fill="#f8fbff" stroke="#bfdbfe" strokeWidth={2} />
      <text x={cx} y={cy - 2} textAnchor="middle" fontSize={14} fontWeight={700} fill="#1e2b6a">
        classes modulo {n}
      </text>
      <text x={cx} y={cy + 17} textAnchor="middle" fontSize={12} fill="#64748b">
        {solutions.size} solution{solutions.size > 1 ? "s" : ""}
      </text>
      {Array.from({ length: n }, (_, r) => {
        const p = pos(r, R);
        const t = pos(r, R + 21);
        const sol = solutions.has(r);
        const cur = courant === r;
        return (
          <g key={r}>
            {sol ? (
              <rect x={p.x - rp} y={p.y - rp} width={2 * rp} height={2 * rp} rx={2} fill={Palette.vert} stroke="#fff" strokeWidth={1.5} />
            ) : (
              <circle cx={p.x} cy={p.y} r={Math.max(3, rp - 2)} fill="#fff" stroke="#64748b" strokeWidth={1.5} />
            )}
            {cur && <circle cx={p.x} cy={p.y} r={rp + 5} fill="none" stroke={Palette.orange} strokeWidth={3} style={reduit ? undefined : { transition: "all .3s" }} />}
            {(!dense || r % 5 === 0 || sol) && (
              <text x={t.x} y={t.y + 4} textAnchor="middle" fontSize={dense ? 10 : 12} fontWeight={sol || cur ? 800 : 500} fill={sol ? Palette.vert : cur ? Palette.orange : "#475569"}>
                {r}
              </text>
            )}
          </g>
        );
      })}
      {courant !== null && (
        <text x={cx} y={cy + 40} textAnchor="middle" fontSize={13} fontWeight={800} fill={Palette.orange}>
          x = {courant} : ax mod {n} = {ligne[courant]}
        </text>
      )}
    </svg>
  );
}

function TableRestes({ res, ligne, courant }: { res: ResolutionMod; ligne: readonly number[]; courant: number }) {
  return (
    <div className="w-0 min-w-full overflow-x-auto rounded-xl border border-sky-100 bg-white" tabIndex={0} role="region" aria-label={`Table des restes de ${res.ar}x modulo ${res.n} pour x de 0 à ${res.n - 1}`}>
      <table className="border-collapse text-center text-sm">
        <thead>
          <tr>
            <th scope="row" className="sticky left-0 z-10 whitespace-nowrap bg-sky-50 px-2 py-1 text-left text-xs font-bold text-fh-bleu">
              x
            </th>
            {ligne.map((_, x) => (
              <th key={x} scope="col" className={`min-w-9 px-1 py-1 text-xs font-bold ${x === courant ? "text-fh-orange" : "text-fh-ardoise"}`}>
                {x}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row" className="sticky left-0 z-10 whitespace-nowrap bg-sky-50 px-2 py-1 text-left text-xs font-bold text-fh-bleu">
              {res.ar}x mod {res.n}
            </th>
            {ligne.map((v, x) => {
              const vu = x <= courant;
              const sol = v === res.br;
              return (
                <td
                  key={x}
                  className={`min-w-9 border border-slate-200 px-1 py-1.5 font-semibold ${vu ? "" : "opacity-30"} ${vu && sol ? "bg-emerald-100 text-emerald-800" : "text-fh-ardoise"} ${x === courant ? "outline-2 -outline-offset-2 outline-fh-orange" : ""}`}
                  aria-label={`x = ${x} : reste ${v}${sol ? ", solution" : ""}`}
                >
                  {v}
                  {vu && sol ? " ✓" : ""}
                </td>
              );
            })}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export default function ExpEquationsMod({ exemple }: { exemple?: string }) {
  const init = presetEq(exemple);
  const [aT, setAT] = useState(String(init.a));
  const [bT, setBT] = useState(String(init.b));
  const [nT, setNT] = useState(String(init.n));
  const [methode, setMethode] = useState<Methode>("restes");
  const [etapeR, setEtapeR] = useState<number | null>(null);
  const [etapeB, setEtapeB] = useState<number | null>(null);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [exempleActif, setExempleActif] = useState<string | null>(EXEMPLES_EQ.some((e) => e.id === exemple) ? (exemple as string) : null);

  const la = lireCoefA(aT);
  const lb = lireCoefB(bT);
  const ln = lireModule(nT);
  const res = la.ok && lb.ok && ln.ok ? resoudreCongruence(la.valeur, lb.valeur, ln.valeur) : null;

  const ligne = res ? ligneProduits(res.ar, res.n) : [];
  const nbR = res ? res.n : 1;
  const etapesRed = res ? construireEtapesReduction(res) : [];
  const nbB = Math.max(1, etapesRed.length);
  const cR = Math.min(Math.max(etapeR ?? nbR - 1, 0), nbR - 1);
  const cB = Math.min(Math.max(etapeB ?? nbB - 1, 0), nbB - 1);
  const lectureR = useLecture(nbR, cR, (i) => setEtapeR(i), vitesse);
  const lectureB = useLecture(nbB, cB, (i) => setEtapeB(i), vitesse);
  const lecture = methode === "restes" ? lectureR : lectureB;
  const courante = methode === "restes" ? cR : cB;
  const nbEt = methode === "restes" ? nbR : nbB;

  const solutionsVues = new Set<number>();
  if (res) {
    if (methode === "restes") ligne.forEach((v, x) => x <= cR && v === res.br && solutionsVues.add(x));
    else if (res.solvable && cB >= nbB - 2) res.classes.forEach((c) => solutionsVues.add(c));
  }
  const s = la.ok && lb.ok && ln.ok ? simplification(la.valeur, lb.valeur, ln.valeur) : null;

  const arreterTout = () => {
    lectureR.arreter();
    lectureB.arreter();
  };
  const appliquer = (p: { a: number; b: number; n: number }, id: string | null) => {
    arreterTout();
    setAT(String(p.a));
    setBT(String(p.b));
    setNT(String(p.n));
    setEtapeR(null);
    setEtapeB(null);
    setExempleActif(id);
  };
  const modifier = (f: () => void) => {
    arreterTout();
    f();
    setEtapeR(null);
    setEtapeB(null);
    setExempleActif(null);
  };
  const reinitialiser = () => {
    appliquer(presetEq(exempleActif ?? exemple), exempleActif);
    setMethode("restes");
  };
  const aller = (i: number) => {
    arreterTout();
    const k = Math.max(0, Math.min(nbEt - 1, i));
    if (methode === "restes") setEtapeR(k);
    else setEtapeB(k);
  };

  const guides: GuideDef[] = [
    {
      id: "nombre",
      titre: "Le nombre de solutions est d",
      consigne: <>Règle 6x ≡ 9 (mod 15) et regarde la table des restes.</>,
      essayer: () => appliquer({ a: 6, b: 9, n: 15 }, "p3"),
      question: <>Combien de colonnes vertes ? Que valent PGCD(6 ; 15) et l&apos;écart entre deux solutions ?</>,
      reponse: <>Il y a 3 colonnes vertes (x = 4, 9, 14) : d = PGCD(6 ; 15) = 3 solutions modulo 15, séparées de n/d = 5.</>,
    },
    {
      id: "module",
      titre: "Le passage au module n/d",
      consigne: <>Règle 6x ≡ 12 (mod 9), passe à la méthode « Bézout et réduction » et lis l&apos;étape de division par d.</>,
      essayer: () => {
        appliquer({ a: 6, b: 12, n: 9 }, "p4");
        setMethode("bezout");
      },
      question: <>Par quoi divise-t-on 6, 12 et 9 ? Quelle congruence obtient-on, et à quelle condition est-elle équivalente ?</>,
      reponse: <>On divise tout par d = 3 : 2x ≡ 1 (mod 3) (en restes : 6 ≡ 6, 12 ≡ 3 modulo 9). Le module change aussi : de 9 à 3. On résout modulo 3 (x ≡ 2) puis on remonte modulo 9 : x ≡ 2, 5, 8.</>,
    },
    {
      id: "aucune",
      titre: "Quand il n'y a aucune solution",
      consigne: <>Règle 4x ≡ 3 (mod 10) et observe la ligne des restes.</>,
      essayer: () => appliquer({ a: 4, b: 3, n: 10 }, "p2"),
      question: <>Le reste 3 apparaît-il dans la ligne de 4x mod 10 ? Que valent les restes possibles ?</>,
      reponse: <>Jamais : 4x mod 10 ne prend que des valeurs paires (0, 2, 4, 6, 8), les multiples de d = PGCD(4 ; 10) = 2. Comme 2 ne divise pas 3, il n&apos;y a pas de solution.</>,
    },
    {
      id: "unique",
      titre: "Solution unique quand d = 1",
      consigne: <>Règle 5x ≡ 1 (mod 12) et compare avec 4x ≡ 1 (mod 12) en changeant a.</>,
      essayer: () => appliquer({ a: 5, b: 1, n: 12 }, "p5"),
      question: <>Combien de solutions pour a = 5 ? Que se passe-t-il pour a = 4 ?</>,
      reponse: <>Pour a = 5, PGCD(5 ; 12) = 1 : une seule solution, x ≡ 5 (car 5 × 5 = 25 ≡ 1). Pour a = 4, d = 4 ne divise pas 1 : aucune solution.</>,
    },
  ];

  return (
    <PanneauExperience
      titre="Congruence ax ≡ b (mod n)"
      observe="Résoudre ax ≡ b (mod n), c'est chercher les restes x pour lesquels ax tombe sur b. Le nombre de solutions vaut d = PGCD(a, n) quand d divise b, et il n'y en a aucune sinon."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_EQ} actif={exempleActif} onChoisir={(id) => appliquer(presetEq(id), id)} />}
      outils={
        <BarreOutils
          onReinitialiser={reinitialiser}
          pas={res ? { etape: courante, nbEtapes: nbEt, onPrecedent: () => aller(courante - 1), onSuivant: () => aller(courante + 1) } : undefined}
          lecture={res ? lecture : undefined}
          vitesse={vitesse}
          onVitesse={setVitesse}
        />
      }
      resultats={
        res && (
          <>
            <Resultats>
              <Tex bloc expr={`${res.a}x\\equiv ${res.b}\\pmod{${res.n}}`} />
              <p className="m-0 leading-relaxed">
                <strong>d = PGCD({res.ar} ; {res.n}) = </strong>
                <span className="font-bold" style={{ color: Palette.orange }}>{res.d}</span> · <strong>d divise b ? </strong>
                <span className="font-bold" style={{ color: res.solvable ? Palette.vert : Palette.rose }}>{res.solvable ? `✓ oui (${res.br} = ${res.d} × ${res.br / res.d})` : `✗ non (b ≡ ${res.br})`}</span>
              </p>
              {res.solvable ? (
                <>
                  <p className="m-0 leading-relaxed">
                    <strong>{res.d} solution{res.d > 1 ? "s" : ""} modulo {res.n}</strong>
                    {res.d === 1 ? " : solution unique." : ` : ${res.classes.length > 12 ? `${res.classes.slice(0, 12).join(", ")}, …` : res.classes.join(", ")}.`}
                  </p>
                  <Tex bloc expr={res.d === 1 ? `x\\equiv ${res.classes[0]}\\pmod{${res.n}}` : res.n1 === 1 ? "x\\in\\mathbb{Z}" : `x\\equiv ${res.x0}\\pmod{${res.n1}}\\iff x\\equiv ${res.x0}+${res.n1}k\\pmod{${res.n}},\\ k=0,\\ldots,${res.d - 1}`} />
                </>
              ) : (
                <p className="m-0 leading-relaxed" style={{ color: Palette.rose }}>
                  Aucune solution : ax mod {res.n} ne prend que des multiples de {res.d}, et {res.br} n&apos;en est pas un.
                </p>
              )}
            </Resultats>
            {methode === "bezout" ? (
              <ZoneEtapes etapes={etapesRed.map((x) => ({ tex: x.tex, texte: x.explication }))} courante={cB} onChoisir={(i) => aller(i)} titre="Méthode 2 : Bézout et réduction" />
            ) : (
              <ZoneEtapes etapes={[{ tex: etapeBalayage(res, cR).tex, texte: etapeBalayage(res, cR).explication }]} courante={0} titre={`Méthode 1 : essai de x = ${cR}`} />
            )}
            {s ? (
              <Zone titre="Simplification : attention au module" ton="explication">
                <div className="flex min-w-0 flex-col gap-2 text-sm leading-relaxed text-fh-ardoise">
                  <p className="m-0">
                    a = {res.a} et b = {res.b} ont le facteur commun g = {s.g}. En divisant par g, le module doit être divisé par h = PGCD(g ; n) = {s.h}.
                  </p>
                  <Tex bloc expr={`${texLineaire(res.a, 0, "x")}\\equiv ${res.b}\\pmod{${res.n}}\\iff ${texLineaire(s.aS, 0, "x")}\\equiv ${s.bS}\\pmod{${s.nS}}`} />
                  <p className="m-0">
                    Cette version a {s.simplifiees / s.h} solution{s.simplifiees / s.h > 1 ? "s" : ""} modulo {s.nS}, soit {s.simplifiees} modulo {res.n} : c&apos;est bien le nombre de solutions de l&apos;équation de départ ({s.vraies}).
                  </p>
                  {s.h > 1 ? (
                    <p className="m-0 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-rose-900">
                      <strong>Erreur à éviter : </strong>garder le module {res.n} donnerait {texLineaire(s.aS, 0, "x")} ≡ {s.bS} (mod {res.n}), qui n&apos;a que {s.fautives} solution{s.fautives > 1 ? "s" : ""} ({s.classesFautives.slice(0, 8).join(", ") || "aucune"}) au lieu de {s.vraies}. On perd des solutions.
                    </p>
                  ) : (
                    <p className="m-0 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-emerald-900">PGCD(g ; n) = 1 : ici le module ne change pas, la simplification directe est sans danger.</p>
                  )}
                </div>
              </Zone>
            ) : (
              <Zone titre="Simplification : attention au module" ton="explication">
                <p className="m-0 text-sm leading-relaxed text-fh-ardoise">
                  a et b n&apos;ont pas de facteur commun supérieur à 1 : rien à simplifier ici. Essaie 6x ≡ 12 (mod 9) : on peut diviser 6 et 12 par 6, mais seulement à condition de changer le module en 9 / PGCD(6 ; 9) = 3.
                </p>
              </Zone>
            )}
          </>
        )
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiEq} />}
    >
      <div className="flex flex-wrap items-start gap-3">
        <ChampNombre etiquette="a" valeur={aT} onChange={(t) => modifier(() => setAT(t))} lecture={la} />
        <ChampNombre etiquette="b" valeur={bT} onChange={(t) => modifier(() => setBT(t))} lecture={lb} />
        <ChampNombre etiquette="n (module, de 2 à 120)" valeur={nT} onChange={(t) => modifier(() => setNT(t))} lecture={ln} />
      </div>
      <div role="radiogroup" aria-label="Méthode de résolution" className="flex flex-wrap gap-2">
        {(["restes", "bezout"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={methode === m}
            onClick={() => {
              arreterTout();
              setMethode(m);
            }}
            className={`min-h-11 rounded-xl border px-3 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${methode === m ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-sky-200 bg-sky-50 text-fh-bleu-vif hover:bg-sky-100"}`}
          >
            {m === "restes" ? "Méthode 1 : étude des restes" : "Méthode 2 : Bézout et réduction"}
          </button>
        ))}
      </div>
      {res && (
        <>
          <p className="m-0 text-sm text-fh-ardoise">
            Forme utilisée : <Tex expr={`${res.ar}x\\equiv ${res.br}\\pmod{${res.n}}`} /> ({res.ar} = {res.a} mod {res.n}, {res.br} = {res.b} mod {res.n}).
          </p>
          <TableRestes res={res} ligne={ligne} courant={methode === "restes" ? cR : res.n - 1} />
          <CercleSolutions n={res.n} solutions={solutionsVues} courant={methode === "restes" ? cR : null} ligne={ligne} />
          <LegendePalette
            items={[
              { couleur: Palette.vert, libelle: "classe solution (carré plein)", forme: "carre" },
              { couleur: Palette.orange, libelle: "x essayé (anneau)", forme: "rond" },
              { couleur: Palette.gris, libelle: "classe non solution (cercle vide)", forme: "rond" },
            ]}
          />
        </>
      )}
      {!res && <p className="m-0 text-sm text-fh-ardoise/80">Corrige les champs signalés pour lancer l&apos;expérience.</p>}
    </PanneauExperience>
  );
}
