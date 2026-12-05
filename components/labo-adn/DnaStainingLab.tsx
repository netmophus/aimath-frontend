"use client";

import { useState } from "react";
import { Eraser, FlaskConical, Plus, Scale } from "lucide-react";

import {
  AVERTISSEMENT_LOCALISATIONS,
  CONCLUSION_BRACHET,
  CONCLUSION_FEULGEN,
  EXPLICATION_BRACHET,
  EXPLICATION_FEULGEN,
  LOCALISATIONS,
  NOM_METHODE,
  NOM_TRAITEMENT,
  TRAITEMENTS,
  conclusionDebloquee,
  previsionBrachetJuste,
  previsionJuste,
  resultatBrachet,
  resultatFeulgen,
  type EtatSignal,
  type Methode,
  type Prevision,
  type Traitement,
} from "@/lib/adn/colorations";
import { QUESTIONS } from "@/lib/adn/questions";
import { Bouton, CadreActivite, Groupe, Panneau, Pastille, useMouvementReduit, useTemporisateurs, type PropsActivite } from "./ui";

type Onglet = Methode | "localisations";
type Phase = "choix" | "prepare" | "etape1" | "revele";

interface Teinte {
  couleur: string;
  etat: EtatSignal;
}
const NEUTRE = { chromatine: "#CBD5E1", nucleole: "#E2E8F0", cytoplasme: "#E2E8F0" } as const;
const opacite = (e: EtatSignal): number => (e === "diminue" ? 0.18 : 1);

/** Cellule schématique d'une préparation. L'opacité est une convention graphique (jamais une mesure d'intensité). */
function MiniCellule({
  chromatine,
  nucleole,
  cytoplasme,
  halo,
  titre,
}: {
  chromatine: Teinte | null;
  nucleole: Teinte | null;
  cytoplasme: Teinte | null;
  halo?: ReadonlySet<string>;
  titre: string;
}) {
  const h = (k: string) => (halo?.has(k) ? { stroke: "#F59E0B", strokeWidth: 3.2 } : {});
  const c = chromatine ?? { couleur: NEUTRE.chromatine, etat: "present" as const };
  const n = nucleole ?? { couleur: NEUTRE.nucleole, etat: "present" as const };
  const y = cytoplasme ?? { couleur: NEUTRE.cytoplasme, etat: "present" as const };
  const pointille = (t: Teinte | null) => (t && t.etat === "diminue" ? "3 3" : undefined);
  return (
    <svg viewBox="0 0 220 150" role="img" aria-label={titre} className="block h-auto w-full rounded-lg bg-[#F8FAFC]">
      <ellipse cx="110" cy="75" rx="102" ry="68" fill="#FFF7ED" stroke="#B45309" strokeWidth="2" />
      {[{ x: 40, y: 70 }, { x: 178, y: 82 }, { x: 70, y: 118 }].map((r) => (
        <g key={`${r.x}${r.y}`} opacity={opacite(y.etat)}>
          <circle cx={r.x} cy={r.y} r="11" fill="none" stroke={y.couleur} strokeWidth="2" strokeDasharray={pointille(cytoplasme) ?? "2 3"} {...h("cytoplasme")} />
          <circle cx={r.x - 3} cy={r.y - 2} r="1.6" fill={y.couleur} />
          <circle cx={r.x + 3} cy={r.y + 2} r="1.6" fill={y.couleur} />
        </g>
      ))}
      <g {...(halo?.has("mito") ? { opacity: 1 } : {})}>
        {[{ x: 40, y: 34, r: -20 }, { x: 180, y: 118, r: 20 }].map((m) => (
          <g key={`${m.x}${m.y}`} transform={`translate(${m.x} ${m.y}) rotate(${m.r})`}>
            <ellipse rx="15" ry="6.5" fill="#FED7AA" stroke={halo?.has("mito") ? "#F59E0B" : "#C2410C"} strokeWidth={halo?.has("mito") ? 3 : 1.2} />
            <circle cx="-3" cy="0" r="1.6" fill="#7C3AED" />
          </g>
        ))}
      </g>
      <circle cx="110" cy="75" r="42" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="1.6" {...h("nucleoplasme")} />
      <g opacity={opacite(c.etat)}>
        {[[-60, 36], [-10, 36], [40, 36], [100, 36], [150, 36], [215, 36], [280, 36]].map(([a, r], i) => {
          const x = 110 + r * Math.cos((a * Math.PI) / 180);
          const yy = 75 + r * Math.sin((a * Math.PI) / 180);
          return <ellipse key={i} cx={x} cy={yy} rx="5.5" ry="3.4" fill={c.couleur} stroke={chromatine ? "#FFFFFF" : "#94A3B8"} strokeWidth="0.8" strokeDasharray={pointille(chromatine)} transform={`rotate(${a + 90} ${x} ${yy})`} {...h("chromatine")} />;
        })}
        <path d="M92 92 q8 -10 16 -2 t16 -2 M88 64 q8 8 14 -2" fill="none" stroke={c.couleur} strokeWidth="2" strokeLinecap="round" {...h("chromatine")} />
      </g>
      <g opacity={opacite(n.etat)}>
        <circle cx="104" cy="70" r="11" fill={n.couleur} stroke={nucleole ? "#FFFFFF" : "#94A3B8"} strokeWidth="1" strokeDasharray={pointille(nucleole)} {...h("nucleole")} />
      </g>
    </svg>
  );
}

