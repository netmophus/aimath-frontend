"use client";

import { useState } from "react";
import { Check, Eye } from "lucide-react";

import {
  CONCLUSIONS_GRIFFITH,
  CONCLUSION_AVERY,
  CONCLUSION_GRIFFITH_JUSTE,
  DIFFERENCE_ATTENDUE,
  DOCUMENTS_AVERY,
  EXPLICATION_GRIFFITH,
  EXPLICATION_HERSHEY,
  HYPOTHESES_AVERY,
  MARQUEURS_HERSHEY,
  MISE_EN_GARDE_HERSHEY,
  NOTE_AVERY,
  RAPPORT_ATTENDU,
  SITUATIONS_GRIFFITH,
  SYNTHESE_DECOUVERTES,
  bilanHypotheses,
  previsionGriffithJuste,
  type IdDocumentAvery,
  type IdHypothese,
  type IdSituation,
  type Jugement,
} from "@/lib/adn/experiences";
import { lireEntier } from "@/lib/adn/chargaff";
import { QUESTIONS } from "@/lib/adn/questions";
import { Bouton, CadreActivite, Groupe, Panneau, Pastille, type PropsActivite } from "./ui";

type Onglet = "griffith" | "avery" | "hershey";
const ONGLETS: ReadonlyArray<{ id: Onglet; nom: string; an: string }> = [
  { id: "griffith", nom: "Griffith", an: "1928" },
  { id: "avery", nom: "Avery, MacLeod et McCarty", an: "1944" },
  { id: "hershey", nom: "Hershey et Chase", an: "1952" },
];

function Fiche({ children, ton = "neutre" }: { children: React.ReactNode; ton?: "neutre" | "ok" | "ko" }) {
  return <div className={`min-w-0 rounded-lg border px-3 py-2 text-sm ${ton === "ok" ? "border-emerald-300 bg-emerald-50 text-emerald-900" : ton === "ko" ? "border-amber-300 bg-amber-50 text-amber-900" : "border-[#dbe7ff] bg-white text-[#102A66]"}`}>{children}</div>;
}

