"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import type { LectureEntier } from "@/lib/arithmetique";

import {
  ENSEMBLES,
  EXEMPLES_SG,
  LIM_ELEMENT,
  M_MAX,
  chercherViolation,
  comparerSG,
  dansMZ,
  elementLePlusProche,
  etapesContreExemple,
  etapesTest,
  genererDefiSG,
  lireElement,
  presetSG,
  txt,
  verifierDefiSG,
  type EtapeSG,
  type ModeSG,
  type PresetSG,
} from "@/lib/laboArith/sousgroupes";
import {
  BarreOutils,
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
  Tex,
  ZoneEtapes,
  useLecture,
  useValeurAnimee,
  type DefiGenere,
  type GuideDef,
  type Vitesse,
} from "./commun";

const HAUT = 250;
const AXE = 125;
const MARGE = 24;

const COULEUR: Record<string, string> = { x: Palette.bleu, y: Palette.violet, res: Palette.orange, oppose: Palette.ambre, zero: Palette.gris };

function defiSG(graine: number): DefiGenere {
  const d = genererDefiSG(graine);
  return { enonce: d.enonce, type: d.type, choix: d.choix, indice: d.indice, verifier: (rep) => verifierDefiSG(d, rep) };
}

type ConfigFigure = {
  mode: ModeSG;
  m: number;
  mp: number;
  appartient: (n: number) => boolean;
};

function Forme({ role, x, y }: { role: string; x: number; y: number }) {
  const c = COULEUR[role];
  if (role === "y") return <rect x={x - 6} y={y - 6} width={12} height={12} rx={2} fill={c} stroke="#fff" strokeWidth={1.5} />;
  if (role === "res") return <rect x={x - 6} y={y - 6} width={12} height={12} rx={2} fill={c} stroke="#fff" strokeWidth={1.5} transform={`rotate(45 ${x} ${y})`} />;
  if (role === "oppose") return <polygon points={`${x},${y - 8} ${x + 7},${y + 5} ${x - 7},${y + 5}`} fill={c} stroke="#fff" strokeWidth={1.5} />;
  return <circle cx={x} cy={y} r={6.5} fill={c} stroke="#fff" strokeWidth={1.5} />;
}

