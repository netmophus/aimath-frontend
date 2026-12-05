"use client";

import { useState } from "react";

import {
  ANCRES,
  AVERTISSEMENT_COMPOSITION,
  CATEGORIES,
  ETATS_CHROMATINE,
  FICHES_STRUCTURES,
  LEGENDE_CATEGORIE,
  NIVEAUX,
  NOTE_CHROMATINE,
  NOYAU,
  STRUCTURES,
  VUES,
  estCorrect,
  estVisible,
  projeter,
  zonesCategorie,
  type Categorie,
  type IdStructure,
  type NiveauNoyau,
  type ZoneScene,
} from "@/lib/adn/noyau";
import { QUESTIONS } from "@/lib/adn/questions";
import { CadreActivite, Groupe, Panneau, Pastille, useMouvementReduit, type PropsActivite } from "./ui";

type Mode = "explorer" | "composition" | "reconnaitre";
const MODES: ReadonlyArray<{ id: Mode; nom: string }> = [
  { id: "explorer", nom: "Explorer les structures" },
  { id: "composition", nom: "Explorer la composition chimique" },
  { id: "reconnaitre", nom: "Reconnaître les structures" },
];

const ANGLES_PORES = [-48, -35, -22, 25, 95, 160, 215];
const rad = (d: number) => (d * Math.PI) / 180;
const SUR_NOYAU = (angle: number, r: number) => ({ x: NOYAU.cx + r * Math.cos(rad(angle)), y: NOYAU.cy + r * Math.sin(rad(angle)) });
const AMAS = [-30, 20, 70, 125, 185, 235, 290].map((a) => SUR_NOYAU(a, 57));
const FILAMENTS = [
  "M170 160 q10 -14 22 -2 t24 4",
  "M180 118 q12 10 22 -2 t20 8",
  "M200 176 q14 -10 26 2",
  "M162 140 q6 -12 16 -4",
  "M214 120 q10 8 18 -4 t12 6",
];
const MITOCHONDRIES = [
  { x: 82, y: 98, r: -25 },
  { x: 318, y: 208, r: -20 },
  { x: 88, y: 214, r: 20 },
  { x: 322, y: 96, r: 25 },
];
const REGIONS_ARN = [
  { x: 128, y: 150 },
  { x: 272, y: 160 },
  { x: 150, y: 240 },
];

