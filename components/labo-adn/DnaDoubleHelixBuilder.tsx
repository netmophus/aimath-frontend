"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { Lightbulb, Pause, Play, RefreshCw, RotateCcw, Shuffle } from "lucide-react";

import {
  BASES,
  COMPLEMENT,
  COULEURS_BASES,
  COULEUR_PHOSPHATE,
  COULEUR_SUCRE,
  FRAGMENT_DIX,
  FRAGMENT_PAR_DEFAUT,
  TAILLES_FRAGMENT,
  complementaireAligne,
  complementaireSensConventionnel,
  genererFragment,
  positionIndice,
  resumeFragment,
  verifierBrin,
  type Base,
} from "@/lib/adn/sequences";
import { PB_PAR_TOUR, hauteurFragment, positionPaire, projeter, squelette, type Orientation } from "@/lib/adn/helice";
import { QUESTIONS } from "@/lib/adn/questions";
import { Bouton, CadreActivite, Groupe, Panneau, Pastille, useMouvementReduit, type PropsActivite } from "./ui";

type Mode = "construire" | "explorer" | "observer";
const MODES: ReadonlyArray<{ id: Mode; nom: string }> = [
  { id: "construire", nom: "Construire" },
  { id: "explorer", nom: "Explorer" },
  { id: "observer", nom: "Observer en 3D" },
];
const ORDRE_BASES: readonly Base[] = ["A", "T", "G", "C"];

function Lettre({ b }: { b: Base }) {
  return (
    <span aria-hidden="true" style={{ backgroundColor: COULEURS_BASES[b] }} className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-lg font-extrabold text-white">
      {b}
    </span>
  );
}

// ─── Mode 1 : construire le brin complémentaire ─────────────────────────────────────────────────────────────────────

