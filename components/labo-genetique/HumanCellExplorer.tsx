"use client";

import { useEffect, useState, type KeyboardEvent, type ReactNode } from "react";
import { Dna } from "lucide-react";

import {
  INFO_STRUCTURES,
  MESSAGE_GLOBULE_ROUGE,
  STRUCTURES_CELLULE,
  structuresAvecAdn,
  type StructureCellule,
  type TypeCellule,
} from "@/lib/laboGenetique";
import { Bouton, GC, Groupe, Pastille, SymboleAdn, ZoneManipulation } from "./ui";

const MITOS: Array<{ x: number; y: number; a: number }> = [
  { x: 130, y: 120, a: -25 },
  { x: 470, y: 130, a: 30 },
  { x: 120, y: 290, a: 20 },
  { x: 480, y: 285, a: -30 },
];

/** Élément du schéma sélectionnable : souris, tactile ET clavier (Entrée / Espace). */
function Zone({ id, nom, actif, onChoisir, children }: { id: StructureCellule; nom: string; actif: boolean; onChoisir: (s: StructureCellule) => void; children: ReactNode }) {
  const touche = (e: KeyboardEvent<SVGGElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onChoisir(id);
    }
  };
  return (
    <g role="button" tabIndex={0} aria-label={`Sélectionner : ${nom}`} aria-pressed={actif} onClick={() => onChoisir(id)} onKeyDown={touche} style={{ cursor: "pointer", outline: "none" }} className="focus-visible:[&>*]:stroke-[#F59E0B]">
      {children}
    </g>
  );
}

function CelluleNucleee({ selection, adn, onChoisir }: { selection: StructureCellule | null; adn: boolean; onChoisir: (s: StructureCellule) => void }) {
  const att = (s: StructureCellule[], base = 1) => (adn && !s.some((x) => structuresAvecAdn("nucleee").includes(x)) ? 0.35 : base);
  const halo = (s: StructureCellule) => (selection === s ? { stroke: "#F59E0B", strokeWidth: 7 } : {});
  return (
    <svg viewBox="0 0 600 400" role="group" aria-label="Cellule humaine nucléée : membrane plasmique, cytoplasme, noyau, mitochondries" className="block h-auto w-full">
      <text x={300} y={26} textAnchor="middle" fontSize={20} fontWeight={700} fill={GC.encre}>Cellule humaine nucléée</text>
      {/* cytoplasme */}
      <Zone id="cytoplasme" nom="Cytoplasme" actif={selection === "cytoplasme"} onChoisir={onChoisir}>
        <ellipse cx={300} cy={210} rx={270} ry={165} fill={GC.cyto} opacity={adn ? 0.45 : 1} {...(selection === "cytoplasme" ? { stroke: "#F59E0B", strokeWidth: 7 } : {})} />
      </Zone>
      {/* membrane plasmique */}
      <Zone id="membrane" nom="Membrane plasmique" actif={selection === "membrane"} onChoisir={onChoisir}>
        <ellipse cx={300} cy={210} rx={270} ry={165} fill="none" stroke={GC.membrane} strokeWidth={selection === "membrane" ? 12 : 7} opacity={att(["membrane"], 1)} style={selection === "membrane" ? { filter: "drop-shadow(0 0 6px #F59E0B)" } : undefined} />
      </Zone>
      {/* noyau + enveloppe nucléaire */}
      <Zone id="noyau" nom="Noyau" actif={selection === "noyau"} onChoisir={onChoisir}>
        <circle cx={300} cy={210} r={92} fill={GC.noyau} stroke={GC.noyauBord} strokeWidth={4} strokeDasharray="0" {...halo("noyau")} style={selection === "noyau" ? { filter: "drop-shadow(0 0 6px #F59E0B)" } : undefined} />
        <circle cx={300} cy={210} r={80} fill="none" stroke={GC.noyauBord} strokeWidth={1.5} opacity={0.6} />
        {adn && (
          <g>
            <SymboleAdn x={270} y={190} taille={64} epaisseur={4} />
            <SymboleAdn x={330} y={212} taille={64} epaisseur={4} />
            <SymboleAdn x={284} y={238} taille={64} epaisseur={4} />
          </g>
        )}
      </Zone>
      {/* mitochondries */}
      <Zone id="mitochondries" nom="Mitochondries" actif={selection === "mitochondries"} onChoisir={onChoisir}>
        {MITOS.map((m, i) => (
          <g key={i} transform={`rotate(${m.a} ${m.x} ${m.y})`} style={selection === "mitochondries" ? { filter: "drop-shadow(0 0 5px #F59E0B)" } : undefined}>
            <ellipse cx={m.x} cy={m.y} rx={34} ry={17} fill={GC.mito} stroke={GC.mitoBord} strokeWidth={selection === "mitochondries" ? 5 : 3} />
            <path d={`M${m.x - 22} ${m.y} q6 -10 11 0 t11 0 t11 0 t11 0`} fill="none" stroke={GC.mitoBord} strokeWidth={1.5} opacity={0.6} />
            {adn && <ellipse cx={m.x} cy={m.y} rx={11} ry={6} fill="none" stroke={GC.adn} strokeWidth={3.5} />}
          </g>
        ))}
      </Zone>
      {/* étiquettes */}
      <text x={300} y={338} textAnchor="middle" fontSize={17} fill={GC.encre}>noyau</text>
      <text x={130} y={152} textAnchor="middle" fontSize={16} fill={GC.encre}>mitochondrie</text>
      <text x={300} y={385} textAnchor="middle" fontSize={16} fill={GC.gris}>
        {adn ? "Violet : matériel génétique (représentation pédagogique)" : "Clique sur une structure pour l'explorer"}
      </text>
    </svg>
  );
}