/** Cellule humaine épithéliale nucléée : schéma simplifié non à l'échelle (SVG React, pas une microphotographie). */
function Scene({
  niveauVue,
  actifs,
  selection,
  reconnaissance,
  trouvees,
  onZone,
  onMarqueur,
  afficherMarqueurs,
  mouvementReduit,
}: {
  niveauVue: NiveauNoyau | "reconnaissance";
  /** Zones mises en évidence (null : aucune consigne de mise en évidence). */
  actifs: ReadonlySet<ZoneScene> | null;
  selection: ZoneScene | null;
  reconnaissance: boolean;
  trouvees: ReadonlySet<IdStructure>;
  onZone: (z: ZoneScene) => void;
  onMarqueur: (id: IdStructure) => void;
  afficherMarqueurs: boolean;
  mouvementReduit: boolean;
}) {
  const v = VUES[niveauVue];
  const transform = `translate(${200}px, ${150}px) scale(${v.echelle}) translate(${-v.fx}px, ${-v.fy}px)`;
  const att = (z: ZoneScene): number => {
    if (actifs) return actifs.has(z) ? 1 : 0.28;
    if (selection) return selection === z ? 1 : 0.5;
    return 1;
  };
  const contour = (z: ZoneScene, base: string): string => ((actifs?.has(z) ?? false) || selection === z ? "#F59E0B" : base);
  const epais = (z: ZoneScene, base: number): number => ((actifs?.has(z) ?? false) || selection === z ? base * 2 : base);
  const zone = (z: ZoneScene, nom: string) => ({
    role: "button" as const,
    tabIndex: 0,
    "aria-label": reconnaissance ? "Zone du schéma" : nom,
    "aria-pressed": selection === z,
    onClick: () => onZone(z),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onZone(z);
      }
    },
    style: { cursor: "pointer", outlineOffset: 2 } as React.CSSProperties,
  });
  const marques = STRUCTURES.filter((id) => estVisible(v, ANCRES[id].x, ANCRES[id].y));
  return (
    <div className="flex min-w-0 flex-col gap-1">
    <svg viewBox="0 0 400 300" role="group" aria-label="Schéma simplifié d'une cellule humaine nucléée et de son noyau (non à l'échelle)" className="block h-auto w-full rounded-lg bg-[#F8FAFC]">
      <g style={{ transform, transformOrigin: "0px 0px", transition: mouvementReduit ? "none" : "transform 0.6s ease" }}>
        {/* cytoplasme et membrane plasmique */}
        <g {...zone("cytoplasme", "Cytoplasme")} opacity={att("cytoplasme")}>
          <ellipse cx="200" cy="150" rx="190" ry="140" fill="#FFF7ED" />
        </g>
        <g {...zone("membrane-plasmique", "Membrane plasmique")} opacity={att("membrane-plasmique")}>
          <ellipse cx="200" cy="150" rx="190" ry="140" fill="none" stroke={contour("membrane-plasmique", "#B45309")} strokeWidth={epais("membrane-plasmique", 2.5)} />
        </g>
        {REGIONS_ARN.map((r) => (
          <g key={`${r.x}-${r.y}`} opacity={att("cytoplasme")} aria-hidden="true">
            <circle cx={r.x} cy={r.y} r="13" fill="none" stroke="#DC2626" strokeWidth="1.2" strokeDasharray="1.5 3" />
            <circle cx={r.x - 4} cy={r.y - 3} r="1.4" fill="#DC2626" />
            <circle cx={r.x + 4} cy={r.y + 2} r="1.4" fill="#DC2626" />
            <circle cx={r.x} cy={r.y + 5} r="1.4" fill="#DC2626" />
          </g>
        ))}
        {/* mitochondries */}
        <g {...zone("mitochondries", "Mitochondries")} opacity={att("mitochondries")}>
          {MITOCHONDRIES.map((m) => (
            <g key={`${m.x}-${m.y}`} transform={`translate(${m.x} ${m.y}) rotate(${m.r})`}>
              <ellipse rx="21" ry="9.5" fill="#FED7AA" stroke={contour("mitochondries", "#C2410C")} strokeWidth={epais("mitochondries", 1.6)} />
              <path d="M-12 -4 q3 5 0 8 M-4 -5 q3 6 0 10 M4 -5 q3 6 0 10 M12 -4 q3 5 0 8" fill="none" stroke="#EA580C" strokeWidth="0.9" />
              <circle cx="-3" cy="0" r="1.9" fill="#7C3AED" />
            </g>
          ))}
        </g>
        {/* noyau : nucléoplasme */}
        <g {...zone("nucleoplasme", "Nucléoplasme")} opacity={att("nucleoplasme")}>
          <circle cx={NOYAU.cx} cy={NOYAU.cy} r="66" fill="#DBEAFE" />
          <circle cx={NOYAU.cx} cy={NOYAU.cy} r="66" fill="none" stroke={contour("nucleoplasme", "none")} strokeWidth={epais("nucleoplasme", 1.4)} strokeDasharray="4 3" />
        </g>
        {/* chromatine : euchromatine (filaments) et hétérochromatine (amas) */}
        <g {...zone("chromatine", "Chromatine")} opacity={att("chromatine")}>
          {FILAMENTS.map((d) => (
            <path key={d} d={d} fill="none" stroke={contour("chromatine", "#8B5CF6")} strokeWidth={epais("chromatine", 1.4)} strokeLinecap="round" />
          ))}
          {AMAS.map((p, i) => (
            <ellipse key={i} cx={p.x} cy={p.y} rx="7.5" ry="4.8" fill="#5B21B6" stroke={contour("chromatine", "#2E1065")} strokeWidth={epais("chromatine", 0.7)} transform={`rotate(${[-30, 20, 70, 125, 185, 235, 290][i] + 90} ${p.x} ${p.y})`} />
          ))}
        </g>
        {/* nucléole */}
        <g {...zone("nucleole", "Nucléole")} opacity={att("nucleole")}>
          <circle cx="190" cy="140" r="15" fill="#C4B5FD" stroke={contour("nucleole", "#6D28D9")} strokeWidth={epais("nucleole", 1.2)} />
          <circle cx="186" cy="136" r="1.6" fill="#4C1D95" />
          <circle cx="194" cy="143" r="1.6" fill="#4C1D95" />
          <circle cx="188" cy="146" r="1.3" fill="#4C1D95" />
          <circle cx="196" cy="135" r="1.3" fill="#4C1D95" />
        </g>
        {/* enveloppe nucléaire : deux membranes séparées par l'espace périnucléaire */}
        <g {...zone("enveloppe", "Enveloppe nucléaire")} opacity={att("enveloppe")}>
          <circle cx={NOYAU.cx} cy={NOYAU.cy} r="68.2" fill="none" stroke="#E0F2FE" strokeWidth="3.4" />
          <circle cx={NOYAU.cx} cy={NOYAU.cy} r={NOYAU.r} fill="none" stroke={contour("enveloppe", "#1D4ED8")} strokeWidth={epais("enveloppe", 1.1)} />
          <circle cx={NOYAU.cx} cy={NOYAU.cy} r="66.4" fill="none" stroke={contour("enveloppe", "#1D4ED8")} strokeWidth={epais("enveloppe", 1.1)} />
        </g>
        {/* pores nucléaires : complexes protéiques traversant les deux membranes */}
        <g {...zone("pores", "Pores nucléaires")} opacity={att("pores")}>
          {ANGLES_PORES.map((a) => {
            const p = SUR_NOYAU(a, 68.2);
            return (
              <g key={a} transform={`translate(${p.x} ${p.y}) rotate(${a + 90})`}>
                <rect x="-2.3" y="-3.6" width="4.6" height="7.2" fill="#FFFFFF" stroke={contour("pores", "#0F766E")} strokeWidth={epais("pores", 0.6)} />
                <circle cx="-3.1" cy="-3.1" r="1.25" fill="#0F766E" />
                <circle cx="3.1" cy="-3.1" r="1.25" fill="#0F766E" />
                <circle cx="-3.1" cy="3.1" r="1.25" fill="#0F766E" />
                <circle cx="3.1" cy="3.1" r="1.25" fill="#0F766E" />
              </g>
            );
          })}
        </g>
      </g>
      {/* repères numérotés (en coordonnées d'écran : taille constante quel que soit le zoom) */}
      {afficherMarqueurs &&
        marques.map((id) => {
          const p = projeter(v, ANCRES[id].x, ANCRES[id].y);
          const ok = trouvees.has(id);
          return (
            <g
              key={id}
              role="button"
              tabIndex={0}
              aria-label={`Repère ${FICHES_STRUCTURES[id].repere}${reconnaissance && !ok ? "" : ` : ${FICHES_STRUCTURES[id].nom}`}`}
              onClick={() => onMarqueur(id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onMarqueur(id);
                }
              }}
              style={{ cursor: "pointer" }}
            >
              <circle cx={p.x} cy={p.y} r="22" fill="transparent" />
              <circle cx={p.x} cy={p.y} r="12.5" fill={ok ? "#059669" : "#102A66"} stroke="#FFFFFF" strokeWidth="2" />
              <text x={p.x} y={p.y + 4.6} textAnchor="middle" fontSize="13" fontWeight="700" fill="#FFFFFF">
                {FICHES_STRUCTURES[id].repere}
              </text>
            </g>
          );
        })}
    </svg>
    <p className="m-0 text-center text-[0.7rem] text-[#102A66]/70">Schéma simplifié, non à l&apos;échelle (ce n&apos;est pas une microphotographie).</p>
    </div>
  );
}

