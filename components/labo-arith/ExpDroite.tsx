"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import type { LectureEntier } from "@/lib/arithmetique";

import {
  BORNE_MIN,
  EXEMPLES_DROITE,
  LIMITE,
  MODES_DROITE,
  borneAxe,
  comparer,
  construireEtapes,
  genererDefiDroite,
  lireNombreDroite,
  pasEtiquettes,
  presetDe,
  sautsJusqua,
  txt,
  verifierDefiDroite,
  type EtapeDroite,
  type MarqueDroite,
  type ModeDroite,
  type PresetDroite,
  type SautDroite,
} from "@/lib/laboArith/droite";
import {
  BarreOutils,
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

const HAUTEUR = 232;
const AXE = 130;
const MARGE = 26;
const LARGEUR_BASE = 440;

const COULEUR_ROLE: Record<string, string> = {
  a: Palette.bleu,
  b: Palette.violet,
  res: Palette.orange,
  oppose: Palette.ambre,
  zero: Palette.gris,
};

/** Défi de la droite : adapte la génération pure (lib/laboArith/droite.ts) au composant générique Defis. */
function defiDroite(graine: number): DefiGenere {
  const d = genererDefiDroite(graine);
  return {
    enonce: d.enonce,
    type: d.type,
    choix: d.choix,
    indice: d.indice,
    verifier: (rep) => verifierDefiDroite(d, rep),
  };
}

function lecturePourChamp(texte: string): LectureEntier {
  const l = lireNombreDroite(texte);
  return l.ok ? { ok: true, valeur: BigInt(l.valeur) } : l;
}

function Forme({ m, x, y }: { m: MarqueDroite; x: number; y: number }) {
  const c = COULEUR_ROLE[m.role];
  if (m.role === "b") return <rect x={x - 6} y={y - 6} width={12} height={12} rx={2} fill={c} stroke="#fff" strokeWidth={1.5} />;
  if (m.role === "res") return <rect x={x - 6} y={y - 6} width={12} height={12} rx={2} fill={c} stroke="#fff" strokeWidth={1.5} transform={`rotate(45 ${x} ${y})`} />;
  if (m.role === "oppose") return <polygon points={`${x},${y - 8} ${x + 7},${y + 5} ${x - 7},${y + 5}`} fill={c} stroke="#fff" strokeWidth={1.5} />;
  return <circle cx={x} cy={y} r={6.5} fill={c} stroke="#fff" strokeWidth={1.5} />;
}

function Arc({ s, X, courant }: { s: SautDroite; X: (v: number) => number; courant: boolean }) {
  const x1 = X(s.de);
  const x2 = X(s.vers);
  if (x1 === x2) return null;
  const couleur = COULEUR_ROLE[s.role];
  const y0 = AXE - 12;
  const h = s.symetrie ? 78 : Math.min(74, 16 + Math.abs(x2 - x1) * 0.2);
  const xc = (x1 + x2) / 2;
  const yc = y0 - 2 * h;
  const sens = Math.atan2(y0 - yc, x2 - xc) * (180 / Math.PI);
  const large = Math.abs(x2 - x1) >= 22;
  return (
    <g opacity={courant ? 1 : 0.5}>
      <path d={`M ${x1} ${y0} Q ${xc} ${yc} ${x2} ${y0}`} fill="none" stroke={couleur} strokeWidth={courant ? 3.2 : 2.4} strokeLinecap="round" strokeDasharray={s.symetrie ? "6 4" : undefined} />
      <polygon points="0,0 -9,-4.5 -9,4.5" fill={couleur} transform={`translate(${x2} ${y0}) rotate(${sens})`} />
      {large && (
        <text x={xc} y={y0 - h - 5} textAnchor="middle" fontSize={15} fontWeight={800} fill={couleur} stroke="#fff" strokeWidth={3} paintOrder="stroke">
          {s.etiquette}
        </text>
      )}
      <title>{`Saut de ${txt(s.de)} à ${txt(s.vers)}`}</title>
    </g>
  );
}

interface PropsFigure {
  etape: EtapeDroite;
  sauts: SautDroite[];
  R: number;
  zoom: number;
  position: number;
  a: number;
  onPlacer: (v: number) => void;
}

function Figure({ etape, sauts, R, zoom, position, a, onPlacer }: PropsFigure) {
  const largeur = LARGEUR_BASE * zoom;
  const u = (largeur - 2 * MARGE) / (2 * R);
  const X = (v: number) => MARGE + (v + R) * u;
  const pas = pasEtiquettes(u, 28);
  const pasTrait = u >= 5 ? 1 : pas;
  const conteneur = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const x = X(position);

  // Garde le jeton visible quand la droite est zoomée (la droite défile dans son conteneur).
  useEffect(() => {
    const c = conteneur.current;
    if (!c || zoom <= 1) return;
    c.scrollLeft = (x / largeur) * c.scrollWidth - c.clientWidth / 2;
  }, [x, largeur, zoom]);

  const graduations: number[] = [];
  for (let v = -R; v <= R; v++) if (v % pasTrait === 0) graduations.push(v);

  const clic = (ev: MouseEvent<SVGSVGElement>) => {
    const el = svg.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const xvb = ((ev.clientX - r.left) / r.width) * largeur;
    const v = Math.round((xvb - MARGE) / u - R);
    onPlacer(Math.max(-LIMITE, Math.min(LIMITE, v)));
  };
  const touche = (ev: KeyboardEvent<SVGGElement>) => {
    const d = ev.key === "ArrowRight" || ev.key === "ArrowUp" ? 1 : ev.key === "ArrowLeft" || ev.key === "ArrowDown" ? -1 : 0;
    if (d !== 0) {
      ev.preventDefault();
      onPlacer(Math.max(-LIMITE, Math.min(LIMITE, a + d)));
    } else if (ev.key === "Home") {
      ev.preventDefault();
      onPlacer(-LIMITE);
    } else if (ev.key === "End") {
      ev.preventDefault();
      onPlacer(LIMITE);
    }
  };

  const marques = etape.marques.filter((m) => m.role !== "zero");
  const dernierSaut = sauts.length - 1;

  return (
    <div ref={conteneur} className="max-w-full overflow-x-auto rounded-xl border border-sky-100 bg-[#f8fbff]">
      <svg
        ref={svg}
        viewBox={`0 0 ${largeur} ${HAUTEUR}`}
        style={{ width: `${zoom * 100}%`, height: "auto", display: "block", cursor: "pointer" }}
        role="group"
        aria-label={`Droite graduée de ${-R} à ${R}. Le jeton est sur ${Math.round(position)}. Clique sur la droite pour placer le nombre a.`}
        onClick={clic}
      >
        <rect x={MARGE} y={20} width={X(0) - MARGE} height={AXE - 20 + 30} fill="#fff1f2" opacity={0.7} />
        <rect x={X(0)} y={20} width={largeur - MARGE - X(0)} height={AXE - 20 + 30} fill="#ecfdf5" opacity={0.7} />
        <text x={MARGE + 6} y={36} fontSize={13} fontWeight={700} fill={Palette.rose}>
          − négatifs
        </text>
        <text x={largeur - MARGE - 6} y={36} fontSize={13} fontWeight={700} fill={Palette.vert} textAnchor="end">
          positifs +
        </text>
        <line x1={X(0)} y1={20} x2={X(0)} y2={AXE + 30} stroke={Palette.gris} strokeWidth={1} strokeDasharray="3 4" />

        {etape.segment && (
          <g>
            <rect x={X(etape.segment.de)} y={AXE - 5} width={Math.max(2, X(etape.segment.vers) - X(etape.segment.de))} height={10} rx={5} fill={COULEUR_ROLE[etape.segment.role]} opacity={0.35} />
            <text x={(X(etape.segment.de) + X(etape.segment.vers)) / 2} y={AXE - 62} textAnchor="middle" fontSize={15} fontWeight={800} fill={COULEUR_ROLE[etape.segment.role]} stroke="#fff" strokeWidth={3} paintOrder="stroke">
              {etape.segment.etiquette}
            </text>
            <line x1={X(etape.segment.de)} y1={AXE - 52} x2={X(etape.segment.vers)} y2={AXE - 52} stroke={COULEUR_ROLE[etape.segment.role]} strokeWidth={2} />
            <line x1={X(etape.segment.de)} y1={AXE - 57} x2={X(etape.segment.de)} y2={AXE - 47} stroke={COULEUR_ROLE[etape.segment.role]} strokeWidth={2} />
            <line x1={X(etape.segment.vers)} y1={AXE - 57} x2={X(etape.segment.vers)} y2={AXE - 47} stroke={COULEUR_ROLE[etape.segment.role]} strokeWidth={2} />
          </g>
        )}

        <line x1={MARGE - 8} y1={AXE} x2={largeur - MARGE + 8} y2={AXE} stroke="#1e2b6a" strokeWidth={2.5} strokeLinecap="round" />
        <polygon points={`${largeur - MARGE + 14},${AXE} ${largeur - MARGE + 4},${AXE - 5} ${largeur - MARGE + 4},${AXE + 5}`} fill="#1e2b6a" />
        {graduations.map((v) => {
          const long = v % 5 === 0;
          return (
            <g key={v}>
              <line x1={X(v)} y1={AXE - (long ? 9 : 5)} x2={X(v)} y2={AXE + (long ? 9 : 5)} stroke={v === 0 ? "#1e2b6a" : "#475569"} strokeWidth={v === 0 ? 3 : 1.5} />
              {v % pas === 0 && (
                <text x={X(v)} y={AXE + 28} textAnchor="middle" fontSize={15} fontWeight={v === 0 ? 800 : 600} fill={v === 0 ? "#1e2b6a" : "#334155"}>
                  {v < 0 ? `−${-v}` : v}
                </text>
              )}
            </g>
          );
        })}

        {etape.saut?.symetrie && <line x1={X(0)} y1={46} x2={X(0)} y2={AXE + 40} stroke={Palette.ambre} strokeWidth={2.5} strokeDasharray="5 4" />}
        {sauts.map((s, i) => (
          <Arc key={i} s={s} X={X} courant={i === dernierSaut} />
        ))}

        {marques.map((m, i) => {
          const niveau = 190 + (i % 2) * 22;
          const mx = X(m.valeur);
          const couleur = COULEUR_ROLE[m.role];
          return (
            <g key={`${m.etiquette}-${i}`}>
              <line x1={mx} y1={AXE + 36} x2={mx} y2={niveau - 16} stroke={couleur} strokeWidth={1.5} strokeDasharray="3 3" opacity={0.7} />
              <Forme m={m} x={mx} y={AXE} />
              <text x={mx} y={niveau + 2} textAnchor="middle" fontSize={15} fontWeight={800} fill={couleur} stroke="#fff" strokeWidth={3} paintOrder="stroke">
                {m.etiquette} = {txt(m.valeur)}
              </text>
            </g>
          );
        })}

        <g role="slider" tabIndex={0} aria-label="Jeton : valeur du nombre a (flèches gauche et droite pour le déplacer)" aria-valuemin={-50} aria-valuemax={50} aria-valuenow={a} aria-valuetext={`a égale ${txt(a)}`} onKeyDown={touche} className="outline-none focus-visible:[&>circle:first-child]:stroke-[#d14205]" onClick={(e) => e.stopPropagation()}>
          <circle cx={x} cy={AXE} r={19} fill="none" stroke="transparent" strokeWidth={3} />
          <circle cx={x} cy={AXE} r={15} fill="#ffffff" stroke={Palette.bleu} strokeWidth={4} />
          <text x={x} y={AXE + 4.5} textAnchor="middle" fontSize={Math.abs(Math.round(position)) >= 100 ? 11 : 13} fontWeight={800} fill={Palette.bleu}>
            {txt(Math.round(position))}
          </text>
        </g>
      </svg>
    </div>
  );
}

function ligneChip(couleur: string, tex: string, actif: boolean) {
  return (
    <span key={tex} className={`inline-flex min-h-9 items-center rounded-lg border px-2.5 py-1 ${actif ? "bg-white shadow-sm" : "bg-white/60"}`} style={{ borderColor: couleur, borderWidth: actif ? 2 : 1 }}>
      <Tex expr={tex} />
    </span>
  );
}

export default function ExpDroite({ exemple }: { exemple?: string }) {
  const initial = presetDe(exemple);
  const [mode, setMode] = useState<ModeDroite>(initial.mode);
  const [aTxt, setATxt] = useState(String(initial.a));
  const [bTxt, setBTxt] = useState(String(initial.b));
  const [aNum, setANum] = useState(initial.a);
  const [bNum, setBNum] = useState(initial.b);
  const [etape, setEtape] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);
  const [vitesse, setVitesse] = useState<Vitesse>("normale");
  const [exempleActif, setExempleActif] = useState<string | null>(exemple && EXEMPLES_DROITE.some((e) => e.id === exemple) ? exemple : null);
  const idMode = useId();

  const brut = construireEtapes(mode, aNum, bNum);
  const repli = brut.ok ? brut : construireEtapes("placer", aNum, bNum);
  const plan = repli.ok ? repli : { ok: true as const, etapes: [], resultat: null };
  const etapes = plan.etapes;
  const n = etapes.length;
  const courante = Math.min(Math.max(etape ?? n - 1, 0), n - 1);
  const e = etapes[courante];
  const R = Math.max(BORNE_MIN, borneAxe(etapes));
  const position = useValeurAnimee(e.position);
  const sauts = sautsJusqua(etapes, courante);
  const avecB = MODES_DROITE.find((m) => m.id === mode)?.avecB ?? false;

  const lecture = useLecture(n, courante, (k) => setEtape(k), vitesse);

  const appliquer = (p: PresetDroite | { mode: ModeDroite; a: number; b: number }, id: string | null) => {
    lecture.arreter();
    setMode(p.mode);
    setATxt(String(p.a));
    setBTxt(String(p.b));
    setANum(p.a);
    setBNum(p.b);
    setEtape(null);
    setExempleActif(id);
  };
  const reinitialiser = () => {
    appliquer(exempleActif ? presetDe(exempleActif) : initial, exempleActif);
    setZoom(1);
  };
  const changerA = (t: string) => {
    lecture.arreter();
    setATxt(t);
    const l = lireNombreDroite(t);
    if (l.ok) setANum(l.valeur);
    setEtape(null);
  };
  const changerB = (t: string) => {
    lecture.arreter();
    setBTxt(t);
    const l = lireNombreDroite(t);
    if (l.ok) setBNum(l.valeur);
    setEtape(null);
  };
  const placerA = (v: number) => {
    setATxt(String(v));
    setANum(v);
    lecture.arreter();
    setEtape(null);
  };

  const c = comparer(aNum, bNum);
  const chips = [
    ligneChip(Palette.bleu, `a = ${aNum}`, mode === "placer"),
    ligneChip(Palette.ambre, `-a = ${-aNum}`, mode === "oppose"),
    ligneChip(Palette.orange, `|a| = ${Math.abs(aNum)}`, mode === "absolue"),
    ...(avecB
      ? [
          ligneChip(Palette.violet, `b = ${bNum}`, false),
          ligneChip(Palette.cyan, `${aNum} ${c.symboleTex} ${bNum}`, mode === "comparer"),
          ligneChip(Palette.orange, `${aNum} + ${bNum < 0 ? `(${bNum})` : bNum} = ${aNum + bNum}`, mode === "somme"),
          ligneChip(Palette.orange, `${aNum} - ${bNum < 0 ? `(${bNum})` : bNum} = ${aNum - bNum}`, mode === "difference"),
          ligneChip(Palette.orange, `${aNum} \\times ${bNum < 0 ? `(${bNum})` : bNum} = ${aNum * bNum}`, mode === "produit"),
        ]
      : []),
  ];

  const guides: GuideDef[] = [
    {
      id: "sens",
      titre: "Le sens d'un saut",
      consigne: <>Choisis le mode « a + b », règle a = 3 et b = −5, puis avance étape par étape.</>,
      essayer: () => appliquer({ mode: "somme", a: 3, b: -5 }, null),
      question: <>Dans quel sens se déplace le jeton quand b est négatif ? Où arrive-t-il ?</>,
      reponse: <>Il recule vers la gauche : ajouter un nombre négatif, c&apos;est reculer. 3 + (−5) = −2 : le jeton passe de l&apos;autre côté de 0.</>,
    },
    {
      id: "oppose",
      titre: "Soustraire, c'est ajouter l'opposé",
      consigne: <>Choisis le mode « a − b », règle a = 4 et b = −6, puis avance jusqu&apos;à la dernière étape.</>,
      essayer: () => appliquer({ mode: "difference", a: 4, b: -6 }, null),
      question: <>Que devient la soustraction de −6 ? Le jeton avance-t-il ou recule-t-il ?</>,
      reponse: <>4 − (−6) = 4 + 6 = 10 : soustraire un nombre négatif revient à ajouter son opposé, donc le jeton avance de 6 vers la droite.</>,
    },
    {
      id: "produit",
      titre: "Multiplier par un nombre négatif",
      consigne: <>Choisis le mode « a × b », règle a = 3 et b = −4, puis lance la lecture automatique.</>,
      essayer: () => appliquer({ mode: "produit", a: 3, b: -4 }, null),
      question: <>Combien de sauts le jeton fait-il, de quelle longueur, et dans quel sens ?</>,
      reponse: <>4 sauts de 3 vers la gauche, car b = −4 est négatif : 3 × (−4) = −12. Le signe de b donne le sens des sauts, sa valeur absolue leur nombre.</>,
    },
    {
      id: "absolue",
      titre: "Opposé et valeur absolue",
      consigne: <>Choisis le mode « Valeur absolue » avec a = −9, puis essaie a = 9 en cliquant sur la droite.</>,
      essayer: () => appliquer({ mode: "absolue", a: -9, b: 0 }, null),
      question: <>|a| est-il toujours égal à −a ? Que représente |a| sur la droite ?</>,
      reponse: <>Non : pour a = −9, −a = 9 = |a|, mais pour a = 9, −a = −9 alors que |a| = 9. |a| est la distance de a à 0, donc toujours positive ou nulle.</>,
    },
  ];

  return (
    <PanneauExperience
      titre="Droite graduée"
      observe="Un jeton glisse le long de la droite des entiers relatifs : tu vois ses sauts pour additionner, soustraire et multiplier, la comparaison de deux nombres, l'opposé (symétrie par rapport à 0) et la valeur absolue (distance à 0)."
      exemples={<ExemplesPredefinis exemples={EXEMPLES_DROITE} actif={exempleActif} onChoisir={(id) => appliquer(presetDe(id), id)} />}
      outils={
        <BarreOutils
          onReinitialiser={reinitialiser}
          pas={n > 1 ? { etape: courante, nbEtapes: n, onPrecedent: () => { lecture.arreter(); setEtape(courante - 1); }, onSuivant: () => { lecture.arreter(); setEtape(courante + 1); } } : undefined}
          lecture={n > 1 ? lecture : undefined}
          vitesse={vitesse}
          onVitesse={setVitesse}
        >
          <div role="group" aria-label="Zoom de la droite" className="inline-flex overflow-hidden rounded-full border border-sky-200 bg-white">
            {[1, 2, 4].map((z) => (
              <button
                key={z}
                type="button"
                onClick={() => setZoom(z)}
                aria-pressed={zoom === z}
                aria-label={`Zoom ×${z}`}
                className={`min-h-11 min-w-11 px-3 text-xs font-bold focus-visible:outline-3 focus-visible:-outline-offset-2 focus-visible:outline-fh-bleu-vif ${zoom === z ? "bg-fh-bleu-vif text-white" : "text-fh-bleu-vif hover:bg-sky-50"}`}
              >
                ×{z}
              </button>
            ))}
          </div>
        </BarreOutils>
      }
      resultats={
        <>
          <Resultats>
            <div className="flex flex-wrap gap-2">{chips}</div>
            <p className="m-0 leading-relaxed">{etapes[n - 1].explication}</p>
          </Resultats>
          <ZoneEtapes etapes={etapes.map((s) => ({ tex: s.tex, texte: s.explication }))} courante={courante} onChoisir={(i) => { lecture.arreter(); setEtape(i); }} />
        </>
      }
      guidees={<ExperiencesGuidees guides={guides} />}
      defis={<Defis generer={defiDroite} />}
    >
      <div role="radiogroup" aria-label="Opération ou notion à étudier" className="flex flex-wrap gap-2">
        {MODES_DROITE.map((m) => (
          <button
            key={m.id}
            id={`${idMode}-${m.id}`}
            type="button"
            role="radio"
            aria-checked={mode === m.id}
            onClick={() => { lecture.arreter(); setMode(m.id); setEtape(null); setExempleActif(null); }}
            className={`min-h-11 rounded-xl border px-3 text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif ${mode === m.id ? "border-fh-bleu-vif bg-fh-bleu-vif text-white" : "border-sky-200 bg-sky-50 text-fh-bleu-vif hover:bg-sky-100"}`}
          >
            {m.libelle}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[8.5rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.bleu }}>
          <ChampEntier etiquette={`Nombre a (de −${LIMITE} à ${LIMITE})`} valeur={aTxt} onChange={changerA} lecture={lecturePourChamp(aTxt)} />
        </div>
        {avecB && (
          <div className="min-w-[8.5rem] flex-1 rounded-lg border-l-4 pl-2" style={{ borderColor: Palette.violet }}>
            <ChampEntier etiquette={`Nombre b (de −${LIMITE} à ${LIMITE})`} valeur={bTxt} onChange={changerB} lecture={lecturePourChamp(bTxt)} />
          </div>
        )}
        <div role="group" aria-label="Déplacer le jeton d'une unité" className="flex gap-2">
          <button type="button" onClick={() => placerA(Math.max(-LIMITE, aNum - 1))} aria-label="Déplacer a d'une unité vers la gauche" className="min-h-11 min-w-11 rounded-xl border border-sky-200 bg-white px-3 text-sm font-bold text-fh-bleu-vif hover:bg-sky-50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif">
            ◀ −1
          </button>
          <button type="button" onClick={() => placerA(Math.min(LIMITE, aNum + 1))} aria-label="Déplacer a d'une unité vers la droite" className="min-h-11 min-w-11 rounded-xl border border-sky-200 bg-white px-3 text-sm font-bold text-fh-bleu-vif hover:bg-sky-50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-fh-bleu-vif">
            +1 ▶
          </button>
        </div>
      </div>
      {!brut.ok && <Message type="erreur">{brut.erreur}</Message>}
      <Figure etape={e} sauts={sauts} R={R} zoom={zoom} position={position} a={aNum} onPlacer={placerA} />
      <LegendePalette
        items={[
          { couleur: Palette.bleu, libelle: "a (jeton, rond)", forme: "rond" },
          ...(avecB ? [{ couleur: Palette.violet, libelle: "b (carré)", forme: "carre" as const }] : []),
          { couleur: Palette.orange, libelle: "résultat (losange)", forme: "losange" },
          { couleur: Palette.ambre, libelle: "opposé (triangle)" },
        ]}
      />
      <p className="m-0 text-xs text-fh-ardoise/70">Astuce : clique ou touche la droite pour placer a ; avec le clavier, sélectionne le jeton puis utilise les flèches.</p>
    </PanneauExperience>
  );
}
