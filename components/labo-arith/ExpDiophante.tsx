"use client";

import { useState } from "react";

import {
  EXEMPLES_DIO,
  ZOOMS,
  bornesDe,
  centreAuto,
  construireEtapes,
  genererDefiDio,
  intervalleK,
  lireCoefficient,
  listeAdmissibles,
  point,
  pointsDansFenetre,
  pointsProches,
  presetDio,
  resoudre,
  texInegalites,
  verifierDefiDio,
  zoomAuto,
  type Contrainte,
  type SolutionDio,
} from "@/lib/laboArith/diophante";
import { texAffine, texLineaire } from "@/lib/laboArith/entiersC";
import {
  BarreOutils,
  Curseur,
  Defis,
  ExemplesPredefinis,
  ExperiencesGuidees,
  LegendePalette,
  Message,
  PanneauExperience,
  Palette,
  Resultats,
  Tex,
  ZoneEtapes,
  useLecture,
  useMouvementReduit,
  type DefiGenere,
  type GuideDef,
  type Vitesse,
} from "./commun";
import { ChampNombre } from "./briquesEquationsC";

type TypeContrainte = Contrainte["type"];

const LIBELLES_CONTRAINTE: Record<TypeContrainte, string> = {
  aucune: "Aucune contrainte",
  naturels: "Dans ℕ² (x ≥ 0, y ≥ 0)",
  positifs: "Strictement positives",
  intervalles: "Intervalles pour x et y",
};

function defiDio(graine: number): DefiGenere {
  const d = genererDefiDio(graine);
  return { enonce: d.enonce, type: d.type, choix: d.choix, indice: d.indice, verifier: (rep) => verifierDefiDio(d, rep) };
}

/** Segment de la droite ax + by = c dans la fenêtre [xl, xh] × [yl, yh] (ou null). */
function segmentDroite(a: number, b: number, c: number, xl: number, xh: number, yl: number, yh: number): [number, number, number, number] | null {
  const pts: Array<[number, number]> = [];
  const eps = 1e-9;
  if (b !== 0) for (const x of [xl, xh]) {
    const y = (c - a * x) / b;
    if (y >= yl - eps && y <= yh + eps) pts.push([x, y]);
  }
  if (a !== 0) for (const y of [yl, yh]) {
    const x = (c - b * y) / a;
    if (x >= xl - eps && x <= xh + eps) pts.push([x, y]);
  }
  if (pts.length < 2) return null;
  let meilleur: [number, number] = pts[1];
  let dmax = -1;
  for (const p of pts.slice(1)) {
    const d = (p[0] - pts[0][0]) ** 2 + (p[1] - pts[0][1]) ** 2;
    if (d > dmax) {
      dmax = d;
      meilleur = p;
    }
  }
  return [pts[0][0], pts[0][1], meilleur[0], meilleur[1]];
}

function pasGrille(r: number): number {
  const brut = (2 * r) / 10;
  for (const p of [1, 2, 5, 10, 20, 50]) if (p >= brut) return p;
  return 100;
}

interface PropsRepere {
  s: SolutionDio;
  contrainte: Contrainte;
  cx: number;
  cy: number;
  r: number;
  k: number;
}

