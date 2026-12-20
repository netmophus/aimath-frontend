"use client";

import { useMemo, useState, type KeyboardEvent, type MouseEvent } from "react";

import { pgcdNb, versLectureEntier } from "@/lib/laboArith/bezout";
import { lireReponseEntier } from "@/lib/laboArith/multiples";
import {
  CRITERES,
  EXEMPLES_OPTIM,
  POINTS_MAX,
  SANS_LIMITE,
  SCENARIOS,
  critereMaximise,
  evaluerPoint,
  familleSolutions,
  fenetre,
  genererDefiOptim,
  lireParamsOptim,
  presetOptim,
  resoudre,
  scenarioDe,
  textesDepuis,
  verifierDefiOptim,
  type ChampOptim,
  type Critere,
  type IdScenario,
  type ParamsOptim,
  type Pt,
  type TextesOptim,
  type TypeContrainte,
} from "@/lib/laboArith/optim";
import {
  ChampEntier,
  Curseur,
  Defis,
  ExemplesPredefinis,
  ExperiencesGuidees,
  LegendePalette,
  Message,
  PanneauExperience,
  Palette,
  Resultats,
  Zone,
  useMouvementReduit,
  type DefiGenere,
  type GuideDef,
} from "./commun";

function defiOptim(graine: number): DefiGenere {
  const d = genererDefiOptim(graine);
  return { enonce: d.enonce, type: "nombre", indice: d.indice, verifier: (rep) => verifierDefiOptim(d, rep) };
}

const W = 360;
const MG = { g: 36, d: 12, h: 14, b: 32 };

function etoile(cx: number, cy: number, R: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? R : R * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(" ");
}

const cle = (x: number, y: number) => `${x},${y}`;
const fmtCouple = (c: Pt) => `(${c.x} ; ${c.y})`;

/** Vérification numérique d'un guide : la bonne valeur est calculée par `attendu`. */
function verifierNombre(saisie: string, attendu: number, bon: string, mauvais: string) {
  const l = lireReponseEntier(saisie);
  if (!l.ok) return { ok: false, message: l.erreur, saisieInvalide: true };
  return l.valeur === attendu ? { ok: true, message: bon } : { ok: false, message: mauvais };
}

