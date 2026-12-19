"use client";

import { useEffect, useState } from "react";
import type { LectureEntier } from "@/lib/arithmetique";

import {
  EXEMPLES_HORLOGE,
  LIMITE_DEPL,
  MAX_DEPLACEMENTS,
  N_MAX,
  N_MIN,
  genererDefiHorloge,
  heure12,
  lireEntierHorloge,
  lireModule,
  planCumul,
  planDeux,
  planDouze,
  presetHorloge,
  reste,
  txt,
  verifierDefiHorloge,
  type AiguilleH,
  type EtapeHorloge,
  type ModeHorloge,
  type PresetHorloge,
} from "@/lib/laboArith/horloge";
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
  ZoneEtapes,
  useLecture,
  useValeurAnimee,
  type DefiGenere,
  type GuideDef,
  type Vitesse,
} from "./commun";

const CX = 160;
const CY = 160;
const R_GRAD = 118;

function defiHorloge(graine: number): DefiGenere {
  const d = genererDefiHorloge(graine);
  return { enonce: d.enonce, type: d.type, choix: d.choix, indice: d.indice, verifier: (rep) => verifierDefiHorloge(d, rep) };
}

const enChamp = (l: ReturnType<typeof lireEntierHorloge>): LectureEntier => (l.ok ? { ok: true, valeur: BigInt(l.valeur) } : l);

const MODES: ReadonlyArray<{ id: ModeHorloge; libelle: string }> = [
  { id: "cumul", libelle: "Déplacements cumulés" },
  { id: "deux", libelle: "Addition de deux heures" },
  { id: "douze", libelle: "Horloge à 12 h" },
];

const STYLE_AIGUILLE: Record<AiguilleH["id"], { couleur: string; longueur: number; etiquette: string }> = {
  main: { couleur: Palette.bleu, longueur: 76, etiquette: "" },
  h1: { couleur: Palette.bleu, longueur: 72, etiquette: "h₁" },
  h2: { couleur: Palette.violet, longueur: 54, etiquette: "h₂" },
  res: { couleur: Palette.orange, longueur: 80, etiquette: "h₁+h₂" },
};

function polaire(deg: number, r: number): { x: number; y: number } {
  const a = (deg * Math.PI) / 180;
  // Arrondi : évite les écarts de dernier chiffre entre serveur et navigateur (erreur d'hydratation).
  const arr = (v: number) => Math.round(v * 100) / 100;
  return { x: arr(CX + r * Math.sin(a)), y: arr(CY - r * Math.cos(a)) };
}

/** Aiguille animée : sa valeur cumulée glisse (rotation continue, sans saut au passage par 0). `depuis` donne la position de départ au premier affichage. */
function Aiguille({ id, valeur, depuis, n, etiquette }: { id: AiguilleH["id"]; valeur: number; depuis?: number; n: number; etiquette: string }) {
  const [pret, setPret] = useState(depuis === undefined);
  useEffect(() => {
    if (pret) return;
    const f = requestAnimationFrame(() => setPret(true));
    return () => cancelAnimationFrame(f);
  }, [pret]);
  const v = useValeurAnimee(pret ? valeur : (depuis ?? valeur), 750);
  const s = STYLE_AIGUILLE[id];
  const deg = (360 * v) / n;
  const bout = CY - s.longueur;
  const tip =
    id === "h1" ? (
      <polygon points={`${CX},${bout - 8} ${CX + 8},${bout + 6} ${CX - 8},${bout + 6}`} fill={s.couleur} stroke="#fff" strokeWidth={1.5} />
    ) : id === "h2" ? (
      <rect x={CX - 6.5} y={bout - 6.5} width={13} height={13} rx={2} fill={s.couleur} stroke="#fff" strokeWidth={1.5} />
    ) : id === "res" ? (
      <rect x={CX - 6.5} y={bout - 6.5} width={13} height={13} rx={2} fill={s.couleur} stroke="#fff" strokeWidth={1.5} transform={`rotate(45 ${CX} ${bout})`} />
    ) : (
      <circle cx={CX} cy={bout} r={7.5} fill={s.couleur} stroke="#fff" strokeWidth={1.5} />
    );
  const p = polaire(deg, s.longueur - 18);
  return (
    <g>
      <g transform={`rotate(${deg} ${CX} ${CY})`}>
        <line x1={CX} y1={CY} x2={CX} y2={bout} stroke={s.couleur} strokeWidth={5} strokeLinecap="round" />
        {tip}
      </g>
      {etiquette && (
        <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize={12} fontWeight={800} fill={s.couleur} stroke="#fff" strokeWidth={3} paintOrder="stroke">
          {etiquette}
        </text>
      )}
    </g>
  );
}