function Repere({ s, contrainte, cx, cy, r, k }: PropsRepere) {
  const reduit = useMouvementReduit();
  const T = 400;
  const M = 30;
  const u = (T - 2 * M) / (2 * r);
  const xl = cx - r;
  const xh = cx + r;
  const yl = cy - r;
  const yh = cy + r;
  const X = (x: number) => M + (x - xl) * u;
  const Y = (y: number) => M + (yh - y) * u;
  const pas = pasGrille(r);
  const ticksX: number[] = [];
  for (let v = Math.ceil(xl / pas) * pas; v <= xh; v += pas) ticksX.push(v);
  const ticksY: number[] = [];
  for (let v = Math.ceil(yl / pas) * pas; v <= yh; v += pas) ticksY.push(v);
  const seg = segmentDroite(s.a, s.b, s.c, xl, xh, yl, yh);
  const pts = pointsDansFenetre(s, { cx, cy, r });
  const b = bornesDe(contrainte);
  const contraint = contrainte.type !== "aucune";
  const admissible = (x: number, y: number) => x >= b.lx && x <= b.hx && y >= b.ly && y <= b.hy;
  const courant = s.particuliere ? point(s, k) : null;
  const courantDedans = courant ? courant.x >= xl && courant.x <= xh && courant.y >= yl && courant.y <= yh : false;
  const proches = !s.divise ? pointsProches(s, { cx, cy, r }) : [];
  const rp = u >= 12 ? 5 : u >= 6 ? 4 : 3;
  // Région admissible, rognée à la fenêtre.
  const rx1 = Math.max(xl, b.lx);
  const rx2 = Math.min(xh, b.hx);
  const ry1 = Math.max(yl, b.ly);
  const ry2 = Math.min(yh, b.hy);
  const region = contraint && rx1 <= rx2 && ry1 <= ry2;
  return (
    <svg viewBox={`0 0 ${T} ${T}`} className="mx-auto block h-auto w-full max-w-[460px] rounded-xl border border-sky-100 bg-[#f8fbff]" role="img" aria-label={`Repère : droite ${texLineaire(s.a, s.b)} = ${s.c} avec ses points à coordonnées entières, fenêtre de ${xl} à ${xh} en abscisse et de ${yl} à ${yh} en ordonnée`}>
      <defs>
        <clipPath id="clip-repere">
          <rect x={M} y={M} width={T - 2 * M} height={T - 2 * M} />
        </clipPath>
      </defs>
      {region && <rect x={X(rx1)} y={Y(ry2)} width={Math.max(0, (rx2 - rx1) * u)} height={Math.max(0, (ry2 - ry1) * u)} fill={Palette.vert} fillOpacity={0.09} stroke={Palette.vert} strokeOpacity={0.5} strokeDasharray="5 4" />}
      {ticksX.map((v) => (
        <g key={`x${v}`}>
          <line x1={X(v)} y1={M} x2={X(v)} y2={T - M} stroke="#dbe6f5" strokeWidth={1} />
          <text x={X(v)} y={T - M + 14} textAnchor="middle" fontSize={11} fill="#64748b">
            {v}
          </text>
        </g>
      ))}
      {ticksY.map((v) => (
        <g key={`y${v}`}>
          <line x1={M} y1={Y(v)} x2={T - M} y2={Y(v)} stroke="#dbe6f5" strokeWidth={1} />
          <text x={M - 5} y={Y(v) + 4} textAnchor="end" fontSize={11} fill="#64748b">
            {v}
          </text>
        </g>
      ))}
      <rect x={M} y={M} width={T - 2 * M} height={T - 2 * M} fill="none" stroke="#bfdbfe" />
      <g clipPath="url(#clip-repere)">
        {xl <= 0 && xh >= 0 && <line x1={X(0)} y1={M} x2={X(0)} y2={T - M} stroke="#1e2b6a" strokeWidth={1.5} />}
        {yl <= 0 && yh >= 0 && <line x1={M} y1={Y(0)} x2={T - M} y2={Y(0)} stroke="#1e2b6a" strokeWidth={1.5} />}
        {seg && <line x1={X(seg[0])} y1={Y(seg[1])} x2={X(seg[2])} y2={Y(seg[3])} stroke={s.divise ? Palette.bleu : Palette.gris} strokeWidth={2.2} strokeDasharray={s.divise ? undefined : "7 5"} />}
        {proches.map((p) => (
          <g key={`${p.x},${p.y}`} stroke={Palette.rose} strokeWidth={2} strokeLinecap="round">
            <line x1={X(p.x) - 3.5} y1={Y(p.y) - 3.5} x2={X(p.x) + 3.5} y2={Y(p.y) + 3.5} />
            <line x1={X(p.x) - 3.5} y1={Y(p.y) + 3.5} x2={X(p.x) + 3.5} y2={Y(p.y) - 3.5} />
          </g>
        ))}
        {pts.map((p) => {
          const ok = !contraint || admissible(p.x, p.y);
          return ok ? (
            <circle key={p.k} cx={X(p.x)} cy={Y(p.y)} r={rp} fill={Palette.vert} stroke="#fff" strokeWidth={1} />
          ) : (
            <circle key={p.k} cx={X(p.x)} cy={Y(p.y)} r={rp} fill="#fff" stroke={Palette.gris} strokeWidth={1.5} />
          );
        })}
        {courant && courantDedans && (
          <g style={reduit ? undefined : { transition: "all .3s" }}>
            <circle cx={X(courant.x)} cy={Y(courant.y)} r={rp + 5} fill="none" stroke={Palette.orange} strokeWidth={3} />
            <rect x={X(courant.x) - 3} y={Y(courant.y) - 3} width={6} height={6} fill={Palette.orange} transform={`rotate(45 ${X(courant.x)} ${Y(courant.y)})`} />
          </g>
        )}
      </g>
      {courant && courantDedans && (() => {
        const txt = `k=${k} : (${courant.x} ; ${courant.y})`;
        const w = txt.length * 6.6 + 10;
        const px = Math.min(Math.max(X(courant.x) - w / 2, M + 2), T - M - w - 2);
        const py = Y(courant.y) - 22 < M + 4 ? Y(courant.y) + 16 : Y(courant.y) - 36;
        return (
          <g>
            <rect x={px} y={py} width={w} height={20} rx={5} fill="#fff" stroke={Palette.orange} />
            <text x={px + w / 2} y={py + 14} textAnchor="middle" fontSize={12} fontWeight={800} fill={Palette.orange}>
              {txt}
            </text>
          </g>
        );
      })()}
      {!s.divise && (
        <g>
          <rect x={M + 8} y={M + 8} width={236} height={24} rx={6} fill="#fff1f2" stroke={Palette.rose} />
          <text x={M + 18} y={M + 24} fontSize={12} fontWeight={800} fill={Palette.rose}>
            ✗ Aucun point entier sur cette droite
          </text>
        </g>
      )}
    </svg>
  );
}