function Griffith() {
  const [previsions, setPrevisions] = useState<Partial<Record<IdSituation, "mort" | "survie">>>({});
  const [reveles, setReveles] = useState<IdSituation[]>([]);
  const [conclusion, setConclusion] = useState<number | null>(null);
  const [verifiee, setVerifiee] = useState(false);
  const tous = reveles.length === SITUATIONS_GRIFFITH.length;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <p className="m-0 text-sm text-[#102A66]">
        <span className="font-bold">Forme S :</span> capsule présente. <span className="font-bold">Forme R :</span> capsule absente dans les formes étudiées. Pour chaque situation historique, fais une prévision, puis observe le résultat.
      </p>
      <ul style={{ listStyle: "none" }} className="m-0 grid list-none grid-cols-1 gap-2.5 p-0 @2xl:grid-cols-2">
        {SITUATIONS_GRIFFITH.map((s) => {
          const vu = reveles.includes(s.id);
          const prev = previsions[s.id];
          return (
            <li key={s.id} style={{ listStyle: "none" }} className="flex min-w-0 flex-col gap-2 rounded-xl border border-[#c9d8f5] bg-white p-3">
              <p className="m-0 text-sm font-extrabold text-[#102A66]">{s.libelle}</p>
              {!vu ? (
                <>
                  <Groupe legende="Ta prévision pour la souris">
                    <Pastille actif={prev === "survie"} onClick={() => setPrevisions((p) => ({ ...p, [s.id]: "survie" }))}>Survie</Pastille>
                    <Pastille actif={prev === "mort"} onClick={() => setPrevisions((p) => ({ ...p, [s.id]: "mort" }))}>Mort</Pastille>
                  </Groupe>
                  <Bouton variante="plein" onClick={() => setReveles((r) => [...r, s.id])} disabled={prev === undefined}>
                    <Eye size={18} aria-hidden="true" />
                    Observer le résultat
                  </Bouton>
                </>
              ) : (
                <div role="status" className="flex min-w-0 flex-col gap-1.5">
                  <Fiche ton={prev && previsionGriffithJuste(s.id, prev) ? "ok" : "ko"}>
                    <span className="font-bold">Résultat historique : </span>
                    {s.resultat}.
                    <br />
                    {prev && previsionGriffithJuste(s.id, prev) ? "Ta prévision est confirmée." : "Ta prévision ne correspond pas à ce résultat historique."}
                  </Fiche>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {tous && (
        <Panneau titre="Quelle conclusion les observations permettent-elles de tirer ?" ton="neutre">
          <fieldset className="m-0 flex min-w-0 flex-col gap-0.5 border-0 p-0">
            <legend className="sr-only">Conclusions possibles</legend>
            {CONCLUSIONS_GRIFFITH.map((c, i) => (
              <label key={c} className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-[#102A66]">
                <input type="radio" name="griffith-conclusion" checked={conclusion === i} disabled={verifiee} onChange={() => setConclusion(i)} className="h-5 w-5 shrink-0 accent-[#2563EB]" />
                {c}
              </label>
            ))}
          </fieldset>
          <div className="flex flex-wrap gap-2">
            <Bouton variante="plein" onClick={() => setVerifiee(true)} disabled={conclusion === null || verifiee}>
              <Check size={18} aria-hidden="true" />
              Vérifier
            </Bouton>
            <Bouton onClick={() => { setVerifiee(false); setConclusion(null); }} disabled={!verifiee}>Réessayer</Bouton>
          </div>
          {verifiee && conclusion !== null && (
            <div role="status">
              <Fiche ton={conclusion === CONCLUSION_GRIFFITH_JUSTE ? "ok" : "ko"}>
                {conclusion === CONCLUSION_GRIFFITH_JUSTE ? "Bonne conclusion. " : "Cette conclusion n'est pas compatible avec les observations : relis les quatre résultats. "}
                {conclusion === CONCLUSION_GRIFFITH_JUSTE && EXPLICATION_GRIFFITH}
              </Fiche>
            </div>
          )}
        </Panneau>
      )}
    </div>
  );
}

function Avery() {
  const [initiale, setInitiale] = useState<IdHypothese | null>(null);
  const [vus, setVus] = useState<IdDocumentAvery[]>([]);
  const [jugements, setJugements] = useState<Record<IdHypothese, Jugement>>({ H1: "inconnu", H2: "inconnu", H3: "inconnu" });
  const [verifie, setVerifie] = useState(false);
  const tous = vus.length === DOCUMENTS_AVERY.length;
  const bilan = bilanHypotheses(jugements);
  const indice = (h: IdHypothese): string => (h === "H3" ? "Regarde ce qui se passe quand l'ADN est dégradé, et quand il ne l'est pas." : h === "H1" ? "Regarde le document sur la dégradation des protéines." : "Regarde le document sur la dégradation de l'ARN.");
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <Panneau titre="Trois hypothèses sur la nature du principe transformant" ton="neutre">
        <ul style={{ listStyle: "none" }} className="m-0 flex list-none flex-col gap-1 p-0 text-sm text-[#102A66]">
          {HYPOTHESES_AVERY.map((h) => (
            <li key={h.id} style={{ listStyle: "none" }}><span className="font-bold">{h.id} :</span> {h.texte}</li>
          ))}
        </ul>
        <Groupe legende="Quelle est ton hypothèse initiale ?">
          {HYPOTHESES_AVERY.map((h) => (
            <Pastille key={h.id} actif={initiale === h.id} onClick={() => setInitiale(h.id)}>{h.id}</Pastille>
          ))}
        </Groupe>
      </Panneau>
      <Panneau titre="Documents de résultats (consulte-les progressivement)" ton="neutre">
        <div className="flex flex-wrap gap-2">
          {DOCUMENTS_AVERY.map((d) => (
            <Pastille key={d.id} actif={vus.includes(d.id)} onClick={() => setVus((v) => (v.includes(d.id) ? v : [...v, d.id]))}>
              {vus.includes(d.id) ? "✓ " : ""}{d.titre}
            </Pastille>
          ))}
        </div>
        <ul style={{ listStyle: "none" }} className="m-0 grid list-none grid-cols-1 gap-2 p-0 @2xl:grid-cols-2">
          {DOCUMENTS_AVERY.filter((d) => vus.includes(d.id)).map((d) => (
            <li key={d.id} style={{ listStyle: "none" }}>
              <Fiche ton={d.activite ? "neutre" : "ko"}>
                <span className="font-bold">{d.titre} : </span>
                {d.resultat}.
              </Fiche>
            </li>
          ))}
        </ul>
        {!tous && <p className="m-0 text-xs text-[#102A66]/70">Documents consultés : {vus.length} / {DOCUMENTS_AVERY.length}</p>}
      </Panneau>
      <Panneau titre="Tableau des hypothèses" ton="neutre">
        <ul style={{ listStyle: "none" }} className="m-0 flex list-none flex-col gap-2 p-0">
          {HYPOTHESES_AVERY.map((h) => (
            <li key={h.id} style={{ listStyle: "none" }} className="flex min-w-0 flex-col gap-1.5 rounded-lg border border-[#dbe7ff] bg-white p-2.5">
              <p className="m-0 text-sm text-[#102A66]"><span className="font-bold">{h.id}</span> — {h.texte}</p>
              <Groupe legende={`Jugement pour ${h.id}`}>
                {([["inconnu", "Pas encore évaluée"], ["compatible", "Compatible avec les résultats"], ["incompatible", "Non compatible avec les résultats"]] as const).map(([v, l]) => (
                  <Pastille key={v} actif={jugements[h.id] === v} disabled={verifie} onClick={() => setJugements((j) => ({ ...j, [h.id]: v }))}>{l}</Pastille>
                ))}
              </Groupe>
              {verifie && (
                <p role="status" className={`m-0 rounded-lg px-2.5 py-1.5 text-[0.85rem] ${jugements[h.id] === h.attendu ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900"}`}>
                  {jugements[h.id] === h.attendu ? "Jugement correct." : jugements[h.id] === "inconnu" ? `Hypothèse non évaluée. ${indice(h.id)}` : `Jugement à revoir. ${indice(h.id)}`}
                </p>
              )}
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-2">
          <Bouton variante="plein" onClick={() => setVerifie(true)} disabled={!tous || verifie}>Vérifier mon raisonnement</Bouton>
          <Bouton onClick={() => { setVerifie(false); setJugements({ H1: "inconnu", H2: "inconnu", H3: "inconnu" }); }} disabled={!verifie}>Réessayer</Bouton>
        </div>
        {!tous && <p className="m-0 text-xs text-[#102A66]/70">La vérification devient possible après consultation des quatre documents.</p>}
      </Panneau>
      {verifie && (
        <Panneau titre="Conclusion" ton="explication">
          <p className="m-0 text-sm font-semibold text-[#102A66]">{bilan.tousExacts ? "" : "Corrige d'abord ton tableau pour que ton raisonnement corresponde aux documents. "}Conclusion attendue : {CONCLUSION_AVERY}</p>
          <p className="m-0 text-xs text-[#102A66]/80">{NOTE_AVERY}</p>
          {initiale && <p className="m-0 text-xs text-[#102A66]/80">Ton hypothèse initiale était {initiale} : {initiale === "H3" ? "elle est confirmée par les résultats." : "les résultats ne la confirment pas."}</p>}
        </Panneau>
      )}
      <details className="rounded-xl border border-[#c9d8f5] bg-white px-3 py-2 text-sm">
        <summary className="min-h-11 cursor-pointer font-bold text-[#102A66]">Voir la figure de synthèse du cours</summary>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/svt/terminale-d/nature-chimique-structure-adn/cours/13-resultats-avery.svg" alt="Quatre situations de traitement enzymatique et activité transformante conservée ou supprimée (synthèse pédagogique)" loading="lazy" className="mx-auto mt-2 block h-auto max-h-[60vh] w-auto max-w-full rounded-lg border border-[#dbe7ff]" />
      </details>
    </div>
  );
}

function Phage() {
  return (
    <svg viewBox="0 0 220 190" role="img" aria-label="Bactériophage T2 : tête contenant l'ADN, entourée d'une enveloppe protéique, et queue" className="mx-auto block h-auto w-full max-w-[260px]">
      <polygon points="110,10 160,30 175,80 150,120 70,120 45,80 60,30" fill="#FFE4E6" stroke="#BE123C" strokeWidth="3" />
      <path d="M85 40 q25 15 0 30 t0 30 M110 38 q25 15 0 30 t0 30 M135 40 q-20 15 0 30 t0 30" fill="none" stroke="#7C3AED" strokeWidth="3" strokeLinecap="round" />
      <rect x="100" y="120" width="20" height="40" fill="#FECDD3" stroke="#BE123C" strokeWidth="2.5" />
      <path d="M100 160 l-34 22 M120 160 l34 22 M104 160 l-14 26 M116 160 l14 26" stroke="#BE123C" strokeWidth="2.5" strokeLinecap="round" />
      <text x="190" y="62" fontSize="11" fill="#6D28D9" fontWeight="700" textAnchor="middle">ADN</text>
      <line x1="170" y1="58" x2="140" y2="62" stroke="#6D28D9" strokeWidth="1.5" />
      <text x="190" y="108" fontSize="11" fill="#BE123C" fontWeight="700" textAnchor="middle">Protéines</text>
      <line x1="172" y1="104" x2="150" y2="112" stroke="#BE123C" strokeWidth="1.5" />
    </svg>
  );
}

function Hershey() {
  const [assoc, setAssoc] = useState<{ P32: string | null; S35: string | null }>({ P32: null, S35: null });
  const [assocVerif, setAssocVerif] = useState(false);
  const [barres, setBarres] = useState<string[]>([]);
  const [diff, setDiff] = useState("");
  const [rap, setRap] = useState("");
  const [calc, setCalc] = useState<{ diff: string; rap: string } | null>(null);
  const assocOk = assoc.P32 === "ADN" && assoc.S35 === "Protéines marquées";
  const rd = lireEntier(diff, 0, 1000, "Différence");
  const rr = lireEntier(rap, 0, 1000, "Rapport");
  const diffOk = rd.ok && rd.valeur === DIFFERENCE_ATTENDUE;
  const rapOk = rr.ok && rr.valeur === RAPPORT_ATTENDU;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <Panneau titre="Le bactériophage T2" ton="neutre">
        <Phage />
        <p className="m-0 text-sm text-[#102A66]">Le bactériophage T2 est constitué notamment d&apos;ADN et de structures protéiques externes. Hershey et Chase utilisent deux traceurs radioactifs : le phosphore 32 et le soufre 35.</p>
      </Panneau>
      <Panneau titre="Associe chaque traceur à son constituant principal" ton="neutre">
        {MARQUEURS_HERSHEY.map((m) => (
          <Groupe key={m.id} legende={m.nom}>
            {["ADN", "Protéines marquées"].map((c) => (
              <Pastille key={c} actif={assoc[m.id as "P32" | "S35"] === c} disabled={assocVerif && assocOk} onClick={() => { setAssoc((a) => ({ ...a, [m.id]: c })); setAssocVerif(false); }}>{c}</Pastille>
            ))}
          </Groupe>
        ))}
        <Bouton variante="plein" onClick={() => setAssocVerif(true)} disabled={assoc.P32 === null || assoc.S35 === null}>Vérifier l&apos;association</Bouton>
        {assocVerif && (
          <p role="status" className={`m-0 rounded-lg px-2.5 py-1.5 text-sm ${assocOk ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900"}`}>
            {assocOk ? "Correct : le phosphore 32 marque l'ADN, le soufre 35 marque les protéines." : "Association à revoir : le phosphore est présent dans les groupements phosphate, le soufre dans certains acides aminés. Réessaie."}
          </p>
        )}
      </Panneau>
      <Panneau titre="Résultats historiques" ton="neutre">
        <div className="flex flex-wrap gap-2">
          {MARQUEURS_HERSHEY.map((m) => (
            <Pastille key={m.id} actif={barres.includes(m.id)} onClick={() => setBarres((b) => (b.includes(m.id) ? b : [...b, m.id]))} disabled={!assocOk}>
              Afficher : {m.nom}
            </Pastille>
          ))}
        </div>
        {!assocOk && <p className="m-0 text-xs text-[#102A66]/70">Les résultats apparaissent après une association correcte.</p>}
        <div className="flex min-w-0 flex-col gap-2" role="img" aria-label="Proportions de marqueurs libérées dans la solution : soufre 35, 75 % ; phosphore 32, 15 %">
          {MARQUEURS_HERSHEY.filter((m) => barres.includes(m.id)).map((m) => (
            <div key={m.id} className="min-w-0">
              <p className="m-0 text-xs font-bold text-[#102A66]">{m.nom} — proportion libérée dans la solution : {m.proportion} %</p>
              <div className="h-6 w-full rounded bg-[#E2E8F0]"><div className="h-6 rounded" style={{ width: `${m.proportion}%`, backgroundColor: m.id === "S35" ? "#06B6D4" : "#7C3AED" }} /></div>
            </div>
          ))}
          {barres.length > 0 && <p className="m-0 text-[0.7rem] text-[#102A66]/70">Échelle : 0 % à 100 %.</p>}
        </div>
      </Panneau>
      {barres.length === 2 && (
        <Panneau titre="Calcule" ton="neutre">
          <div className="grid min-w-0 gap-2 @md:grid-cols-2">
            <label className="flex min-w-0 flex-col gap-1 text-sm text-[#102A66]">
              Différence des proportions (en points de pourcentage)
              <input inputMode="numeric" value={diff} onChange={(e) => { setDiff(e.target.value); setCalc(null); }} className="min-h-11 w-full min-w-0 rounded-lg border border-[#c9d8f5] bg-white px-3 text-base" />
            </label>
            <label className="flex min-w-0 flex-col gap-1 text-sm text-[#102A66]">
              Rapport soufre 35 / phosphore 32
              <input inputMode="numeric" value={rap} onChange={(e) => { setRap(e.target.value); setCalc(null); }} className="min-h-11 w-full min-w-0 rounded-lg border border-[#c9d8f5] bg-white px-3 text-base" />
            </label>
          </div>
          <Bouton variante="plein" onClick={() => setCalc({ diff, rap })} disabled={diff.trim() === "" || rap.trim() === ""}>Vérifier mes calculs</Bouton>
          {calc && (
            <div role="status" className="flex flex-col gap-1.5">
              <Fiche ton={diffOk ? "ok" : "ko"}>{diffOk ? "Différence correcte : 75 − 15 = 60 points de pourcentage." : rd.ok ? "Différence à revoir : soustrais les deux proportions." : rd.message}</Fiche>
              <Fiche ton={rapOk ? "ok" : "ko"}>{rapOk ? "Rapport correct : 75 / 15 = 5." : rr.ok ? "Rapport à revoir : divise la proportion du soufre par celle du phosphore." : rr.message}</Fiche>
              {diffOk && rapOk && <Fiche>{EXPLICATION_HERSHEY}</Fiche>}
              {diffOk && rapOk && <Fiche ton="ko">{MISE_EN_GARDE_HERSHEY}</Fiche>}
            </div>
          )}
        </Panneau>
      )}
      <details className="rounded-xl border border-[#c9d8f5] bg-white px-3 py-2 text-sm">
        <summary className="min-h-11 cursor-pointer font-bold text-[#102A66]">Voir la figure de synthèse du cours</summary>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/svt/terminale-d/nature-chimique-structure-adn/cours/16-resultats-hershey-chase.svg" alt="Proportions de soufre 35 (75 %) et de phosphore 32 (15 %) libérées dans la solution sous l'effet de l'agitation" loading="lazy" className="mx-auto mt-2 block h-auto max-h-[60vh] w-auto max-w-full rounded-lg border border-[#dbe7ff]" />
      </details>
    </div>
  );
}

export default function DnaHistoricalEvidence({ onBilan, onRecommencer, onRetour }: PropsActivite) {
  const [onglet, setOnglet] = useState<Onglet>("griffith");
  const [consultes, setConsultes] = useState<Onglet[]>(["griffith"]);
  const choisir = (o: Onglet) => {
    setOnglet(o);
    setConsultes((c) => (c.includes(o) ? c : [...c, o]));
  };
  const synthese = consultes.length === 3;
  return (
    <CadreActivite
      titre="Sur les traces de l'ADN"
      objectif="comprendre la progression des découvertes scientifiques ayant permis d'identifier l'ADN comme support de l'information génétique."
      introduction={
        <>
          <p>Les scientifiques n&apos;ont pas découvert immédiatement que l&apos;ADN portait l&apos;information génétique. Plusieurs expériences complémentaires ont été nécessaires.</p>
          <p>À partir des documents historiques, formule des hypothèses, compare les résultats et retrouve les conclusions des chercheurs.</p>
        </>
      }
      consigne="consulte les trois expériences dans l'ordre ou reviens à une précédente ; ces documents sont des résultats historiques déjà établis."
      selecteur={
        <div role="group" aria-label="Frise chronologique des expériences" className="flex min-w-0 flex-wrap gap-2">
          {ONGLETS.map((o, i) => (
            <Pastille key={o.id} actif={onglet === o.id} onClick={() => choisir(o.id)}>
              {i + 1}. {o.nom} ({o.an}){consultes.includes(o.id) && o.id !== onglet ? " ✓" : ""}
            </Pastille>
          ))}
        </div>
      }
      corps={
        <div className="@container flex min-w-0 flex-col gap-3">
          <div hidden={onglet !== "griffith"}><Griffith /></div>
          <div hidden={onglet !== "avery"}><Avery /></div>
          <div hidden={onglet !== "hershey"}><Hershey /></div>
          {synthese && (
            <Panneau titre="Synthèse des découvertes" ton="explication">
              <ul style={{ listStyle: "none" }} className="m-0 flex list-none flex-col gap-1.5 p-0 text-sm text-[#102A66]">
                {SYNTHESE_DECOUVERTES.map((s) => (
                  <li key={s.auteurs} style={{ listStyle: "none" }}><span className="font-bold">{s.auteurs} : </span>{s.apport}</li>
                ))}
              </ul>
            </Panneau>
          )}
        </div>
      }
      questions={QUESTIONS.experiences}
      onBilan={onBilan}
      onRecommencer={onRecommencer}
      onRetour={onRetour}
      limites={
        <>
          <p>Il s&apos;agit d&apos;un laboratoire documentaire : les résultats sont des données historiques déjà établies et aucun protocole de culture, d&apos;infection ou de manipulation de substances radioactives n&apos;est simulé.</p>
          <p>Le tableau d&apos;Avery, MacLeod et McCarty est une synthèse pédagogique et non un protocole unique.</p>
          <p>Les valeurs de 75 % et 15 % sont des proportions de marqueurs libérées dans la solution ; leurs compléments à 100 % ne sont pas des mesures exactes de pénétration intracellulaire.</p>
        </>
      }
    />
  );
}