function Construire({ sequence, saisie, setSaisie }: { sequence: string; saisie: Array<Base | null>; setSaisie: (s: Array<Base | null>) => void }) {
  const [courant, setCourant] = useState<number | null>(null);
  const [valide, setValide] = useState(false);
  const [indices, setIndices] = useState<number[]>([]);
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const bilan = verifierBrin(sequence, saisie);
  const succes = valide && bilan.reussi;
  const resume = resumeFragment(sequence);

  const poser = (i: number, b: Base | null) => {
    const n = [...saisie];
    n[i] = b;
    setSaisie(n);
    setValide(false);
  };
  const aller = (i: number) => {
    setCourant(i);
    refs.current[i]?.focus();
  };
  const choisirBase = (b: Base) => {
    const i = courant ?? saisie.findIndex((x) => x === null);
    if (i < 0) return;
    poser(i, b);
    const suivant = saisie.findIndex((x, k) => k > i && x === null);
    setCourant(suivant === -1 ? i : suivant);
  };
  const clavier = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const k = e.key.toUpperCase();
    if (e.key.length === 1 && (BASES as readonly string[]).includes(k)) {
      e.preventDefault();
      poser(i, k as Base);
      aller(Math.min(sequence.length - 1, i + 1));
    } else if (e.key === "Backspace" || e.key === "Delete") {
      e.preventDefault();
      poser(i, null);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      aller(Math.min(sequence.length - 1, i + 1));
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      aller(Math.max(0, i - 1));
    }
  };
  const indice = () => {
    const p = positionIndice(sequence, saisie);
    if (p === null) return;
    poser(p, COMPLEMENT[sequence[p] as Base]);
    setIndices((x) => (x.includes(p) ? x : [...x, p]));
    setCourant(p);
  };

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="min-w-0 rounded-xl border border-[#c9d8f5] bg-white p-3">
        <p className="m-0 mb-1 text-xs font-bold text-[#102A66]/70">Premier brin (5′ → 3′)</p>
        <div className="flex flex-wrap items-center gap-1" role="group" aria-label={`Premier brin : 5′ ${[...sequence].join(" ")} 3′`}>
          <span className="mr-1 text-sm font-bold text-[#102A66]">5′</span>
          {[...sequence].map((b, i) => (
            <Lettre key={i} b={b as Base} />
          ))}
          <span className="ml-1 text-sm font-bold text-[#102A66]">3′</span>
        </div>
        <p className="m-0 mb-1 mt-3 text-xs font-bold text-[#102A66]/70">Brin complémentaire à construire (aligné sous le premier, lu de 3′ à 5′)</p>
        <div className="flex flex-wrap items-center gap-1">
          <span className="mr-1 text-sm font-bold text-[#102A66]">3′</span>
          {saisie.map((b, i) => {
            const erreur = valide && bilan.etats[i] === "erreur";
            return (
              <button
                key={i}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                type="button"
                onClick={() => setCourant(i)}
                onKeyDown={(e) => clavier(e, i)}
                aria-label={`Position ${i + 1} : ${b ? `base ${b}` : "vide"}${erreur ? ", appariement à corriger" : ""}${indices.includes(i) ? ", donnée par l'indice" : ""}`}
                style={b ? { backgroundColor: COULEURS_BASES[b], color: "#fff" } : undefined}
                className={`inline-flex h-11 w-10 items-center justify-center rounded-lg border-2 text-lg font-extrabold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                  courant === i ? "ring-2 ring-[#F59E0B]" : ""
                } ${b ? "" : "border-dashed border-[#94A3B8] bg-[#F8FAFC] text-[#94A3B8]"} ${erreur ? "border-red-600 outline-2 outline-red-600" : b ? "border-white" : ""}`}
              >
                {b ?? "·"}
              </button>
            );
          })}
          <span className="ml-1 text-sm font-bold text-[#102A66]">5′</span>
        </div>
        {valide && bilan.erreurs > 0 && (
          <p role="alert" className="m-0 mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-800">
            {bilan.erreurs} appariement{bilan.erreurs > 1 ? "s" : ""} à corriger (cases encadrées en rouge).
            {bilan.vides > 0 ? ` ${bilan.vides} position${bilan.vides > 1 ? "s" : ""} encore vide${bilan.vides > 1 ? "s" : ""}.` : ""}
          </p>
        )}
        {valide && bilan.erreurs === 0 && bilan.vides > 0 && (
          <p role="status" className="m-0 mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900">
            Aucune erreur pour l&apos;instant, mais {bilan.vides} position{bilan.vides > 1 ? "s sont" : " est"} encore vide{bilan.vides > 1 ? "s" : ""}.
          </p>
        )}
      </div>
      <Groupe legende="Bases disponibles (au clavier : touche A, T, G ou C)">
        {ORDRE_BASES.map((b) => (
          <Pastille key={b} actif={false} couleur={COULEURS_BASES[b]} onClick={() => choisirBase(b)}>
            {b}
          </Pastille>
        ))}
      </Groupe>
      <div className="flex flex-wrap gap-2">
        <Bouton variante="plein" onClick={() => setValide(true)} disabled={saisie.every((x) => x === null)}>
          Valider le brin
        </Bouton>
        <Bouton onClick={indice} disabled={bilan.reussi}>
          <Lightbulb size={18} aria-hidden="true" />
          Indice (une position)
        </Bouton>
        <Bouton
          onClick={() => {
            setSaisie(saisie.map(() => null));
            setValide(false);
            setIndices([]);
            setCourant(null);
          }}
        >
          Effacer le brin
        </Bouton>
      </div>
      {succes && (
        <Panneau titre="Brin complémentaire correct" ton="resultat">
          <p className="m-0 text-sm text-[#102A66]">
            Aligné : 3′ - {complementaireAligne(sequence)} - 5′. Réécrit dans le sens conventionnel : <span className="font-bold">5′ - {complementaireSensConventionnel(sequence)} - 3′</span>.
          </p>
          <ul style={{ listStyle: "none" }} className="m-0 grid min-w-0 list-none grid-cols-1 gap-1.5 p-0 @md:grid-cols-2">
            {(
              [
                ["Paires de bases", resume.paires],
                ["Paires A-T", resume.pairesAT],
                ["Paires G-C", resume.pairesGC],
                ["Nucléotides", resume.nucleotides],
                ["Liaisons hydrogène", resume.liaisonsH],
              ] as const
            ).map(([l, v]) => (
              <li key={l} style={{ listStyle: "none" }} className="flex items-baseline justify-between gap-2 rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-sm text-[#102A66]">
                <span>{l}</span>
                <span className="font-bold">{v}</span>
              </li>
            ))}
          </ul>
          <p className="m-0 text-xs text-[#102A66]/80">
            Les deux brins sont antiparallèles : l&apos;extrémité 5′ du premier brin est en face de l&apos;extrémité 3′ du second.
            {indices.length > 0 ? ` Indices utilisés : ${indices.length}.` : ""}
          </p>
        </Panneau>
      )}
    </div>
  );
}

// ─── Mode 2 : explorer (échelle moléculaire verticale, sans défilement horizontal) ─────────────────────────────────────