function Fiche({ id }: { id: IdStructure }) {
  const f = FICHES_STRUCTURES[id];
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <p className="m-0 font-extrabold">
        {f.repere}. {f.nom}
      </p>
      <p className="m-0">
        <span className="font-bold">Description : </span>
        {f.description}
      </p>
      <p className="m-0">
        <span className="font-bold">Composition : </span>
        {f.composition}
      </p>
      <p className="m-0">
        <span className="font-bold">Fonction : </span>
        {f.fonction}
      </p>
      {id === "chromatine" && (
        <div className="m-0 flex flex-col gap-1">
          <ul className="m-0 list-disc pl-5">
            {ETATS_CHROMATINE.map((e) => (
              <li key={e.nom}>
                <span className="font-bold">{e.nom} : </span>
                {e.texte}
              </li>
            ))}
          </ul>
          <p className="m-0 text-[0.8rem]">{NOTE_CHROMATINE}</p>
        </div>
      )}
    </div>
  );
}

const ZONES_CELLULE: Readonly<Record<string, { nom: string; texte: string }>> = {
  cytoplasme: { nom: "Cytoplasme", texte: "Milieu situé entre la membrane plasmique et le noyau ; il contient notamment des mitochondries et certaines régions riches en ARN." },
  mitochondries: { nom: "Mitochondries", texte: "Organites du cytoplasme possédant leur propre ADN et de l'ARN." },
  "membrane-plasmique": { nom: "Membrane plasmique", texte: "Membrane qui délimite la cellule ; elle est constituée notamment de lipides et de protéines." },
};

