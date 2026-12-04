"use client";

import { useEffect, useState } from "react";
import { FlaskConical, Repeat2 } from "lucide-react";

import {
  ESPECES,
  ETAPES_REGENERATION,
  HYPOTHESES,
  INFO_ESPECES,
  NOTE_PREMIER_CHAPEAU,
  QUESTION_ANALYSE_FINALE,
  estGreffeReciproque,
  greffesReciproquesFaites,
  realiserExperience,
  type Espece,
  type ExperienceHammerling,
} from "@/lib/laboGenetique";
import { Bouton, GC, Groupe, Panneau, Pastille, Questions, SymboleAdn, ZoneManipulation, useMouvementReduit, useTemporisateurs } from "./ui";

const coul = (e: Espece) => (e === "M" ? GC.M : GC.C);
const fond = (e: Espece) => (e === "M" ? GC.MFond : GC.CFond);

/** Chapeau de l'espèce : M = disque nervuré (discoïde) ; C = rayons individualisés terminés par des points. `echelle` < 1 : chapeau en cours de formation. */
function Chapeau({ x, y, espece, echelle = 1 }: { x: number; y: number; espece: Espece; echelle?: number }) {
  const c = coul(espece);
  if (espece === "M") {
    return (
      <g>
        <ellipse cx={x} cy={y} rx={70 * echelle} ry={16 * echelle} fill={fond(espece)} stroke={c} strokeWidth={4} />
        {echelle === 1 && [-50, -30, -10, 10, 30, 50].map((d) => <path key={d} d={`M${x} ${y} L${x + d} ${y - 12 + Math.abs(d) / 12}`} stroke={c} strokeWidth={2} />)}
      </g>
    );
  }
  const rayons = echelle === 1 ? [-70, -50, -30, -10, 10, 30, 50, 70] : [-30, 0, 30];
  return (
    <g>
      {rayons.map((a) => {
        const rad = ((a - 90) * Math.PI) / 180;
        const L = 62 * echelle;
        return (
          <g key={a}>
            <path d={`M${x} ${y + 6} L${x + Math.cos(rad) * L} ${y + 6 + Math.sin(rad) * L}`} stroke={c} strokeWidth={6} strokeLinecap="round" />
            {echelle === 1 && <circle cx={x + Math.cos(rad) * (L + 5)} cy={y + 6 + Math.sin(rad) * (L + 5)} r={4.5} fill="#fff" stroke={c} strokeWidth={2.5} />}
          </g>
        );
      })}
    </g>
  );
}

function Rhizoide({ x, base, espece }: { x: number; base: number; espece: Espece }) {
  const c = coul(espece);
  return (
    <g>
      {[-34, -16, 16, 34].map((d) => (
        <path key={d} d={`M${x + d * 0.6} ${base - 4} L${x + d * 1.5} ${base + 18}`} stroke={c} strokeWidth={4} strokeLinecap="round" />
      ))}
      <path d={`M${x - 34} ${base} A34 30 0 0 1 ${x + 34} ${base} Z`} fill="#E2E8F0" stroke={c} strokeWidth={5} />
      <circle cx={x} cy={base - 14} r={10} fill={GC.noyau} stroke={GC.noyauBord} strokeWidth={3} />
      <SymboleAdn x={x} y={base - 14} taille={10} epaisseur={1.6} />
    </g>
  );
}

function Tige({ x, bas, haut, espece }: { x: number; bas: number; haut: number; espece: Espece }) {
  return <rect x={x - 8} y={haut} width={16} height={bas - haut} rx={7} fill={fond(espece)} stroke={coul(espece)} strokeWidth={4} />;
}

interface Etat {
  rhizoide: Espece | null;
  tige: Espece | null;
}