type Element = "desoxyribose" | "phosphate" | "base" | "phosphodiester" | "liaison-h" | "extremite-5" | "extremite-3";
const DEFINITIONS: Readonly<Record<Element, { nom: string; texte: string }>> = {
  desoxyribose: { nom: "Désoxyribose", texte: "Sucre à cinq atomes de carbone (C₅H₁₀O₄) du squelette de l'ADN ; il porte la base azotée et le groupement phosphate." },
  phosphate: { nom: "Phosphate", texte: "Groupement du squelette qui relie deux sucres successifs." },
  base: { nom: "Base azotée", texte: "A, T, G ou C : la séquence des bases est un élément essentiel de l'information portée par le brin." },
  phosphodiester: { nom: "Liaison phosphodiester", texte: "Liaison covalente reliant les positions 3′ et 5′ de deux sucres successifs par l'intermédiaire d'un groupement phosphate." },
  "liaison-h": { nom: "Liaison hydrogène", texte: "Interaction intervenant entre les bases complémentaires. Deux dans une paire A-T, trois dans une paire G-C." },
  "extremite-5": { nom: "Extrémité 5′", texte: "Elle définit, avec l'extrémité 3′, l'orientation chimique du brin et se rapporte à la numérotation des carbones du sucre." },
  "extremite-3": { nom: "Extrémité 3′", texte: "Elle définit, avec l'extrémité 5′, l'orientation chimique du brin et se rapporte à la numérotation des carbones du sucre." },
};