export default function ExpDiophante({ exemple }: { exemple?: string }) {
  const init = presetDio(exemple);
  const [aT, setAT] = useState(String(init.a));
  const [bT, setBT] = useState(String(init.b));
  const [cT, setCT] = useState(String(init.c));
  const [typeC, setTypeC] = useState<TypeContrainte>(init.contrainte);
  const [xminT, setXminT] = useState("0");
  const [xmaxT, setXmaxT] = useState("20");
  const [yminT, setYminT] = useState("0");
  const [ymaxT, setYmaxT] = useState("20");
  const [k, setK] = useState(0);
  const [zoomIdx, setZoomIdx] = useState<number | null>(null);
  const [centrage, setCentrage] = useState<"auto" | "origine">("auto");
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [exempleActif, setExempleActif] = useState<string | null>(EXEMPLES_DIO.some((e) => e.id === exemple) ? (exemple as string) : null);

  const la = lireCoefficient(aT, "a");
  const lb = lireCoefficient(bT, "b");
  const lc = lireCoefficient(cT, "c");
  const lxmin = lireCoefficient(xminT, "xmin");
  const lxmax = lireCoefficient(xmaxT, "xmax");
  const lymin = lireCoefficient(yminT, "ymin");
  const lymax = lireCoefficient(ymaxT, "ymax");

  const contrainteValide: Contrainte | null =
    typeC !== "intervalles" ? { type: typeC } : lxmin.ok && lxmax.ok && lymin.ok && lymax.ok ? { type: "intervalles", xmin: lxmin.valeur, xmax: lxmax.valeur, ymin: lymin.valeur, ymax: lymax.valeur } : null;
  const contrainte: Contrainte = contrainteValide ?? { type: "aucune" };
  const nul = la.ok && lb.ok && lc.ok && la.valeur === 0 && lb.valeur === 0;
  const s = la.ok && lb.ok && lc.ok && !nul ? resoudre(la.valeur, lb.valeur, lc.valeur) : null;

  const rAuto = s ? zoomAuto(s, contrainte) : 12;
  const r = zoomIdx === null ? rAuto : ZOOMS[zoomIdx];
  const { cx, cy } = s ? (centrage === "auto" ? centreAuto(s, contrainte, r) : { cx: 0, cy: 0 }) : { cx: 0, cy: 0 };
  const I = s ? intervalleK(s, contrainte) : null;
  const dansFenetre = s ? pointsDansFenetre(s, { cx, cy, r }) : [];
  let kLo = -5;
  let kHi = 5;
  if (s && s.particuliere) {
    if (I && !I.vide && Number.isFinite(I.nombre)) {
      kLo = I.kmin;
      kHi = I.kmax;
    } else if (dansFenetre.length > 0) {
      kLo = dansFenetre[0].k;
      kHi = dansFenetre[dansFenetre.length - 1].k;
    }
  }
  const kEff = Math.min(Math.max(k, kLo), kHi);
  const nbEt = kHi - kLo + 1;
  const etape = kEff - kLo;
  const lecture = useLecture(nbEt, etape, (i) => setK(kLo + i), vitesse);

  const etapes = s ? construireEtapes(s, contrainte) : [];
  const admissibles = s ? listeAdmissibles(s, contrainte, 40) : [];
  const ineg = s ? texInegalites(s, contrainte) : null;
  const courant = s && s.particuliere ? point(s, kEff) : null;
  const zoomPlus = () => setZoomIdx(Math.max(0, (zoomIdx ?? ZOOMS.findIndex((z) => z >= r)) - 1));
  const zoomMoins = () => {
    const i = zoomIdx ?? Math.max(0, ZOOMS.findIndex((z) => z >= r));
    setZoomIdx(Math.min(ZOOMS.length - 1, i + 1));
  };

  const appliquer = (p: { a: number; b: number; c: number; contrainte: TypeContrainte }, id: string | null) => {
    lecture.arreter();
    setAT(String(p.a));
    setBT(String(p.b));
    setCT(String(p.c));
    setTypeC(p.contrainte);
    setK(0);
    setZoomIdx(null);
    setCentrage("auto");
    setExempleActif(id);
  };
  const choisirExemple = (id: string) => appliquer(presetDio(id), id);
  const reinitialiser = () => {
    if (exempleActif) choisirExemple(exempleActif);
    else choisirExemple("e1");
    setXminT("0");
    setXmaxT("20");
    setYminT("0");
    setYmaxT("20");
  };
  const modifier = (f: () => void) => {
    lecture.arreter();
    f();
    setExempleActif(null);
  };
  const aller = (i: number) => {
    lecture.arreter();
    setK(kLo + Math.max(0, Math.min(nbEt - 1, i)));
  };

  const guides: GuideDef[] = [
    {
      id: "pgcd-divise",
      titre: "Pourquoi d doit diviser c",
      consigne: <>Règle 6x + 9y = 5 puis change c : essaie 5, 6, 7, 9, 12.</>,
      essayer: () => appliquer({ a: 6, b: 9, c: 5, contrainte: "aucune" }, "e3"),
      question: <>Pour quelles valeurs de c voit-on apparaître des points verts sur la droite ?</>,
      reponse: <>Seulement pour c = 6, 9, 12… : les multiples de 3 = PGCD(6 ; 9). Le membre 6x + 9y = 3(2x + 3y) est toujours un multiple de 3, donc une équation dont le second membre n&apos;est pas un multiple de d n&apos;a aucune solution entière.</>,
    },
    {
      id: "pas",
      titre: "Le pas entre deux solutions consécutives",
      consigne: <>Règle 5x + 7y = 1, puis avance k d&apos;un cran avec « Étape suivante » et note les coordonnées.</>,
      essayer: () => appliquer({ a: 5, b: 7, c: 1, contrainte: "aucune" }, "e2"),
      question: <>De combien x et y changent-ils quand k augmente de 1 ?</>,
      reponse: <>x augmente de 7 = b/d et y diminue de 5 = a/d (ici d = 1). Deux solutions consécutives sont donc toujours séparées par le vecteur (b/d ; −a/d), qui est parallèle à la droite.</>,
    },
    {
      id: "naturels",
      titre: "Combien de solutions dans ℕ² ?",
      consigne: <>Règle 7x + 11y = 100 avec la contrainte « Dans ℕ² », puis regarde la région verte et l&apos;encadrement de k.</>,
      essayer: () => appliquer({ a: 7, b: 11, c: 100, contrainte: "naturels" }, "e5"),
      question: <>Combien de points verts pleins ? Que donne l&apos;encadrement de k ?</>,
      reponse: <>Un seul point plein, (8 ; 4) : x ≥ 0 et y ≥ 0 donnent un seul entier k. Les autres points entiers de la droite sont en dehors du quart de plan, ils sont dessinés en cercles vides.</>,
    },
    {
      id: "pieces",
      titre: "Les pièces de 20 F et de 15 F",
      consigne: <>Règle 20x + 15y = 1000 dans ℕ² et fais défiler les solutions admissibles.</>,
      essayer: () => appliquer({ a: 20, b: 15, c: 1000, contrainte: "naturels" }, "e4"),
      question: <>Pourquoi le pas est-il (3 ; −4) et pas (15 ; −20) ?</>,
      reponse: <>Parce qu&apos;on divise par d = PGCD(20 ; 15) = 5 : le pas est (b/d ; −a/d) = (3 ; −4). Si on avançait de (15 ; −20), on sauterait quatre solutions sur cinq.</>,
    },
  ];

  return (
    <PanneauExperience
      titre="Équation ax + by = c dans ℤ²"
      observe="Les couples d'entiers qui vérifient ax + by = c sont les points à coordonnées entières de la droite correspondante. Ils sont régulièrement espacés (pas (b/d ; −a/d)) et n'existent que si d = PGCD(a, b) divise c."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_DIO} actif={exempleActif} onChoisir={choisirExemple} />}
      outils={
        <BarreOutils
          onReinitialiser={reinitialiser}
          pas={s && s.particuliere ? { etape, nbEtapes: nbEt, onPrecedent: () => aller(etape - 1), onSuivant: () => aller(etape + 1) } : undefined}
          lecture={s && s.particuliere ? lecture : undefined}
          vitesse={vitesse}
          onVitesse={setVitesse}
        />
      }
      resultats={
        <>
          <Resultats>
            {nul ? (
              <p className="m-0">
                a = b = 0 : l&apos;équation devient <Tex expr={`0=${lc.ok ? lc.valeur : "c"}`} />. {lc.ok && lc.valeur === 0 ? "Tout couple (x ; y) est solution (ℤ² tout entier)." : "Elle n'a aucune solution."} Choisis un coefficient non nul pour étudier une vraie droite.
              </p>
            ) : s ? (
              <>
                <p className="m-0 leading-relaxed">
                  <strong>d = PGCD({s.a} ; {s.b}) = </strong>
                  <span className="font-bold" style={{ color: Palette.orange }}>{s.d}</span> · <strong>d divise c = {s.c} ? </strong>
                  <span className="font-bold" style={{ color: s.divise ? Palette.vert : Palette.rose }}>{s.divise ? "✓ oui" : "✗ non"}</span>
                </p>
                {s.particuliere ? (
                  <>
                    <Tex bloc expr={`(x_0\\,;\\,y_0)=(${s.particuliere.x0}\\,;\\,${s.particuliere.y0})\\qquad \\begin{cases}x=${texAffine(s.particuliere.x0, s.sx)}\\\\ y=${texAffine(s.particuliere.y0, s.sy)}\\end{cases}\\ k\\in\\mathbb{Z}`} />
                    {courant && (
                      <p className="m-0 leading-relaxed">
                        <strong>Point courant (k = {kEff}) : </strong>({courant.x} ; {courant.y}) ·{" "}
                        <Tex expr={`${s.a}\\times ${courant.x < 0 ? `(${courant.x})` : courant.x}+${s.b < 0 ? `(${s.b})` : s.b}\\times ${courant.y < 0 ? `(${courant.y})` : courant.y}=${s.a * courant.x + s.b * courant.y + 0}`} />
                      </p>
                    )}
                    {ineg && I && (
                      <div className="flex min-w-0 flex-col gap-1 rounded-lg bg-white/70 p-2">
                        <p className="m-0 font-semibold">Contrainte : {LIBELLES_CONTRAINTE[typeC]}</p>
                        <Tex bloc expr={`${ineg.x}\\qquad ${ineg.y}`} />
                        <Tex bloc expr={`\\Rightarrow\\ ${ineg.k}`} />
                        <p className="m-0 leading-relaxed">
                          {I.vide ? (
                            "Aucune solution admissible."
                          ) : (
                            <>
                              <strong>{Number.isFinite(I.nombre) ? `${I.nombre} solution${I.nombre > 1 ? "s" : ""} admissible${I.nombre > 1 ? "s" : ""}` : "Une infinité de solutions admissibles"} : </strong>
                              {admissibles.map((q, i) => (
                                <span key={q.k}>
                                  {i > 0 && " ; "}
                                  <span className={q.k === kEff ? "font-bold" : ""} style={q.k === kEff ? { color: Palette.orange } : undefined}>
                                    ({q.x} ; {q.y})
                                  </span>
                                </span>
                              ))}
                              {Number.isFinite(I.nombre) && I.nombre > admissibles.length ? " …" : !Number.isFinite(I.nombre) ? " …" : ""}
                            </>
                          )}
                        </p>
                      </div>
                    )}
                  </>
                ) : (
                  <p className="m-0 leading-relaxed" style={{ color: Palette.rose }}>
                    Aucune solution : ax + by est toujours un multiple de {s.d}, et {s.c} n&apos;en est pas un. Les croix roses du repère sont les points entiers les plus proches de la droite (écart {Math.min(((s.c % s.d) + s.d) % s.d, s.d - (((s.c % s.d) + s.d) % s.d))}).
                  </p>
                )}
              </>
            ) : (
              <p className="m-0">Corrige les coefficients ci-dessus pour voir les résultats.</p>
            )}
          </Resultats>
          {etapes.length > 0 && <ZoneEtapes etapes={etapes.map((x) => ({ tex: x.tex, texte: x.explication }))} courante={etapes.length - 1} titre="Raisonnement" />}
        </>
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiDio} />}
    >
      <div className="flex flex-wrap items-start gap-3">
        <ChampNombre etiquette="a" valeur={aT} onChange={(t) => modifier(() => setAT(t))} lecture={la} />
        <ChampNombre etiquette="b" valeur={bT} onChange={(t) => modifier(() => setBT(t))} lecture={lb} />
        <ChampNombre etiquette="c" valeur={cT} onChange={(t) => modifier(() => setCT(t))} lecture={lc} aide="Entiers de −9999 à 9999" />
      </div>
      <div role="radiogroup" aria-label="Contrainte sur les solutions" className="flex flex-wrap gap-2">
        {(Object.keys(LIBELLES_CONTRAINTE) as TypeContrainte[]).map((t) => (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={typeC === t}
            onClick={() => modifier(() => setTypeC(t))}
            className={`min-h-11 rounded-xl border px-3 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${typeC === t ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-sky-200 bg-sky-50 text-fh-bleu-vif hover:bg-sky-100"}`}
          >
            {LIBELLES_CONTRAINTE[t]}
          </button>
        ))}
      </div>
      {typeC === "intervalles" && (
        <div className="flex flex-wrap items-start gap-3">
          <ChampNombre etiquette="x minimum" valeur={xminT} onChange={(t) => modifier(() => setXminT(t))} lecture={lxmin} />
          <ChampNombre etiquette="x maximum" valeur={xmaxT} onChange={(t) => modifier(() => setXmaxT(t))} lecture={lxmax} />
          <ChampNombre etiquette="y minimum" valeur={yminT} onChange={(t) => modifier(() => setYminT(t))} lecture={lymin} />
          <ChampNombre etiquette="y maximum" valeur={ymaxT} onChange={(t) => modifier(() => setYmaxT(t))} lecture={lymax} />
        </div>
      )}
      {nul && <Message>Cas a = b = 0 : voir les résultats ci-dessous.</Message>}
      {s && (
        <>
          <Tex bloc expr={`${texLineaire(s.a, s.b)}=${s.c}`} />
          {s.particuliere && (
            <div className="rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.orange }}>
              <Curseur etiquette="Paramètre k (point en orange)" valeur={kEff} min={kLo} max={kHi} pas={1} decimales={0} onChange={(v) => aller(Math.round(v) - kLo)} />
            </div>
          )}
          <Repere s={s} contrainte={contrainte} cx={cx} cy={cy} r={r} k={kEff} />
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Fenêtre du repère">
            <button type="button" onClick={zoomPlus} className="min-h-11 rounded-xl border border-sky-200 bg-white px-3 text-sm font-semibold text-fh-bleu-vif hover:bg-sky-50">
              Zoom +
            </button>
            <button type="button" onClick={zoomMoins} className="min-h-11 rounded-xl border border-sky-200 bg-white px-3 text-sm font-semibold text-fh-bleu-vif hover:bg-sky-50">
              Zoom −
            </button>
            <button type="button" onClick={() => setZoomIdx(null)} className="min-h-11 rounded-xl border border-sky-200 bg-white px-3 text-sm font-semibold text-fh-bleu-vif hover:bg-sky-50">
              Zoom automatique
            </button>
            <button type="button" onClick={() => setCentrage(centrage === "auto" ? "origine" : "auto")} aria-pressed={centrage === "origine"} className={`min-h-11 rounded-xl border px-3 text-sm font-semibold ${centrage === "origine" ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-sky-200 bg-white text-fh-bleu-vif hover:bg-sky-50"}`}>
              Centrer sur l&apos;origine
            </button>
            <span className="text-xs text-fh-ardoise/70">
              Fenêtre : x de {cx - r} à {cx + r}, y de {cy - r} à {cy + r}
            </span>
          </div>
          <LegendePalette
            items={[
              { couleur: Palette.bleu, libelle: "droite ax + by = c", forme: "carre" },
              { couleur: Palette.vert, libelle: "point entier (solution)", forme: "rond" },
              { couleur: Palette.orange, libelle: "point courant (k)", forme: "losange" },
              { couleur: Palette.gris, libelle: "solution hors contrainte (cercle vide)", forme: "rond" },
              { couleur: Palette.rose, libelle: "croix : point entier proche (si d ∤ c)", forme: "carre" },
            ]}
          />
        </>
      )}
    </PanneauExperience>
  );
}