function Scene({ etat, etapeRegen, termine, prevision }: { etat: Etat; etapeRegen: 0 | 1 | 2 | null; termine: boolean; prevision: Espece | null }) {
  const { rhizoide, tige } = etat;
  const assemble = rhizoide !== null && tige !== null;
  const base = 330;
  const aria = assemble
    ? `Association : tige énucléée de l'espèce ${tige} et rhizoïde nucléé de l'espèce ${rhizoide}${etapeRegen === null ? "" : `, ${ETAPES_REGENERATION[etapeRegen].titre.toLowerCase()}`}${termine ? `, chapeau de type ${rhizoide} à terme` : ""}`
    : "Choisis une tige énucléée et un rhizoïde nucléé";
  return (
    <svg viewBox="60 20 480 390" role="img" aria-label={aria} className="block h-auto w-full">
      <text x={300} y={26} textAnchor="middle" fontSize={20} fontWeight={700} fill={GC.encre}>Greffe d&apos;Acétabulaire</text>
      {!assemble && (
        <g>
          {tige && (
            <g>
              <Tige x={170} bas={base} haut={150} espece={tige} />
              <text x={170} y={base + 36} textAnchor="middle" fontSize={17} fontWeight={700} fill={GC.encre}>Tige énucléée</text>
              <text x={170} y={base + 54} textAnchor="middle" fontSize={17} fill={coul(tige)}>espèce {tige}</text>
            </g>
          )}
          {rhizoide && (
            <g>
              <Rhizoide x={430} base={base} espece={rhizoide} />
              <text x={430} y={base + 36} textAnchor="middle" fontSize={17} fontWeight={700} fill={GC.encre}>Rhizoïde nucléé</text>
              <text x={430} y={base + 54} textAnchor="middle" fontSize={17} fill={coul(rhizoide)}>espèce {rhizoide}</text>
            </g>
          )}
          {!tige && !rhizoide && <text x={300} y={200} textAnchor="middle" fontSize={18} fill={GC.gris}>Choisis l&apos;origine de la tige et celle du rhizoïde.</text>}
        </g>
      )}
      {assemble && (
        <g>
          <Tige x={300} bas={base} haut={150} espece={tige} />
          <Rhizoide x={300} base={base} espece={rhizoide} />
          {etapeRegen === 1 && <Chapeau x={300} y={146} espece={rhizoide} echelle={0.4} />}
          {termine && <Chapeau x={300} y={146} espece={rhizoide} />}
          <text x={300} y={base + 36} textAnchor="middle" fontSize={17} fontWeight={700} fill={GC.encre}>Rhizoïde nucléé : {rhizoide} · tige énucléée : {tige}</text>
          {etapeRegen === null && prevision && <text x={300} y={90} textAnchor="middle" fontSize={17} fill={GC.gris}>Prévision : chapeau de type {prevision}</text>}
          {termine && (
            <text x={300} y={72} textAnchor="middle" fontSize={18} fontWeight={700} fill={coul(rhizoide)}>
              Chapeau de type {rhizoide} à terme
            </text>
          )}
        </g>
      )}
      <g transform="translate(70 396)">
        <circle cx={8} cy={-4} r={6} fill={GC.noyau} stroke={GC.noyauBord} strokeWidth={2} />
        <text x={22} y={0} fontSize={16} fill={GC.encre}>Noyau dans le rhizoïde · M turquoise · C orange</text>
      </g>
    </svg>
  );
}

export interface ProgresHammerling {
  experiences: number;
  reciproques: boolean;
}

function Choix({ legende, valeur, onChoisir, disabled }: { legende: string; valeur: Espece | null; onChoisir: (e: Espece) => void; disabled: boolean }) {
  return (
    <Groupe legende={legende}>
      {ESPECES.map((e) => (
        <Pastille key={e} actif={valeur === e} onClick={() => onChoisir(e)} couleur={coul(e)} disabled={disabled}>
          Espèce {e}
        </Pastille>
      ))}
    </Groupe>
  );
}