function Echelle({ sequence, selection, onSelect, orient, hydro, squel, legendes }: { sequence: string; selection: Element | null; onSelect: (e: Element) => void; orient: boolean; hydro: boolean; squel: boolean; legendes: boolean }) {
  const n = sequence.length;
  const pas = 34;
  const h = 76 + n * pas;
  const xg = 82;
  const xd = 218;
  const compl = complementaireAligne(sequence);
  const mis = (e: Element) => selection === e;
  const actif = (e: Element) => ({
    role: "button" as const,
    tabIndex: 0,
    "aria-label": DEFINITIONS[e].nom,
    "aria-pressed": mis(e),
    onClick: () => onSelect(e),
    onKeyDown: (ev: KeyboardEvent<SVGElement>) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        onSelect(e);
      }
    },
    style: { cursor: "pointer" } as CSSProperties,
  });
  const contour = (e: Element, defaut: string) => (mis(e) ? "#F59E0B" : defaut);
  return (
    <svg viewBox={`0 0 300 ${h}`} role="group" aria-label={`Fragment de ${n} paires de bases représenté en échelle moléculaire`} className="block h-auto w-full rounded-lg bg-[#F8FAFC]">
      <defs>
        <marker id="fleche-adn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0 0 L10 5 L0 10 z" fill="#102A66" />
        </marker>
      </defs>
      {Array.from({ length: n }, (_, i) => {
        const y = 46 + i * pas;
        const b1 = sequence[i] as Base;
        const b2 = compl[i] as Base;
        const nl = b1 === "G" || b1 === "C" ? 3 : 2;
        const ys = nl === 3 ? [-6, 0, 6] : [-4, 4];
        return (
          <g key={i}>
            {squel && i < n - 1 && (
              <g {...actif("phosphodiester")}>
                <line x1={xg - 22} y1={y} x2={xg - 22} y2={y + pas} stroke={contour("phosphodiester", "#64748B")} strokeWidth={mis("phosphodiester") ? 5 : 3} />
                <line x1={xd + 22} y1={y} x2={xd + 22} y2={y + pas} stroke={contour("phosphodiester", "#64748B")} strokeWidth={mis("phosphodiester") ? 5 : 3} />
              </g>
            )}
            {squel && (
              <g {...actif("desoxyribose")}>
                <circle cx={xg - 22} cy={y} r="9" fill={COULEUR_SUCRE} stroke={contour("desoxyribose", "#475569")} strokeWidth={mis("desoxyribose") ? 3.5 : 1.8} />
                <circle cx={xd + 22} cy={y} r="9" fill={COULEUR_SUCRE} stroke={contour("desoxyribose", "#475569")} strokeWidth={mis("desoxyribose") ? 3.5 : 1.8} />
              </g>
            )}
            {squel && i < n - 1 && (
              <g {...actif("phosphate")}>
                <circle cx={xg - 22} cy={y + pas / 2} r="6.5" fill={COULEUR_PHOSPHATE} stroke={contour("phosphate", "#A16207")} strokeWidth={mis("phosphate") ? 3.5 : 1.5} />
                <circle cx={xd + 22} cy={y + pas / 2} r="6.5" fill={COULEUR_PHOSPHATE} stroke={contour("phosphate", "#A16207")} strokeWidth={mis("phosphate") ? 3.5 : 1.5} />
              </g>
            )}
            <g {...actif("base")}>
              <rect x={xg - 14} y={y - 11} width="28" height="22" rx="5" fill={COULEURS_BASES[b1]} stroke={contour("base", "#FFFFFF")} strokeWidth={mis("base") ? 3 : 1.5} />
              <text x={xg} y={y + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill="#FFFFFF">
                {b1}
              </text>
              <rect x={xd - 14} y={y - 11} width="28" height="22" rx="5" fill={COULEURS_BASES[b2]} stroke={contour("base", "#FFFFFF")} strokeWidth={mis("base") ? 3 : 1.5} />
              <text x={xd} y={y + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill="#FFFFFF">
                {b2}
              </text>
            </g>
            {hydro && (
              <g {...actif("liaison-h")}>
                {ys.map((dy) => (
                  <line key={dy} x1={xg + 16} x2={xd - 16} y1={y + dy} y2={y + dy} stroke={contour("liaison-h", "#334155")} strokeWidth={mis("liaison-h") ? 3 : 1.8} strokeDasharray="4 3" />
                ))}
                {legendes && (
                  <text x="150" y={y - 8} textAnchor="middle" fontSize="8" fill="#334155">
                    {nl} liaisons H
                  </text>
                )}
              </g>
            )}
          </g>
        );
      })}
      {orient && (
        <>
          <g {...actif("extremite-5")}>
            <text x={xg - 22} y="22" textAnchor="middle" fontSize="15" fontWeight="800" fill={mis("extremite-5") ? "#D97706" : "#102A66"}>
              5′
            </text>
            <text x={xd + 22} y={h - 14} textAnchor="middle" fontSize="15" fontWeight="800" fill={mis("extremite-5") ? "#D97706" : "#102A66"}>
              5′
            </text>
          </g>
          <g {...actif("extremite-3")}>
            <text x={xd + 22} y="22" textAnchor="middle" fontSize="15" fontWeight="800" fill={mis("extremite-3") ? "#D97706" : "#102A66"}>
              3′
            </text>
            <text x={xg - 22} y={h - 14} textAnchor="middle" fontSize="15" fontWeight="800" fill={mis("extremite-3") ? "#D97706" : "#102A66"}>
              3′
            </text>
          </g>
          <line x1="22" y1="50" x2="22" y2={h - 34} stroke="#102A66" strokeWidth="2" markerEnd="url(#fleche-adn)" />
          <line x1="278" y1={h - 34} x2="278" y2="50" stroke="#102A66" strokeWidth="2" markerEnd="url(#fleche-adn)" />
          <text x="12" y={h / 2} fontSize="9" fill="#102A66" textAnchor="middle" transform={`rotate(-90 12 ${h / 2})`}>
            brin 1 : 5′ → 3′
          </text>
          <text x="290" y={h / 2} fontSize="9" fill="#102A66" textAnchor="middle" transform={`rotate(90 290 ${h / 2})`}>
            brin 2 : 5′ → 3′
          </text>
        </>
      )}
    </svg>
  );
}

function Explorer({ sequence }: { sequence: string }) {
  const [sel, setSel] = useState<Element | null>(null);
  const [orient, setOrient] = useState(true);
  const [hydro, setHydro] = useState(true);
  const [squel, setSquel] = useState(true);
  const [leg, setLeg] = useState(true);
  return (
    <div className="grid min-w-0 gap-3.5 lg:grid-cols-[1.1fr_1fr] lg:items-start">
      <div className="min-w-0 rounded-xl border border-[#dbe7ff] bg-white p-2 lg:sticky lg:top-4">
        <Echelle sequence={sequence} selection={sel} onSelect={setSel} orient={orient} hydro={hydro} squel={squel} legendes={leg} />
      </div>
      <div className="flex min-w-0 flex-col gap-3.5">
        <Panneau titre="Commandes">
          <Groupe legende="Couches d'affichage">
            <Pastille actif={orient} onClick={() => setOrient((x) => !x)}>
              Afficher les orientations
            </Pastille>
            <Pastille actif={hydro} onClick={() => setHydro((x) => !x)}>
              Afficher les liaisons hydrogène
            </Pastille>
            <Pastille actif={squel} onClick={() => setSquel((x) => !x)}>
              Afficher les squelettes sucre-phosphate
            </Pastille>
            <Pastille actif={leg} onClick={() => setLeg((x) => !x)}>
              Afficher les légendes
            </Pastille>
          </Groupe>
          <Groupe legende="Élément à définir">
            {(Object.keys(DEFINITIONS) as Element[]).map((e) => (
              <Pastille key={e} actif={sel === e} onClick={() => setSel(e)}>
                {DEFINITIONS[e].nom}
              </Pastille>
            ))}
          </Groupe>
        </Panneau>
        <Panneau titre="Définition" ton="resultat">
          <div aria-live="polite" className="text-sm text-[#102A66]">
            {sel ? (
              <>
                <p className="m-0 font-extrabold">{DEFINITIONS[sel].nom}</p>
                <p className="m-0">{DEFINITIONS[sel].texte}</p>
              </>
            ) : (
              <p className="m-0">Sélectionne un élément sur le schéma ou dans la liste.</p>
            )}
          </div>
          <p className="m-0 text-xs text-[#102A66]/80">Les deux brins sont antiparallèles : le brin 1 se lit de haut en bas de 5′ à 3′, le brin 2 de bas en haut.</p>
        </Panneau>
      </div>
    </div>
  );
}

// ─── Mode 3 : observation pseudo-3D ─────────────────────────────────────────────────────────────────────────────────

const LARGEUR = 300;
const HAUTEUR = 360;
const DEG = Math.PI / 180;

interface Primitive {
  profondeur: number;
  cle: string;
  noeud: ReactNode;
}

function Helice3D({ sequence, o, zoom, dims }: { sequence: string; o: Orientation; zoom: number; dims: boolean }) {
  const n = sequence.length;
  const compl = complementaireAligne(sequence);
  const haut = hauteurFragment(n);
  const unite = Math.min(60, (HAUTEUR - 80) / Math.max(haut + 1.2, 3.5));
  const centre = { x: LARGEUR / 2, y: HAUTEUR / 2 + (haut / 2) * unite * zoom * Math.cos(o.tangage) };
  const pr = (p: { x: number; y: number; z: number }) => projeter(p, o, zoom, centre, unite);
  const prim: Primitive[] = [];
  for (const brin of [1, 2] as const) {
    const sq = squelette(n, brin, 6).map(pr);
    for (let j = 0; j < sq.length - 1; j += 1) {
      const a = sq[j];
      const b = sq[j + 1];
      prim.push({ profondeur: (a.profondeur + b.profondeur) / 2, cle: `s${brin}-${j}`, noeud: <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={brin === 1 ? "#475569" : "#64748B"} strokeWidth={4} strokeLinecap="round" /> });
    }
  }
  for (let i = 0; i < n; i += 1) {
    const p = positionPaire(i, n);
    const a = pr(p.brin1);
    const b = pr(p.brin2);
    const b1 = sequence[i] as Base;
    const b2 = compl[i] as Base;
    const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const prof = (a.profondeur + b.profondeur) / 2;
    prim.push({
      profondeur: prof,
      cle: `p${i}`,
      noeud: (
        <g>
          <line x1={a.x} y1={a.y} x2={m.x} y2={m.y} stroke={COULEURS_BASES[b1]} strokeWidth={9} strokeLinecap="round" />
          <line x1={m.x} y1={m.y} x2={b.x} y2={b.y} stroke={COULEURS_BASES[b2]} strokeWidth={9} strokeLinecap="round" />
        </g>
      ),
    });
    prim.push({ profondeur: a.profondeur + 0.001, cle: `ph${i}-1`, noeud: <circle cx={a.x} cy={a.y} r={5.5} fill={COULEUR_PHOSPHATE} stroke="#A16207" strokeWidth={1.2} /> });
    prim.push({ profondeur: b.profondeur + 0.001, cle: `ph${i}-2`, noeud: <circle cx={b.x} cy={b.y} r={5.5} fill={COULEUR_PHOSPHATE} stroke="#A16207" strokeWidth={1.2} /> });
    if (prof > -0.2) {
      const t1 = { x: a.x + (m.x - a.x) * 0.45, y: a.y + (m.y - a.y) * 0.45 };
      const t2 = { x: b.x + (m.x - b.x) * 0.45, y: b.y + (m.y - b.y) * 0.45 };
      prim.push({
        profondeur: prof + 0.01,
        cle: `t${i}`,
        noeud: (
          <g fontSize="8" fontWeight="800" fill="#FFFFFF" textAnchor="middle">
            <text x={t1.x} y={t1.y + 3}>{b1}</text>
            <text x={t2.x} y={t2.y + 3}>{b2}</text>
          </g>
        ),
      });
    }
  }
  prim.sort((x, y) => x.profondeur - y.profondeur);
  const e5 = pr(positionPaire(0, n).brin1);
  const e3 = pr(positionPaire(n - 1, n).brin1);
  const f5 = pr(positionPaire(n - 1, n).brin2);
  const f3 = pr(positionPaire(0, n).brin2);
  return (
    <svg viewBox={`0 0 ${LARGEUR} ${HAUTEUR}`} role="img" aria-label={`Double hélice droite de forme B de ${n} paires de bases, projection pseudo-3D calculée`} className="block h-auto w-full touch-none select-none rounded-lg bg-[#F8FAFC]">
      {prim.map((p) => (
        <g key={p.cle}>{p.noeud}</g>
      ))}
      <g fontSize="11" fontWeight="800" fill="#102A66" stroke="#F8FAFC" strokeWidth="3" paintOrder="stroke">
        <text x={e5.x - 14} y={e5.y - 8}>5′</text>
        <text x={e3.x + 8} y={e3.y + 16}>3′</text>
        <text x={f3.x + 8} y={f3.y - 8}>3′</text>
        <text x={f5.x - 16} y={f5.y + 16}>5′</text>
      </g>
      {dims && (
        <g fontSize="9" fill="#102A66" fontWeight="600">
          <rect x="6" y="6" width="156" height="62" rx="6" fill="#FFFFFF" stroke="#CBD5E1" />
          <text x="12" y="20">Diamètre ≈ 2 nm</text>
          <text x="12" y="32">Espacement axial ≈ 0,34 nm</text>
          <text x="12" y="44">Pas ≈ 3,4 nm</text>
          <text x="12" y="56">≈ 10 paires de bases par tour</text>
        </g>
      )}
      <text x="294" y="352" textAnchor="end" fontSize="9" fill="#475569">Projection pseudo-3D calculée en SVG</text>
    </svg>
  );
}

const formaterTours = (n: number): string => (n / PB_PAR_TOUR).toLocaleString("fr-FR", { maximumFractionDigits: 1 });

function Observer({ sequence }: { sequence: string }) {
  const reduit = useMouvementReduit();
  const [lacet, setLacet] = useState(30);
  const [tangage, setTangage] = useState(15);
  const [zoom, setZoom] = useState(1);
  const [auto, setAuto] = useState(false);
  const [dims, setDims] = useState(false);
  const [plan, setPlan] = useState(false);
  const glisse = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!auto) return;
    let id = 0;
    let dernier = performance.now();
    const boucle = (t: number) => {
      const dt = t - dernier;
      dernier = t;
      setLacet((l) => (l + dt * 0.03) % 360);
      id = requestAnimationFrame(boucle);
    };
    id = requestAnimationFrame(boucle);
    return () => cancelAnimationFrame(id);
  }, [auto]);

  const reset = () => {
    setLacet(30);
    setTangage(15);
    setZoom(1);
    setAuto(false);
  };
  const debut = (e: PointerEvent<HTMLDivElement>) => {
    glisse.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const deplace = (e: PointerEvent<HTMLDivElement>) => {
    if (!glisse.current || plan) return;
    const dx = e.clientX - glisse.current.x;
    const dy = e.clientY - glisse.current.y;
    glisse.current = { x: e.clientX, y: e.clientY };
    setLacet((l) => (l + dx * 0.8 + 360) % 360);
    setTangage((t) => Math.max(-60, Math.min(60, t + dy * 0.5)));
  };
  const fin = () => {
    glisse.current = null;
  };
  const touche = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") setLacet((l) => (l - 10 + 360) % 360);
    else if (e.key === "ArrowRight") setLacet((l) => (l + 10) % 360);
    else if (e.key === "ArrowUp") setTangage((t) => Math.max(-60, t - 5));
    else if (e.key === "ArrowDown") setTangage((t) => Math.min(60, t + 5));
    else if (e.key === "+") setZoom((z) => Math.min(2, +(z + 0.1).toFixed(2)));
    else if (e.key === "-") setZoom((z) => Math.max(0.6, +(z - 0.1).toFixed(2)));
    else return;
    e.preventDefault();
  };
  const orientation: Orientation = plan ? { lacet: 0, tangage: 0 } : { lacet: lacet * DEG, tangage: tangage * DEG };
  const n = sequence.length;
  return (
    <div className="grid min-w-0 gap-3.5 lg:grid-cols-[1.1fr_1fr] lg:items-start">
      <div className="min-w-0 rounded-xl border border-[#dbe7ff] bg-white p-2 lg:sticky lg:top-4">
        <div
          tabIndex={0}
          role="group"
          aria-label="Modèle spatial : flèches pour tourner et incliner, plus et moins pour zoomer"
          onPointerDown={debut}
          onPointerMove={deplace}
          onPointerUp={fin}
          onPointerCancel={fin}
          onKeyDown={touche}
          className="touch-none rounded-lg outline-offset-2 focus-visible:outline-3 focus-visible:outline-[#2563EB]"
        >
          <Helice3D sequence={sequence} o={orientation} zoom={zoom} dims={dims} />
        </div>
        <p className="m-0 mt-1 text-center text-[0.7rem] text-[#102A66]/70">Glisse pour tourner, ou utilise les curseurs. {reduit ? "Animations réduites : la rotation automatique reste à la demande." : ""}</p>
      </div>
      <div className="flex min-w-0 flex-col gap-3.5">
        <Panneau titre="Commandes">
          <Groupe legende="Représentation">
            <Pastille actif={!plan} onClick={() => setPlan(false)}>
              Vue spatiale
            </Pastille>
            <Pastille actif={plan} onClick={() => setPlan(true)}>
              Vue plane (de face)
            </Pastille>
          </Groupe>
          <label className="flex min-w-0 flex-col gap-1 text-sm text-[#102A66]">
            <span className="font-semibold">Rotation horizontale : {Math.round(lacet)}°</span>
            <input type="range" min={0} max={359} step={1} value={Math.round(lacet)} disabled={plan} onChange={(e) => setLacet(Number(e.target.value))} aria-label="Rotation horizontale" className="h-11 w-full accent-[#2563EB]" />
          </label>
          <label className="flex min-w-0 flex-col gap-1 text-sm text-[#102A66]">
            <span className="font-semibold">Inclinaison : {Math.round(tangage)}°</span>
            <input type="range" min={-60} max={60} step={1} value={Math.round(tangage)} disabled={plan} onChange={(e) => setTangage(Number(e.target.value))} aria-label="Inclinaison verticale" className="h-11 w-full accent-[#2563EB]" />
          </label>
          <label className="flex min-w-0 flex-col gap-1 text-sm text-[#102A66]">
            <span className="font-semibold">Zoom : ×{zoom.toFixed(1)}</span>
            <input type="range" min={0.6} max={2} step={0.1} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} aria-label="Zoom" className="h-11 w-full accent-[#2563EB]" />
          </label>
          <div className="flex flex-wrap gap-2">
            <Bouton onClick={() => setAuto((a) => !a)} pressed={auto} disabled={plan}>
              {auto ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
              {auto ? "Pause" : "Rotation automatique"}
            </Bouton>
            <Bouton onClick={reset}>
              <RotateCcw size={18} aria-hidden="true" />
              Réinitialiser la vue
            </Bouton>
            <Bouton onClick={() => setDims((d) => !d)} pressed={dims}>
              Dimensions
            </Bouton>
          </div>
        </Panneau>
        <Panneau titre="Observation" ton="resultat">
          <div aria-live="polite" className="flex min-w-0 flex-col gap-1.5 text-sm text-[#102A66]">
            <p className="m-0">
              Double hélice <span className="font-bold">droite</span> de forme B : deux squelettes sucre-phosphate extérieurs, bases appariées vers l&apos;intérieur, deux brins antiparallèles (5′ et 3′ en sens opposés).
            </p>
            <p className="m-0">Même ordre des bases que dans les vues plane et en échelle. Les paires A-T portent 2 liaisons hydrogène, les paires G-C 3.</p>
            <p className="m-0">
              Ce fragment de {n} paires décrit {formaterTours(n)} tour{n / PB_PAR_TOUR > 1 ? "s" : ""} ({n} × 36° = {n * 36}°).{n < PB_PAR_TOUR ? " Il ne forme pas un tour complet." : ""}
            </p>
            <p className="m-0 text-[0.8rem] text-[#102A66]/80">Représentation pseudo-3D : projection de coordonnées calculées, sans moteur de rendu 3D ; l&apos;angle entre les deux brins (150°) est une convention de dessin.</p>
          </div>
        </Panneau>
      </div>
    </div>
  );
}