function GlobuleRouge({ adn }: { adn: boolean }) {
  return (
    <svg viewBox="0 0 600 400" role="img" aria-label="Globule rouge mature, vu de face et en coupe : forme biconcave, sans noyau ni mitochondries" className="block h-auto w-full">
      <text x={300} y={26} textAnchor="middle" fontSize={20} fontWeight={700} fill={GC.encre}>Globule rouge mature</text>
      <circle cx={160} cy={190} r={90} fill="#EF4444" stroke="#991B1B" strokeWidth={5} />
      <circle cx={160} cy={190} r={40} fill="#FCA5A5" stroke="#B91C1C" strokeWidth={2} />
      <text x={160} y={310} textAnchor="middle" fontSize={18} fill={GC.gris}>vue de face</text>
      <ellipse cx={430} cy={190} rx={120} ry={70} fill="#EF4444" stroke="#991B1B" strokeWidth={5} />
      <path d="M335 190 C 380 160 480 160 525 190 C 480 220 380 220 335 190 Z" fill="#FCA5A5" stroke="#B91C1C" strokeWidth={2} />
      <text x={430} y={310} textAnchor="middle" fontSize={18} fill={GC.gris}>coupe : forme biconcave</text>
      <text x={300} y={365} textAnchor="middle" fontSize={18} fontWeight={700} fill="#991B1B">
        Ni noyau ni mitochondries{adn ? " : aucun matériel génétique à mettre en évidence" : ""}
      </text>
    </svg>
  );
}

export interface ProgresExploration {
  structuresVues: number;
}

export default function HumanCellExplorer({ onProgres }: { onProgres: (p: ProgresExploration) => void }) {
  const [type, setType] = useState<TypeCellule>("nucleee");
  const [selection, setSelection] = useState<StructureCellule | null>(null);
  const [adn, setAdn] = useState(false);
  const [vues, setVues] = useState<StructureCellule[]>([]);

  useEffect(() => onProgres({ structuresVues: vues.length }), [vues, onProgres]);

  const choisir = (s: StructureCellule) => {
    setSelection(s);
    setVues((v) => (v.includes(s) ? v : [...v, s]));
  };

  const nucleee = type === "nucleee";
  return (
    <ZoneManipulation
      scene={nucleee ? <CelluleNucleee selection={selection} adn={adn} onChoisir={choisir} /> : <GlobuleRouge adn={adn} />}
      commandes={
        <>
          <Groupe legende="Type de cellule">
            <Pastille actif={nucleee} onClick={() => setType("nucleee")}>Cellule humaine nucléée</Pastille>
            <Pastille actif={!nucleee} onClick={() => setType("globule-rouge")}>Globule rouge mature</Pastille>
          </Groupe>
          {nucleee && (
            <Groupe legende="Structure à explorer (ou clique directement sur le schéma)">
              {STRUCTURES_CELLULE.map((s) => (
                <Pastille key={s} actif={selection === s} onClick={() => choisir(s)}>
                  {INFO_STRUCTURES[s].nom}
                </Pastille>
              ))}
            </Groupe>
          )}
          <div className="flex flex-wrap gap-2">
            <Bouton onClick={() => setAdn((a) => !a)} pressed={adn} variante={adn ? "plein" : "contour"}>
              <Dna size={18} aria-hidden="true" />
              Afficher le matériel génétique
            </Bouton>
          </div>
        </>
      }
      observation={
        nucleee ? (
          <>
            {selection ? (
              <>
                <p className="m-0 font-bold">{INFO_STRUCTURES[selection].nom}</p>
                {INFO_STRUCTURES[selection].texte.map((t) => (
                  <p key={t} className="m-0">{t}</p>
                ))}
              </>
            ) : (
              <p className="m-0">Sélectionne une structure de la cellule pour lire son rôle.</p>
            )}
            {adn && <p className="m-0 rounded-lg bg-fuchsia-50 px-2.5 py-1.5 text-fuchsia-900">Matériel génétique mis en évidence : chromosomes du noyau et ADN des mitochondries. Les autres structures sont atténuées.</p>}
            <p className="m-0 text-xs text-[#102A66]/70">Structures explorées : {vues.length} / {STRUCTURES_CELLULE.length}</p>
          </>
        ) : (
          <>
            {MESSAGE_GLOBULE_ROUGE.map((t) => (
              <p key={t} className="m-0 font-semibold">{t}</p>
            ))}
            {adn && <p className="m-0">Aucun matériel génétique à mettre en évidence dans cette cellule.</p>}
          </>
        )
      }
    />
  );
}