function Figure({ cfg, etape, sauts, R, position, onPlacer }: { cfg: ConfigFigure; etape: EtapeSG; sauts: NonNullable<EtapeSG["saut"]>[]; R: number; position: number; onPlacer: (v: number) => void }) {
  const u = Math.max(8, 400 / (2 * R));
  const largeur = Math.max(440, Math.round(2 * R * u + 2 * MARGE));
  const X = (v: number) => MARGE + (v + R) * u;
  const conteneur = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const x = X(position);
  const { mode, m, mp, appartient } = cfg;

  useEffect(() => {
    const c = conteneur.current;
    if (!c || c.scrollWidth <= c.clientWidth + 1) return;
    c.scrollLeft = (x / largeur) * c.scrollWidth - c.clientWidth / 2;
  }, [x, largeur]);

  const clic = (ev: MouseEvent<SVGSVGElement>) => {
    const el = svg.current;
    if (!el || mode !== "test") return;
    const r = el.getBoundingClientRect();
    const v = Math.round((((ev.clientX - r.left) / r.width) * largeur - MARGE) / u - R);
    onPlacer(Math.max(-LIM_ELEMENT, Math.min(LIM_ELEMENT, elementLePlusProche(m, v))));
  };
  const touche = (ev: KeyboardEvent<SVGGElement>) => {
    const d = ev.key === "ArrowRight" ? 1 : ev.key === "ArrowLeft" ? -1 : 0;
    if (d !== 0 && mode === "test") {
      ev.preventDefault();
      onPlacer(Math.max(-LIM_ELEMENT, Math.min(LIM_ELEMENT, elementLePlusProche(m, Math.round(position) + d * Math.max(m, 1)))));
    }
  };

  // Une étiquette « k×m » tous les pasLabel éléments, pour qu'elles ne se chevauchent pas.
  const pasLabel = m >= 1 ? Math.max(1, Math.ceil(46 / (m * u))) : 1;
  const pasEt = u >= 26 ? 1 : u * 2 >= 26 ? 2 : u * 5 >= 26 ? 5 : 10;
  const entiers: number[] = [];
  for (let v = -R; v <= R; v++) entiers.push(v);
  const marques = etape.marques;
  const sautCourant = sauts.length - 1;

  return (
    <div ref={conteneur} className="w-0 min-w-full overflow-x-auto rounded-xl border border-sky-100 bg-[#f8fbff]">
      <svg
        ref={svg}
        viewBox={`0 0 ${largeur} ${HAUT}`}
        style={{ width: `${largeur}px`, minWidth: "100%", height: "auto", display: "block", cursor: mode === "test" ? "pointer" : "default" }}
        role="group"
        aria-label={mode === "comparer" ? `Droite graduée avec les multiples de ${m} en bleu et les multiples de ${mp} en violet` : `Droite graduée de ${-R} à ${R} avec les éléments de l'ensemble marqués`}
        onClick={clic}
      >
        <line x1={MARGE - 8} y1={AXE} x2={largeur - MARGE + 8} y2={AXE} stroke="#1e2b6a" strokeWidth={2.5} strokeLinecap="round" />
        {entiers.map((v) => {
          const dansE = mode === "contre" ? appartient(v) : false;
          const long = v % 5 === 0;
          return (
            <g key={v}>
              <line x1={X(v)} y1={AXE - (long ? 7 : 4)} x2={X(v)} y2={AXE + (long ? 7 : 4)} stroke={v === 0 ? "#1e2b6a" : "#94a3b8"} strokeWidth={v === 0 ? 3 : 1.2} />
              {v % pasEt === 0 && mode !== "contre" && (
                <text x={X(v)} y={AXE + 22} textAnchor="middle" fontSize={11} fontWeight={v === 0 ? 800 : 500} fill={v === 0 ? "#1e2b6a" : "#64748b"}>
                  {txt(v)}
                </text>
              )}
              {mode === "contre" &&
                (dansE ? (
                  <circle cx={X(v)} cy={AXE - 20} r={4.5} fill={Palette.vert} />
                ) : (
                  <path d={`M ${X(v) - 3.5} ${AXE - 23.5} L ${X(v) + 3.5} ${AXE - 16.5} M ${X(v) + 3.5} ${AXE - 23.5} L ${X(v) - 3.5} ${AXE - 16.5}`} stroke={Palette.rose} strokeWidth={1.6} strokeLinecap="round" />
                ))}
              {mode === "contre" && v % pasEt === 0 && v % 2 === 0 && (
                <text x={X(v)} y={AXE + 22} textAnchor="middle" fontSize={11} fill="#64748b">
                  {txt(v)}
                </text>
              )}
            </g>
          );
        })}

        {mode === "test" &&
          entiers
            .filter((v) => dansMZ(m, v))
            .map((v) => (
              <g key={`e${v}`}>
                <line x1={X(v)} y1={AXE - 8} x2={X(v)} y2={AXE - 28} stroke={Palette.bleu} strokeWidth={1.2} opacity={0.5} />
                <circle cx={X(v)} cy={AXE - 32} r={m === 1 ? 3.5 : 5.5} fill={Palette.bleu} opacity={0.85} />
                {m >= 2 && (v / m) % pasLabel === 0 && (
                  <text x={X(v)} y={AXE - 44} textAnchor="middle" fontSize={11} fontWeight={700} fill={Palette.bleu}>
                    {v === 0 ? "0" : `${txt(v / m)}×${m}`}
                  </text>
                )}
              </g>
            ))}

        {mode === "comparer" && (
          <g>
            {entiers.filter((v) => dansMZ(m, v)).map((v) => (
              <g key={`a${v}`}>
                <circle cx={X(v)} cy={AXE - 30} r={m <= 1 ? 3.5 : 5.5} fill={Palette.bleu} />
                {!appartient(v) && (
                  <path d={`M ${X(v) - 5} ${AXE + 45} L ${X(v) + 5} ${AXE + 55} M ${X(v) + 5} ${AXE + 45} L ${X(v) - 5} ${AXE + 55}`} stroke={Palette.rose} strokeWidth={2.5} strokeLinecap="round" />
                )}
              </g>
            ))}
            {entiers.filter((v) => dansMZ(mp, v)).map((v) => (
              <rect key={`b${v}`} x={X(v) - (mp <= 1 ? 3 : 5)} y={AXE + 50 - (mp <= 1 ? 3 : 5)} width={mp <= 1 ? 6 : 10} height={mp <= 1 ? 6 : 10} rx={1.5} fill={Palette.violet} opacity={0.9} />
            ))}
            <text x={MARGE} y={AXE - 52} fontSize={13} fontWeight={800} fill={Palette.bleu}>
              ● {m}ℤ
            </text>
            <text x={MARGE} y={AXE + 80} fontSize={13} fontWeight={800} fill={Palette.violet}>
              ■ {mp}ℤ
            </text>
          </g>
        )}

        {mode !== "comparer" && sauts.map((s, i) => {
          const x1 = X(s.de);
          const x2 = X(s.vers);
          if (x1 === x2) return null;
          const couleur = s.symetrie ? Palette.ambre : COULEUR.y;
          const h = s.symetrie ? 70 : Math.min(70, 16 + Math.abs(x2 - x1) * 0.2);
          const xm = (x1 + x2) / 2;
          const y0 = AXE - 12;
          const yc = y0 - 2 * h;
          // Arrondi : l'angle doit s'écrire identiquement côté serveur et côté navigateur (hydratation).
          const sens = Math.round(Math.atan2(y0 - yc, x2 - xm) * (180 / Math.PI));
          return (
            <g key={i} opacity={i === sautCourant ? 1 : 0.45}>
              <path d={`M ${x1} ${y0} Q ${xm} ${yc} ${x2} ${y0}`} fill="none" stroke={couleur} strokeWidth={i === sautCourant ? 3.2 : 2.2} strokeLinecap="round" strokeDasharray={s.symetrie ? "6 4" : undefined} />
              <polygon points="0,0 -9,-4.5 -9,4.5" fill={couleur} transform={`translate(${x2} ${y0}) rotate(${sens})`} />
              {Math.abs(x2 - x1) >= 24 && (
                <text x={xm} y={y0 - h - 5} textAnchor="middle" fontSize={14} fontWeight={800} fill={couleur} stroke="#fff" strokeWidth={3} paintOrder="stroke">
                  {s.etiquette}
                </text>
              )}
            </g>
          );
        })}

        {mode !== "comparer" &&
          marques.map((mq, i) => {
            const niveau = 175 + (i % 3) * 22;
            const mx = X(mq.valeur);
            const c = COULEUR[mq.role];
            return (
              <g key={`${mq.etiquette}-${i}`}>
                <line x1={mx} y1={AXE + 28} x2={mx} y2={niveau - 14} stroke={c} strokeWidth={1.5} strokeDasharray="3 3" opacity={0.7} />
                <Forme role={mq.role} x={mx} y={AXE} />
                <text x={mx} y={niveau + 2} textAnchor="middle" fontSize={13} fontWeight={800} fill={c} stroke="#fff" strokeWidth={3} paintOrder="stroke">
                  {mq.etiquette} = {txt(mq.valeur)}
                </text>
              </g>
            );
          })}

        {mode === "test" && (
          <g role="slider" tabIndex={0} aria-label="Jeton : flèches gauche et droite pour passer à l'élément voisin de l'ensemble" aria-valuenow={Math.round(position)} aria-valuetext={`jeton en ${txt(Math.round(position))}`} onKeyDown={touche} onClick={(e) => e.stopPropagation()} className="outline-none focus-visible:[&>circle:first-child]:stroke-[#d14205]">
            <circle cx={x} cy={AXE} r={19} fill="none" stroke="transparent" strokeWidth={3} />
            <circle cx={x} cy={AXE} r={15} fill="#fff" stroke={Palette.bleu} strokeWidth={4} />
            <text x={x} y={AXE + 4.5} textAnchor="middle" fontSize={Math.abs(Math.round(position)) >= 100 ? 11 : 13} fontWeight={800} fill={Palette.bleu}>
              {txt(Math.round(position))}
            </text>
          </g>
        )}
        {mode === "contre" && (
          <g aria-hidden="true">
            <circle cx={x} cy={AXE} r={14} fill="#fff" stroke={etape.verifie === false ? Palette.rose : Palette.bleu} strokeWidth={4} />
            <text x={x} y={AXE + 4.5} textAnchor="middle" fontSize={13} fontWeight={800} fill={etape.verifie === false ? Palette.rose : Palette.bleu}>
              {txt(Math.round(position))}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}

function lectureNum(l: ReturnType<typeof lireElement>): LectureEntier {
  return l.ok ? { ok: true, valeur: BigInt(l.valeur) } : l;
}

export default function ExpSousGroupes({ exemple }: { exemple?: string }) {
  const initial = presetSG(exemple);
  const [mode, setMode] = useState<ModeSG>(initial.mode);
  const [m, setM] = useState(initial.m);
  const [mp, setMp] = useState(initial.mp);
  const [xTxt, setXTxt] = useState(String(initial.x));
  const [yTxt, setYTxt] = useState(String(initial.y));
  const [xNum, setXNum] = useState(initial.x);
  const [yNum, setYNum] = useState(initial.y);
  const [choix, setChoix] = useState<"x" | "y">("x");
  const [ensId, setEnsId] = useState(initial.ensemble === "naturels" && initial.mode !== "contre" ? "union" : initial.ensemble);
  const [etape, setEtape] = useState<number | null>(null);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_SG.some((e) => e.id === exemple) ? exemple : null);

  const ens = ENSEMBLES.find((e) => e.id === ensId) ?? ENSEMBLES[2];
  const lx = lireElement(xTxt, m, "x");
  const ly = lireElement(yTxt, m, "y");

  const etapes: EtapeSG[] =
    mode === "test"
      ? etapesTest(m, xNum, yNum)
      : mode === "contre"
        ? etapesContreExemple(ens)
        : [{ position: 0, tex: `${m}\\mathbb{Z}\\ \\text{et}\\ ${mp}\\mathbb{Z}`, explication: comparerSG(m, mp).phrase, marques: [] }];
  const n = etapes.length;
  const courante = Math.min(Math.max(etape ?? n - 1, 0), n - 1);
  const e = etapes[courante];
  const sauts = etapes.slice(0, courante + 1).flatMap((s) => (s.saut ? [s.saut] : []));
  const bornePos = Math.max(...etapes.flatMap((s) => [Math.abs(s.position), ...s.marques.map((k) => Math.abs(k.valeur))]), 0);
  const R = Math.max(24, Math.ceil((bornePos + Math.max(m, 4)) / 6) * 6);
  const position = useValeurAnimee(e.position);
  const lecture = useLecture(n, courante, (k) => setEtape(k), vitesse);

  const appartient = mode === "contre" ? ens.appartient : (v: number) => dansMZ(mp, v);
  const cfg: ConfigFigure = { mode, m, mp, appartient };

  const appliquer = (p: Omit<PresetSG, "id" | "libelle">, id: string | null) => {
    lecture.arreter();
    setMode(p.mode);
    setM(p.m);
    setMp(p.mp);
    setXTxt(String(p.x));
    setYTxt(String(p.y));
    setXNum(p.x);
    setYNum(p.y);
    setEnsId(p.ensemble === "naturels" && p.mode !== "contre" ? "union" : p.ensemble);
    setEtape(null);
    setExempleActif(id);
  };
  const reinitialiser = () => appliquer(exempleActif ? presetSG(exempleActif) : initial, exempleActif);
  const aller = (k: number) => {
    lecture.arreter();
    setEtape(Math.max(0, Math.min(n - 1, k)));
  };
  const changerM = (v: number) => {
    lecture.arreter();
    const mm = Math.max(0, Math.min(M_MAX, Math.round(v)));
    setM(mm);
    const sx = elementLePlusProche(mm, xNum);
    const sy = elementLePlusProche(mm, yNum);
    setXNum(sx);
    setYNum(sy);
    setXTxt(String(sx));
    setYTxt(String(sy));
    setEtape(null);
    setExempleActif(null);
  };
  const saisir = (qui: "x" | "y", t: string) => {
    lecture.arreter();
    (qui === "x" ? setXTxt : setYTxt)(t);
    const l = lireElement(t, m, qui);
    if (l.ok) (qui === "x" ? setXNum : setYNum)(l.valeur);
    setEtape(null);
  };
  const placer = (v: number) => saisir(choix, String(v));

  const Z = `${m}\\mathbb{Z}`;
  const ensembleTex = m === 0 ? `0\\mathbb{Z}=\\{0\\}` : `${Z}=\\{\\dots,${-3 * m},${-2 * m},${-m},0,${m},${2 * m},${3 * m},\\dots\\}`;
  const viol = mode === "contre" ? chercherViolation(ens.appartient) : null;
  const cmp = comparerSG(m, mp);

  const guides: GuideDef[] = [
    {
      id: "stable",
      titre: "mℤ est stable par addition",
      consigne: <>Règle m = 3, x = 6 et y = −9, puis avance étape par étape jusqu&apos;à la somme.</>,
      essayer: () => appliquer({ mode: "test", m: 3, x: 6, y: -9, mp: 3, ensemble: "union" }, null),
      question: <>Où arrive le jeton après le saut de y ? Ce nombre est-il encore dans 3ℤ ? Pourquoi ?</>,
      reponse: <>Il arrive en −3 = 3 × (−1). Quand on ajoute deux multiples de 3, on peut factoriser : 3 × 2 + 3 × (−3) = 3 × (2 + (−3)) : c&apos;est toujours un multiple de 3.</>,
    },
    {
      id: "zero",
      titre: "Le cas m = 0",
      consigne: <>Règle m = 0 avec le curseur et regarde l&apos;ensemble 0ℤ.</>,
      essayer: () => appliquer({ mode: "test", m: 0, x: 0, y: 0, mp: 3, ensemble: "union" }, null),
      question: <>Combien d&apos;éléments contient 0ℤ ? Est-ce quand même un sous-groupe ?</>,
      reponse: <>Un seul : 0. Et 0 + 0 = 0, −0 = 0 : l&apos;ensemble {"{0}"} contient 0 et est stable, c&apos;est le plus petit sous-groupe de ℤ.</>,
    },
    {
      id: "contre",
      titre: "Un ensemble qui n'est pas un sous-groupe",
      consigne: <>Choisis « Contre-exemples », ensemble 2ℤ ∪ 3ℤ, et avance jusqu&apos;à la dernière étape.</>,
      essayer: () => appliquer({ mode: "contre", m: 2, x: 4, y: 6, mp: 3, ensemble: "union" }, null),
      question: <>Quels éléments de E sont additionnés, et où atterrit la somme ?</>,
      reponse: <>La somme sort de E : par exemple 2 + 3 = 5, qui n&apos;est multiple ni de 2 ni de 3. Un seul contre-exemple suffit pour dire que E n&apos;est pas un sous-groupe.</>,
    },
    {
      id: "oppose",
      titre: "ℕ n'est pas un sous-groupe de ℤ",
      consigne: <>Choisis « Contre-exemples » et l&apos;ensemble ℕ, puis avance jusqu&apos;à la fin.</>,
      essayer: () => appliquer({ mode: "contre", m: 2, x: 4, y: 6, mp: 3, ensemble: "naturels" }, null),
      question: <>ℕ est stable par addition. Quel critère échoue alors ?</>,
      reponse: <>Le passage à l&apos;opposé : 1 est dans ℕ mais −1 n&apos;y est pas. Il faut les trois critères : 0, la somme et l&apos;opposé.</>,
    },
    {
      id: "inclusion",
      titre: "Comparer mℤ et m'ℤ",
      consigne: <>Choisis « Comparer », règle m = 6 et m&apos; = 3, puis échange : m = 3 et m&apos; = 6.</>,
      essayer: () => appliquer({ mode: "comparer", m: 6, x: 6, y: 0, mp: 3, ensemble: "union" }, null),
      question: <>Dans quel cas tous les points bleus sont-ils aussi violets ? Quelle relation entre 6 et 3 ?</>,
      reponse: <>Pour m = 6 et m&apos; = 3 : 3 divise 6, donc 6ℤ ⊂ 3ℤ. Dans l&apos;autre sens, 3 est dans 3ℤ mais pas dans 6ℤ (croix rose). L&apos;inclusion mℤ ⊂ m&apos;ℤ équivaut à « m&apos; divise m ».</>,
    },
  ];

  const modes: Array<{ id: ModeSG; libelle: string }> = [
    { id: "test", libelle: "Test de stabilité" },
    { id: "contre", libelle: "Contre-exemples" },
    { id: "comparer", libelle: "Comparer mℤ et m'ℤ" },
  ];

  return (
    <PanneauExperience
      titre="Sous-groupes de ℤ"
      observe="L'ensemble mℤ des multiples de m se dessine sur la droite. On choisit deux de ses éléments et on regarde où atterrissent leur somme, leur différence et leur opposé : ils restent toujours dans mℤ, contrairement aux ensembles qui ne sont pas des sous-groupes."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_SG} actif={exempleActif} onChoisir={(id) => appliquer(presetSG(id), id)} />}
      outils={
        <BarreOutils
          onReinitialiser={reinitialiser}
          pas={n > 1 ? { etape: courante, nbEtapes: n, onPrecedent: () => aller(courante - 1), onSuivant: () => aller(courante + 1) } : undefined}
          lecture={n > 1 ? lecture : undefined}
          vitesse={vitesse}
          onVitesse={setVitesse}
        />
      }
      resultats={
        <>
          <Resultats>
            {mode === "test" && (
              <>
                <Tex expr={ensembleTex} bloc />
                <div className="flex flex-wrap gap-2">
                  {[
                    { t: `0\\in ${Z}`, ok: dansMZ(m, 0), c: Palette.gris },
                    { t: `${xNum}+${yNum < 0 ? `(${yNum})` : yNum}=${xNum + yNum}\\in ${Z}`, ok: dansMZ(m, xNum + yNum), c: Palette.orange },
                    { t: `${xNum}-${yNum < 0 ? `(${yNum})` : yNum}=${xNum - yNum}\\in ${Z}`, ok: dansMZ(m, xNum - yNum), c: Palette.orange },
                    { t: `-${xNum < 0 ? `(${xNum})` : xNum}=${-xNum}\\in ${Z}`, ok: dansMZ(m, -xNum), c: Palette.ambre },
                  ].map((k) => (
                    <span key={k.t} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border bg-white px-2.5 py-1" style={{ borderColor: k.c }}>
                      <span aria-hidden="true" className={`font-extrabold ${k.ok ? "text-emerald-600" : "text-rose-600"}`}>{k.ok ? "✓" : "✗"}</span>
                      <Tex expr={k.t} />
                      <span className="sr-only">{k.ok ? "vrai" : "faux"}</span>
                    </span>
                  ))}
                </div>
                <p className="m-0 font-semibold text-emerald-800">Les quatre vérifications réussissent : {m}ℤ contient 0 et est stable par somme, différence et opposé. C&apos;est un sous-groupe de ℤ.</p>
              </>
            )}
            {mode === "contre" && (
              <>
                <Tex expr={`E=${ens.tex}`} bloc />
                <p className="m-0 font-semibold text-rose-800">
                  {viol ? (viol.critere === "zero" ? `✗ E ne contient pas 0 : ce n'est pas un sous-groupe de ℤ.` : viol.critere === "somme" ? `✗ ${txt(viol.x)} ∈ E et ${txt(viol.y)} ∈ E, mais ${txt(viol.x)} + ${txt(viol.y)} = ${txt(viol.resultat)} ∉ E : E n'est pas un sous-groupe de ℤ.` : `✗ ${txt(viol.x)} ∈ E mais son opposé ${txt(viol.resultat)} ∉ E : E n'est pas un sous-groupe de ℤ.`) : "E vérifie les critères sur la fenêtre testée."}
                </p>
              </>
            )}
            {mode === "comparer" && (
              <>
                <Tex expr={cmp.inclus ? `${m}\\mathbb{Z}\\subset ${mp}\\mathbb{Z}` : `${m}\\mathbb{Z}\\not\\subset ${mp}\\mathbb{Z}`} bloc />
                <p className={`m-0 font-semibold ${cmp.inclus ? "text-emerald-800" : "text-rose-800"}`}>
                  {cmp.inclus ? "✓ " : "✗ "}
                  {cmp.phrase}
                </p>
              </>
            )}
            {mode !== "comparer" && <p className="m-0 leading-relaxed">{e.explication}</p>}
          </Resultats>
          {n > 1 && <ZoneEtapes etapes={etapes.map((s) => ({ tex: s.tex, texte: s.explication }))} courante={courante} onChoisir={aller} />}
        </>
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiSG} />}
    >
      <div role="radiogroup" aria-label="Type d'expérience" className="flex flex-wrap gap-2">
        {modes.map((k) => (
          <button
            key={k.id}
            type="button"
            role="radio"
            aria-checked={mode === k.id}
            onClick={() => {
              lecture.arreter();
              setMode(k.id);
              setEtape(null);
              setExempleActif(null);
            }}
            className={`min-h-11 rounded-xl border px-3 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${mode === k.id ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-sky-200 bg-sky-50 text-fh-bleu-vif hover:bg-sky-100"}`}
          >
            {k.libelle}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-3">
        {mode !== "contre" && (
          <div className="min-w-[10rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.bleu }}>
            <Curseur etiquette={`Entier m (de 0 à ${M_MAX})`} valeur={m} min={0} max={M_MAX} pas={1} decimales={0} onChange={changerM} />
          </div>
        )}
        {mode === "comparer" && (
          <div className="min-w-[10rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.violet }}>
            <Curseur etiquette={`Entier m' (de 0 à ${M_MAX})`} valeur={mp} min={0} max={M_MAX} pas={1} decimales={0} onChange={(v) => { lecture.arreter(); setMp(Math.max(0, Math.min(M_MAX, Math.round(v)))); setExempleActif(null); }} />
          </div>
        )}
        {mode === "test" && (
          <>
            <div className="min-w-[8.5rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.bleu }}>
              <ChampEntier etiquette={`Élément x de ${m}ℤ`} valeur={xTxt} onChange={(t) => saisir("x", t)} lecture={lectureNum(lx)} />
            </div>
            <div className="min-w-[8.5rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.violet }}>
              <ChampEntier etiquette={`Élément y de ${m}ℤ`} valeur={yTxt} onChange={(t) => saisir("y", t)} lecture={lectureNum(ly)} />
            </div>
            <div role="radiogroup" aria-label="Élément placé par un clic sur la droite" className="flex gap-2">
              {(["x", "y"] as const).map((q) => (
                <button
                  key={q}
                  type="button"
                  role="radio"
                  aria-checked={choix === q}
                  onClick={() => setChoix(q)}
                  className={`min-h-11 min-w-11 rounded-xl border px-3 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${choix === q ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-sky-200 bg-sky-50 text-fh-bleu-vif hover:bg-sky-100"}`}
                >
                  Clic → {q}
                </button>
              ))}
            </div>
          </>
        )}
        {mode === "contre" && (
          <div role="radiogroup" aria-label="Ensemble à tester" className="flex flex-wrap gap-2">
            {ENSEMBLES.map((k) => (
              <button
                key={k.id}
                type="button"
                role="radio"
                aria-checked={ensId === k.id}
                onClick={() => {
                  lecture.arreter();
                  setEnsId(k.id);
                  setEtape(null);
                  setExempleActif(null);
                }}
                className={`min-h-11 rounded-xl border px-3 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${ensId === k.id ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-sky-200 bg-sky-50 text-fh-bleu-vif hover:bg-sky-100"}`}
              >
                {k.libelle}
              </button>
            ))}
          </div>
        )}
      </div>
      {mode === "test" && !lx.ok && <Message type="erreur">{lx.erreur}</Message>}
      {mode === "test" && !ly.ok && <Message type="erreur">{ly.erreur}</Message>}
      <Figure cfg={cfg} etape={e} sauts={sauts} R={R} position={position} onPlacer={placer} />
      <LegendePalette
        items={
          mode === "test"
            ? [
                { couleur: Palette.bleu, libelle: `éléments de ${m}ℤ et x (rond)`, forme: "rond" },
                { couleur: Palette.violet, libelle: "y (carré)", forme: "carre" },
                { couleur: Palette.orange, libelle: "résultat (losange)", forme: "losange" },
                { couleur: Palette.ambre, libelle: "opposé (triangle)" },
              ]
            : mode === "contre"
              ? [
                  { couleur: Palette.vert, libelle: "élément de E (rond vert)", forme: "rond" },
                  { couleur: Palette.rose, libelle: "n'est pas dans E (croix rose)", forme: "carre" },
                  { couleur: Palette.orange, libelle: "résultat (losange)", forme: "losange" },
                ]
              : [
                  { couleur: Palette.bleu, libelle: `multiples de ${m} (rond)`, forme: "rond" },
                  { couleur: Palette.violet, libelle: `multiples de ${mp} (carré)`, forme: "carre" },
                  { couleur: Palette.rose, libelle: "absent de m'ℤ (croix)", forme: "losange" },
                ]
        }
      />
      {mode === "test" && <p className="m-0 text-xs text-fh-ardoise/70">Astuce : touche un point bleu de la droite pour placer {choix} (choisis x ou y avec les boutons « Clic »). Seuls les éléments de {m}ℤ sont proposés.</p>}
    </PanneauExperience>
  );
}