// ─── Composant principal ──────────────────────────────────────────────────────────────────────────────────────────

export default function DnaDoubleHelixBuilder({ onBilan, onRecommencer, onRetour }: PropsActivite) {
  const [mode, setMode] = useState<Mode>("construire");
  const [sequence, setSequence] = useState(FRAGMENT_PAR_DEFAUT);
  const [saisie, setSaisie] = useState<Array<Base | null>>(Array.from({ length: FRAGMENT_PAR_DEFAUT.length }, () => null));
  const [cleConstruction, setCleConstruction] = useState(0);

  const choisirSequence = (s: string) => {
    setSequence(s);
    setSaisie(Array.from({ length: s.length }, () => null));
    setCleConstruction((k) => k + 1);
  };
  const nouveau = (taille: number) => choisirSequence(genererFragment(taille, Math.random));
  const changerMode = (m: Mode) => {
    if (m === "construire" && sequence.length > 12) choisirSequence(FRAGMENT_PAR_DEFAUT);
    setMode(m);
  };
  const tailles = mode === "construire" ? TAILLES_FRAGMENT.filter((t) => t <= 12) : TAILLES_FRAGMENT;

  return (
    <CadreActivite
      titre="Construire et explorer la double hélice"
      objectif="comprendre la complémentarité des bases, l'antiparallélisme des deux brins, les liaisons chimiques et l'organisation spatiale de l'ADN."
      introduction={
        <>
          <p>Les nucléotides s&apos;associent pour former des chaînes polynucléotidiques.</p>
          <p>Construis le brin complémentaire d&apos;un fragment d&apos;ADN, puis observe comment les deux brins s&apos;organisent en double hélice.</p>
        </>
      }
      consigne={mode === "construire" ? "complète le brin complémentaire, base par base, puis valide-le (indice possible)." : mode === "explorer" ? "sélectionne les éléments de la molécule et active ou masque les couches d'affichage." : "tourne, incline et agrandis le modèle spatial du même fragment."}
      selecteur={
        <div className="flex min-w-0 flex-col gap-2">
          <Groupe legende="Mode">
            {MODES.map((m) => (
              <Pastille key={m.id} actif={mode === m.id} onClick={() => changerMode(m.id)}>
                {m.nom}
              </Pastille>
            ))}
          </Groupe>
          <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-[#c9d8f5] bg-white p-2.5 text-sm text-[#102A66]">
            <span className="min-w-0 font-semibold [overflow-wrap:anywhere]">
              Fragment fictif : 5′ - {sequence} - 3′ ({sequence.length} paires)
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <Bouton onClick={() => choisirSequence(FRAGMENT_PAR_DEFAUT)}>
                <RefreshCw size={16} aria-hidden="true" />
                Fragment initial
              </Bouton>
              <Bouton onClick={() => choisirSequence(FRAGMENT_DIX)}>Exemple de 10 paires</Bouton>
            </div>
            <Groupe legende="Nouveau fragment (généré localement)">
              {tailles.map((t) => (
                <Bouton key={t} onClick={() => nouveau(t)}>
                  <Shuffle size={16} aria-hidden="true" />
                  {t} paires
                </Bouton>
              ))}
            </Groupe>
          </div>
        </div>
      }
      corps={
        <div className="@container min-w-0">
          {mode === "construire" && <Construire key={cleConstruction} sequence={sequence} saisie={saisie} setSaisie={setSaisie} />}
          {mode === "explorer" && <Explorer sequence={sequence} />}
          {mode === "observer" && <Observer sequence={sequence} />}
        </div>
      }
      questions={QUESTIONS.helice}
      onBilan={onBilan}
      onRecommencer={onRecommencer}
      onRetour={onRetour}
      limites={
        <>
          <p>Cette activité représente la structure de l&apos;ADN : la construction d&apos;un brin complémentaire n&apos;est pas une simulation de la réplication.</p>
          <p>Les fragments sont fictifs et générés localement dans le navigateur ; aucune séquence réelle ou personnelle n&apos;est utilisée.</p>
          <p>La vue spatiale est une projection pseudo-3D calculée en SVG : les distances et les angles sont ceux du modèle scolaire de l&apos;ADN de forme B (diamètre 2 nm, 0,34 nm entre paires, environ 10 paires par tour), simplifiés pour la lisibilité.</p>
        </>
      }
    />
  );
}