const COULEUR_FEULGEN = "#D946EF";
const COULEUR_VERT = "#0F9D7A";
const COULEUR_ROUGE = "#E11D48";

function teintesFeulgen(t: Traitement | null, revele: boolean): { c: Teinte | null; n: Teinte | null; y: Teinte | null } {
  if (!revele || !t) return { c: null, n: null, y: null };
  return { c: { couleur: COULEUR_FEULGEN, etat: resultatFeulgen(t).chromatine.etat }, n: null, y: null };
}
function teintesBrachet(t: Traitement | null, revele: boolean): { c: Teinte | null; n: Teinte | null; y: Teinte | null } {
  if (!revele || !t) return { c: null, n: null, y: null };
  const r = resultatBrachet(t);
  return { c: { couleur: COULEUR_VERT, etat: r.chromatine.etat }, n: { couleur: COULEUR_ROUGE, etat: r.nucleole.etat }, y: { couleur: COULEUR_ROUGE, etat: r.cytoplasme.etat } };
}

interface Ligne {
  methode: Methode;
  traitement: Traitement;
}

const LIBELLE_PREVISION: Readonly<Record<Prevision, string>> = { present: "Il sera présent", diminue: "Il sera fortement diminué ou absent", inconnu: "Je ne sais pas encore" };