function Arc({ de, vers, n }: { de: number; vers: number; n: number }) {
  const r = 62;
  const a0 = (360 * de) / n;
  const a1 = (360 * vers) / n;
  const sweep = a1 - a0;
  if (sweep === 0) return null;
  const p0 = polaire(a0, r);
  const p1 = polaire(a1, r);
  const plein = Math.abs(sweep) >= 359.99;
  const mid = polaire(a0 + 180 * Math.sign(sweep), r);
  const d = plein
    ? `M ${p0.x} ${p0.y} A ${r} ${r} 0 1 ${sweep > 0 ? 1 : 0} ${mid.x} ${mid.y} A ${r} ${r} 0 1 ${sweep > 0 ? 1 : 0} ${p1.x} ${p1.y}`
    : `M ${p0.x} ${p0.y} A ${r} ${r} 0 ${Math.abs(sweep) > 180 ? 1 : 0} ${sweep > 0 ? 1 : 0} ${p1.x} ${p1.y}`;
  const t = (a1 * Math.PI) / 180;
  const dir = (Math.atan2(sweep > 0 ? Math.sin(t) : -Math.sin(t), sweep > 0 ? Math.cos(t) : -Math.cos(t)) * 180) / Math.PI;
  return (
    <g>
      <path d={d} fill="none" stroke={Palette.orange} strokeWidth={6} strokeLinecap="round" opacity={0.5} />
      <polygon points="0,0 -12,-7 -12,7" fill={Palette.orange} transform={`translate(${p1.x} ${p1.y}) rotate(${dir})`} />
    </g>
  );
}

interface PropsCadran {
  n: number;
  mode: ModeHorloge;
  etape: EtapeHorloge;
  /** Position de départ des aiguilles résultat (pour l'animation d'apparition). */
  depuis?: number;
  onChoisir?: (r: number) => void;
}

function Cadran({ n, mode, etape, depuis, onChoisir }: PropsCadran) {
  const dense = n > 16;
  const visites = new Set(etape.trace);
  return (
    <svg viewBox="0 0 320 320" role="group" aria-label={`Cadran modulo ${n}. Position : graduation ${mode === "douze" ? heure12(etape.reste) : etape.reste}.`} className="mx-auto block h-auto w-full max-w-[420px]">
      <circle cx={CX} cy={CY} r={R_GRAD + 8} fill="#f8fbff" stroke="#bfdbfe" strokeWidth={3} />
      {Array.from({ length: n }, (_, g) => {
        const deg = (360 * g) / n;
        const p0 = polaire(deg, R_GRAD - 8);
        const p1 = polaire(deg, R_GRAD + 4);
        const pt = polaire(deg, R_GRAD - 22);
        const actif = etape.reste === g;
        const vu = visites.has(g);
        const etiquette = mode === "douze" ? heure12(g) : g;
        return (
          <g
            key={g}
            onClick={onChoisir ? () => onChoisir(g) : undefined}
            style={onChoisir ? { cursor: "pointer" } : undefined}
            role={onChoisir ? "button" : undefined}
            tabIndex={onChoisir ? 0 : undefined}
            aria-label={onChoisir ? `Aller à la graduation ${etiquette} en avançant` : undefined}
            onKeyDown={onChoisir ? (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); onChoisir(g); } } : undefined}
          >
            <circle cx={pt.x} cy={pt.y} r={18} fill="transparent" />
            <line x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke="#475569" strokeWidth={g === 0 ? 3.5 : 2} strokeLinecap="round" />
            {vu && <circle cx={pt.x} cy={pt.y} r={dense ? 8.5 : 11} fill="none" stroke={Palette.vert} strokeWidth={2.5} strokeDasharray={actif ? undefined : "3 2"} />}
            {actif && <circle cx={pt.x} cy={pt.y} r={dense ? 8.5 : 11} fill={Palette.orange} opacity={0.18} />}
            <text x={pt.x} y={pt.y + (dense ? 4 : 5)} textAnchor="middle" fontSize={dense ? 11 : 14} fontWeight={actif ? 800 : 600} fill={actif ? Palette.orange : "#334155"}>
              {etiquette}
            </text>
          </g>
        );
      })}
      {etape.arc && <Arc de={etape.arc.de} vers={etape.arc.vers} n={n} />}
      {etape.aiguilles.map((a) => (
        <Aiguille key={a.id} id={a.id} valeur={a.valeur} depuis={a.id === "res" ? depuis : undefined} n={n} etiquette="" />
      ))}
      <circle cx={CX} cy={CY} r={7} fill="#1e2b6a" stroke="#fff" strokeWidth={2} />
    </svg>
  );
}

