"use client";

import { useState, type DragEvent } from "react";
import { Check, RotateCcw, Undo2 } from "lucide-react";

import {
  assignationDepuisLots, assignationInitiale, deplacerJeton, diviser, ESPECES, INFORMATION, JETONS_FILS, lotsDepuisAssignation, nombreDiploideValide,
  SCENARIOS_REPARTITION, verifierRepartition, type Assignation, type JetonFils, type Lieu,
} from "@/lib/rcc/moteur";
import { QUESTIONS_RC } from "@/lib/rcc/questions";
import { Bouton, CadreActivite, Groupe, Panneau, Pastille, type PropsActivite } from "@/components/labo-adn/ui";
import { COULEUR, CONTOUR, LONGUEUR } from "./dessins";

function Jeton({ j, selection, onClick, onDragStart }: { j: JetonFils; selection: boolean; onClick: () => void; onDragStart: (e: DragEvent) => void }) {
  const L = LONGUEUR[j.id] * 0.7;
  return (
    <button
      type="button"
      draggable
      onDragStart={onDragStart}
      onClick={onClick}
      aria-pressed={selection}
      aria-label={`Chromosome ${j.id}, information ${INFORMATION[j.id]}, exemplaire ${j.uid.slice(-1)}`}
      className={`flex min-h-11 min-w-12 flex-col items-center justify-center gap-0.5 rounded-lg border-2 px-1 py-0.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${selection ? "border-[#2563EB] bg-[#DBEAFE]" : "border-[#c9d8f5] bg-white"}`}
    >
      <svg viewBox="0 0 12 40" width={12} height={40} aria-hidden="true">
        <rect x={2} y={20 - L / 2} width={8} height={L} rx={4} fill={COULEUR[j.id]} stroke={CONTOUR[j.id]} strokeWidth={0.8} />
        <rect x={1.5} y={19} width={9} height={2} fill="#fff" />
      </svg>
      <span className="text-[11px] font-extrabold leading-none text-[#102A66]">
        {j.id} · {INFORMATION[j.id]}
      </span>
    </button>
  );
}