function Radio({ nom, valeur, onChange, options, legende }: { nom: string; valeur: Prevision | null; onChange: (p: Prevision) => void; options: ReadonlyArray<[Prevision, string]>; legende: string }) {
  return (
    <fieldset className="m-0 flex min-w-0 flex-col gap-0.5 border-0 p-0">
      <legend className="mb-1 p-0 text-sm font-semibold text-[#102A66]">{legende}</legend>
      {options.map(([v, l]) => (
        <label key={v} className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-[#102A66]">
          <input type="radio" name={nom} checked={valeur === v} onChange={() => onChange(v)} className="h-5 w-5 shrink-0 accent-[#2563EB]" />
          {l}
        </label>
      ))}
    </fieldset>
  );
}

export default function DnaStainingLab({ onBilan, onRecommencer, onRetour }: PropsActivite) {
  const reduit = useMouvementReduit();
  const { planifier, annuler } = useTemporisateurs();
  const [onglet, setOnglet] = useState<Onglet>("feulgen");
  const [traitement, setTraitement] = useState<Traitement>("aucun");
  const [phase, setPhase] = useState<Phase>("choix");
  const [prevision, setPrevision] = useState<Prevision | null>(null);
  const [previsionVert, setPrevisionVert] = useState<Prevision | null>(null);
  const [previsionRouge, setPrevisionRouge] = useState<Prevision | null>(null);
  const [lignes, setLignes] = useState<Ligne[]>([]);
  const [comparer, setComparer] = useState(false);
  const [exclus, setExclus] = useState<string[]>([]);
  const [localisation, setLocalisation] = useState<string | null>(null);

  const methode: Methode | null = onglet === "localisations" ? null : onglet;
  const reinitialiserEssai = () => {
    annuler();
    setPhase("choix");
    setPrevision(null);
    setPrevisionVert(null);
    setPrevisionRouge(null);
  };
  const reinitialiserTout = () => {
    reinitialiserEssai();
    setLignes([]);
    setComparer(false);
    setExclus([]);
    setTraitement("aucun");
  };
  const changerOnglet = (o: Onglet) => {
    setOnglet(o);
    reinitialiserEssai();
    setComparer(false);
  };
  const changerTraitement = (t: Traitement) => {
    setTraitement(t);
    reinitialiserEssai();
  };

  const prevu = methode === "feulgen" ? prevision !== null : previsionVert !== null && previsionRouge !== null;
  const reveler = () => {
    if (phase === "etape1" || phase === "revele") return;
    if (reduit) {
      setPhase("revele");
      return;
    }
    setPhase("etape1");
    planifier(() => setPhase("revele"), 1300);
  };
  const ajouter = () => {
    if (!methode || phase !== "revele") return;
    if (lignes.some((l) => l.methode === methode && l.traitement === traitement)) return;
    setLignes((l) => [...l, { methode, traitement }]);
  };
  const dejaAjoute = methode !== null && lignes.some((l) => l.methode === methode && l.traitement === traitement);
  const observes = methode ? lignes.filter((l) => l.methode === methode).map((l) => l.traitement) : [];
  const conclusion = methode ? conclusionDebloquee(observes) : false;

  const revele = phase === "revele";
  const teintes = methode === "feulgen" ? teintesFeulgen(traitement, revele) : teintesBrachet(traitement, revele);

  const retourPrevision = (() => {
    if (!revele || !methode) return null;
    if (methode === "feulgen") {
      const v = previsionJuste(prevision ?? "inconnu", traitement);
      return v === null ? "Tu n'avais pas encore d'hypothèse : compare maintenant avec le résultat." : v ? "Ta prévision est confirmée par le résultat attendu." : "Ta prévision ne correspond pas au résultat attendu : relis l'explication.";
    }
    const v = previsionBrachetJuste(previsionVert ?? "inconnu", previsionRouge ?? "inconnu", traitement);
    const parts: string[] = [];
    parts.push(v.vert === null ? "signal vert : pas d'hypothèse" : v.vert ? "signal vert : prévision confirmée" : "signal vert : prévision à corriger");
    parts.push(v.rouge === null ? "signal rouge : pas d'hypothèse" : v.rouge ? "signal rouge : prévision confirmée" : "signal rouge : prévision à corriger");
    return `Bilan de tes prévisions — ${parts.join(" ; ")}.`;
  })();

  const sceneMethode = (
    <div className="flex min-w-0 flex-col gap-2">
      <MiniCellule
        chromatine={teintes.c}
        nucleole={teintes.n}
        cytoplasme={teintes.y}
        titre={revele ? `Préparation ${NOM_TRAITEMENT[traitement].toLowerCase()}, après révélation (${methode ? NOM_METHODE[methode] : ""}) : schéma attendu` : "Préparation de cellule humaine nucléée avant révélation : chromatine, nucléole, cytoplasme"}
      />
      <p className="m-0 text-center text-xs text-[#102A66]/80">
        {phase === "etape1" ? (methode === "feulgen" ? "Hydrolyse acide contrôlée, puis réaction avec le réactif de Schiff…" : "Application du vert de méthyle et de la pyronine…") : revele ? "Résultat attendu (schéma conceptuel)" : "Préparation avant révélation : chromatine, nucléole, cytoplasme"}
      </p>
      <p className="m-0 text-center text-[0.7rem] text-[#102A66]/70">Les variations d&apos;opacité sont une convention graphique, et non des mesures d&apos;intensité.</p>
    </div>
  );

  const commandesMethode = (
    <div className="flex min-w-0 flex-col gap-3">
      {methode === "brachet" && (
        <div className="min-w-0 rounded-lg bg-white p-2.5 text-sm text-[#102A66]">
          <p className="m-0">
            <span className="font-bold" style={{ color: COULEUR_VERT }}>● Vert de méthyle :</span> signal associé principalement à l&apos;ADN.
          </p>
          <p className="m-0 mt-1">
            <span className="font-bold" style={{ color: COULEUR_ROUGE }}>● Pyronine :</span> signal associé principalement à l&apos;ARN, dans les conditions appropriées.
          </p>
        </div>
      )}
      <Groupe legende="1. Choisis le traitement enzymatique préalable">
        {TRAITEMENTS.map((t) => (
          <Pastille key={t} actif={traitement === t} onClick={() => changerTraitement(t)}>
            {NOM_TRAITEMENT[t]}
          </Pastille>
        ))}
      </Groupe>
      <div className="flex flex-wrap gap-2">
        <Bouton variante="plein" onClick={() => setPhase("prepare")} disabled={phase !== "choix"}>
          <FlaskConical size={18} aria-hidden="true" />
          Préparer
        </Bouton>
      </div>
      {phase !== "choix" && (
        <div className="flex min-w-0 flex-col gap-2 rounded-lg bg-white p-2.5">
          <p className="m-0 text-xs font-semibold text-[#102A66]/70">Préparation : {NOM_TRAITEMENT[traitement]}</p>
          {methode === "feulgen" ? (
            <Radio
              nom="prevision-feulgen"
              legende="2. Que va devenir le signal magenta de la chromatine ?"
              valeur={prevision}
              onChange={setPrevision}
              options={[["present", LIBELLE_PREVISION.present], ["diminue", LIBELLE_PREVISION.diminue], ["inconnu", LIBELLE_PREVISION.inconnu]]}
            />
          ) : (
            <div className="flex flex-col gap-2">
              <Radio nom="prevision-vert" legende="2a. Que va devenir le signal vert (ADN, chromatine) ?" valeur={previsionVert} onChange={setPrevisionVert} options={[["present", LIBELLE_PREVISION.present], ["diminue", LIBELLE_PREVISION.diminue], ["inconnu", LIBELLE_PREVISION.inconnu]]} />
              <Radio nom="prevision-rouge" legende="2b. Que va devenir le signal rouge (ARN, nucléole et cytoplasme) ?" valeur={previsionRouge} onChange={setPrevisionRouge} options={[["present", LIBELLE_PREVISION.present], ["diminue", LIBELLE_PREVISION.diminue], ["inconnu", LIBELLE_PREVISION.inconnu]]} />
            </div>
          )}
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <Bouton variante="plein" onClick={reveler} disabled={phase === "choix" || !prevu || phase === "etape1" || phase === "revele"}>
          Révéler la coloration
        </Bouton>
        <Bouton onClick={ajouter} disabled={!revele || dejaAjoute}>
          <Plus size={18} aria-hidden="true" />
          Ajouter au tableau des observations
        </Bouton>
      </div>
      <div className="flex flex-wrap gap-2">
        <Bouton onClick={() => setComparer((c) => !c)} pressed={comparer} disabled={lignes.length === 0}>
          <Scale size={18} aria-hidden="true" />
          Comparer
        </Bouton>
        <Bouton onClick={reinitialiserTout}>
          <Eraser size={18} aria-hidden="true" />
          Réinitialiser
        </Bouton>
      </div>
    </div>
  );

  const resultatsTexte = (() => {
    if (!methode || !revele) return <p className="m-0">Prépare, formule ta prévision, puis révèle la coloration.</p>;
    if (methode === "feulgen") {
      const r = resultatFeulgen(traitement);
      return (
        <>
          <p className="m-0">
            <span className="font-bold">Signal spécifique de la chromatine : </span>
            {r.chromatine.texte}.
          </p>
          <p className="m-0">Les autres structures conservent une représentation neutre.</p>
          <p className="m-0">{EXPLICATION_FEULGEN[traitement]}</p>
        </>
      );
    }
    const r = resultatBrachet(traitement);
    return (
      <>
        <p className="m-0"><span className="font-bold">Chromatine : </span>{r.chromatine.texte}</p>
        <p className="m-0"><span className="font-bold">Nucléole : </span>{r.nucleole.texte}</p>
        <p className="m-0"><span className="font-bold">Certaines régions cytoplasmiques : </span>{r.cytoplasme.texte}</p>
        <p className="m-0">{EXPLICATION_BRACHET[traitement]}</p>
        <p className="m-0 text-[0.8rem] opacity-90">Les résultats dépendent des conditions expérimentales et des contrôles : ce ne sont pas des garanties absolues.</p>
      </>
    );
  })();

  const observationMethode = (
    <>
      {resultatsTexte}
      {retourPrevision && <p role="status" className="m-0 rounded-lg bg-white px-2.5 py-1.5 text-[0.85rem]">{retourPrevision}</p>}
    </>
  );

  const tableau = (
    <Panneau titre="Tableau des observations" ton="neutre">
      {lignes.length === 0 ? (
        <p className="m-0 text-sm text-[#102A66]/80">Aucune observation pour le moment : révèle une coloration puis ajoute-la ici.</p>
      ) : (
        <ul style={{ listStyle: "none" }} className="m-0 flex list-none flex-col gap-1.5 p-0">
          {lignes.map((l) => {
            const texte =
              l.methode === "feulgen"
                ? `Chromatine : ${resultatFeulgen(l.traitement).chromatine.texte}`
                : (() => {
                    const r = resultatBrachet(l.traitement);
                    return `Chromatine : ${r.chromatine.texte} · Nucléole : ${r.nucleole.texte} · Cytoplasme : ${r.cytoplasme.texte}`;
                  })();
            return (
              <li key={`${l.methode}-${l.traitement}`} style={{ listStyle: "none" }} className="min-w-0 rounded-lg border border-[#dbe7ff] bg-white px-3 py-2 text-sm text-[#102A66]">
                <span className="font-bold">
                  {NOM_METHODE[l.methode]} — {NOM_TRAITEMENT[l.traitement]}
                </span>
                <br />
                <span className="[overflow-wrap:anywhere]">{texte}</span>
              </li>
            );
          })}
        </ul>
      )}
    </Panneau>
  );

  const comparaison = comparer && methode ? (
    <Panneau titre={`Comparaison des préparations (${NOM_METHODE[methode]})`} ton="neutre">
      <Groupe legende="Préparations à comparer">
        {lignes.filter((l) => l.methode === methode).map((l) => (
          <Pastille key={l.traitement} actif={!exclus.includes(l.traitement)} onClick={() => setExclus((e) => (e.includes(l.traitement) ? e.filter((x) => x !== l.traitement) : [...e, l.traitement]))}>
            {NOM_TRAITEMENT[l.traitement]}
          </Pastille>
        ))}
      </Groupe>
      <div className="grid min-w-0 grid-cols-1 gap-3 @2xl:grid-cols-3">
        {lignes.filter((l) => l.methode === methode && !exclus.includes(l.traitement)).map((l) => {
          const t = methode === "feulgen" ? teintesFeulgen(l.traitement, true) : teintesBrachet(l.traitement, true);
          return (
            <figure key={l.traitement} className="m-0 flex min-w-0 flex-col gap-1">
              <MiniCellule chromatine={t.c} nucleole={t.n} cytoplasme={t.y} titre={`${NOM_TRAITEMENT[l.traitement]} : résultat attendu`} />
              <figcaption className="text-center text-xs font-semibold text-[#102A66]">{NOM_TRAITEMENT[l.traitement]}</figcaption>
            </figure>
          );
        })}
      </div>
    </Panneau>
  ) : null;

  const conclusionPanneau = methode && conclusion ? (
    <Panneau titre="Conclusion débloquée" ton="explication">
      {methode === "feulgen" ? (
        <p className="m-0 text-sm font-semibold text-[#102A66]">{CONCLUSION_FEULGEN}</p>
      ) : (
        <div className="flex flex-col gap-1 text-sm font-semibold text-[#102A66]">
          {CONCLUSION_BRACHET.map((t) => (
            <p key={t} className="m-0">{t}</p>
          ))}
        </div>
      )}
    </Panneau>
  ) : methode ? (
    <p className="m-0 rounded-lg border border-dashed border-[#c9d8f5] bg-white px-3 py-2 text-sm text-[#102A66]/80">
      La conclusion apparaît quand tu as ajouté les trois situations (aucun traitement, DNase, RNase) au tableau : {observes.length} / 3.
    </p>
  ) : null;

  const corpsLocalisations = (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="grid min-w-0 gap-3.5 lg:grid-cols-[1.3fr_1fr] lg:items-start">
        <div className="min-w-0 rounded-xl border border-[#dbe7ff] bg-white p-2">
          <MiniCellule
            chromatine={{ couleur: "#7C3AED", etat: "present" }}
            nucleole={{ couleur: "#C4B5FD", etat: "present" }}
            cytoplasme={{ couleur: "#DC2626", etat: "present" }}
            halo={new Set(
              localisation === "adn-nucleaire" ? ["chromatine"] : localisation === "adn-mito" || localisation === "arn-mito" ? ["mito"] : localisation === "arn-nucleaire" ? ["nucleoplasme"] : localisation === "arn-nucleolaire" ? ["nucleole"] : localisation === "arn-cytoplasmique" ? ["cytoplasme"] : [],
            )}
            titre="Cellule humaine : localisations de l'ADN et de l'ARN"
          />
        </div>
        <Panneau titre="Six localisations biologiques" ton="neutre">
          <div className="flex min-w-0 flex-wrap gap-2">
            {LOCALISATIONS.map((l) => (
              <Pastille key={l.id} actif={localisation === l.id} onClick={() => setLocalisation(l.id)}>
                {l.nom}
              </Pastille>
            ))}
          </div>
          <p aria-live="polite" className="m-0 text-sm text-[#102A66]">
            {localisation ? (() => {
              const l = LOCALISATIONS.find((x) => x.id === localisation);
              return l ? `${l.nom} : ${l.lieu}.` : "";
            })() : "Sélectionne une localisation pour la mettre en évidence."}
          </p>
          <p className="m-0 rounded-lg bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-950">{AVERTISSEMENT_LOCALISATIONS}</p>
        </Panneau>
      </div>
    </div>
  );

  const selecteur = (
    <Groupe legende="Mode du laboratoire">
      <Pastille actif={onglet === "feulgen"} onClick={() => changerOnglet("feulgen")}>Réaction de Feulgen</Pastille>
      <Pastille actif={onglet === "brachet"} onClick={() => changerOnglet("brachet")}>Méthode de Brachet</Pastille>
      <Pastille actif={onglet === "localisations"} onClick={() => changerOnglet("localisations")}>Localisations biologiques</Pastille>
    </Groupe>
  );

  return (
    <CadreActivite
      titre="Laboratoire virtuel : Feulgen et Brachet"
      objectif="comprendre comment les réactions cytochimiques et les contrôles enzymatiques permettent de distinguer et de localiser l'ADN et l'ARN."
      introduction={
        <>
          <p>Les molécules d&apos;ADN et d&apos;ARN sont trop petites pour être distinguées individuellement au microscope optique ordinaire.</p>
          <p>Les biologistes utilisent des méthodes chimiques permettant de révéler leur présence dans certaines structures cellulaires. Dans ce laboratoire virtuel, compare les résultats de la réaction de Feulgen et de la méthode de Brachet.</p>
        </>
      }
      consigne="choisis un traitement, fais une prévision, révèle la coloration, ajoute chaque résultat au tableau, puis compare."
      selecteur={selecteur}
      corps={
        methode === null ? (
          corpsLocalisations
        ) : (
          <div className="flex min-w-0 flex-col gap-3.5">
            <div className="grid min-w-0 gap-3.5 lg:grid-cols-[1.3fr_1fr] lg:items-start">
              <div className="min-w-0 rounded-xl border border-[#dbe7ff] bg-white p-2 lg:sticky lg:top-4">{sceneMethode}</div>
              <div className="flex min-w-0 flex-col gap-3.5">
                <Panneau titre="Commandes">{commandesMethode}</Panneau>
                <Panneau titre="Observation" ton="resultat">
                  <div aria-live="polite" className="flex min-w-0 flex-col gap-2 text-sm text-[#102A66]">{observationMethode}</div>
                </Panneau>
              </div>
            </div>
            {tableau}
            {comparaison}
            {conclusionPanneau}
          </div>
        )
      }
      questions={QUESTIONS.colorations}
      onBilan={onBilan}
      onRecommencer={onRecommencer}
      onRetour={onRetour}
      limites={
        <>
          <p>Les actions représentent un modèle conceptuel de raisonnement scientifique : aucune concentration, durée, température ni protocole de laboratoire n&apos;est fournie.</p>
          <p>Les résultats sont des résultats attendus dans des conditions appropriées et correctement contrôlées ; les préparations réelles ne présentent pas exactement les mêmes intensités.</p>
          <p>Les couleurs des colorations (magenta, vert, rouge) sont distinctes des couleurs conventionnelles des molécules utilisées ailleurs dans le chapitre.</p>
        </>
      }
    />
  );
}