export default function ExpOptim({ exemple }: { exemple?: string }) {
  const initial = presetOptim(exemple);
  const reduit = useMouvementReduit();
  const [scenario, setScenario] = useState<IdScenario>(initial.scenario);
  const [textes, setTextes] = useState<TextesOptim>(textesDepuis(initial.params));
  const [type, setType] = useState<TypeContrainte>(initial.params.type);
  const [critere, setCritere] = useState<Critere>(initial.params.critere);
  const [actif, setActif] = useState<string | null>(exemple && EXEMPLES_OPTIM.some((e) => e.id === exemple) ? exemple : null);
  const [sel, setSel] = useState<Pt | null>(null);
  const [zx0, setZx0] = useState(0);
  const [zy0, setZy0] = useState(0);
  const [toutVoir, setToutVoir] = useState(false);

  const lecture = useMemo(() => lireParamsOptim(textes, type, critere), [textes, type, critere]);
  const P = lecture.params;
  const res = useMemo(() => resoudre(P), [P]);
  const fam = useMemo(() => (P.type === "egal" ? familleSolutions(P) : null), [P]);
  const sc = scenarioDe(scenario);
  const fen = fenetre(res.X, res.Y, zx0, zy0);
  const optSet = useMemo(() => new Set(res.optimaux.map((c) => cle(c.x, c.y))), [res]);

  const points = useMemo(() => {
    const liste: Array<{ x: number; y: number; adm: boolean; opt: boolean; titre: string }> = [];
    for (let x = fen.x0; x <= fen.x0 + fen.wx; x++)
      for (let y = fen.y0; y <= fen.y0 + fen.wy; y++) {
        const e = evaluerPoint(P, x, y);
        const opt = e.admissible && optSet.has(cle(x, y));
        liste.push({ x, y, adm: e.admissible, opt, titre: `(${x} ; ${y}) : ${e.admissible ? (opt ? "optimal" : "admissible") : `exclu, ${e.violations[0]}`}` });
      }
    return liste;
  }, [P, fen.x0, fen.y0, fen.wx, fen.wy, optSet]);

  const appliquer = (id: string) => {
    const pr = presetOptim(id);
    setScenario(pr.scenario);
    setTextes(textesDepuis(pr.params));
    setType(pr.params.type);
    setCritere(pr.params.critere);
    setActif(id);
    setSel(null);
    setZx0(0);
    setZy0(0);
  };
  const saisir = (c: ChampOptim) => (v: string) => {
    setTextes((t) => ({ ...t, [c]: v }));
    setActif(null);
    setSel(null);
  };
  const champ = (c: ChampOptim, etiquette: string) => (
    <ChampEntier key={c} etiquette={etiquette} valeur={textes[c]} onChange={saisir(c)} lecture={versLectureEntier(lecture.lectures[c])} />
  );

  // --- Géométrie du repère
  const innerW = W - MG.g - MG.d;
  const innerH = Math.min(300, Math.max(160, (innerW * (fen.wy + 1)) / (fen.wx + 1)));
  const H = MG.h + innerH + MG.b;
  const sx = innerW / (fen.wx + 1);
  const sy = innerH / (fen.wy + 1);
  const px = (x: number) => MG.g + (x - fen.x0 + 0.5) * sx;
  const py = (y: number) => MG.h + innerH - (y - fen.y0 + 0.5) * sy;
  const r = Math.max(1.6, Math.min(6, Math.min(sx, sy) * 0.36));
  const pasX = Math.max(1, Math.ceil((fen.wx + 1) / 8));
  const pasY = Math.max(1, Math.ceil((fen.wy + 1) / 7));

  const choisir = (x: number, y: number) => setSel({ x: Math.max(fen.x0, Math.min(fen.x0 + fen.wx, x)), y: Math.max(fen.y0, Math.min(fen.y0 + fen.wy, y)) });
  const surClic = (e: MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width === 0) return;
    const vx = ((e.clientX - rect.left) * W) / rect.width;
    const vy = ((e.clientY - rect.top) * H) / rect.height;
    choisir(Math.round((vx - MG.g) / sx - 0.5) + fen.x0, fen.y0 + Math.round((MG.h + innerH - vy) / sy - 0.5));
  };
  const surTouche = (e: KeyboardEvent<HTMLDivElement>) => {
    const d: Record<string, [number, number]> = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
    const m = d[e.key];
    if (!m) return;
    e.preventDefault();
    const c = sel ?? { x: fen.x0, y: fen.y0 };
    choisir(sel ? c.x + m[0] : c.x, sel ? c.y + m[1] : c.y);
  };

  const evSel = sel ? evaluerPoint(P, sel.x, sel.y) : null;
  const gMax = critereMaximise(P.critere);
  const critLib = CRITERES.find((c) => c.id === P.critere)?.libelle ?? "";
  const nomValeur = P.critere === "minReste" ? "Reste" : P.critere === "maxGain" ? "Gain" : "x + y";
  const lignes = toutVoir ? res.liste.slice(0, 60) : res.liste.slice(0, 8);

  // Segment de la droite px + qy = B, coupé par le cadre (en coordonnées de données, tracé sous clipPath).
  const droite = { x1: px(0), y1: py(P.B / P.q), x2: px(P.B / P.p), y2: py(0) };
  const surface = `${px(0)},${py(0)} ${droite.x1},${droite.y1} ${droite.x2},${droite.y2} ${px(P.B / P.p)},${py(0)}`;

  const presetsGuide = (id: string) => presetOptim(id).params;
  const nbDe = (id: string) => resoudre(presetsGuide(id));
  const guides: GuideDef[] = [
    {
      id: "egalite",
      titre: "Égalité : peu de solutions",
      consigne: <>Choisis l&apos;exemple 6x + 4y = 26 et compte les croix et les cercles verts sur la droite.</>,
      essayer: () => appliquer("egal-26"),
      question: <>Combien de couples (x ; y) vérifient exactement 6x + 4y = 26 ?</>,
      reponse: <>{nbDe("egal-26").nbAdmissibles} couples : {nbDe("egal-26").liste.map(fmtCouple).join(" et ")}. Seuls les points entiers situés exactement sur la droite conviennent.</>,
      verifier: (s) => verifierNombre(s, nbDe("egal-26").nbAdmissibles, "Oui : seuls les points entiers posés exactement sur la droite sont admissibles.", "Compte les cercles verts : ils sont sur la droite. Essaie x = 0, 1, 2… et vérifie que 26 − 6x est un multiple de 4."),
    },
    {
      id: "inegalite",
      titre: "Inégalité : une région",
      consigne: <>Passe à l&apos;exemple 6x + 4y ⩽ 26 : la contrainte devient une région sous la droite.</>,
      essayer: () => appliquer("inf-26"),
      question: <>Combien de couples admissibles y a-t-il maintenant ?</>,
      reponse: <>{nbDe("inf-26").nbAdmissibles} couples : pour x = 0, 1, 2, 3, 4 on peut prendre y de 0 jusqu&apos;à {Math.floor(26 / 4)}, 5, 3, 2 et 0, avec un reste de budget possible.</>,
      verifier: (s) => verifierNombre(s, nbDe("inf-26").nbAdmissibles, "Exact : on additionne, pour chaque x, le nombre de valeurs de y possibles.", "Pour chaque x de 0 à 4, compte les y de 0 à ⌊(26 − 6x)/4⌋ et additionne."),
    },
    {
      id: "impossible",
      titre: "Aucune solution",
      consigne: <>Charge l&apos;exemple 6x + 9y = 100 et lis le message.</>,
      essayer: () => appliquer("impossible"),
      question: <>Pourquoi n&apos;y a-t-il aucune solution ?</>,
      reponse: <>PGCD(6 ; 9) = 3 et 100 = 3×33 + 1 : 3 ne divise pas 100. Toute combinaison 6x + 9y est un multiple de 3, jamais 100.</>,
    },
    {
      id: "vehicules",
      titre: "Minimiser les véhicules",
      consigne: <>Charge 12x + 5y = 134 : minimise le nombre de véhicules x + y.</>,
      essayer: () => appliquer("veh-134"),
      question: <>Quel est le nombre minimal de véhicules ?</>,
      reponse: <>{nbDe("veh-134").optimum} véhicules, avec {nbDe("veh-134").optimaux.map(fmtCouple).join(", ")}. L&apos;autre solution, {nbDe("veh-134").liste.filter((c) => !nbDe("veh-134").optimaux.some((o) => o.x === c.x)).map(fmtCouple).join(", ")}, en demande plus.</>,
      verifier: (s) => verifierNombre(s, nbDe("veh-134").optimum ?? -1, "Oui : on compare x + y sur toutes les solutions exactes.", "Liste les solutions de 12x + 5y = 134 puis compare leurs valeurs de x + y."),
    },
    {
      id: "exaequo",
      titre: "Des ex æquo",
      consigne: <>Charge 7x + 7y = 49 en maximisant x + y.</>,
      essayer: () => appliquer("ex-aequo"),
      question: <>Combien de solutions sont optimales ?</>,
      reponse: <>Les {nbDe("ex-aequo").nbAdmissibles} solutions donnent x + y = {nbDe("ex-aequo").optimum} : toutes sont optimales (étoiles).</>,
      verifier: (s) => verifierNombre(s, nbDe("ex-aequo").nbOptimaux, "Oui : x + y vaut 7 pour chacune, donc toutes sont optimales.", "Calcule x + y pour chaque couple : sont-elles différentes ?"),
    },
  ];

  const infoZone = (
    <Zone titre="Égalité ou inégalité ?" ton="explication">
      <p className="m-0 text-sm leading-relaxed">
        {type === "egal"
          ? `Égalité ${P.p}x + ${P.q}y = ${P.B} : équation diophantienne. Elle a des solutions entières si et seulement si PGCD(${P.p} ; ${P.q}) = ${gcdVal(P)} divise ${P.B}${P.B % gcdVal(P) === 0 ? " : c'est le cas ici." : " : ce n'est pas le cas ici."} Seuls les points exactement sur la droite sont admissibles.`
          : `Inégalité ${P.p}x + ${P.q}y ⩽ ${P.B} : tous les points entiers sous la droite conviennent, avec un « reste » de ${sc.unite} non utilisé B − px − qy ⩾ 0.`}
      </p>
    </Zone>
  );

  return (
    <PanneauExperience
      titre="Optimisation sous contraintes"
      observe="Chaque point entier du repère est un choix (x ; y). Les cercles verts respectent toutes les contraintes, les croix grises en violent au moins une, et l'étoile orange est le meilleur choix selon le critère."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_OPTIM} actif={actif} onChoisir={appliquer} />}
      resultats={
        <>
          <Resultats>
            {res.nbAdmissibles === 0 ? (
              <Message type="erreur">
                <strong>Aucune solution admissible.</strong> {res.raison}
              </Message>
            ) : (
              <>
                <p className="m-0 leading-relaxed">
                  <strong>{res.nbAdmissibles}</strong> solution{res.nbAdmissibles > 1 ? "s" : ""} admissible{res.nbAdmissibles > 1 ? "s" : ""}. Critère : {critLib}.
                </p>
                <p className="m-0 flex flex-wrap items-center gap-2 rounded-lg border-2 border-orange-300 bg-orange-50 px-3 py-2 font-semibold" style={{ color: Palette.orange }}>
                  <span aria-hidden="true">★</span> {gMax ? "Maximum" : "Minimum"} = {res.optimum} en{" "}
                  {res.optimaux.slice(0, 6).map(fmtCouple).join(", ")}
                  {res.nbOptimaux > 6 ? `… (${res.nbOptimaux} solutions ex æquo)` : res.nbOptimaux > 1 ? ` (${res.nbOptimaux} ex æquo)` : ""}
                </p>
                {fam && type === "egal" && (
                  <p className="m-0 text-sm leading-relaxed">
                    Les solutions entières ont la forme x = {fam.x0} + {fam.dx}k, y = {fam.y0} − {fam.dy}k (k entier) ; on garde celles qui respectent les contraintes.
                  </p>
                )}
              </>
            )}
          </Resultats>
          {res.nbAdmissibles > 0 && (
            <Zone titre="Solutions admissibles (triées par critère)" ton="neutre">
              <div className="w-0 min-w-full overflow-x-auto">
                <table className="w-full min-w-[20rem] border-collapse text-sm">
                  <caption className="sr-only">Solutions admissibles triées, les meilleures d&apos;abord</caption>
                  <thead>
                    <tr className="text-left text-xs">
                      <th className="p-1">Couple</th>
                      <th className="p-1">{P.p}x + {P.q}y</th>
                      <th className="p-1">Reste</th>
                      <th className="p-1">{nomValeur}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lignes.map((c) => {
                      const e = evaluerPoint(P, c.x, c.y);
                      const o = optSet.has(cle(c.x, c.y));
                      return (
                        <tr key={cle(c.x, c.y)} className={o ? "bg-orange-50 font-bold" : ""}>
                          <td className="p-0.5">
                            <button type="button" onClick={() => choisir(c.x, c.y)} className="min-h-11 rounded-lg border border-sky-200 px-2 text-left font-semibold" style={{ color: o ? Palette.orange : Palette.bleu }}>
                              {o ? "★ " : ""}
                              {fmtCouple(c)}
                            </button>
                          </td>
                          <td className="p-1">{e.total}</td>
                          <td className="p-1">{e.reste}</td>
                          <td className="p-1">{e.valeur}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {res.tronque && <p className="m-0 mt-1 text-xs">Plus de 3 000 solutions : seules les solutions optimales sont listées.</p>}
              {!res.tronque && res.liste.length > 8 && (
                <button type="button" onClick={() => setToutVoir((v) => !v)} className="mt-1 min-h-11 rounded-lg border border-sky-200 px-3 text-sm font-semibold" style={{ color: Palette.bleu }}>
                  {toutVoir ? "Réduire la liste" : `Voir plus (jusqu'à ${Math.min(60, res.liste.length)})`}
                </button>
              )}
            </Zone>
          )}
          {infoZone}
        </>
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiOptim} />}
    >
      <div className="flex flex-col gap-3">
        <div role="group" aria-label="Scénario" className="flex flex-wrap gap-2">
          {SCENARIOS.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={scenario === s.id}
              onClick={() => {
                setScenario(s.id);
                setActif(null);
              }}
              className={`min-h-11 rounded-xl border px-3 text-sm font-semibold ${scenario === s.id ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-sky-200 bg-sky-50 text-fh-bleu-vif"}`}
            >
              {s.titre}
            </button>
          ))}
        </div>
        <p className="m-0 text-sm leading-relaxed text-fh-ardoise">{sc.contexte} Données fictives.</p>

        <div role="group" aria-label="Type de contrainte" className="flex flex-wrap gap-2">
          {(["egal", "inf"] as const).map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={type === t}
              onClick={() => {
                setType(t);
                setActif(null);
                setSel(null);
              }}
              className={`min-h-11 rounded-xl border px-3 text-sm font-semibold ${type === t ? "border-fh-orange bg-fh-orange text-white" : "border-orange-200 bg-orange-50 text-fh-orange"}`}
            >
              {t === "egal" ? "Égalité : px + qy = B" : "Inégalité : px + qy ⩽ B"}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          {champ("p", `p : ${sc.unite} par ${sc.singX} (1 à 99)`)}
          {champ("q", `q : ${sc.unite} par ${sc.singY} (1 à 99)`)}
          {champ("B", `${sc.totalNom} en ${sc.unite} (1 à 999)`)}
        </div>
        <div className="flex flex-wrap gap-3">
          {champ("xmin", `x min (${sc.pluX})`)}
          {champ("xmax", `x max (${SANS_LIMITE} = sans limite)`)}
          {champ("ymin", `y min (${sc.pluY})`)}
          {champ("ymax", `y max (${SANS_LIMITE} = sans limite)`)}
          {champ("nmax", `Total x + y max (${SANS_LIMITE} = sans limite)`)}
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex min-w-[14rem] flex-1 flex-col gap-1">
            <label htmlFor="optim-critere" className="text-xs font-semibold text-fh-ardoise/80">
              Critère d&apos;optimisation
            </label>
            <select
              id="optim-critere"
              value={critere}
              onChange={(e) => {
                setCritere(e.target.value as Critere);
                setActif(null);
              }}
              className="min-h-11 rounded-lg border border-fh-sable bg-white px-2 text-base text-fh-bleu"
            >
              {CRITERES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.libelle}
                </option>
              ))}
            </select>
          </div>
          {critere === "maxGain" && (
            <>
              {champ("g1", `g1 : ${sc.gain} par ${sc.singX}`)}
              {champ("g2", `g2 : ${sc.gain} par ${sc.singY}`)}
            </>
          )}
        </div>
        {lecture.erreurs.length > 0 && <Message type="erreur">Corrige les champs signalés ; en attendant, la valeur par défaut est utilisée pour ces champs.</Message>}

        {fen.zoom && (
          <Message type="info">
            Le repère contient {(res.X + 1) * (res.Y + 1)} points entiers, plus que les {POINTS_MAX} qu&apos;on peut dessiner lisiblement : seule une fenêtre de {(fen.wx + 1) * (fen.wy + 1)} points est tracée. Déplace-la avec les curseurs (le tableau et les résultats portent sur tout le repère).
          </Message>
        )}
        {fen.zoom && (
          <div className="flex flex-wrap gap-3">
            <div className="min-w-[10rem] flex-1">
              <Curseur etiquette={`Fenêtre : x de ${fen.x0} à ${fen.x0 + fen.wx}`} valeur={fen.x0} min={0} max={Math.max(1, res.X - fen.wx)} pas={1} decimales={0} onChange={(v) => setZx0(Math.round(v))} />
            </div>
            <div className="min-w-[10rem] flex-1">
              <Curseur etiquette={`Fenêtre : y de ${fen.y0} à ${fen.y0 + fen.wy}`} valeur={fen.y0} min={0} max={Math.max(1, res.Y - fen.wy)} pas={1} decimales={0} onChange={(v) => setZy0(Math.round(v))} />
            </div>
          </div>
        )}

        <div
          tabIndex={0}
          onKeyDown={surTouche}
          role="group"
          aria-label="Repère des choix. Flèches du clavier : changer de point sélectionné."
          className="rounded-lg focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif"
        >
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="block h-auto w-full max-w-[560px] cursor-crosshair"
            role="img"
            aria-label={`Repère (x, y) : ${res.nbAdmissibles} point${res.nbAdmissibles > 1 ? "s" : ""} admissible${res.nbAdmissibles > 1 ? "s" : ""} sur la droite ${P.p}x + ${P.q}y ${P.type === "egal" ? "=" : "⩽"} ${P.B}`}
            onClick={surClic}
          >
            <defs>
              <clipPath id="optim-cadre">
                <rect x={MG.g} y={MG.h} width={innerW} height={innerH} />
              </clipPath>
            </defs>
            <rect x={MG.g} y={MG.h} width={innerW} height={innerH} fill={Palette.fond} stroke="#cbd5e1" />
            <g clipPath="url(#optim-cadre)">
              {P.type === "inf" && <polygon points={surface} fill={Palette.vert} fillOpacity={0.08} />}
              <line x1={droite.x1} y1={droite.y1} x2={droite.x2} y2={droite.y2} stroke={Palette.bleu} strokeWidth={1.6} strokeDasharray="6 3" />
            </g>
            {Array.from({ length: fen.wx + 1 }, (_, i) => i + fen.x0)
              .filter((x) => x % pasX === 0)
              .map((x) => (
                <text key={`tx${x}`} x={px(x)} y={MG.h + innerH + 14} textAnchor="middle" fontSize={11} fill="#475569">
                  {x}
                </text>
              ))}
            {Array.from({ length: fen.wy + 1 }, (_, i) => i + fen.y0)
              .filter((y) => y % pasY === 0)
              .map((y) => (
                <text key={`ty${y}`} x={MG.g - 5} y={py(y) + 4} textAnchor="end" fontSize={11} fill="#475569">
                  {y}
                </text>
              ))}
            <text x={MG.g + innerW / 2} y={H - 4} textAnchor="middle" fontSize={11} fontWeight={700} fill={Palette.bleu}>
              x ({sc.pluX})
            </text>
            <text x={10} y={MG.h + 10} fontSize={11} fontWeight={700} fill={Palette.bleu}>
              y
            </text>
            {points.map((pt) => {
              const cx = px(pt.x);
              const cy = py(pt.y);
              return (
                <g key={cle(pt.x, pt.y)}>
                  <title>{pt.titre}</title>
                  {pt.adm ? (
                    <circle cx={cx} cy={cy} r={r} fill={Palette.vert} />
                  ) : (
                    <path d={`M${cx - r * 0.8} ${cy - r * 0.8}L${cx + r * 0.8} ${cy + r * 0.8}M${cx - r * 0.8} ${cy + r * 0.8}L${cx + r * 0.8} ${cy - r * 0.8}`} stroke="#94a3b8" strokeWidth={Math.max(0.8, r / 3)} fill="none" />
                  )}
                  {pt.opt && (
                    <>
                      <circle cx={cx} cy={cy} r={r + 2.5} fill="none" stroke={Palette.orange} strokeWidth={2} />
                      <polygon points={etoile(cx, cy, r + 5)} fill={Palette.orange} fillOpacity={0.9} />
                    </>
                  )}
                </g>
              );
            })}
            {sel && sel.x >= fen.x0 && sel.x <= fen.x0 + fen.wx && sel.y >= fen.y0 && sel.y <= fen.y0 + fen.wy && (
              <rect x={px(sel.x) - Math.max(r + 3, 7)} y={py(sel.y) - Math.max(r + 3, 7)} width={2 * Math.max(r + 3, 7)} height={2 * Math.max(r + 3, 7)} fill="none" stroke={Palette.violet} strokeWidth={2} strokeDasharray="3 2" style={reduit ? undefined : { transition: "x .2s, y .2s" }} />
            )}
          </svg>
        </div>
        <LegendePalette
          items={[
            { couleur: Palette.vert, libelle: "cercle plein : admissible", forme: "rond" },
            { couleur: Palette.gris, libelle: "croix grise : exclu par une contrainte", forme: "carre" },
            { couleur: Palette.orange, libelle: "étoile orange : optimal", forme: "losange" },
            { couleur: Palette.violet, libelle: "carré pointillé : point choisi", forme: "carre" },
          ]}
        />

        <Zone titre={evSel ? `Point choisi (${evSel.x} ; ${evSel.y})` : "Point choisi"} ton="resultat">
          {evSel ? (
            <div className="flex flex-col gap-1 text-sm" aria-live="polite">
              <p className="m-0 font-bold" style={{ color: evSel.admissible ? Palette.vert : Palette.rose }}>
                {evSel.admissible ? (optSet.has(cle(evSel.x, evSel.y)) ? "★ Admissible et optimal" : "● Admissible") : "✗ Exclu"}
              </p>
              <ul className="m-0 list-none p-0">
                {evSel.contraintes.map((c) => (
                  <li key={c.libelle} style={{ color: c.ok ? Palette.vert : Palette.rose }}>
                    {c.ok ? "✓" : "✗"} {c.libelle}
                  </li>
                ))}
              </ul>
              <p className="m-0">
                Valeur du critère ({nomValeur}) : <strong>{evSel.valeur}</strong> · reste de {sc.unite} : {evSel.reste}
              </p>
            </div>
          ) : (
            <p className="m-0 text-sm">Clique sur un point du repère, ou utilise les flèches du clavier, pour voir ses contraintes.</p>
          )}
        </Zone>
      </div>
    </PanneauExperience>
  );
}

const gcdVal = (P: ParamsOptim): number => pgcdNb(P.p, P.q);