function ActiviteRepartition() {
  const [a, setA] = useState<Assignation>(assignationInitiale);
  const [historique, setHistorique] = useState<Assignation[]>([]);
  const [sel, setSel] = useState<string | null>(null);
  const [verifie, setVerifie] = useState(false);
  const lots = lotsDepuisAssignation(a);
  const v = verifierRepartition(lots);

  const appliquer = (suivante: Assignation) => {
    setHistorique((h) => [...h, a]);
    setA(suivante);
    setVerifie(false);
  };
  const vers = (uid: string, lieu: Lieu) => {
    appliquer(deplacerJeton(a, uid, lieu));
    setSel(null);
  };
  const jetonsDe = (l: Lieu) => JETONS_FILS.filter((j) => a[j.uid] === l);
  const glisse = (e: DragEvent, uid: string) => {
    e.dataTransfer.setData("text/plain", uid);
    setSel(uid);
  };
  const zone = (lieu: Lieu, titre: string) => {
    const liste = jetonsDe(lieu);
    return (
      <div
        role="group"
        aria-label={titre}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const uid = e.dataTransfer.getData("text/plain");
          if (uid) vers(uid, lieu);
        }}
        className="flex min-h-[110px] min-w-0 flex-col gap-1.5 rounded-xl border-2 border-dashed border-[#c9d8f5] bg-white p-2"
      >
        <div className="flex items-center justify-between gap-2">
          <p className="m-0 text-sm font-extrabold text-[#102A66]">
            {titre} ({liste.length})
          </p>
          {lieu !== "reserve" && sel && a[sel] !== lieu && (
            <Bouton onClick={() => vers(sel, lieu)} label={`Placer le chromosome sélectionné dans ${titre}`}>
              Placer ici
            </Bouton>
          )}
          {lieu === "reserve" && sel && a[sel] !== "reserve" && (
            <Bouton onClick={() => vers(sel, "reserve")} label="Remettre le chromosome sélectionné dans la réserve">
              Remettre ici
            </Bouton>
          )}
        </div>
        <ul style={{ listStyle: "none" }} className="m-0 flex list-none flex-wrap gap-1.5 p-0">
          {liste.map((j) => (
            <li key={j.uid} style={{ listStyle: "none" }}>
              <Jeton j={j} selection={sel === j.uid} onClick={() => setSel(sel === j.uid ? null : j.uid)} onDragStart={(e) => glisse(e, j.uid)} />
            </li>
          ))}
          {liste.length === 0 && <li style={{ listStyle: "none" }} className="text-xs text-[#102A66]/60">vide</li>}
        </ul>
      </div>
    );
  };

  const chargerExemple = (id: string) => {
    const s = SCENARIOS_REPARTITION.find((x) => x.id === id);
    if (s) appliquer(assignationDepuisLots(s.lot1, s.lot2));
    setSel(null);
  };
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <p className="m-0 text-sm text-[#102A66]">
        Quatre chromosomes dupliqués (A1 porte l&apos;information a, A2 porte a′, B1 porte b, B2 porte b′) ont séparé leurs chromatides sœurs : tu disposes de huit chromosomes fils, deux exemplaires de chaque. Répartis-les entre les deux futurs noyaux.
      </p>
      {zone("reserve", "Réserve")}
      <div className="grid min-w-0 gap-3 min-[560px]:grid-cols-2">
        {zone("lot1", "Noyau 1")}
        {zone("lot2", "Noyau 2")}
      </div>
      <p className="m-0 text-xs text-[#102A66]/80">Touche un chromosome puis « Placer ici » (ou glisse-le). Aucun chromosome ne peut être créé ni perdu : tu déplaces seulement les huit exemplaires disponibles.</p>
      <div className="flex flex-wrap gap-2">
        <Bouton variante="plein" onClick={() => setVerifie(true)}>
          <Check size={18} aria-hidden="true" />
          Vérifier
        </Bouton>
        <Bouton
          onClick={() => {
            const h = historique[historique.length - 1];
            if (h) {
              setA(h);
              setHistorique((x) => x.slice(0, -1));
              setVerifie(false);
              setSel(null);
            }
          }}
          disabled={historique.length === 0}
        >
          <Undo2 size={18} aria-hidden="true" />
          Annuler
        </Bouton>
        <Bouton
          onClick={() => {
            setA(assignationInitiale());
            setHistorique([]);
            setSel(null);
            setVerifie(false);
          }}
        >
          <RotateCcw size={18} aria-hidden="true" />
          Réinitialiser
        </Bouton>
      </div>
      <Groupe legende="Charger un exemple (modèles fictifs)">
        {SCENARIOS_REPARTITION.map((s) => (
          <Pastille key={s.id} actif={false} onClick={() => chargerExemple(s.id)}>
            {s.titre}
          </Pastille>
        ))}
      </Groupe>
      <Panneau titre="Résultat" ton="resultat">
        <div aria-live="polite" className="flex min-w-0 flex-col gap-1.5 text-sm text-[#102A66]">
          {!verifie ? (
            <p className="m-0">Clique sur « Vérifier » quand tu as réparti les huit chromosomes.</p>
          ) : v.nonPlaces > 0 ? (
            <p className="m-0 font-bold text-amber-900">Il reste {v.nonPlaces} chromosome(s) dans la réserve : place les huit chromosomes avant de conclure.</p>
          ) : (
            <>
              <p className="m-0">
                Nombre chromosomique conservé : <strong>{v.nombreConserve ? "oui" : "non"}</strong> (noyau 1 : {lots.lot1.length}, noyau 2 : {lots.lot2.length}).
              </p>
              <p className="m-0">
                Information génétique conservée : <strong>{v.informationConservee ? "oui, dans le modèle" : "non"}</strong>.
              </p>
              {v.manquants1.length > 0 && <p className="m-0">Information absente du noyau 1 : {v.manquants1.map((i) => `${INFORMATION[i]} (${i})`).join(", ")}.</p>}
              {v.manquants2.length > 0 && <p className="m-0">Information absente du noyau 2 : {v.manquants2.map((i) => `${INFORMATION[i]} (${i})`).join(", ")}.</p>}
              {v.doublons1.length > 0 && <p className="m-0">Exemplaires en double dans le noyau 1 : {v.doublons1.join(", ")}.</p>}
              {v.doublons2.length > 0 && <p className="m-0">Exemplaires en double dans le noyau 2 : {v.doublons2.join(", ")}.</p>}
              <p className={`m-0 font-bold ${v.conforme ? "text-emerald-800" : "text-red-800"}`}>
                {v.conforme ? "Répartition conforme : chaque noyau reçoit A1, A2, B1 et B2." : "Répartition non conforme. Une répartition conforme exige le bon nombre ET le bon contenu : un exemplaire de chaque chromosome dans chaque noyau."}
              </p>
              <p className="m-0 text-xs text-[#102A66]/80">Les répartitions incorrectes sont des modèles fictifs de raisonnement : elles ne décrivent pas une division normale.</p>
            </>
          )}
        </div>
      </Panneau>
    </div>
  );
}