export default function HammerlingVirtualLab({ onProgres }: { onProgres: (p: ProgresHammerling) => void }) {
  const reduit = useMouvementReduit();
  const { planifier, annuler } = useTemporisateurs();
  const [etat, setEtat] = useState<Etat>({ rhizoide: null, tige: null });
  const [prevision, setPrevision] = useState<Espece | null>(null);
  const [etapeRegen, setEtapeRegen] = useState<0 | 1 | 2 | null>(null);
  const [termine, setTermine] = useState(false);
  const [experiences, setExperiences] = useState<ExperienceHammerling[]>([]);

  const reciproques = greffesReciproquesFaites(experiences);
  useEffect(() => onProgres({ experiences: experiences.length, reciproques }), [experiences.length, reciproques, onProgres]);

  const enCours = etapeRegen !== null && !termine;
  const assemble = etat.rhizoide !== null && etat.tige !== null;

  const choisir = (cle: keyof Etat, e: Espece) => {
    setEtat((s) => ({ ...s, [cle]: e }));
    setPrevision(null);
    setEtapeRegen(null);
    setTermine(false);
  };

  const terminer = (exp: ExperienceHammerling) => {
    setEtapeRegen(2);
    setTermine(true);
    setExperiences((l) => [...l, exp]);
  };

  const observer = () => {
    if (!etat.rhizoide || !etat.tige || !prevision) return;
    const exp = realiserExperience(etat.rhizoide, etat.tige, prevision);
    annuler();
    if (reduit) {
      terminer(exp);
      return;
    }
    setEtapeRegen(0);
    planifier(() => setEtapeRegen(1), 1100);
    planifier(() => terminer(exp), 2300);
  };

  const nouvelle = () => {
    annuler();
    setEtat({ rhizoide: null, tige: null });
    setPrevision(null);
    setEtapeRegen(null);
    setTermine(false);
  };

  const reciproque = () => {
    if (!etat.rhizoide || !etat.tige) return;
    annuler();
    setEtat({ rhizoide: etat.tige, tige: etat.rhizoide });
    setPrevision(null);
    setEtapeRegen(null);
    setTermine(false);
  };

  const derniere = termine ? experiences[experiences.length - 1] : undefined;

  return (
    <div className="flex min-w-0 flex-col gap-3.5">
      <Panneau titre="Matériel expérimental et hypothèses" ton="explication">
        <p className="m-0 text-sm text-[#102A66]">
          Hämmerling a réalisé des expériences de greffe sur deux espèces d&apos;Acétabulaire, une algue marine unicellulaire, pour étudier le rôle du noyau dans la forme du chapeau. Pendant la phase végétative étudiée, son noyau principal est situé dans le rhizoïde. Cette expérience sert de modèle pour comprendre des propriétés générales des cellules eucaryotes.
        </p>
        <ul style={{ listStyle: "none" }} className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2">
          {ESPECES.map((e) => (
            <li key={e} className="rounded-lg border-2 bg-white px-3 py-2 text-sm text-[#102A66]" style={{ borderColor: coul(e), listStyle: "none" }}>
              <span className="font-bold" style={{ color: coul(e) }}>Espèce {e}</span> · <i>{INFO_ESPECES[e].nom}</i>
              {INFO_ESPECES[e].synonyme && <span>, aussi appelée <i>{INFO_ESPECES[e].synonyme}</i></span>}
              <span className="block">{INFO_ESPECES[e].chapeau}.</span>
            </li>
          ))}
        </ul>
        <p className="m-0 text-sm text-[#102A66]">
          <span className="font-bold">H₁ :</span> {HYPOTHESES.H1}
          <br />
          <span className="font-bold">H₂ :</span> {HYPOTHESES.H2}
        </p>
      </Panneau>

      <ZoneManipulation
        scene={<Scene etat={etat} etapeRegen={etapeRegen} termine={termine} prevision={prevision} />}
        commandes={
          <>
            <Choix legende="1. Origine de la tige énucléée" valeur={etat.tige} onChoisir={(e) => choisir("tige", e)} disabled={enCours} />
            <Choix legende="2. Origine du rhizoïde nucléé" valeur={etat.rhizoide} onChoisir={(e) => choisir("rhizoide", e)} disabled={enCours} />
            {assemble && !termine && (
              <Groupe legende="3. Prévois la forme finale du chapeau">
                {ESPECES.map((e) => (
                  <Pastille key={e} actif={prevision === e} onClick={() => setPrevision(e)} couleur={coul(e)} disabled={enCours}>
                    Chapeau de type {e}
                  </Pastille>
                ))}
              </Groupe>
            )}
            <div className="flex flex-wrap gap-2">
              <Bouton variante="plein" onClick={observer} disabled={!assemble || !prevision || enCours || termine}>
                <FlaskConical size={18} aria-hidden="true" />
                Observer la régénération
              </Bouton>
              <Bouton onClick={reciproque} disabled={!assemble || enCours}>
                <Repeat2 size={18} aria-hidden="true" />
                Greffe réciproque
              </Bouton>
              <Bouton onClick={nouvelle} disabled={enCours || (!assemble && etat.rhizoide === null && etat.tige === null)}>
                Nouvelle expérience
              </Bouton>
            </div>
          </>
        }
        observation={
          <>
            {!assemble && <p className="m-0">Choisis une tige énucléée puis un rhizoïde nucléé : l&apos;association s&apos;affichera.</p>}
            {assemble && etapeRegen === null && !termine && <p className="m-0">Association obtenue. Prévois d&apos;abord la forme finale du chapeau, puis observe la régénération.</p>}
            {etapeRegen !== null && !termine && (
              <>
                <p className="m-0 font-bold">Étape {etapeRegen + 1} / 3 : {ETAPES_REGENERATION[etapeRegen].titre}</p>
                <p className="m-0">{ETAPES_REGENERATION[etapeRegen].texte}</p>
              </>
            )}
            {derniere && (
              <>
                <p className="m-0 font-bold">Résultat caractéristique à terme : chapeau de type {derniere.resultat}.</p>
                <p className="m-0" data-testid="comparaison-prevision">
                  {derniere.juste ? "Ta prévision est conforme au résultat." : `Ta prévision (type ${derniere.prevision}) ne correspond pas au résultat (type ${derniere.resultat}).`}
                </p>
                {estGreffeReciproque(derniere.rhizoide, derniere.tige) ? (
                  <p className="m-0 text-xs text-[#102A66]/80">{NOTE_PREMIER_CHAPEAU}</p>
                ) : (
                  <p className="m-0 text-xs text-[#102A66]/80">Association témoin pédagogique (même espèce pour le noyau et la tige).</p>
                )}
              </>
            )}
          </>
        }
      />

      <Panneau titre="Tableau des expériences réalisées">
        <div className="min-w-0 overflow-x-auto">
          <table className="w-full min-w-[30rem] border-collapse text-left text-xs sm:text-sm">
            <caption className="sr-only">Expériences de greffe réalisées dans cette simulation</caption>
            <thead>
              <tr className="text-[#102A66]/70">
                {["Expérience", "Origine du noyau", "Origine de la tige", "Prévision", "Résultat"].map((t) => (
                  <th key={t} scope="col" className="border-b border-[#c9d8f5] px-1.5 py-1">{t}</th>
                ))}
              </tr>
            </thead>
            <tbody data-testid="tableau-experiences">
              {experiences.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-1.5 py-2 text-[#102A66]/70">Aucune expérience terminée pour le moment.</td>
                </tr>
              )}
              {experiences.map((e, i) => (
                <tr key={i}>
                  <td className="border-b border-[#e2e8f0] px-1.5 py-1 font-semibold">{i + 1}{estGreffeReciproque(e.rhizoide, e.tige) ? "" : " (témoin)"}</td>
                  <td className="border-b border-[#e2e8f0] px-1.5 py-1">Espèce {e.rhizoide}</td>
                  <td className="border-b border-[#e2e8f0] px-1.5 py-1">Espèce {e.tige}</td>
                  <td className="border-b border-[#e2e8f0] px-1.5 py-1">Type {e.prevision}</td>
                  <td className="border-b border-[#e2e8f0] px-1.5 py-1 font-bold">Type {e.resultat}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panneau>

      <Panneau titre="Analyse finale" ton="neutre">
        {reciproques ? (
          <>
            <Questions questions={[QUESTION_ANALYSE_FINALE]} deverrouille consigneVerrou="" />
            <div className="rounded-lg bg-sky-50 px-3 py-2 text-sm text-[#102A66]">
              <p className="m-0 font-bold">Application aux cellules humaines</p>
              <p className="m-0 mt-1">Les cellules humaines nucléées possèdent également un patrimoine génétique principalement localisé dans le noyau. Les expériences de Hämmerling permettent de comprendre le rôle du noyau dans la réalisation des caractères.</p>
              <p className="m-0 mt-1">La généralisation aux cellules humaines repose aussi sur d&apos;autres connaissances et observations scientifiques.</p>
            </div>
          </>
        ) : (
          <p data-testid="analyse-verrouillee" className="m-0 text-sm text-[#102A66]/80">
            L&apos;analyse apparaît après les deux greffes entre espèces différentes : rhizoïde M avec tige C, puis rhizoïde C avec tige M (le bouton « Greffe réciproque » t&apos;aide).
          </p>
        )}
      </Panneau>
    </div>
  );
}