export default function DnaNucleusExplorer({ onBilan, onRecommencer, onRetour }: PropsActivite) {
  const reduit = useMouvementReduit();
  const [mode, setMode] = useState<Mode>("explorer");
  const [niveau, setNiveau] = useState<NiveauNoyau>("cellule");
  const [selection, setSelection] = useState<ZoneScene | null>(null);
  const [categorie, setCategorie] = useState<Categorie>("toutes");
  const [choixNom, setChoixNom] = useState<IdStructure | null>(null);
  const [trouvees, setTrouvees] = useState<IdStructure[]>([]);
  const [message, setMessage] = useState<{ ton: "ok" | "indice" | "info"; texte: string } | null>(null);

  const reco = mode === "reconnaitre";
  const niveauVue: NiveauNoyau | "reconnaissance" = reco ? "reconnaissance" : niveau;
  const actifs: ReadonlySet<ZoneScene> | null = mode === "composition" ? new Set(zonesCategorie(categorie, niveau === "cellule" ? "cellule" : "noyau")) : null;

  const changerMode = (m: Mode) => {
    setMode(m);
    setSelection(null);
    setChoixNom(null);
    setMessage(null);
  };
  const onZone = (z: ZoneScene) => {
    if (reco) return;
    if (mode === "composition") return;
    // un clic sur le noyau depuis la vue cellulaire permet de zoomer
    const nucleaire = (STRUCTURES as readonly string[]).includes(z);
    if (nucleaire && niveau === "cellule") setNiveau("noyau");
    setSelection(z);
  };
  const onMarqueur = (id: IdStructure) => {
    if (!reco) {
      setSelection(id);
      return;
    }
    if (trouvees.includes(id)) {
      setMessage({ ton: "info", texte: `${FICHES_STRUCTURES[id].nom} : déjà identifiée.` });
      return;
    }
    if (choixNom === null) {
      setMessage({ ton: "info", texte: "Choisis d'abord un nom dans la liste, puis touche son repère sur le schéma." });
      return;
    }
    if (estCorrect(id, choixNom)) {
      const t = [...trouvees, id];
      setTrouvees(t);
      setChoixNom(null);
      setMessage({ ton: "ok", texte: `Bonne localisation : ${FICHES_STRUCTURES[id].explicationReconnaissance}` });
    } else {
      setMessage({ ton: "indice", texte: `Ce n'est pas la bonne localisation de « ${FICHES_STRUCTURES[choixNom].nom} ». Indice : ${FICHES_STRUCTURES[choixNom].indice} Réessaie.` });
    }
  };

  const infoSelection = (() => {
    if (!selection) return <p className="m-0">Sélectionne une structure sur le schéma ou dans la liste pour afficher sa fiche.</p>;
    if ((STRUCTURES as readonly string[]).includes(selection)) return <Fiche id={selection as IdStructure} />;
    const z = ZONES_CELLULE[selection];
    return (
      <div className="flex flex-col gap-1">
        <p className="m-0 font-extrabold">{z.nom}</p>
        <p className="m-0">{z.texte}</p>
      </div>
    );
  })();

  const scene = (
    <Scene
      niveauVue={niveauVue}
      actifs={actifs}
      selection={selection}
      reconnaissance={reco}
      trouvees={new Set(trouvees)}
      onZone={onZone}
      onMarqueur={onMarqueur}
      afficherMarqueurs={reco || (mode === "explorer" && niveau !== "cellule")}
      mouvementReduit={reduit}
    />
  );

  const commandes = (
    <div className="flex min-w-0 flex-col gap-3">
      <Groupe legende="Mode">
        {MODES.map((m) => (
          <Pastille key={m.id} actif={mode === m.id} onClick={() => changerMode(m.id)}>
            {m.nom}
          </Pastille>
        ))}
      </Groupe>
      {!reco && (
        <Groupe legende="Niveau d'observation">
          {NIVEAUX.map((n) => (
            <Pastille key={n.id} actif={niveau === n.id} onClick={() => setNiveau(n.id)}>
              {n.nom}
            </Pastille>
          ))}
        </Groupe>
      )}
      {mode === "explorer" && (
        <Groupe legende="Structures du noyau">
          {[...STRUCTURES].sort((a, b) => FICHES_STRUCTURES[a].repere - FICHES_STRUCTURES[b].repere).map((id) => (
            <Pastille key={id} actif={selection === id} onClick={() => onZone(id)}>
              {FICHES_STRUCTURES[id].repere}. {FICHES_STRUCTURES[id].nom}
            </Pastille>
          ))}
        </Groupe>
      )}
      {mode === "composition" && (
        <Groupe legende="Constituant chimique">
          {CATEGORIES.map((c) => (
            <Pastille key={c.id} actif={categorie === c.id} onClick={() => setCategorie(c.id)}>
              {c.nom}
            </Pastille>
          ))}
        </Groupe>
      )}
      {reco && (
        <Groupe legende="1. Choisis un nom, 2. touche son repère sur le schéma">
          {[...STRUCTURES].sort((a, b) => FICHES_STRUCTURES[a].nom.localeCompare(FICHES_STRUCTURES[b].nom, "fr")).map((id) => (
            <Pastille key={id} actif={choixNom === id} disabled={trouvees.includes(id)} onClick={() => setChoixNom(id)}>
              {trouvees.includes(id) ? `✓ ${FICHES_STRUCTURES[id].nom}` : FICHES_STRUCTURES[id].nom}
            </Pastille>
          ))}
        </Groupe>
      )}
    </div>
  );

  const observation = (
    <>
      {mode === "explorer" && infoSelection}
      {mode === "composition" && (
        <div className="flex flex-col gap-1.5">
          <p className="m-0 font-bold">{CATEGORIES.find((c) => c.id === categorie)?.nom}</p>
          <p className="m-0">{LEGENDE_CATEGORIE[categorie]}</p>
          {niveau === "ultrastructure" && <p className="m-0 text-[0.8rem]">À ce niveau, seules les zones visibles du noyau sont mises en évidence.</p>}
          <p className="m-0 text-[0.8rem] opacity-90">{AVERTISSEMENT_COMPOSITION}</p>
        </div>
      )}
      {reco && (
        <div className="flex flex-col gap-1.5">
          <p className="m-0">
            Structures identifiées : <span className="font-bold">{trouvees.length} / 5</span>
          </p>
          {message && (
            <p role="status" className={`m-0 rounded-lg px-2.5 py-1.5 ${message.ton === "ok" ? "bg-emerald-100 text-emerald-900" : message.ton === "indice" ? "bg-amber-100 text-amber-900" : "bg-white"}`}>
              {message.texte}
            </p>
          )}
          {trouvees.length === 5 && <p className="m-0 font-bold">Les cinq structures sont identifiées.</p>}
        </div>
      )}
    </>
  );

  return (
    <CadreActivite
      titre="Explorer le noyau"
      objectif="identifier les principales structures du noyau d'une cellule humaine nucléée et comprendre leur composition ainsi que leur fonction générale."
      introduction={
        <>
          <p>Le noyau contient l&apos;essentiel de l&apos;information génétique des cellules humaines nucléées.</p>
          <p>Cependant, il ne constitue pas un compartiment homogène. Explore son organisation interne en sélectionnant les différentes structures.</p>
        </>
      }
      consigne="passe de la cellule au noyau puis à son ultrastructure, sélectionne chaque structure, puis reconnais-les sans leurs noms."
      scene={scene}
      commandes={commandes}
      observation={observation}
      explication={
        <Panneau titre="Ce qu'il faut retenir" ton="explication">
          <p className="m-0 text-sm text-[#102A66]">
            Le noyau est organisé : une enveloppe à deux membranes percée de pores, un nucléoplasme, un nucléole sans membrane et de la chromatine (ADN associé à des protéines).
          </p>
        </Panneau>
      }
      questions={QUESTIONS.noyau}
      onBilan={onBilan}
      onRecommencer={onRecommencer}
      onRetour={onRetour}
      limites={
        <>
          <p>Le schéma représente une cellule humaine épithéliale nucléée de façon simplifiée ; les tailles et les positions ne sont pas à l&apos;échelle.</p>
          <p>Ce n&apos;est pas une microphotographie. L&apos;état de condensation de la chromatine (euchromatine, hétérochromatine) correspond à une tendance générale.</p>
        </>
      }
    />
  );
}
