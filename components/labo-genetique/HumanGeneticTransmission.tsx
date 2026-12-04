"use client";

import { useState, type ReactNode } from "react";
import { Baby, Sparkles } from "lucide-react";

import {
  MAX_ENFANTS,
  QUESTIONS_TRANSMISSION,
  VERSIONS_MERE,
  VERSIONS_PERE,
  ajouterEnfant,
  nouvelEnfant,
  type Enfant,
  type VersionMere,
  type VersionPere,
} from "@/lib/laboGenetique";
import { Bouton, CadreSimulation, GC, Groupe, Oeuf, Pastille, Personne, Questions, useMouvementReduit, useTemporisateurs } from "./ui";

/** Étapes : 0 = choix des versions ; 1 = gamètes prêts ; 2 = rapprochement ; 3 = cellule-œuf ; 4 = développement vers un nouvel individu. */
type Etape = 0 | 1 | 2 | 3 | 4;

function Version({ x, y, lettre, couleur, fond, choisie }: { x: number; y: number; lettre: string; couleur: string; fond: string; choisie: boolean }) {
  return (
    <g>
      <rect x={x - 17} y={y - 17} width={34} height={34} rx={7} fill={choisie ? couleur : fond} stroke={couleur} strokeWidth={choisie ? 3.5 : 1.5} />
      <text x={x} y={y + 6} textAnchor="middle" fontSize={18} fontWeight={700} fill={choisie ? "#fff" : couleur}>
        {lettre}
      </text>
    </g>
  );
}

function Scene({ pere, mere, etape, reduit }: { pere: VersionPere | null; mere: VersionMere | null; etape: Etape; reduit: boolean }) {
  const approche = etape >= 2;
  const duree = reduit ? "0s" : "0.9s";
  const gx = (cote: "g" | "d") => (approche ? 300 + (cote === "g" ? -20 : 20) : cote === "g" ? 150 : 450);
  return (
    <svg viewBox="0 0 600 560" role="img" aria-label="Schéma de la fécondation : père, mère, gamètes, cellule-œuf et développement" className="block h-auto w-full">
      <text x={300} y={26} textAnchor="middle" fontSize={20} fontWeight={700} fill={GC.encre}>
        Du couple parental à la cellule-œuf
      </text>
      <Personne x={110} base={180} h={120} peau={GC.peau[0]} haut="#F8FAFC" titre="Père" />
      <Personne x={490} base={180} h={112} peau={GC.peau[1]} haut="#16A34A" robe titre="Mère" />
      <text x={110} y={204} textAnchor="middle" fontSize={18} fontWeight={700} fill={GC.pere}>
        Père
      </text>
      <text x={490} y={204} textAnchor="middle" fontSize={18} fontWeight={700} fill={GC.mere}>
        Mère
      </text>
      {VERSIONS_PERE.map((v, i) => (
        <Version key={v} x={85 + i * 50} y={238} lettre={v} couleur={GC.pere} fond={GC.pereFond} choisie={pere === v} />
      ))}
      {VERSIONS_MERE.map((v, i) => (
        <Version key={v} x={465 + i * 50} y={238} lettre={v} couleur={GC.mere} fond={GC.mereFond} choisie={mere === v} />
      ))}

      {/* Gamètes */}
      {etape < 3 && pere && (
        <g style={{ transform: `translate(${gx("g") - 150}px, 0)`, transition: `transform ${duree} ease-in-out` }}>
          <path d="M150 340 q-30 -26 -60 0 t-50 0" fill="none" stroke={GC.pere} strokeWidth={3} strokeLinecap="round" />
          <ellipse cx={150} cy={340} rx={19} ry={13} fill={GC.pereFond} stroke={GC.pere} strokeWidth={3} />
          <text x={150} y={345} textAnchor="middle" fontSize={18} fontWeight={700} fill={GC.pere}>
            {pere}
          </text>
          <text x={110} y={382} textAnchor="middle" fontSize={17} fontWeight={600} fill={GC.pere}>
            Spermatozoïde
          </text>
        </g>
      )}
      {etape < 3 && mere && (
        <g style={{ transform: `translate(${gx("d") - 450}px, 0)`, transition: `transform ${duree} ease-in-out` }}>
          <circle cx={450} cy={340} r={30} fill={GC.mereFond} stroke={GC.mere} strokeWidth={3} />
          <ellipse cx={450} cy={340} rx={11} ry={8} fill="#fff" stroke={GC.mere} strokeWidth={2} />
          <text x={450} y={345} textAnchor="middle" fontSize={18} fontWeight={700} fill={GC.mere}>
            {mere}
          </text>
          <text x={490} y={392} textAnchor="middle" fontSize={17} fontWeight={600} fill={GC.mere}>
            Ovocyte
          </text>
        </g>
      )}

      {/* Cellule-œuf : deux moitiés de couleurs distinctes (origines paternelle et maternelle) */}
      {etape >= 3 && pere && mere && (
        <g>
          <Oeuf x={300} y={345} r={38} />
          <rect x={265} y={320} width={34} height={34} rx={7} fill={GC.pere} />
          <rect x={301} y={320} width={34} height={34} rx={7} fill={GC.mere} />
          <text x={282} y={344} textAnchor="middle" fontSize={18} fontWeight={700} fill="#fff">
            {pere}
          </text>
          <text x={318} y={344} textAnchor="middle" fontSize={18} fontWeight={700} fill="#fff">
            {mere}
          </text>
          <text x={300} y={402} textAnchor="middle" fontSize={18} fontWeight={700} fill={GC.encre}>
            Cellule-œuf : {pere}/{mere}
          </text>
        </g>
      )}

      {/* Développement symbolique */}
      {etape >= 4 && pere && mere && (
        <g>
          <path d="M300 412 L300 440" stroke={GC.gris} strokeWidth={3} markerEnd="url(#fl)" />
          <defs>
            <marker id="fl" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={7} markerHeight={7} orient="auto">
              <path d="M0 0 L10 5 L0 10 z" fill={GC.gris} />
            </marker>
          </defs>
          <circle cx={235} cy={500} r={11} fill="#FEF3C7" stroke="#B45309" strokeWidth={2} />
          <circle cx={262} cy={500} r={11} fill="#FEF3C7" stroke="#B45309" strokeWidth={2} />
          <circle cx={248} cy={523} r={11} fill="#FEF3C7" stroke="#B45309" strokeWidth={2} />
          <Personne x={350} base={548} h={96} peau={GC.peau[2]} haut="#0EA5E9" titre="Enfant" />
          <text x={315} y={436} textAnchor="start" fontSize={17} fill={GC.gris}>
            Développement (symbolique)
          </text>
          <text x={430} y={520} fontSize={17} fontWeight={700} fill={GC.encre}>
            Enfant : {pere}/{mere}
          </text>
        </g>
      )}
    </svg>
  );
}