// ─── Activité B : divisions successives ──────────────────────────────────────────────────────────────────────
function ActiviteDivisions() {
  const [n0, setN0] = useState(3);
  const [gen, setGen] = useState(3);
  const [especeId, setEspeceId] = useState("humain");
  const [perso, setPerso] = useState("12");
  const perso_ok = nombreDiploideValide(Number(perso)) && /^\d+$/.test(perso.trim());
  const c = especeId === "perso" ? (perso_ok ? Number(perso) : null) : (ESPECES.find((e) => e.id === especeId)?.n2 ?? null);
  const r = c === null ? null : diviser(n0, gen, c);
  const nk = n0 * 2 ** gen;
  const g = nk > 64 ? 2 ** Math.ceil(Math.log2(nk / 64)) : 1;
  const points = nk / g;
  const colonnes = Math.min(points, 16);
  const lignes = Math.ceil(points / colonnes);
  const max = n0 * 2 ** gen;
  const exemples: readonly [string, number, number, string][] = [
    ["1 cellule, 4 générations", 1, 4, "m4"],
    ["3 cellules humaines, 3 générations", 3, 3, "humain"],
    ["5 cellules humaines, 3 générations", 5, 3, "humain"],
  ];
  return (
    <div className="grid min-w-0 gap-3.5 lg:grid-cols-[1.2fr_1fr] lg:items-start">
      <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-[#dbe7ff] bg-white p-2">
        <svg viewBox={`0 0 400 ${lignes * 22 + 12}`} role="img" aria-label={`${nk} cellules après ${gen} génération(s)${g > 1 ? `, chaque disque représente ${g} cellules` : ""}`} className="block h-auto w-full">
          <rect width={400} height={lignes * 22 + 12} fill="#f8fbff" />
          {Array.from({ length: points }, (_, i) => (
            <circle key={i} cx={20 + (i % colonnes) * 24} cy={16 + Math.floor(i / colonnes) * 22} r={g > 1 ? 9 : 8} fill={g > 1 ? "#60a5fa" : "#fffbe8"} stroke="#1e3a8a" strokeWidth={1.8} />
          ))}
        </svg>
        <p className="m-0 text-xs text-[#102A66]/80">{g > 1 ? `Représentation groupée : chaque disque correspond à ${g} cellules.` : "Chaque disque correspond à une cellule."}</p>
        <svg viewBox="0 0 400 190" role="img" aria-label="Nombre de cellules à chaque génération" className="block h-auto w-full">
          <rect width={400} height={190} fill="#f8fbff" />
          {Array.from({ length: gen + 1 }, (_, k) => {
            const val = n0 * 2 ** k;
            const w = (val / max) * 300;
            return (
              <g key={k}>
                <text x={6} y={22 + k * 24} fontSize={11} fontWeight={700} fill="#102A66">
                  G{k}
                </text>
                <rect x={34} y={10 + k * 24} width={Math.max(w, 2)} height={16} rx={3} fill="#2563EB" />
                <text x={38 + w} y={22 + k * 24} fontSize={11} fontWeight={700} fill="#102A66">
                  {val}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="flex min-w-0 flex-col gap-3.5">
        <Panneau titre="Paramètres">
          <label className="flex min-w-0 flex-col gap-1 text-sm font-semibold text-[#102A66]">
            Cellules initiales : {n0}
            <input type="range" min={1} max={10} step={1} value={n0} onChange={(e) => setN0(Number(e.target.value))} className="min-h-11 w-full accent-[#2563EB]" />
          </label>
          <label className="flex min-w-0 flex-col gap-1 text-sm font-semibold text-[#102A66]">
            Générations : {gen}
            <input type="range" min={0} max={6} step={1} value={gen} onChange={(e) => setGen(Number(e.target.value))} className="min-h-11 w-full accent-[#2563EB]" />
          </label>
          <label className="flex min-w-0 flex-col gap-1 text-sm font-semibold text-[#102A66]">
            Chromosomes par cellule
            <select value={especeId} onChange={(e) => setEspeceId(e.target.value)} className="min-h-11 w-full rounded-lg border border-[#c9d8f5] bg-white px-2 text-base text-[#102A66]">
              {ESPECES.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.nom} ({e.n2})
                </option>
              ))}
              <option value="perso">Nombre fictif personnalisé…</option>
            </select>
          </label>
          {especeId === "perso" && (
            <label className="flex min-w-0 flex-col gap-1 text-sm font-semibold text-[#102A66]">
              Nombre pair de 2 à 100
              <input type="number" inputMode="numeric" min={2} max={100} step={2} value={perso} onChange={(e) => setPerso(e.target.value)} aria-invalid={!perso_ok} className="min-h-11 w-full rounded-lg border border-[#c9d8f5] bg-white px-3 text-base text-[#102A66]" />
              {!perso_ok && <span role="alert" className="text-xs font-bold text-red-800">Entre un nombre pair compris entre 2 et 100.</span>}
            </label>
          )}
          <Groupe legende="Exemples de contrôle">
            {exemples.map(([nom, a, b, e]) => (
              <Pastille key={nom} actif={false} onClick={() => { setN0(a); setGen(b); setEspeceId(e); }}>
                {nom}
              </Pastille>
            ))}
          </Groupe>
        </Panneau>
        <Panneau titre="Résultats" ton="resultat">
          <div aria-live="polite" className="flex min-w-0 flex-col gap-1.5 text-sm text-[#102A66]">
            {r ? (
              <dl className="m-0 grid grid-cols-[1fr_auto] gap-x-3 gap-y-1">
                <dt>Cellules initiales (N<sub>0</sub>)</dt>
                <dd className="m-0 font-bold">{n0}</dd>
                <dt>Générations (k)</dt>
                <dd className="m-0 font-bold">{gen}</dd>
                <dt>Cellules finales (N<sub>k</sub> = N<sub>0</sub> × 2<sup>k</sup>)</dt>
                <dd className="m-0 font-bold" data-testid="cellules-finales">{r.cellulesFinales}</dd>
                <dt>Événements de division (D = N<sub>k</sub> − N<sub>0</sub>)</dt>
                <dd className="m-0 font-bold" data-testid="evenements">{r.evenements}</dd>
                <dt>Chromosomes par cellule (C)</dt>
                <dd className="m-0 font-bold">{c}</dd>
                <dt>Chromosomes dans la population (N<sub>k</sub> × C)</dt>
                <dd className="m-0 font-bold" data-testid="chromosomes-population">{r.chromosomesPopulation}</dd>
              </dl>
            ) : (
              <p className="m-0">Choisis un nombre de chromosomes valide.</p>
            )}
            <p className="m-0 text-xs text-[#102A66]/80">Hypothèses : divisions complètes, aucune disparition de cellule et conservation normale du patrimoine génétique (chaque cellule garde C chromosomes).</p>
          </div>
        </Panneau>
      </div>
    </div>
  );
}

/** Reproduction conforme : répartir les chromosomes fils, puis calculer les effectifs après des divisions successives. */
export default function GeneticContinuityLab(props: PropsActivite) {
  const [onglet, setOnglet] = useState<"repartir" | "divisions">("repartir");
  return (
    <CadreActivite
      titre="Reproduction conforme"
      objectif="vérifier que la mitose conserve le nombre de chromosomes et l'information génétique."
      introduction={<p>La reproduction conforme repose sur deux conditions : la copie fidèle de l&apos;ADN et la répartition correcte des chromosomes. Teste-les, puis calcule les effectifs après plusieurs divisions.</p>}
      consigne="choisis une activité : répartir les chromosomes, ou calculer l'effet de divisions successives."
      selecteur={
        <Groupe legende="Activité">
          <Pastille actif={onglet === "repartir"} onClick={() => setOnglet("repartir")}>
            A. Répartir les chromosomes
          </Pastille>
          <Pastille actif={onglet === "divisions"} onClick={() => setOnglet("divisions")}>
            B. Divisions successives
          </Pastille>
        </Groupe>
      }
      corps={onglet === "repartir" ? <ActiviteRepartition key="a" /> : <ActiviteDivisions key="b" />}
      questions={QUESTIONS_RC.reproduction}
      onBilan={props.onBilan}
      onRecommencer={props.onRecommencer}
      onRetour={props.onRetour}
      limites={
        <>
          <p>Les répartitions incorrectes sont des modèles fictifs de raisonnement, pas des divisions normales ni des observations cliniques.</p>
          <p>Le calcul suppose des divisions complètes, sans disparition cellulaire et sans erreur de répartition.</p>
        </>
      }
    />
  );
}