export default function ExpHorloge({ exemple }: { exemple?: string }) {
  const initial = presetHorloge(exemple);
  const [mode, setMode] = useState<ModeHorloge>(initial.mode);
  const [n, setN] = useState(initial.n);
  const [nTxt, setNTxt] = useState(String(initial.n));
  const [departTxt, setDepartTxt] = useState(String(initial.depart));
  const [moves, setMoves] = useState<number[]>(initial.moves);
  const [kTxt, setKTxt] = useState("3");
  const [h1Txt, setH1Txt] = useState(String(initial.h1));
  const [h2Txt, setH2Txt] = useState(String(initial.h2));
  const [heureTxt, setHeureTxt] = useState(String(initial.heure));
  const [dureeTxt, setDureeTxt] = useState(String(initial.duree));
  const [etape, setEtape] = useState<number | null>(null);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [info, setInfo] = useState<string | null>(null);
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_HORLOGE.some((e) => e.id === exemple) ? exemple : null);

  const nEff = mode === "douze" ? 12 : n;
  const val = (t: string, defaut = 0) => {
    const l = lireEntierHorloge(t);
    return l.ok ? l.valeur : defaut;
  };
  const departL = lireEntierHorloge(departTxt);
  const depart = reste(departL.ok ? departL.valeur : 0, nEff);
  const h1 = val(h1Txt);
  const h2 = val(h2Txt);
  const heure = val(heureTxt);
  const duree = val(dureeTxt);

  const plan = mode === "cumul" ? planCumul(nEff, depart, moves) : mode === "deux" ? planDeux(nEff, h1, h2) : planDouze(heure, duree);
  const nb = plan.length;
  const courante = Math.min(Math.max(etape ?? nb - 1, 0), nb - 1);
  const e = plan[courante];
  const lecture = useLecture(nb, courante, (k) => setEtape(k), vitesse);
  const depuis = mode === "deux" ? h1 : mode === "douze" ? reste(heure, 12) : undefined;

  const appliquer = (p: PresetHorloge, id: string | null) => {
    lecture.arreter();
    setMode(p.mode);
    setN(p.n);
    setNTxt(String(p.n));
    setDepartTxt(String(p.depart));
    setMoves(p.moves);
    setH1Txt(String(p.h1));
    setH2Txt(String(p.h2));
    setHeureTxt(String(p.heure));
    setDureeTxt(String(p.duree));
    setEtape(null);
    setInfo(null);
    setExempleActif(id);
  };
  const reinitialiser = () => appliquer(presetHorloge(exempleActif ?? exemple), exempleActif);
  const changer = (fn: () => void) => {
    lecture.arreter();
    fn();
    setEtape(null);
    setInfo(null);
    setExempleActif(null);
  };
  const ajouter = (k: number) => {
    if (moves.length >= MAX_DEPLACEMENTS && courante >= moves.length) {
      setInfo(`Tu as déjà enchaîné ${MAX_DEPLACEMENTS} déplacements : clique sur Réinitialiser pour recommencer.`);
      return;
    }
    lecture.arreter();
    setInfo(courante < moves.length ? "Tu as modifié le passé : les déplacements qui suivaient cette étape ont été effacés." : null);
    setMoves([...moves.slice(0, courante), k]);
    setEtape(null);
    setExempleActif(null);
  };
  const changerN = (t: string) => {
    lecture.arreter();
    setNTxt(t);
    const l = lireModule(t);
    if (l.ok) setN(l.valeur);
    setEtape(null);
    setExempleActif(null);
  };
  const changerMode = (m: ModeHorloge) => changer(() => setMode(m));
  const kL = lireEntierHorloge(kTxt);
  const nL = lireModule(nTxt);
  const cumul = mode === "cumul";

  const guides: GuideDef[] = [
    {
      id: "boucle",
      titre: "Les positions se répètent",
      consigne: <>Choisis l&apos;exemple « +5 trois fois (mod 7) » et avance étape par étape.</>,
      essayer: () => appliquer(presetHorloge("sept"), "sept"),
      question: <>Sur quelles graduations s&apos;arrête l&apos;aiguille ? Que vaut la somme cumulée à la fin ?</>,
      reponse: (
        <>
          Elle passe par 0, 5, 3, 1 : la somme vaut 15 = 7 × 2 + 1, donc <Tex expr="15 \equiv 1 \pmod{7}" />. L&apos;aiguille a fait 2 tours complets, c&apos;est le quotient de 15 par 7, et la graduation 1 est le reste.
        </>
      ),
    },
    {
      id: "tour",
      titre: "Un tour complet ne change rien",
      consigne: <>Règle le module sur 6, puis clique sur « +n » (avancer d&apos;un tour) plusieurs fois.</>,
      essayer: () => appliquer({ ...presetHorloge("sept"), id: "x", libelle: "x", n: 6, moves: [6, 6, 6] }, null),
      question: <>Sur quelle graduation l&apos;aiguille revient-elle ? Que compte le compteur de tours ?</>,
      reponse: <>Elle revient toujours sur la même graduation : ajouter n ne change pas le reste, <Tex expr="x + n \equiv x \pmod{n}" />. Seul le nombre de tours complets (le quotient) augmente de 1 à chaque fois.</>,
    },
    {
      id: "recul",
      titre: "Reculer : les entiers négatifs",
      consigne: <>Choisis « Reculer : 3 − 5 (mod 8) » et observe le sens de rotation.</>,
      essayer: () => appliquer(presetHorloge("recul"), "recul"),
      question: <>Sur quelle graduation arrive-t-on ? Combien vaut le quotient ?</>,
      reponse: <>3 − 5 = −2 = 8 × (−1) + 6 : l&apos;aiguille recule, repasse par 0 en sens inverse et s&apos;arrête sur la graduation 6, avec un quotient de −1. Le reste est toujours entre 0 et 7, même pour un nombre négatif : <Tex expr="-2 \equiv 6 \pmod{8}" />.</>,
    },
    {
      id: "douze",
      titre: "9 h + 5 h = 2 h",
      consigne: <>Choisis l&apos;exemple « 9 h + 5 h » dans le mode « Horloge à 12 h ».</>,
      essayer: () => appliquer(presetHorloge("douze"), "douze"),
      question: <>Pourquoi 9 + 5 = 14 s&apos;affiche-t-il 2 h sur le cadran ?</>,
      reponse: <>Le cadran n&apos;a que 12 graduations : 14 = 12 × 1 + 2, on retire un tour complet de 12 heures. Donc <Tex expr="14 \equiv 2 \pmod{12}" /> : 9 h + 5 h = 2 h.</>,
    },
  ];

  const nbTours = e.quotient;

  return (
    <PanneauExperience
      titre="Horloge modulaire"
      observe="Une aiguille avance sur un cadran à n graduations : sa position est le reste de la somme cumulée dans la division par n, et le nombre de tours complets en est le quotient. Tu additionnes des heures, tu recules (entiers négatifs) et tu retrouves l'horloge à 12 h."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_HORLOGE} actif={exempleActif} onChoisir={(id) => appliquer(presetHorloge(id), id)} />}
      outils={
        <BarreOutils
          onReinitialiser={reinitialiser}
          pas={{ etape: courante, nbEtapes: nb, onPrecedent: () => { lecture.arreter(); setEtape(courante - 1); }, onSuivant: () => { lecture.arreter(); setEtape(courante + 1); } }}
          lecture={nb > 1 ? lecture : undefined}
          vitesse={vitesse}
          onVitesse={setVitesse}
        />
      }
      resultats={
        <>
          <Resultats>
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex min-h-9 items-center rounded-lg border-2 bg-white px-2.5 py-1" style={{ borderColor: Palette.orange }}>
                <Tex expr={`${e.total} \\equiv ${e.reste} \\pmod{${nEff}}`} />
              </span>
              <span className="inline-flex min-h-9 items-center rounded-lg border bg-white px-2.5 py-1" style={{ borderColor: Palette.bleu }}>
                <Tex expr={`${e.total} = ${nEff}\\times ${e.quotient < 0 ? `(${e.quotient})` : e.quotient} + ${e.reste}`} />
              </span>
            </div>
            <p className="m-0 leading-relaxed">
              Position : <strong style={{ color: Palette.orange }}>graduation {mode === "douze" ? `${heure12(e.reste)} (soit ${heure12(e.reste)} h)` : e.reste}</strong> (le reste). Tours complets : <strong style={{ color: Palette.bleu }}>{txt(nbTours)}</strong> (le quotient{nbTours < 0 ? ", négatif car on a reculé" : ""}).
            </p>
            <div className="flex min-w-0 flex-wrap items-center gap-1.5" aria-label="Positions successives">
              <span className="text-xs font-bold uppercase tracking-wide text-fh-ardoise/60">Trace</span>
              {e.trace.map((r, i) => (
                <span key={i} className="flex items-center gap-1.5">
                  {i > 0 && <span aria-hidden="true" className="text-slate-400">→</span>}
                  <span className={`inline-flex h-8 min-w-8 items-center justify-center rounded-full border-2 px-1 text-sm font-bold ${i === e.trace.length - 1 ? "text-white" : "bg-white"}`} style={{ borderColor: Palette.vert, background: i === e.trace.length - 1 ? Palette.vert : undefined, color: i === e.trace.length - 1 ? undefined : Palette.vert }}>
                    {mode === "douze" ? heure12(r) : r}
                  </span>
                </span>
              ))}
            </div>
          </Resultats>
          <ZoneEtapes titre="Étapes du déplacement" etapes={plan.map((s) => ({ tex: s.tex, texte: s.explication }))} courante={courante} onChoisir={(i) => { lecture.arreter(); setEtape(i); }} />
        </>
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiHorloge} />}
    >
      <div role="radiogroup" aria-label="Mode de l'horloge" className="flex flex-wrap gap-2">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            role="radio"
            aria-checked={mode === m.id}
            onClick={() => changerMode(m.id)}
            className={`min-h-11 rounded-xl border px-3 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${mode === m.id ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-sky-200 bg-sky-50 text-fh-bleu-vif hover:bg-sky-100"}`}
          >
            {m.libelle}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-end gap-3">
        {mode !== "douze" && (
          <div className="min-w-[8.5rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.cyan }}>
            <ChampEntier etiquette={`Module n (de ${N_MIN} à ${N_MAX})`} valeur={nTxt} onChange={changerN} lecture={enChamp(nL)} />
          </div>
        )}
        {cumul && (
          <div className="min-w-[8.5rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.bleu }}>
            <ChampEntier etiquette="Graduation de départ" valeur={departTxt} onChange={(t) => changer(() => setDepartTxt(t))} lecture={enChamp(departL)} />
          </div>
        )}
        {mode === "deux" && (
          <>
            <div className="min-w-[8.5rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.bleu }}>
              <ChampEntier etiquette="Première heure h₁" valeur={h1Txt} onChange={(t) => changer(() => setH1Txt(t))} lecture={enChamp(lireEntierHorloge(h1Txt))} />
            </div>
            <div className="min-w-[8.5rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.violet }}>
              <ChampEntier etiquette="Seconde heure h₂" valeur={h2Txt} onChange={(t) => changer(() => setH2Txt(t))} lecture={enChamp(lireEntierHorloge(h2Txt))} />
            </div>
          </>
        )}
        {mode === "douze" && (
          <>
            <div className="min-w-[8.5rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.bleu }}>
              <ChampEntier etiquette="Il est (heure)" valeur={heureTxt} onChange={(t) => changer(() => setHeureTxt(t))} lecture={enChamp(lireEntierHorloge(heureTxt))} />
            </div>
            <div className="min-w-[8.5rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.orange }}>
              <ChampEntier etiquette="Dans … heures (négatif : il y a)" valeur={dureeTxt} onChange={(t) => changer(() => setDureeTxt(t))} lecture={enChamp(lireEntierHorloge(dureeTxt))} />
            </div>
          </>
        )}
      </div>

      {cumul && (
        <div className="flex flex-col gap-2 rounded-xl border border-sky-100 bg-sky-50/60 p-2.5">
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-[8.5rem] max-w-[14rem] flex-1">
              <ChampEntier etiquette={`Déplacement k (de −${LIMITE_DEPL} à ${LIMITE_DEPL})`} valeur={kTxt} onChange={setKTxt} lecture={enChamp(kL)} />
            </div>
            <Bouton variante="plein" disabled={!kL.ok} onClick={() => kL.ok && ajouter(kL.valeur)}>
              Avancer de k
            </Bouton>
          </div>
          <div role="group" aria-label="Déplacements rapides" className="flex flex-wrap gap-2">
            {[
              { k: 1, lib: "+1", aria: "Avancer d'une graduation" },
              { k: 5, lib: "+5", aria: "Avancer de 5 graduations" },
              { k: nEff, lib: "+n", aria: `Avancer d'un tour complet (${nEff} graduations)` },
              { k: -1, lib: "−1", aria: "Reculer d'une graduation" },
            ].map((b) => (
              <button
                key={b.lib}
                type="button"
                aria-label={b.aria}
                onClick={() => ajouter(b.k)}
                className="min-h-11 min-w-11 rounded-xl border border-sky-200 bg-white px-3 text-base font-extrabold text-fh-bleu-vif hover:bg-sky-50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif"
              >
                {b.lib}
              </button>
            ))}
          </div>
        </div>
      )}
      {info && <Message type="info">{info}</Message>}
      {mode === "deux" && (h1 < 0 || h2 < 0) && <Message type="info">Une heure négative se lit en reculant : elle est ramenée sur le cadran par la division euclidienne.</Message>}

      <Cadran n={nEff} mode={mode} etape={e} depuis={depuis} onChoisir={cumul ? (g) => { const k = reste(g - e.reste, nEff); if (k !== 0) ajouter(k); } : undefined} />

      <p className="m-0 text-sm leading-relaxed text-fh-ardoise" aria-live="polite">
        <strong className="text-fh-orange">Étape {courante + 1} : </strong>
        {e.explication}
      </p>
      <LegendePalette
        items={
          mode === "deux"
            ? [
                { couleur: Palette.bleu, libelle: "h₁ (aiguille à pointe triangulaire)", forme: "rond" },
                { couleur: Palette.violet, libelle: "h₂ (pointe carrée)", forme: "carre" },
                { couleur: Palette.orange, libelle: "h₁ + h₂ (pointe en losange)", forme: "losange" },
                { couleur: Palette.vert, libelle: "graduation visitée (anneau vert)", forme: "rond" },
              ]
            : [
                { couleur: Palette.bleu, libelle: cumul ? "aiguille (pointe ronde)" : "heure de départ", forme: "rond" },
                ...(mode === "douze" ? [{ couleur: Palette.orange, libelle: "heure d'arrivée (losange)", forme: "losange" as const }] : [{ couleur: Palette.orange, libelle: "dernier déplacement (arc)", forme: "losange" as const }]),
                { couleur: Palette.vert, libelle: "graduation visitée (anneau vert)", forme: "rond" },
              ]
        }
      />
      <p className="m-0 text-xs text-fh-ardoise/70">{cumul ? "Astuce : clique sur une graduation du cadran pour y envoyer l'aiguille en avançant." : "Astuce : modifie les nombres, ils peuvent être négatifs ou très grands."}</p>
    </PanneauExperience>
  );
}