export default function HumanGeneticTransmission({ haut }: { haut?: ReactNode }) {
  const reduit = useMouvementReduit();
  const { planifier, annuler } = useTemporisateurs();
  const [pere, setPere] = useState<VersionPere | null>(null);
  const [mere, setMere] = useState<VersionMere | null>(null);
  const [etape, setEtape] = useState<Etape>(0);
  const [historique, setHistorique] = useState<Enfant[]>([]);

  const termine = etape >= 3;
  const enAnimation = etape === 2;
  const enfantCourant = termine && pere && mere ? nouvelEnfant(pere, mere) : null;
  const total = historique.length + (enfantCourant ? 1 : 0);
  const peutNouvel = termine && !enAnimation && total < MAX_ENFANTS;
  const verrouChoix = etape >= 2;

  const choisirPere = (v: VersionPere) => {
    setPere(v);
    setEtape(mere ? 1 : 0);
  };
  const choisirMere = (v: VersionMere) => {
    setMere(v);
    setEtape(pere ? 1 : 0);
  };

  const feconder = () => {
    if (!pere || !mere) return;
    annuler();
    if (reduit) {
      setEtape(4);
      return;
    }
    setEtape(2);
    planifier(() => setEtape(3), 1000);
    planifier(() => setEtape(4), 2300);
  };

  const nouvel = () => {
    if (!enfantCourant) return;
    annuler();
    setHistorique((h) => ajouterEnfant(h, enfantCourant));
    setPere(null);
    setMere(null);
    setEtape(0);
  };

  const recommencer = () => {
    annuler();
    setHistorique([]);
    setPere(null);
    setMere(null);
    setEtape(0);
  };

  const tous = enfantCourant ? [...historique, enfantCourant] : historique;

  return (
    <CadreSimulation
      haut={haut}
      titre="Construis le patrimoine génétique d'un enfant"
      objectif="comprendre que chaque enfant reçoit des informations génétiques provenant de ses deux parents biologiques."
      introduction={
        <>
          <p>
            Lors de la reproduction sexuée humaine, chaque parent transmet une partie de son patrimoine génétique nucléaire par l&apos;intermédiaire d&apos;un gamète. La fécondation réunit ces contributions dans une cellule-œuf.
          </p>
          <p>
            Dans cette simulation, tu sélectionnes des informations génétiques provenant du père et de la mère, puis tu observes la combinaison obtenue chez leur enfant. Nous utilisons un marqueur génétique fictif pour simplifier le raisonnement.
          </p>
        </>
      }
      consigne="choisis une version du père, une version de la mère, puis déclenche la fécondation."
      scene={<Scene pere={pere} mere={mere} etape={etape} reduit={reduit} />}
      commandes={
        <>
          <Groupe legende="Version transmise par le père (bleu)">
            {VERSIONS_PERE.map((v) => (
              <Pastille key={v} actif={pere === v} onClick={() => choisirPere(v)} couleur={GC.pere} disabled={verrouChoix}>
                {v}
              </Pastille>
            ))}
          </Groupe>
          <Groupe legende="Version transmise par la mère (violet)">
            {VERSIONS_MERE.map((v) => (
              <Pastille key={v} actif={mere === v} onClick={() => choisirMere(v)} couleur={GC.mere} disabled={verrouChoix}>
                {v}
              </Pastille>
            ))}
          </Groupe>
          <div className="flex flex-wrap gap-2">
            <Bouton variante="plein" onClick={feconder} disabled={!pere || !mere || etape >= 2}>
              <Sparkles size={18} aria-hidden="true" />
              Fécondation
            </Bouton>
            <Bouton onClick={nouvel} disabled={!peutNouvel}>
              <Baby size={18} aria-hidden="true" />
              Nouvel enfant
            </Bouton>
          </div>
          <p className="m-0 text-xs text-[#102A66]/70">Bleu : origine paternelle. Violet : origine maternelle. Ces couleurs ne représentent ni la pigmentation ni les caractéristiques physiques.</p>
        </>
      }
      observation={
        <>
          <p className="m-0">
            <span className="font-bold text-[#2563EB]">Contribution paternelle : </span>
            {pere ?? "—"}
          </p>
          <p className="m-0">
            <span className="font-bold text-[#7C3AED]">Contribution maternelle : </span>
            {mere ?? "—"}
          </p>
          <p className="m-0">
            <span className="font-bold">Cellule-œuf : </span>
            {termine && pere && mere ? `${pere}/${mere}` : "—"}
          </p>
          {etape === 2 && <p className="m-0 italic">Fécondation en cours…</p>}
          {termine && (
            <>
              <p className="m-0 font-semibold">L&apos;enfant a reçu une information génétique provenant de chacun de ses parents.</p>
              <p className="m-0 font-semibold">Une autre fécondation peut conduire à une combinaison différente.</p>
            </>
          )}
          {tous.length > 0 && (
            <div className="flex min-w-0 flex-col gap-1.5 pt-1">
              <p className="m-0 text-xs font-bold uppercase tracking-wide text-[#102A66]/70">
                Enfants comparés ({tous.length} / {MAX_ENFANTS})
              </p>
              <ul data-testid="enfants" style={{ listStyle: "none" }} className="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-4">
                {tous.map((e, i) => (
                  <li key={i} style={{ listStyle: "none" }} className="rounded-lg border border-[#c9d8f5] bg-white px-2 py-1.5 text-center text-sm font-bold text-[#102A66]">
                    Enfant {i + 1}
                    <span className="block text-base">
                      <span style={{ color: GC.pere }}>{e.pere}</span>
                      <span className="text-[#102A66]/50">/</span>
                      <span style={{ color: GC.mere }}>{e.mere}</span>
                    </span>
                  </li>
                ))}
              </ul>
              {tous.length >= MAX_ENFANTS && <p className="m-0 text-xs text-[#102A66]/70">Quatre enfants sont comparés : appuie sur Recommencer pour une nouvelle série.</p>}
            </div>
          )}
        </>
      }
      questions={<Questions questions={QUESTIONS_TRANSMISSION} deverrouille={termine} consigneVerrou="Réalise d'abord une fécondation : les questions apparaissent après ta manipulation." />}
      conclusion="La reproduction sexuée humaine permet la transmission et la combinaison des informations génétiques parentales. Chaque enfant reçoit une partie du patrimoine génétique nucléaire de chacun de ses parents."
      conclusionVisible={termine}
      onRecommencer={recommencer}
      limites={
        <>
          <p>Il s&apos;agit d&apos;un modèle simplifié utilisant un seul marqueur génétique fictif. Les quatre combinaisons possibles pour ce marqueur ne sont pas les seuls patrimoines génétiques possibles pour les enfants d&apos;un couple, et aucune probabilité ne leur est attribuée.</p>
          <p>Les lettres ne sont pas des gènes déterminant directement les traits du visage, la pigmentation ou l&apos;intelligence. Cette simulation n&apos;est pas un outil d&apos;analyse de parenté.</p>
          <p>Le matériel génétique mitochondrial est normalement transmis par l&apos;ovocyte maternel.</p>
        </>
      }
    />
  );
}
